// Finds the separate clips on a tape, in the browser, before anything is uploaded.
// scanTape reads the picture five times a second. findPieces turns those readings into pieces to review.
{
const W = 48, H = 36, N = W * H, BINS = 80;
window.scanTape = async function (file, onProgress = () => {}, signal) {
  const M = await import('./vendor/mediabunny.js');
  const input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack(), seconds = await input.computeDuration();
    if (!track || !(await track.canDecode())) throw new Error('unreadable');
    const c = new OffscreenCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true }), tc = new OffscreenCanvas(144, 108), tg = tc.getContext('2d'); g.imageSmoothingQuality = 'medium';
    const rows = [], thumbs = [], gap = Math.max(2, seconds / 1500); let last = -1, shot = -1e9, prev;
    for await (const s of new M.VideoSampleSink(track).samples()) {
      if (signal?.aborted) { s.close(); throw new DOMException('Stopped', 'AbortError') }
      const t = s.timestamp; if (t - last < .19) { s.close(); continue }
      last = t; s.draw(g, 0, 0, W, H);
      if (t - shot >= gap) { shot = t; s.draw(tg, 0, 0, 144, 108); thumbs.push({ t, blob: await tc.convertToBlob({ type: 'image/jpeg', quality: .7 }) }) }
      s.close(); const r = read(g.getImageData(0, 0, W, H).data, prev); prev = r.y; rows.push({ t, ...r, y: undefined }); if (rows.length % 25 === 0) onProgress(Math.min(1, t / seconds));
    }
    return { seconds, rows, thumbs };
  } finally { input.dispose?.() }
};
// One reading: a colour and brightness histogram, how flat or blue the picture is, and how much it moved.
function read(d, prev) {
  const h = new Float32Array(BINS), tiny = new Float32Array(108), y = new Float32Array(N); let m = 0, blue = 0, v = 0, e = 0, move = 0;
  for (let i = 0, k = 0; k < N; i += 4, k++) { const l = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; y[k] = l; m += l; blue += d[i + 2] - (d[i] + d[i + 1]) / 2; h[(d[i] >> 6) * 16 + (d[i + 1] >> 6) * 4 + (d[i + 2] >> 6)]++; h[64 + (l >> 4)]++ }
  m /= N; blue /= N; for (let k = 0; k < N; k++) tiny[((k / W | 0) >> 2) * 12 + ((k % W) >> 2)] += (y[k] - m) / 16; for (let k = 0; k < N; k++) { v += (y[k] - m) ** 2; if (k % W) e += Math.abs(y[k] - y[k - 1]); if (prev) move += Math.abs(y[k] - prev[k]) }
  for (let i = 0; i < BINS; i++) h[i] /= N * 2; v = Math.sqrt(v / N);
  return { y, h, tiny, move: move / N, blank: v < 9 || (blue > 60 && v < 18) || e / N > 48 };
}
const apart = (a, b) => { let s = 0; for (let i = 0; i < BINS; i++) s += Math.abs(a[i] - b[i]); return s / 2 };
const mid = a => a.sort((x, y) => x - y)[a.length >> 1] ?? 0;
const mean = rs => { const h = new Float32Array(BINS); for (const r of rs) for (let i = 0; i < BINS; i++) h[i] += r.h[i] / rs.length; return h };

const pic = rs => { const p = new Float32Array(108); for (const r of rs) for (let i = 0; i < 108; i++) p[i] += r.tiny[i] / rs.length; return p };
// 1 when two pictures are laid out the same way, 0 when they have nothing in common
const alike = (a, b) => { let ab = 0, aa = 1, bb = 1; for (let i = 0; i < 108; i++) { ab += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i] } return Math.max(0, ab / Math.sqrt(aa * bb)) };

// Every place the camera seems to have stopped and started, with how different the picture is on each side.
window.findBreaks = function ({ rows, seconds }) {
  const blanks = [], cuts = [];
  for (let i = 0; i < rows.length; i++) if (rows[i].blank) { let j = i; while (j + 1 < rows.length && (rows[j + 1].blank || rows[j + 2]?.blank)) j++; const a = i ? rows[i].t : 0, b = rows[j + 1]?.t ?? seconds; if (b - a >= .9) blanks.push([a, b]); i = j }
  const inBlank = t => blanks.some(([a, b]) => t >= a - .01 && t <= b + .01);
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i], was = rows[i - 1]; if (inBlank(r.t) || r.move < 14) continue;
    const near = mid(rows.slice(Math.max(1, i - 6), i).concat(rows.slice(i + 1, i + 7)).map(x => x.move)), next = rows[i + 1], same = alike(r.tiny, was.tiny), hd = apart(r.h, was.h);
    // sure: a different scene. Not sure: the camera may have restarted in the same spot, so it's only offered as a mark.
    const sure = r.move > 2.2 * near + 5 && (same < .45 || hd > .25), maybe = r.move > 1.7 * near && same < .75; if (!sure && !maybe) continue;
    if (next && alike(next.tiny, was.tiny) > Math.max(.8, same + .2)) { i++; continue } // a camera flash: the picture comes straight back
    if (i > 1 && alike(r.tiny, rows[i - 2].tiny) > .8) continue;
    if (next && next.move > r.move * .75) continue; // a fast pan keeps moving, a cut doesn't
    const last = cuts[cuts.length - 1]; if (last && r.t - last.t < 1) { if (!sure || last.sure) continue; cuts.pop() }
    const before = rows.slice(Math.max(0, i - 20), i).filter(x => !x.blank), after = rows.slice(i, i + 20).filter(x => !x.blank);
    cuts.push({ t: r.t, sure, far: before.length && after.length ? apart(mean(before), mean(after)) * .6 + (1 - alike(pic(before), pic(after))) * .4 : 1 });
  }
  return { blanks, cuts };
};
// level: 0 fewer clips, 1 balanced, 2 more. The strongest breaks win, and a completely different scene may be shorter; the rest are kept as marks inside a piece.
window.findPieces = function (scan, level = 1) {
  const { blanks, cuts } = scan.breaks ??= findBreaks(scan), end = scan.seconds, usual = Math.min(30, Math.max(4, end / 60)), least = [usual * 3, usual, 2][level], need = [.5, .35, 0][level], out = [];
  let a = 0; const spans = []; for (const [x, y] of blanks) { if (x - a > .4) spans.push([a, x]); spans.push([x, y, 1]); a = y } if (end - a > .4) spans.push([a, end]);
  let fresh = true;
  for (const [x, y, blank] of spans) {
    if (blank) { out.push({ a: x, b: y, blank: true, off: true, marks: [] }); fresh = true; continue }
    const inside = cuts.filter(c => c.t > x + .3 && c.t < y - .3), cutAt = [];
    for (const c of inside.filter(c => c.sure && c.far >= need).sort((p, q) => q.far - p.far)) if ([x, y, ...cutAt].every(t => Math.abs(t - c.t) >= (level && c.far > .56 ? Math.min(least, Math.max(2, usual / 3)) : least))) cutAt.push(c.t);
    cutAt.sort((p, q) => p - q);
    [x, ...cutAt].forEach((s, i) => { const e = cutAt[i] ?? y; out.push({ a: s, b: e, group: fresh && i === 0, marks: inside.map(c => c.t).filter(t => t > s + .1 && t < e - .1) }) }); fresh = false;
  }
  return out;
};
}
