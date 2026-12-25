// Gets a video ready to upload, in the browser. It cuts one clip out of a longer tape when asked to,
// makes files fit the size limit, and turns what many computers can't play (iPhone HEVC, raw sound) into H.264 and AAC.
// piece: { a, b, clean }. "clean" re-encodes, so no frame from before the cut stays hidden in the file.
window.shrinkVideo = async function (file, maxMB, onProgress, piece) {
  const M = await import('./vendor/mediabunny.js');
  const input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS });
  try {
    let track, heard, whole, big = file.size > maxMB * 1e6;
    try { track = await input.getPrimaryVideoTrack(); heard = await input.getPrimaryAudioTrack(); whole = await input.computeDuration(); if (!track) throw 0 }
    catch (e) { if (piece) throw new Error("this browser can't cut this kind of file. Try Chrome on a computer"); if (big) throw new Error(`it's ${Math.round(file.size / 1e6)} MB, and the limit is ${maxMB} MB. Save a smaller MP4 copy and add that`); return file }
    const seconds = piece ? piece.b - piece.a : whole, size = file.size * seconds / whole; big = size > maxMB * 1e6;
    const heavy = size * 8 / seconds > 10e6; // would stutter on ordinary home internet
    const redo = big || heavy || track.codec === 'hevc' || !!piece?.clean, resound = heard && !['aac', 'mp3', 'opus'].includes(heard.codec);
    if (!piece && !redo && !resound) return file;
    const rate = Math.min(piece?.clean && !big && !heavy ? Math.max(4, size * 8 / seconds / 1e6) : 4, maxMB * .9 * 8 / seconds - .13);
    if (redo && rate < .45) throw new Error(`it runs ${Math.round(seconds / 60)} minutes, which is too long to fit in ${maxMB} MB. Split it into shorter clips`);
    const tall = Math.min(track.displayHeight, rate < 1.2 ? 480 : 720), height = Math.round(tall / 2) * 2;
    const sound = (redo || resound) && heard ? await M.getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: 48000 }) : null;
    const output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() });
    const job = await M.Conversion.init({
      input, output, tags: {}, ...(piece ? { trim: { start: piece.a, end: piece.b } } : {}),
      video: redo ? { codec: 'avc', height, bitrate: Math.round(rate * 1e6), forceTranscode: true, allowRotationMetadata: false } : {},
      audio: !redo && !resound ? {} : sound ? { codec: sound, bitrate: 128000, numberOfChannels: 2, sampleRate: 48000 } : { discard: true }
    });
    if (!job.isValid || !job.utilizedTracks.some(t => t === track || t.id === track.id)) { if (!big && !piece) return file; throw new Error(piece ? "this browser can't cut this kind of file. Try Chrome on a computer" : `it's ${Math.round(file.size / 1e6)} MB, the limit is ${maxMB} MB, and this browser can't shrink it. Try Chrome on a computer`) }
    job.onProgress = onProgress; await job.execute();
    const out = new File([output.target.buffer], file.name.replace(/\.[^.]+$/, '') + '.mp4', { type: 'video/mp4' });
    if (out.size > maxMB * 1e6) throw new Error(`it was still ${Math.round(out.size / 1e6)} MB after shrinking. Split it into shorter clips`);
    return out;
  } finally { input.dispose?.() }
};
// The picture for a clip's card, taken from the original at full size.
window.pictureAt = async function (file, t) {
  const M = await import('./vendor/mediabunny.js'), input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack(), got = await new M.CanvasSink(track, { width: Math.min(960, track.displayWidth) }).getCanvas(t), c = got.canvas;
    return await (c.convertToBlob ? c.convertToBlob({ type: 'image/jpeg', quality: .85 }) : new Promise(r => c.toBlob(r, 'image/jpeg', .85)));
  } finally { input.dispose?.() }
};
