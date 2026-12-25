{
const cfg = window.REEL, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), dlg = $('#dlg'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (p, s = 20, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', find: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', up: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', eye: '<path d="M3 3l18 18M10 5.3A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.8M6.5 6.8A16 16 0 0 0 2.5 12S6 19 12 19a9 9 0 0 0 4-.9"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', vol: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12"/>', mute: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', fam: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.2.8 3.5 2.7 3.5 5.5"/>', tv: '<rect x="3" y="7" width="18" height="12" rx="2.5"/><path d="m8 2.5 4 4.5 4-4.5"/>', save: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>', next: '<path d="M5 5v14l10-7z" fill="currentColor"/><path d="M19 5v14"/>', prev: '<path d="M19 5v14L9 12z" fill="currentColor"/><path d="M5 5v14"/>', cut: '<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8 8l12 10M8 16 20 6"/>', chup: '<path d="m6 15 6-6 6 6"/>', chdn: '<path d="m6 9 6 6 6-6"/>', out: '<path d="M14 4h5v16h-5M3 12h11M10 8l4 4-4 4"/>'
};
// The ident: every layer is the same letterforms with a thinner stroke, which gives the parallel stripes.
const KB = 'M34 28V148M50 100 92 66M66 98 100 148M150 28V90M226 110a38 38 0 1 1-76 0 38 38 0 0 1 76 0z';
const mark = (tail = 0) => `<svg class="ident" viewBox="8 2 ${tail ? 402 : 384} 172" role="img" aria-label="${esc(cfg.name)}"><g fill="none" stroke-linecap="square" stroke-linejoin="miter">${[['#e03c2d', 46], ['#f4812a', 34], ['#ffc93c', 22], ['#fff6e3', 9]].map(([c, w]) => `<path d="${KB}${tail ? 'M211 148H9000' : ''}" stroke="${c}" stroke-width="${w}"/>`).join('')}</g><path d="M246 24h70v25h-22v72h-26V49h-22zM318 24h27l15 60 15-60h27l-29 97h-26z" fill="#fff6e3"/></svg>`;
const logo = `<a class="logo" href="#library">${mark()}</a>`;
// The television. `inner` is what's on; the dial changes the channel wherever it appears.
const tv = (inner, num, o = {}) => `<div class="tv ${o.cls || ''}">${o.ears ? '<svg class="ears" viewBox="0 0 300 130" aria-hidden="true"><path d="M140 128 40 8M160 128 262 20" stroke="#c9ccd6" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="8" r="7" fill="#eceef4"/><circle cx="262" cy="20" r="7" fill="#eceef4"/><path d="M108 130a42 30 0 0 1 84 0z" fill="#26201d"/></svg>' : ''}<div class="case"><div class="screen" id="screen">${inner}<span class="osd" id="osd">${num}</span></div>
  <div class="panel"><button class="dial" data-act="dial" aria-label="Next channel" title="Next channel"><i></i></button><span class="ledge" aria-hidden="true">Channel</span>${o.back ? '<button class="dial sm" data-act="dialback" aria-label="Previous channel" title="Previous channel"><i></i></button><span class="ledge" aria-hidden="true">Back</span>' : ''}<div class="grille" aria-hidden="true"></div></div></div></div>`;
const bars = '<div class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';
const COL = ['#c2352a', '#0b7285', '#7a3e9d', '#a65708', '#2b6e3f', '#a3246b', '#3f4bb8'];
const KIND = { who: ['Who is in it', 'Add a name', 'Who is this?'], where: ['Where it was', 'Add a place', 'Where was this?'], when: ['When it was', 'Add a date, even a rough one', 'When was this?'] };

let store, me, db = { clips: [], members: [], invites: [], events: [] }, F = { q: '', who: '', sort: 'year', need: false }, askSkip = 0, timer;
const clip = id => db.clips.find(c => c.id === id), mem = id => db.members.find(m => m.id === id) || { id: '', name: 'Former member' };
const keeper = () => me.role === 'keeper', mine = by => by === me.id || keeper();
const av = (m, s = '') => m.avatar ? `<img class="av ${s}" src="${esc(m.avatar)}" alt="" title="${esc(m.name)}" referrerpolicy="no-referrer">` : `<span class="av ${s}" style="background:${COL[Math.max(0, db.members.findIndex(x => x.id === m.id)) % COL.length]}" title="${esc(m.name)}">${esc(m.name.split(' ').pop()[0])}</span>`;
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
const ago = t => { const d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? 'today' : d < 2 ? 'yesterday' : d < 45 ? d + ' days ago' : new Date(t).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) };
const opts = (c, k) => c.details.filter(d => d.kind === k).sort((a, b) => b.confirmed - a.confirmed || b.votes.length - a.votes.length);
const top = (c, k) => opts(c, k)[0]?.value || '';
// A clip's own answer comes first. Without one, it takes the date and place of its event.
const eventOf = c => db.events.find(e => e.id === c.eventId);
const has = (c, k) => top(c, k) || (k === 'when' ? eventOf(c)?.held : k === 'where' ? eventOf(c)?.place : '') || '';
const year = c => (has(c, 'when').match(/\b(1[89]|20)\d\d\b/) || [''])[0];
// A question is open when nobody has answered, or when answers for where or when compete and none is confirmed.
const open = c => Object.keys(KIND).filter(k => { const o = opts(c, k); return (!o.length && !has(c, k)) || (k !== 'who' && o.length > 1 && !o[0].confirmed) });
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 3200) };
const refresh = async () => { db = await store.load(); loaded = Date.now() }; let loaded = 0;
const keep = { get(k, d) { try { return JSON.parse(localStorage.getItem('kbtv-' + k)) ?? d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem('kbtv-' + k, JSON.stringify(v)) } catch (e) {} } };
async function run(job, msg) { try { await job(); await refresh(); if (msg) toast(msg); return true } catch (e) { console.error(e); toast(e.message || 'That did not save. Please try again.'); return false } }

// Channels are years: 1988 is channel 88, and clips without a date sit on UHF.
const chan = c => { const y = year(c); return y ? 'CH ' + y.slice(2) : 'UHF' };
// By year, with the clips of an event kept together and in the order they were on the tape.
const inEvent = e => db.clips.filter(c => c.eventId === e.id).sort((a, b) => a.createdAt - b.createdAt);
const lineup = (cs = db.clips) => { const at = {}; cs.forEach(c => { const k = c.eventId || c.id; at[k] = Math.min(at[k] ?? 1e15, c.createdAt) }); return [...cs].sort((a, b) => (year(a) || 'z').localeCompare(year(b) || 'z') || at[a.eventId || a.id] - at[b.eventId || b.id] || a.createdAt - b.createdAt) };
function zap(text) { // a burst of snow between channels
  const sc = $('#screen'), o = $('#osd'); if (!sc) return; if (text) o.textContent = text; $('.dial').style.setProperty('--turn', (turn += 40) + 'deg'); if (calm) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.className = 'snow'; c.width = 120; c.height = 90; sc.append(c); let k = 0;
  const step = () => { const d = x.createImageData(120, 90); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 235; d.data[i + 3] = 255 } x.putImageData(d, 0, 0); ++k < 9 ? setTimeout(step, 38) : c.remove() }; step();
}
let turn = 0;

/* ---------- signing in ---------- */
// Anyone can see the sign-in screen, so the live site plays only the logo film and one clip chosen for it.
const PROMO = cfg.supabaseUrl ? [['signon', 'CH 3'], ['signin', 'UHF']] : [['signon', 'CH 3'], ['lunch', 'UHF'], ['raft', 'CH 88'], ['birds', 'CH 92'], ['light', 'CH 89'], ['airshow', 'CH 91'], ['evening', 'CH 93'], ['creek', 'CH 90']]; let promo = 0;
const promoVid = () => { const k = PROMO[promo % PROMO.length][0]; return `<video src="clips/${k}.mp4" poster="clips/${k}.jpg" muted playsinline ${calm ? '' : 'autoplay'} aria-hidden="true" tabindex="-1"></video>` };
const promoCh = () => PROMO[promo % PROMO.length][1];
// The sign-on film runs first, then the set flips through the clips by itself.
document.addEventListener('ended', e => { if (e.target.matches?.('.gate video')) flip(1) }, true);
function gate() {
  promo = 0;
  app.innerHTML = `<main class="gate"><div class="id"><h1>${mark(1)}</h1></div><div class="left"><p class="say">${esc(cfg.tagline).replace(', ', ',<br>')}</p>
  <div class="go"><button class="btn yel" data-act="google">Continue with Google</button>${!cfg.emailLinks ? '' : '<button class="btn glass" data-act="mail">Email me a sign-in link</button>'}</div>
  <small>${store.demo ? 'This is a demo with sample clips. No account is used.' : '<span>Home movies, just for the family. <a href="privacy.html" style="color:inherit">Privacy</a></span>'}</small></div>${tv(promoVid(), promoCh(), { ears: 1 })}</main>`;
}
const uninvited = email => app.innerHTML = `<main class="wait">${bars}<h1>Please stand by</h1><p>${esc(email)} hasn't been invited yet. Ask whoever runs the family archive to add that address, then sign in again.</p><button class="btn yel" data-act="signout">Use a different account</button></main>`;

/* ---------- the frame around every page ---------- */
const bar = () => `<div class="wrap bar">${logo}<label class="find">${ic(I.find)}<span class="vh">Search</span><input id="q" type="search" placeholder="Search people, places, stories" value="${esc(F.q)}" autocomplete="off"></label>
  <nav class="nav"><a class="btn yel" href="#watch" aria-label="Watch">${ic(I.tv)}<span class="t">Watch</span></a><button class="btn glass" data-act="upload" aria-label="Add clips">${ic(I.up)}<span class="t">Add clips</span></button><a class="btn glass" href="#family" aria-label="Family">${ic(I.fam)}<span class="t">Family</span></a><button class="ico glass" data-act="signout" aria-label="Sign out" title="Sign out">${ic(I.out)}</button></nav></div>`;

/* ---------- library ---------- */
const hay = c => [c.title, c.tape, eventOf(c)?.title, eventOf(c)?.held, eventOf(c)?.place, ...c.details.map(d => d.value), ...c.notes.map(x => x.body)].join(' ').toLowerCase();
const people = () => { const t = {}; db.clips.forEach(c => opts(c, 'who').forEach(d => t[d.value] = (t[d.value] || 0) + 1)); return Object.entries(t).sort((a, b) => b[1] - a[1]) };
function library() {
  app.innerHTML = `<header class="top">${bar()}<div id="ask" class="wrap"></div></header><div class="stripes"></div><main class="wrap"><div class="tools"><h2>The lineup</h2><div class="chips" id="chips"></div></div><div id="grid" aria-live="polite"></div>
  <p class="foot">${store.demo ? 'Demo: apart from Lunch at the kitchen table, the family, clips and stories here are invented, and anything you add disappears when you reload.' : 'Private to our family.'}</p></main>`;
  drawAsk(); drawGrid();
}
// Pinned clips ask first, then questions with competing answers, then everything nobody has answered.
const rank = (c, k) => c.pinned && k === open(c)[0] ? 2 : opts(c, k).length ? 1 : 0;
const queue = () => db.clips.filter(c => c.status === 'shared').flatMap(c => open(c).map(k => [c, k])).sort((a, b) => rank(...b) - rank(...a));
function drawAsk() {
  const q = queue(), el = $('#ask'); if (F.q) return el.innerHTML = '';
  if (!db.clips.length) return el.innerHTML = `<section class="ask">${tv(`<video src="clips/signon.mp4" poster="clips/signon.jpg" muted playsinline ${calm ? '' : 'autoplay'} aria-hidden="true" tabindex="-1"></video>`, 'CH 3')}<div><h1>We're on the air</h1><p class="sub">Now it needs something to show. Add the first clip, and the whole family can help fill in the who, where and when.</p><p style="margin-top:26px"><button class="btn yel" data-act="upload">${ic(I.up)}Add the first clip</button></p></div></section>`;
  if (!q.length) return el.innerHTML = `<div class="ask plain"><div><h1>Every clip has its who, where and when</h1><p class="sub">Nice work, everyone. Add another tape when you're ready.</p></div></div>`;
  const [c, k] = q[askSkip % q.length], o = opts(c, k);
  el.innerHTML = `<section class="ask">${tv(`<a href="#clip-${esc(c.id)}" aria-label="Watch ${esc(c.title)}"><video src="${esc(c.src)}" poster="${esc(c.poster)}" muted loop playsinline ${calm ? '' : 'autoplay'} tabindex="-1"></video><span class="playdot">${ic(I.play)}Watch</span></a>`, chan(c))}
  <div><h1>${KIND[k][2]}</h1><p class="sub">${esc(c.title)}${year(c) ? ', ' + year(c) : ''}. ${o.length ? "The family can't agree. What do you think?" : 'Nobody has said yet.'}</p>
  <div class="guess">${o.slice(0, 3).map(d => { const on = d.votes.includes(me.id); return `<button class="g" data-act="vote" data-id="${esc(d.id)}" aria-pressed="${on}">${esc(d.value)}<span class="n">${d.votes.length} ${d.votes.length === 1 ? 'agrees' : 'agree'}</span><span class="tick">${on ? ic(I.check, 18, 3) : ''}</span></button>` }).join('')}</div>
  <form class="answer" data-form="detail" data-clip="${esc(c.id)}" data-kind="${k}"><input name="v" id="ask-v" maxlength="120" aria-label="${KIND[k][1]}" placeholder="${o.length ? (k === 'when' ? 'Another date?' : 'Somewhere else?') : KIND[k][1]}" autocomplete="off"><button class="btn yel">Add</button></form>
  ${q.length > 1 ? `<div class="more"><button class="skip" data-act="skip">Not sure, ask me another</button><a class="skip" href="#know">Answer them all, ${q.length} left</a></div>` : ''}</div></section>`;
}
const card = c => {
  const o = open(c).filter(k => !opts(c, k).length), w = opts(c, 'who').map(d => d.value);
  return `<a class="card" href="#clip-${esc(c.id)}" data-src="${esc(c.src)}"><div class="th"><img src="${esc(c.poster)}" alt="" loading="lazy">${c.status === 'hidden' ? `<span class="hid">${ic(I.eye, 16)}Hidden</span>` : ''}<span class="dur">${mmss(c.duration)}</span></div>
  <h4>${esc(c.title)}</h4><div class="meta">${esc([has(c, 'where'), w.join(', ')].filter(Boolean).join(' · ') || c.tape)}</div>${o.length ? `<span class="need">Needs ${o.join(', ').replace(/, (\w+)$/, ' and $1')}</span>` : ''}</a>`;
};
const evCard = e => { const cs = inEvent(e), cover = clip(e.coverId) || cs[0]; return `<a class="card ev" href="#event-${esc(e.id)}"><div class="th">${cover ? `<img src="${esc(cover.poster)}" alt="" loading="lazy">` : ''}${cs.length && cs.every(c => c.status === 'hidden') ? `<span class="hid">${ic(I.eye, 16)}Hidden</span>` : ''}<span class="dur">${n(cs.length, 'clip')}</span></div><h4>${esc(e.title)}</h4><div class="meta">${esc([e.held, e.place].filter(Boolean).join(' · '))}</div></a>` };
function drawGrid() {
  const ps = people();
  $('#chips').innerHTML = `<label><span class="vh">Person</span><select class="chip" id="f-who"><option value="">Everyone</option>${ps.map(([p, k]) => `<option value="${esc(p)}" ${F.who === p ? 'selected' : ''}>${esc(p)} (${k})</option>`).join('')}</select></label>
  <label><span class="vh">Order</span><select class="chip" id="f-sort"><option value="year">By year</option><option value="new" ${F.sort === 'new' ? 'selected' : ''}>Newest first</option></select></label>
  <button class="chip" data-act="need" aria-pressed="${F.need}">Needs details</button>${db.clips.length ? '<button class="chip" data-act="newevent">New event</button>' : ''}`;
  const words = F.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = db.clips.filter(c => words.every(w => hay(c).includes(w)) && (!F.who || opts(c, 'who').some(d => d.value === F.who)) && (!F.need || open(c).length));
  if (!list.length) return $('#grid').innerHTML = db.clips.length ? `<div class="none"><h3>No clips match</h3><p>Try a first name, a place or a word from a story.</p><button class="btn sec" data-act="clear">Show all clips</button></div>` : `<div class="none"><h3>The shelf is empty</h3><p>Clips will line up here by year.</p></div>`;
  if (F.sort !== 'year') { list.sort((a, b) => b.createdAt - a.createdAt); return $('#grid').innerHTML = `<div class="grid" style="padding-block:26px">${list.map(card).join('')}</div>` }
  // Browsing by year shows each event as one card. A search or filter shows the clips themselves.
  const loose = !words.length && !F.who && !F.need, seen = new Set(), done = new Set(), items = [];
  for (const c of lineup(list)) { const e = loose && eventOf(c); if (!e) items.push([year(c), chan(c), card(c)]); else if (!done.has(e.id)) { done.add(e.id); items.push([year(c), chan(c), evCard(e)]) } }
  if (loose) db.events.filter(e => !inEvent(e).length).forEach(e => { const y = (e.held.match(/\b(1[89]|20)\d\d\b/) || [''])[0]; items.push([y, y ? 'CH ' + y.slice(2) : 'UHF', evCard(e)]) });
  items.sort((a, b) => (a[0] || 'z').localeCompare(b[0] || 'z'));
  $('#grid').innerHTML = `<div class="grid years">${items.map(([y, ch, html]) => { const first = !seen.has(y); seen.add(y); return `<div class="${first ? 'first' : ''}"><h3>${first ? `<span class="ch">${ch}</span>${y || 'No date'}` : ''}</h3>${html}</div>` }).join('')}</div>`;
}

/* ---------- one clip ---------- */
let cur, pinned = true, rec, voice;
function clipPage(id) {
  const c = cur = clip(id); if (!c) { location.hash = 'library'; return }
  voice = null; pinned = true;
  app.innerHTML = `<div class="stage"><div class="wrap"><div class="bk" style="padding-top:10px;display:flex;align-items:center"><a class="back" href="#${eventOf(c) ? 'event-' + esc(c.eventId) : 'library'}">${ic(I.back)}${esc(eventOf(c)?.title || 'The lineup')}</a></div>
  <div class="clip"><div class="set">${tv(`<video id="v" src="${esc(c.src)}" poster="${esc(c.poster)}" playsinline preload="metadata"></video><div class="pop" id="pop"></div>`, chan(c), { back: 1 })}
  <div class="ctl"><button class="ico" data-act="play" id="play" aria-label="Play">${ic(I.play, 24)}</button><div class="track"><i id="fill"></i><input id="seek" type="range" min="0" max="1000" value="0" aria-label="Position in clip"><div id="marks"></div></div><span class="time"><span id="t">0:00</span><span class="tot"> / ${mmss(c.duration)}</span></span><button class="ico" data-act="mute" id="mute" aria-label="Mute">${ic(I.vol)}</button><button class="ico" data-act="full" aria-label="Full screen">${ic(I.full)}</button></div></div>
  <div class="sidehead" id="head"></div></div></div></div><div class="stripes"></div>
  <main class="wrap below clip"><section><h2>What we remember</h2>
  <form class="compose" data-form="note"><label class="vh" for="body">Your memory</label><textarea class="field" id="body" name="body" maxlength="4000" placeholder="What was going on here?"></textarea><div id="voice"></div>
  <div class="row"><label class="pin"><input type="checkbox" id="pin" checked>Pin to <span id="pt">0:00</span></label><button type="button" class="btn sec" data-act="rec" id="rec">${ic(I.mic)}Record it instead</button><button class="btn pri">Post</button></div></form><div id="notes"></div></section>
  <section class="facts"><h2>Who, where and when</h2><div id="facts"></div></section></main>`;
  drawHead(); drawFacts(); drawNotes();
  const v = $('#v'), seek = $('#seek'); let drag = 0, shown;
  const len = () => isFinite(v.duration) && v.duration || c.duration || 1;
  v.ontimeupdate = () => { if (!v.isConnected) return; const t = v.currentTime; if (!drag) seek.value = t / len() * 1000; $('#fill').style.width = t / len() * 100 + '%'; $('#t').textContent = $('#pt').textContent = mmss(t); seek.setAttribute('aria-valuetext', mmss(t));
    const near = cur.notes.find(x => x.at != null && x.body && t >= x.at && t < x.at + 3.5), p = $('#pop'); if (near && near !== shown) { p.innerHTML = `${av(mem(near.by), 's')}<span>${esc(near.body)}</span>` } shown = near; p.classList.toggle('on', !!near && t > 0) };
  v.onplay = v.onpause = () => { if (!v.isConnected) return; $('#play').innerHTML = ic(v.paused ? I.play : I.pause, 24); $('#play').setAttribute('aria-label', v.paused ? 'Play' : 'Pause') };
  v.onclick = () => v.paused ? v.play() : v.pause();
  v.onerror = () => v.isConnected && toast('This clip could not be played.');
  seek.oninput = () => { drag = 1; v.currentTime = seek.value / 1000 * len() }; seek.onchange = () => drag = 0;
}
function drawHead(editing) {
  const c = cur, sub = [has(c, 'when'), has(c, 'where'), c.tape].filter(Boolean).join(' · ');
  $('#head').innerHTML = editing ? `<form data-form="title" style="display:grid;gap:12px"><label class="vh" for="tt">Title</label><input class="titleedit" id="tt" name="t" maxlength="140" required value="${esc(c.title)}"><div class="btns"><button class="btn yel">Save title</button><button type="button" class="btn glass" data-act="canceledit">Cancel</button></div></form>`
  : `<h1>${esc(c.title)}</h1><p class="meta">${esc(sub)}</p><div class="btns"><button class="ico glass" data-act="saveclip" aria-label="Download clip" title="Download">${ic(I.save)}</button>${mine(c.by) ? `<button class="ico glass" data-act="edit" aria-label="Edit title" title="Edit title">${ic(I.edit)}</button><button class="ico glass" data-act="del" aria-label="Delete clip" title="Delete clip">${ic(I.bin)}</button>` : ''}</div>
  ${c.status === 'hidden' ? `<p class="meta">Only you and the archive's keepers can see this.</p>${mine(c.by) ? '<div><button class="btn yel" data-act="share">Share with the family</button></div>' : ''}` : mine(c.by) ? `<div><button class="back" data-act="hide">${ic(I.eye)}Hide from the family</button></div>` : ''}`;
}
function drawFacts() {
  const all = k => [...new Set(db.clips.flatMap(c => opts(c, k).map(d => d.value)))];
  const e = eventOf(cur), from = k => !opts(cur, k).length && k !== 'who' && has(cur, k);
  $('#facts').innerHTML = `<div class="fact"><h3>Event</h3>${e ? `<div class="opt"><a class="evl" href="#event-${esc(e.id)}">${esc(e.title)}</a>${mine(e.by) && e.coverId !== cur.id ? '<button class="vote" style="margin-left:auto" data-act="cover">Use as cover</button>' : ''}</div>` : mine(cur.by) ? '' : '<p style="color:var(--soft)">Not part of an event.</p>'}
  ${mine(cur.by) ? `<label><span class="vh">${e ? 'Move to another event' : 'Add to an event'}</span><select class="field" id="f-event"><option value="">${e ? 'Not in an event' : 'Add to an event'}</option>${db.events.map(x => `<option value="${esc(x.id)}" ${x.id === e?.id ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}<option value="+">New event</option></select></label>` : ''}</div>` + Object.keys(KIND).map(k => `<div class="fact"><h3>${KIND[k][0]}</h3>${from(k) ? `<div class="opt"><b>${esc(from(k))}</b><span class="frm">From the event</span></div>` : ''}${opts(cur, k).map(d => { const on = d.votes.includes(me.id); return `<div class="opt"><b>${esc(d.value)}</b>${d.confirmed ? `<span class="ok" title="Confirmed by a keeper">${ic(I.check, 16, 3)}<span class="vh">Confirmed</span></span>` : ''}<span class="stack">${d.votes.slice(0, 4).map(v => av(mem(v), 's')).join('')}</span><button class="vote" data-act="vote" data-id="${esc(d.id)}" aria-pressed="${on}">${on ? 'You agree' : 'Agree'}</button>${keeper() ? `<button class="ico" data-act="confirm" data-id="${esc(d.id)}" aria-pressed="${d.confirmed}" aria-label="${d.confirmed ? 'Remove confirmation from' : 'Confirm'} ${esc(d.value)}" title="${d.confirmed ? 'Remove confirmation' : 'Confirm this answer'}">${ic(I.check, 18, 2.6)}</button>` : ''}${mine(d.by) ? `<button class="ico" data-act="undetail" data-id="${esc(d.id)}" aria-label="Remove ${esc(d.value)}" title="Remove">${ic(I.x, 16)}</button>` : ''}</div>` }).join('')}
  <form class="add" data-form="detail" data-clip="${esc(cur.id)}" data-kind="${k}"><input class="field" name="v" id="add-${k}" list="l-${k}" maxlength="120" aria-label="${KIND[k][1]}" placeholder="${KIND[k][1]}" autocomplete="off"><datalist id="l-${k}">${all(k).map(x => `<option value="${esc(x)}">`).join('')}</datalist><button class="btn sec">Add</button></form></div>`).join('');
}
function drawNotes() {
  const ns = [...cur.notes].sort((a, b) => (a.at ?? 1e9) - (b.at ?? 1e9) || a.createdAt - b.createdAt);
  $('#notes').innerHTML = ns.map(x => `<article class="note">${av(mem(x.by))}<div class="who"><b>${esc(mem(x.by).name)}</b>${x.at != null ? `<button class="at" data-act="jump" data-t="${+x.at}">At ${mmss(x.at)}</button>` : ''}<span>${ago(x.createdAt)}</span></div>${mine(x.by) ? `<button class="ico" style="width:36px;height:36px;color:var(--soft)" data-act="unnote" data-id="${esc(x.id)}" aria-label="Delete this memory" title="Delete">${ic(I.x, 16)}</button>` : ''}<div class="bd">${x.body ? `<p>${esc(x.body)}</p>` : ''}${x.audio ? `<audio controls preload="metadata" src="${esc(x.audio)}"></audio>` : ''}</div></article>`).join('') || '<p style="color:var(--soft)">No stories yet. Yours can be the first.</p>';
  $('#marks').innerHTML = ns.filter(x => x.at != null).map(x => `<button class="mk" style="left:${Math.min(100, x.at / (cur.duration || 1) * 100)}%" data-act="jump" data-t="${+x.at}" aria-label="${esc(mem(x.by).name)} at ${mmss(x.at)}" title="${esc(mem(x.by).name)}"></button>`).join('');
}
const redraw = () => { if (view === 'clip') { cur = clip(cur.id); const e = document.activeElement, id = e?.id; drawHead(); drawFacts(); drawNotes(); if (id && !e.isConnected) document.getElementById(id)?.focus() } else if (view === 'library') { drawAsk(); drawGrid() } else if (view === 'family') family(); else if (view === 'event') eventPage(evId); else if (view === 'know') know() };
async function record() {
  const b = $('#rec'); if (rec) return rec.stop();
  let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch (e) { return toast('The microphone is not available here. You can type it instead.') }
  const parts = [], r = rec = new MediaRecorder(s), v = $('#v'), t0 = Date.now(); v?.pause();
  const tick = setInterval(() => { if (rec && b.isConnected) b.lastChild.textContent = 'Stop, ' + mmss((Date.now() - t0) / 1000); else if (r.state === 'recording') r.stop() }, 250);
  r.ondataavailable = e => parts.push(e.data);
  r.onstop = () => { clearInterval(tick); rec = null; s.getTracks().forEach(t => t.stop()); if (!b.isConnected) return; voice = new Blob(parts, { type: r.mimeType }); b.className = 'btn sec'; b.innerHTML = ic(I.mic) + 'Record again'; $('#voice').innerHTML = `<audio controls src="${URL.createObjectURL(voice)}"></audio>` };
  r.start(); b.className = 'btn rec'; b.innerHTML = '<span>Stop, 0:00</span>';
}

/* ---------- family ---------- */
function family() {
  const count = id => db.clips.reduce((a, c) => a + c.notes.filter(x => x.by === id).length + c.details.filter(d => d.votes.includes(id)).length, 0);
  app.innerHTML = `<header class="top">${bar()}</header><div class="stripes"></div><main class="wrap fam"><section><h1>The family</h1><p class="lead">Everyone here can watch, add clips and tell the stories. Keepers can also confirm answers, hide clips and invite people.</p>
  ${db.members.filter(m => !m.blocked).map(m => `<div class="mem">${av(m)}<div><b>${esc(m.name)}</b><span>${n(count(m.id), 'contribution')}${keeper() ? ', ' + esc(m.email) : ''}</span></div><span class="role">${m.role === 'keeper' ? 'Keeper' : ''}</span>${keeper() && m.id !== me.id ? `<button class="btn sec" data-act="block" data-id="${esc(m.id)}">Remove</button>` : ''}</div>`).join('')}
  ${db.invites.map(i => `<div class="mem"><span class="av" style="background:var(--fill);color:var(--soft)">${esc(i.email[0].toUpperCase())}</span><div><b>${esc(i.email)}</b><span>Invited, hasn't signed in yet</span></div>${keeper() ? `<button class="btn sec" data-act="uninvite" data-id="${esc(i.email)}">Cancel</button>` : ''}</div>`).join('')}${keeper() && db.members.some(m => m.blocked) ? `<h2 style="margin-top:34px">Removed</h2>${db.members.filter(m => m.blocked).map(m => `<div class="mem">${av(m)}<div><b>${esc(m.name)}</b><span>${esc(m.email)}</span></div><button class="btn sec" data-act="unblock" data-id="${esc(m.id)}">Let back in</button></div>`).join('')}` : ''}</section>
  ${keeper() ? `<div class="side"><fieldset class="invite seg2"><legend class="vh">Who can join</legend><h2 style="margin:0">Who can join</h2><label><input type="radio" name="join" value="open" ${db.openJoin ? 'checked' : ''}><span><b>Anyone who signs in</b>No invitation needed. Whoever has the address can watch and add clips.</span></label><label><input type="radio" name="join" value="closed" ${db.openJoin ? '' : 'checked'}><span><b>Only people I invite</b>People already in stay in until you remove them.</span></label></fieldset>
  <form class="invite" data-form="invite"><h2 style="margin:0">Invite someone</h2><p>${db.openJoin ? `Right now anyone can sign in at <b>${esc(cfg.domain)}</b>, so you only need this to make someone a keeper before they join.` : `Only addresses on this list can get in. Once you've added someone, tell them to sign in at <b>${esc(cfg.domain)}</b>.`}</p><label class="lab">Their email<input class="field" type="email" name="email" id="inv" required placeholder="name@example.com" autocomplete="off"></label><label class="lab">What they can do<select class="field" name="role" id="inv-role"><option value="family">Family: watch, add and comment</option><option value="keeper">Keeper: everything</option></select></label><button class="btn yel">Add to the list</button></form></div>` : ''}</main>`;
}

/* ---------- adding clips ---------- */
// Each file is checked for separate clips. One clip gets a short form; a tape gets the review screen.
let ups = [], busy = false, awake;
const clean = f => f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 120) || 'Untitled';
const evNamed = t => t && db.events.find(e => e.title.toLowerCase() === t.trim().toLowerCase());
const stayAwake = async on => { try { if (on) awake = await navigator.wakeLock?.request('screen'); else { await awake?.release(); awake = null } } catch (e) {} };
function tidyUps() { ups.forEach(u => { u.stop?.abort(); u.thumbs?.forEach(t => URL.revokeObjectURL(t.url)); if (u.url) URL.revokeObjectURL(u.url) }); ups = [] }
function uploadDlg() {
  ups = []; sentTo = []; busy = false; dlg.className = '';
  dlg.innerHTML = `<form class="dl" data-form="upload" novalidate><header><h2 id="dlg-title">Add clips</h2><button type="button" class="ico" data-act="close" aria-label="Close">${ic(I.x)}</button></header>
  <label class="drop" id="drop">${ic(I.up, 38)}<b>Drop video files here</b><span>or choose them from your device. A whole tape is fine: it will be split into clips for you to check. MP4 works best.</span><input class="vh" type="file" id="file" accept="video/*" multiple></label><div id="ups" style="display:grid;gap:18px"></div>
  <datalist id="l-events">${db.events.map(e => `<option value="${esc(e.title)}">`).join('')}</datalist>
  <fieldset class="seg" id="vis" hidden><legend>Who can see these</legend><label><input type="radio" name="status" value="hidden" checked>Just keepers and me<span>Review first, share later</span></label><label><input type="radio" name="status" value="shared">The whole family<span>They appear right away</span></label></fieldset>
  <footer id="uf" hidden><p class="say2" id="total" aria-live="polite" style="margin-right:auto"></p><button type="button" class="btn sec" data-act="close">Cancel</button><button class="btn pri" id="ugo">Add to the archive</button></footer></form>`;
  dlg.showModal();
}
const still = file => new Promise((ok, no) => {
  const v = document.createElement('video'), t = setTimeout(() => no(new Error('slow')), 15000); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
  v.onerror = () => { clearTimeout(t); no(new Error('unreadable')) }; v.onloadeddata = () => v.currentTime = Math.min(3, (isFinite(v.duration) ? v.duration : 2) * .2) + .01;
  v.onseeked = () => { clearTimeout(t); const c = document.createElement('canvas'), s = Math.min(1, 960 / v.videoWidth); c.width = v.videoWidth * s; c.height = v.videoHeight * s; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob(b => { ok({ poster: b, duration: isFinite(v.duration) ? v.duration : 0 }); URL.revokeObjectURL(v.src) }, 'image/jpeg', .85) };
});
const box = u => document.getElementById(u.k), upOf = el => ups.find(u => u.k === el.closest('[data-u]')?.dataset.u);
const kept = u => u.pieces ? u.pieces.filter(p => !p.off && !p.sent) : [u];
function footer() { const k = ups.reduce((a, u) => a + kept(u).length, 0), wait = ups.some(u => u.stop); $('#uf').hidden = $('#vis').hidden = !ups.length; const go = $('#ugo'); if (!busy) { go.disabled = wait || !k; go.textContent = wait ? 'Checking the video' : k > 1 ? `Add ${k} clips` : 'Add to the archive' } dlg.classList.toggle('wide', ups.some(u => u.pieces)) }
async function addFiles(files) {
  const added = [];
  for (const file of files) {
    const u = { file, k: 'u' + Math.random().toString(36).slice(2, 8), name: clean(file) };
    $('#ups').insertAdjacentHTML('beforeend', `<div class="up" id="${u.k}" data-u="${u.k}"><div class="th"></div><div class="f"><label class="lab">Title<input class="field" name="title" maxlength="140" value="${esc(u.name)}"></label><label class="lab" style="grid-column:1/-1">Event<input class="field" name="event" maxlength="140" list="l-events" placeholder="Christmas 1994, if it belongs to one" autocomplete="off"></label><label class="lab">When<input class="field" name="when" maxlength="120" placeholder="Summer 1991"></label><label class="lab">Where<input class="field" name="where" maxlength="120" placeholder="If you know"></label><label class="lab" style="grid-column:1/-1">Which tape<input class="field" name="tape" maxlength="80" placeholder="What the label says"></label><div class="prog" hidden><i></i></div><p class="say2" aria-live="polite"></p></div></div>`);
    const el = box(u); $('#drop').classList.add('small');
    try { Object.assign(u, await still(file)); $('.th', el).innerHTML = `<img alt="" src="${URL.createObjectURL(u.poster)}">`; u.stop = new AbortController(); ups.push(u); added.push(u) }
    catch (e) { $('.f', el).innerHTML = `<p class="bad">${esc(file.name)} can't be played in this browser. Convert it to MP4 (H.264) and add it again.</p>` }
    footer();
  }
  for (const u of added) await look(u);
}
// Looks through one file for separate clips.
async function look(u) {
  const el = box(u), p = $('.prog', el), say = $('.say2', el); if (!el || !u.stop) return; p.hidden = false; const t0 = Date.now(); stayAwake(true);
  say.innerHTML = '<span>Looking for separate clips</span> <button type="button" class="lnk" data-act="onelook">Skip, it\'s one clip</button>'; const words = $('span', say);
  try {
    u.scan = await scanTape(u.file, x => { $('i', p).style.width = x * 100 + '%'; const left = (Date.now() - t0) / x * (1 - x) / 1000; if (Date.now() - t0 > 4000) { const t = `Looking for separate clips, ${left > 90 ? `about ${Math.round(left / 60)} minutes` : left > 50 ? 'about a minute' : 'less than a minute'} left`; if (words.textContent !== t) words.textContent = t } }, u.stop.signal);
    if (!u.duration) u.duration = u.scan.seconds;
    u.thumbs = u.scan.thumbs.map(t => ({ t: t.t, url: URL.createObjectURL(t.blob) })); u.stop = null; if (!dlg.open || !ups.includes(u)) return;
    p.hidden = true; const found = findPieces(u.scan, 1);
    if (found.filter(x => !x.blank).length > 1 || found.some(x => x.blank)) openTape(u, found);
    else say.innerHTML = 'This looks like one clip. <button type="button" class="lnk" data-act="splitit">Split it myself</button>';
  } catch (e) { u.stop = null; if (!el.isConnected) return; p.hidden = true; if (e.name !== 'AbortError') { console.warn(e); say.textContent = "This browser couldn't check it for separate clips, so it will be added as one." } else say.textContent = '' }
  finally { if (!ups.some(x => x.stop)) stayAwake(false); if (dlg.open) footer() }
}

/* ---------- the review screen for a tape ---------- */
function openTape(u, pieces) {
  const el = box(u), v = k => $(`[name=${k}]`, el)?.value.trim() || ''; u.level = 1; u.past = []; u.tape = v('tape'); u.name = v('title') || u.name; u.url = URL.createObjectURL(u.file); u.sel = 0;
  Object.assign(pieces.find(p => p.group) || pieces[0], { event: v('event'), when: v('when'), where: v('where') }); u.pieces = pieces; u.sel = Math.max(0, pieces.findIndex(p => !p.off));
  el.outerHTML = `<section class="tape" id="${u.k}" data-u="${u.k}"><div class="thead"><div><h3>${esc(u.name)}</h3><p class="cnt" aria-live="polite"></p></div><label class="lab">How finely to split<select class="field" name="level"><option value="0">Fewer clips</option><option value="1" selected>Balanced</option><option value="2">More clips</option></select></label><label class="lab">Which tape<input class="field" name="tape" maxlength="80" value="${esc(u.tape)}" placeholder="What the label says"></label></div>
  <div class="work"><div class="look"><video src="${u.url}" playsinline preload="auto"></video><div class="scrub"><input type="range" min="0" step="0.05" aria-label="Position in this clip"><div class="ticks"></div></div><div class="lrow"><button type="button" class="ico" data-act="pcplay" aria-label="Play">${ic(I.play, 22)}</button><span class="lt"></span><button type="button" class="btn sec" data-act="pcsplit">${ic(I.cut)}Split here</button></div><p class="hint"></p></div><ol class="pcs"></ol></div></section>`;
  const b = box(u), vid = $('video', b), rg = $('.scrub input', b), now = () => u.pieces[u.sel];
  vid.ontimeupdate = () => { const p = now(); if (!p || !vid.isConnected) return; if (vid.currentTime >= p.b - .03 && !vid.paused) { vid.pause(); vid.currentTime = Math.max(p.a, p.b - .05) } if (document.activeElement !== rg || !vid.paused) rg.value = vid.currentTime - p.a; $('.lt', b).textContent = `${mmss(Math.max(0, vid.currentTime - p.a))} / ${mmss(p.b - p.a)}` };
  vid.onplay = vid.onpause = () => { const k = $('[data-act=pcplay]', b); if (k) { k.innerHTML = ic(vid.paused ? I.play : I.pause, 22); k.setAttribute('aria-label', vid.paused ? 'Play' : 'Pause') } };
  rg.oninput = () => { vid.pause(); vid.currentTime = now().a + +rg.value };
  vid.onloadedmetadata = () => pick(u, u.sel); drawPieces(u); footer();
}
const film = (u, p) => { const ts = u.thumbs.filter(t => t.t >= p.a - .2 && t.t < p.b), k = Math.min(4, Math.max(1, ts.length)); return Array.from({ length: k }, (_, i) => ts[Math.floor((i + .5) / k * ts.length)] || u.thumbs.findLast?.(t => t.t <= p.a) || u.thumbs[0]).map(t => `<img src="${t.url}" alt="">`).join('') };
// Clips nobody has named yet are numbered within their event, or within the tape.
function autoNames(u) { const seen = {}; let g; for (const p of u.pieces) { if (p.group) g = p; if (p.off) continue; const base = g?.event?.trim() || u.name; seen[base] = (seen[base] || 0) + 1; p.auto = `${base}, part ${seen[base]}`; p.g = g } }
function drawPieces(u, focus) {
  const b = box(u), list = $('.pcs', b), at = list.scrollTop; autoNames(u); let live = -1, any = false;
  list.innerHTML = u.pieces.map((p, i) => {
    if (p.sent) return '';
    const len = p.b - p.a, first = !any, joins = !p.off && live >= 0 && !u.pieces.slice(live + 1, i).length; if (!p.off) { live = i; any = true } else live = -1;
    const old = p.group && evNamed(p.event), head = p.group && !p.off ? `<div class="grp ${old ? 'old' : ''}" data-i="${i}"><label class="lab">Event<input class="field" name="ev" maxlength="140" list="l-events" value="${esc(p.event)}" placeholder="Christmas 1994" autocomplete="off"></label><label class="lab nw">When<input class="field" name="evwhen" maxlength="120" value="${esc(p.when)}" placeholder="Summer 1991"></label><label class="lab nw">Where<input class="field" name="evwhere" maxlength="120" value="${esc(p.where)}" placeholder="If you know"></label><p class="oldn">${old ? `These join ${esc(old.title)}, which already has ${n(inEvent(old).length, 'clip')}.` : ''}</p></div>` : '';
    if (p.off) return `<li class="pc off" data-i="${i}"><span>${p.blank ? 'Blank tape' : 'Left out'}, ${mmss(len)}</span><button type="button" class="lnk" data-act="pcoff">Keep it</button></li>`;
    return `<li class="pc ${i === u.sel ? 'on' : ''}" data-i="${i}">${head}<button type="button" class="film" data-act="pcpick" aria-label="Watch ${esc(p.title || p.auto)}">${film(u, p)}<span class="dur">${mmss(len)}</span></button><div class="pcf"><input class="field" name="pctitle" maxlength="140" value="${esc(p.title)}" placeholder="${esc(p.auto)}" aria-label="Title">
    <div class="pcb">${joins ? '<button type="button" class="lnk" data-act="pcjoin">Join to the one above</button>' : ''}<button type="button" class="lnk" data-act="pcoff">Leave out</button>${first ? '' : p.group ? '<button type="button" class="lnk" data-act="pcgroup">Same event as above</button>' : '<button type="button" class="lnk" data-act="pcgroup">New event from here</button>'}</div>${p.bad ? `<p class="bad">This one didn't upload: ${esc(p.bad)}.</p>` : ''}</div></li>`;
  }).join('');
  list.scrollTop = at; const k = kept(u), groups = new Set(k.map(p => p.g?.event?.trim().toLowerCase()).filter(Boolean)).size;
  $('.cnt', b).innerHTML = `${mmss(u.scan.seconds)} of tape, <b>${n(k.length, 'clip')}</b>${groups ? ` in ${n(groups, 'event')}` : ''}${u.past.length ? ' <button type="button" class="lnk" data-act="pcundo">Undo</button>' : ''}`;
  footer(); if (focus != null) $(`.pc[data-i="${focus}"] .film`, b)?.focus({ preventScroll: true });
}
function pick(u, i, go) {
  const b = box(u), p = u.pieces[i], v = $('video', b), rg = $('.scrub input', b); if (!p) return; u.sel = i; $$('.pc', b).forEach(x => x.classList.toggle('on', +x.dataset.i === i));
  rg.max = p.b - p.a; rg.value = 0; v.currentTime = p.a + .02; $('.ticks', b).innerHTML = p.marks.map(m => `<button type="button" class="mk" data-act="pcmark" data-t="${m}" style="left:${(m - p.a) / (p.b - p.a) * 100}%" aria-label="Possible break at ${mmss(m - p.a)}" title="Possible break"></button>`).join('');
  $('.hint', b).textContent = p.marks.length ? `The yellow ${p.marks.length > 1 ? 'dots are places' : 'dot is a place'} the camera may have stopped. Choose one, then Split here.` : 'To split this clip, move to the spot and choose Split here.'; if (go) v.play().catch(() => {});
}
// Every change can be undone. Titles and events stay with their clips.
const change = (u, fn, sel) => { u.past.push([structuredClone(u.pieces.map(({ g, ...p }) => p)), u.sel, u.level]); fn(u.pieces); const i = Math.min(sel ?? u.sel, u.pieces.length - 1); drawPieces(u); pick(u, u.pieces[i].off ? Math.max(0, u.pieces.findIndex(p => !p.off)) : i) };
const pcAt = b => { const u = upOf(b); return [u, +b.closest('[data-i]')?.dataset.i] };
const A2 = {
  onelook(b) { upOf(b).stop?.abort() },
  splitit(b) { const u = upOf(b); openTape(u, findPieces(u.scan, 1)) },
  pcpick(b) { const [u, i] = pcAt(b); pick(u, i, true) },
  pcplay(b) { const u = upOf(b), v = $('video', box(u)), p = u.pieces[u.sel]; if (!v.paused) return v.pause(); if (v.currentTime < p.a || v.currentTime >= p.b - .1) v.currentTime = p.a + .02; v.play().catch(() => {}) },
  pcmark(b) { const u = upOf(b), v = $('video', box(u)); v.pause(); v.currentTime = +b.dataset.t; $('[data-act=pcsplit]', box(u)).focus() },
  pcsplit(b) {
    const u = upOf(b), p = u.pieces[u.sel], v = $('video', box(u)); let t = v.currentTime; const near = p.marks.find(m => Math.abs(m - t) < .15); if (near) t = near;
    if (t - p.a < .5 || p.b - t < .5) return toast('Move further into the clip first, then split it.');
    change(u, ps => ps.splice(u.sel, 1, { ...p, b: t, marks: p.marks.filter(m => m < t - .1) }, { a: t, b: p.b, marks: p.marks.filter(m => m > t + .1) }), u.sel + 1); toast('Split in two')
  },
  pcjoin(b) { const [u, i] = pcAt(b); change(u, ps => { const [p] = ps.splice(i, 1), q = ps[i - 1]; q.marks = [...q.marks, p.a, ...p.marks]; q.b = p.b; q.title ||= p.title }, i - 1) },
  pcoff(b) { const [u, i] = pcAt(b); change(u, ps => { const p = ps[i]; p.off = !p.off; const nx = ps.slice(i + 1).find(x => !x.off || x.group); if (p.off && p.group && nx && !nx.group) { nx.group = true; nx.event = p.event; nx.when = p.when; nx.where = p.where; p.group = false } }, i) },
  pcgroup(b) { const [u, i] = pcAt(b); change(u, ps => { ps[i].group = !ps[i].group; if (!ps[i].group) ps[i].event = ps[i].when = ps[i].where = '' }); $(`.pc[data-i="${i}"] [name=ev]`, box(u))?.focus() },
  pcundo(b) { const u = upOf(b), [ps, sel, level] = u.past.pop(); u.pieces = ps; u.level = level; $('[name=level]', box(u)).value = level; drawPieces(u); pick(u, sel) }
};
function onType(t) { const u = t.closest?.('.tape') && upOf(t); if (!u) return; const p = u.pieces[+t.closest('[data-i]')?.dataset.i]; if (t.name === 'tape') u.tape = t.value; if (!p) return;
  if (t.name === 'pctitle') p.title = t.value; if (t.name === 'evwhen') p.when = t.value; if (t.name === 'evwhere') p.where = t.value;
  if (t.name === 'ev') { p.event = t.value; const old = evNamed(t.value), g = t.closest('.grp'); g.classList.toggle('old', !!old); $('.oldn', g).textContent = old ? `These join ${old.title}, which already has ${n(inEvent(old).length, 'clip')}.` : ''; autoNames(u); $$('.pc[data-i]', box(u)).forEach(x => { const i = $('[name=pctitle]', x); if (i) i.placeholder = u.pieces[+x.dataset.i].auto }) } }
function onChange(t) {
  if (t.name === 'join') { const on = t.value === 'open'; run(() => store.setOpen(on), on ? 'Anyone who signs in can join' : 'Only people you invite can join').then(() => { redraw(); $(`[name=join][value=${db.openJoin ? 'open' : 'closed'}]`)?.focus() }) }
  if (t.name === 'level') { const u = upOf(t), old = u.pieces; u.past.push([structuredClone(old.map(({ g, ...p }) => p)), u.sel, u.level]); u.level = +t.value; u.pieces = findPieces(u.scan, u.level); for (const o of old) { const p = u.pieces.find(p => Math.abs(p.a - o.a) < .5); if (p) { p.title = o.title; if (o.group && !p.blank) Object.assign(p, { group: true, event: o.event, when: o.when, where: o.where }) } } drawPieces(u); pick(u, Math.max(0, u.pieces.findIndex(p => !p.off))) }
  if (t.id === 'f-event') { const c = cur; if (t.value === '+') { t.value = c.eventId || ''; return eventDlg(null, [c.id]) } run(() => store.setEvent([c.id], t.value || null), t.value ? 'Added to the event' : 'Taken out of the event').then(ok => { if (ok && view === 'clip') { clipPage(c.id); $('#f-event')?.focus() } }) }
}
const why = e => /\b413\b|size exceeded/i.test(e.message) ? 'the file is too big for our storage' : /^tus|fetch|network/i.test(e.message) ? 'the connection dropped partway' : e.message;
// Finds the event by name, or makes it. New events take the date and place typed next to them.
async function eventFor(title, held, place) { title = title?.trim(); if (!title) return null; const old = evNamed(title); if (old) return old; const e = { title, held: held || '', place: place || '' }; e.id = await store.addEvent({ ...e }); e.by = me.id; db.events.push(e); return e }
let sentTo = [];
async function sendOne(job, bar) {
  const { u, piece } = job; let file = u.file, poster = u.poster, from = 0;
  const e = await eventFor(job.event, job.when, job.where), own = (v, x) => v && v !== x ? v : '';
  if (piece || !store.demo) { bar(0, piece ? 'Cutting the clip' : 'Checking the video'); let slow; const t0 = Date.now(); file = await shrinkVideo(u.file, cfg.maxMB, x => { slow ||= Date.now() - t0 > 1500; if (slow) bar(x * .6, piece ? 'Cutting the clip. Keep this tab open.' : 'Making the video smaller. Keep this tab open.') }, piece); if (slow) from = .6 }
  if (piece) poster = await pictureAt(u.file, piece.a + Math.min(3, (piece.b - piece.a) * .2));
  const id = await store.upload({ file, poster, duration: piece ? piece.b - piece.a : u.duration, title: job.title.slice(0, 140) || 'Untitled clip', when: own(job.when, e?.held), where: own(job.where, e?.place), tape: job.tape, status: job.status, eventId: e?.id }, x => bar(from + x * (1 - from), 'Uploading')); sentTo.push(e?.id); return id;
}
async function doUpload(form) {
  if (busy || ups.some(u => u.stop)) return; busy = true; const go = $('#ugo'), status = form.elements.status.value; go.disabled = true; go.textContent = 'Uploading'; stayAwake(true); let last, count = 0, k = 0;
  const total = ups.reduce((a, u) => a + kept(u).length, 0), say = $('#total');
  for (const u of [...ups]) {
    const el = box(u);
    if (!u.pieces) {
      const val = k => $(`[name=${k}]`, el).value.trim(), p = $('.prog', el), line = $('.say2', el); p.hidden = false; $('.bad', el)?.remove(); $$('input', el).forEach(i => i.disabled = true); k++;
      try { last = await sendOne({ u, title: val('title'), event: val('event'), when: val('when'), where: val('where'), tape: val('tape'), status }, (x, t) => { $('i', p).style.width = x * 100 + '%'; if (line.textContent !== t) line.textContent = t }); ups.splice(ups.indexOf(u), 1); el.remove(); count++ }
      catch (e) { console.error(e); p.hidden = true; line.textContent = ''; $$('input', el).forEach(i => i.disabled = false); p.insertAdjacentHTML('beforebegin', `<p class="bad">This one didn't upload: ${esc(why(e))}.</p>`) }
      continue;
    }
    // A tape: one clip at a time. The page is locked while it runs, and anything that fails stays here to try again.
    autoNames(u); $('video', el).pause(); $$('input,select,button', el).forEach(i => i.disabled = true);
    for (const p of kept(u)) {
      k++; const li = $(`.pc[data-i="${u.pieces.indexOf(p)}"]`, el), f = $('.film', li); f.insertAdjacentHTML('beforeend', '<span class="prog"><i></i></span>'); li.scrollIntoView({ block: 'nearest' }); const before = u.pieces[u.pieces.indexOf(p) - 1], joinsEvent = evNamed(p.g?.event) && !p.g.made;
      try {
        last = await sendOne({ u, piece: { a: p.a, b: p.b, clean: !!before && before.off && !before.blank }, title: p.title?.trim() || p.auto, event: p.g?.event, when: joinsEvent ? '' : p.g?.when?.trim(), where: joinsEvent ? '' : p.g?.where?.trim(), tape: u.tape.trim(), status }, (x, t) => { $('.prog i', li).style.width = x * 100 + '%'; const m = `Clip ${k} of ${total}. ${t}`; if (say.textContent !== m) say.textContent = m });
        if (p.g) p.g.made = true; p.sent = true; p.bad = ''; count++; li.classList.add('sent'); $('.prog', li).remove(); f.insertAdjacentHTML('beforeend', `<span class="tick">${ic(I.check, 22, 3)}</span>`) }
      catch (e) { console.error(e); p.bad = why(e); $('.prog', li)?.remove() }
    }
    if (kept(u).length) { $$('input,select,button', el).forEach(i => i.disabled = false); u.past = []; drawPieces(u); pick(u, u.pieces.findIndex(p => !p.off && !p.sent)) } else { ups.splice(ups.indexOf(u), 1); $('video', el).removeAttribute('src'); el.remove(); URL.revokeObjectURL(u.url); u.thumbs.forEach(t => URL.revokeObjectURL(t.url)) }
  }
  busy = false; stayAwake(false); say.textContent = ''; await refresh().catch(e => console.error(e)); if (ups.length) { footer(); $('#ugo').textContent = 'Try again'; return }
  dlg.close(); toast(count === 1 ? 'Clip added' : count + ' clips added'); const to = new Set(sentTo); go2(count === 1 ? 'clip-' + last : to.size === 1 && [...to][0] ? 'event-' + [...to][0] : 'library');
}
const go2 = h => { if (location.hash.slice(1) === h) route(); else location.hash = h };
function ask(title, text, label, fn) {
  dlg.innerHTML = `<div class="dl"><h2 id="dlg-title">${esc(title)}</h2><p>${esc(text)}</p><footer><button class="btn sec" data-act="close" autofocus>Keep it</button><button class="btn pri" id="yes" style="background:#c4281f">${esc(label)}</button></footer></div>`; dlg.showModal(); $('#yes').onclick = async () => { dlg.close(); await fn() };
}

/* ---------- events ---------- */
let evId;
function eventPage(id) {
  const e = db.events.find(x => x.id === id); if (!e) { location.hash = 'library'; return } evId = id; view = 'event';
  const cs = inEvent(e), who = [...new Set(cs.flatMap(c => opts(c, 'who').map(d => d.value)))], cover = clip(e.coverId) || cs[0], secs = cs.reduce((a, c) => a + +c.duration, 0), hidden = cs.filter(c => c.status === 'hidden' && mine(c.by));
  app.innerHTML = `<header class="top">${bar()}<div class="wrap evhead">${cover ? `<img class="evcov" src="${esc(cover.poster)}" alt="">` : ''}<div><a class="back" href="#library">${ic(I.back)}The lineup</a><h1>${esc(e.title)}</h1><p class="sub">${esc([e.held, e.place].filter(Boolean).join(' · '))}</p>${who.length ? `<p class="sub">With ${esc(who.join(', ').replace(/, ([^,]+)$/, ' and $1'))}</p>` : ''}
  <div class="btns">${cs.some(c => c.status === 'shared') ? `<a class="btn yel" href="#watch-e:${esc(e.id)}">${ic(I.play)}Watch it all, ${mmss(secs)}</a>` : ''}${cs.length ? `<button class="btn glass" data-act="saveevent">${ic(I.save)}Download</button>` : ''}${mine(e.by) ? `<button class="ico glass" data-act="editevent" aria-label="Edit event" title="Edit event">${ic(I.edit)}</button><button class="ico glass" data-act="delevent" aria-label="Delete event" title="Delete event">${ic(I.bin)}</button>` : ''}</div>
  ${hidden.length ? `<p class="sub">${n(hidden.length, 'clip')} here ${hidden.length === 1 ? 'is' : 'are'} hidden from the family. <button class="lnk" data-act="shareevent">Share ${hidden.length === 1 ? 'it' : 'them all'}</button></p>` : ''}<p class="sub" id="saving" aria-live="polite"></p></div></div></header><div class="stripes"></div>
  <main class="wrap">${cs.length ? `<div class="grid" style="padding-block:32px 60px">${cs.map(card).join('')}</div>` : `<div class="none"><h3>No clips here yet</h3><p>Edit the event to pick some, or choose it when you add clips.</p>${mine(e.by) ? '<button class="btn sec" data-act="editevent">Pick clips</button>' : ''}</div>`}</main>`;
}
function eventDlg(e, picked = []) {
  const cs = lineup().filter(c => mine(c.by) && (!c.eventId || c.eventId === e?.id || picked.includes(c.id))), on = c => picked.includes(c.id) || (e && c.eventId === e.id);
  dlg.className = 'mid'; dlg.innerHTML = `<form class="dl" data-form="event" data-id="${esc(e?.id || '')}"><header><h2 id="dlg-title">${e ? 'Edit event' : 'New event'}</h2><button type="button" class="ico" data-act="close" aria-label="Close">${ic(I.x)}</button></header>
  <label class="lab">Name<input class="field" name="title" maxlength="140" required value="${esc(e?.title)}" placeholder="Christmas 1994"></label><div class="two"><label class="lab">When<input class="field" name="held" maxlength="120" value="${esc(e?.held)}" placeholder="Summer 1991"></label><label class="lab">Where<input class="field" name="place" maxlength="120" value="${esc(e?.place)}" placeholder="If you know"></label></div>
  ${cs.length ? `<fieldset class="pickset"><legend>Clips in this event</legend>${cs.map(c => `<label><input type="checkbox" name="c" value="${esc(c.id)}" ${on(c) ? 'checked' : ''}><img src="${esc(c.poster)}" alt="" loading="lazy"><span>${esc(c.title)}</span></label>`).join('')}</fieldset>` : ''}
  <footer><button type="button" class="btn sec" data-act="close">Cancel</button><button class="btn pri">${e ? 'Save' : 'Create event'}</button></footer></form>`; dlg.showModal(); $('[name=title]', dlg).focus();
}
async function saveEvent(f) {
  const id = f.dataset.id, x = f.elements, v = { title: x.title.value.trim(), held: x.held.value.trim(), place: x.place.value.trim() }; if (!v.title) return x.title.focus();
  const same = evNamed(v.title); if (same && same.id !== id) return toast('There is already an event with that name.');
  const on = $$('[name=c]:checked', f).map(i => i.value), off = $$('[name=c]:not(:checked)', f).map(i => i.value).filter(i => id && clip(i).eventId === id); let to = id;
  if (await run(async () => { if (id) await store.updateEvent(id, v); else to = await store.addEvent(v); await store.setEvent(on.filter(i => clip(i).eventId !== to), to); await store.setEvent(off, null) }, id ? 'Event saved' : 'Event created')) { dlg.close(); go2('event-' + to) }
}

/* ---------- downloads ---------- */
const nameOf = c => [year(c), c.title].filter(Boolean).join(' ');
const wait = ms => new Promise(r => setTimeout(r, ms));
function fetchFile(url, name) { const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove() }
// Everything the family wrote, in a plain text file to keep next to the videos.
const story = (e, cs) => [e.title, [e.held, e.place].filter(Boolean).join(', '), '', ...cs.flatMap((c, i) => [`${i + 1}. ${c.title} (${mmss(c.duration)})`, ...['when', 'where', 'who'].map(k => k === 'who' ? opts(c, 'who').map(d => d.value).join(', ') : has(c, k)).filter(Boolean).map(x => '   ' + x), ...c.notes.filter(x => x.body).map(x => `   ${mem(x.by).name}${x.at != null ? ' at ' + mmss(x.at) : ''}: ${x.body.replace(/\n+/g, ' ')}`), ''])].join('\r\n');
const A3 = {
  async saveclip() { const c = cur; try { const x = (await store.save([{ id: c.id, name: nameOf(c) }]))[c.id]; fetchFile(x.url, x.name); toast('Downloading') } catch (e) { console.error(e); toast('That did not download. Please try again.') } },
  async saveevent(b) {
    const e = db.events.find(x => x.id === evId), cs = inEvent(e), say = t => { const s = $('#saving'); if (s) s.textContent = t }; let dir;
    if (window.showDirectoryPicker) { try { dir = await showDirectoryPicker({ mode: 'readwrite', id: 'kbtv' }) } catch (x) { if (x.name === 'AbortError') return } }
    b.disabled = true;
    try {
      const safe = t => t.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100), links = await store.save(cs.map((c, i) => ({ id: c.id, name: `${String(i + 1).padStart(2, '0')} ${c.title}` }))), notes = new Blob([story(e, cs)], { type: 'text/plain' });
      if (dir) {
        const into = await dir.getDirectoryHandle(safe(e.title) || 'Event', { create: true }), put = async (name, body) => { const w = await (await into.getFileHandle(safe(name), { create: true })).createWritable(); body.pipeTo ? await body.pipeTo(w) : (await w.write(body), await w.close()) };
        for (const [i, c] of cs.entries()) { say(`Saving ${i + 1} of ${cs.length}. Keep this tab open.`); const x = links[c.id], r = await fetch(x.url); if (!r.ok) throw new Error('fetch ' + r.status); await put(x.name, r.body) }
        await put('About these clips.txt', notes); say(`Saved ${n(cs.length, 'clip')} to the folder ${safe(e.title)}.`);
      } else {
        // Other browsers save each file to the usual downloads place.
        for (const [i, c] of cs.entries()) { say(`Starting download ${i + 1} of ${cs.length}. Your browser may ask to allow several.`); const x = links[c.id], f = document.createElement('iframe'); if (store.demo) fetchFile(x.url, x.name); else { f.hidden = true; f.src = x.url; document.body.append(f); setTimeout(() => f.remove(), 6e5) } await wait(1500) }
        fetchFile(URL.createObjectURL(notes), safe(e.title) + ', about these clips.txt'); say('Your downloads have started.');
      }
    } catch (x) { console.error(x); say(''); toast('The download stopped partway. Please try again.') }
    b.disabled = false;
  },
  newevent() { eventDlg() }, editevent() { eventDlg(db.events.find(x => x.id === evId)) },
  delevent() { const e = db.events.find(x => x.id === evId); ask('Delete this event?', `The clips in ${e.title} stay in the archive. Only the grouping, with its date and place, goes away.`, 'Delete event', async () => { if (await run(() => store.deleteEvent(e.id), 'Event deleted')) location.hash = 'library' }) },
  async shareevent() { const ids = inEvent(db.events.find(x => x.id === evId)).filter(c => c.status === 'hidden' && mine(c.by)).map(c => c.id); if (await run(async () => { for (const i of ids) await store.updateClip(i, { status: 'shared' }) }, 'Shared with the family')) redraw() },
  async cover() { if (await run(() => store.updateEvent(cur.eventId, { cover_id: cur.id }), 'This is now the cover')) redraw() },
  tune(b) { tuneTo(b.dataset.k) }, nextclip() { step(1) }, prevclip() { step(-1) }, chup() { tune(1) }, chdn() { tune(-1) }, golive() { $('#v').play().catch(() => {}); $('#go')?.remove() },
  passq() { passQ() }, async know1(b) { const [c, k] = K.q; if (await run(() => store.addDetail(c, k, b.dataset.v), '')) { know(); $('#know-next')?.focus() } },
  sound() { const v = $('#screen video'); v.muted = !v.muted; v.play().catch(() => {}); $('#snd').innerHTML = ic(v.muted ? I.mute : I.vol, 18) + (v.muted ? 'Turn on sound' : 'Turn off sound') },
  freshen() { location.reload() }, later() { $('#news').innerHTML = '' }
};

/* ---------- sit back and watch ---------- */
// Channels are made from what's in the archive: everything, then each event, decade and person.
let W = { k: 'all', i: 0 }, ahead, misses = 0;
function channels() {
  const cs = lineup().filter(c => c.status === 'shared'), out = [{ k: 'all', name: 'Everything', kind: '', clips: cs }];
  for (const e of db.events) { const x = inEvent(e).filter(c => c.status === 'shared'); if (x.length) out.push({ k: 'e:' + e.id, name: e.title, kind: 'Events', clips: x, y: year(x[0]) || 'z' }) }
  out.sort((a, b) => (a.kind ? 1 : 0) - (b.kind ? 1 : 0) || (a.y || '').localeCompare(b.y || ''));
  [...new Set(cs.map(c => year(c).slice(0, 3)).filter(Boolean))].sort().forEach(d => out.push({ k: 'd:' + d, name: `The ${d}0s`, kind: 'Decades', clips: cs.filter(c => year(c).startsWith(d)) }));
  people().forEach(([p]) => { const x = cs.filter(c => opts(c, 'who').some(d => d.value === p)); if (x.length) out.push({ k: 'p:' + p, name: p, kind: 'People', clips: x }) });
  return out.map((c, i) => ({ ...c, num: i + 2 }));
}
const chNow = () => { const l = channels(); return l.find(c => c.k === W.k) || l[0] };
function watch(k) {
  const l = channels(); k = decodeURIComponent(k || ''); W.k = l.some(c => c.k === k) ? k : l.some(c => c.k === keep.get('ch')) ? keep.get('ch') : 'all';
  if (!l[0].clips.length) return app.innerHTML = `<header class="top">${bar()}</header><div class="stripes"></div><main class="wrap"><div class="none"><h3>Nothing is on yet</h3><p>${db.clips.length ? 'Clips play here once they are shared with the family. Hidden clips never do.' : 'Add the first clip and it will play here.'}</p><a class="btn sec" href="#library">Back to the lineup</a></div></main>`;
  app.innerHTML = `<div class="stage watch"><div class="wrap"><div class="bk" style="padding-top:10px"><a class="back" href="#library">${ic(I.back)}The lineup</a></div><div class="wgrid"><div class="set">${tv(`<video id="v" playsinline preload="auto"></video><div class="card3" id="lower"></div><div class="pop" id="pop"></div>`, '', { back: 1 })}
  <div class="ctl"><button class="ico" data-act="chdn" aria-label="Channel down" title="Channel down">${ic(I.chdn)}</button><button class="ico" data-act="chup" aria-label="Channel up" title="Channel up">${ic(I.chup)}</button><span class="gap"></span><button class="ico" data-act="prevclip" aria-label="Previous clip" title="Previous clip">${ic(I.prev)}</button><button class="ico big" data-act="play" id="play" aria-label="Play">${ic(I.play, 26)}</button><button class="ico" data-act="nextclip" aria-label="Next clip" title="Next clip">${ic(I.next)}</button><span class="gap"></span><button class="ico" data-act="mute" id="mute" aria-label="Mute">${ic(I.vol)}</button><button class="ico" data-act="full" aria-label="Full screen" title="Full screen">${ic(I.full)}</button></div></div>
  <nav class="guide" aria-label="Channels"><h2>What's on</h2><div id="guide"></div></nav></div></div></div><div class="stripes"></div>`;
  const v = $('#v'), set = $('.set'); let shown, idle;
  v.onended = () => step(1); v.onclick = () => A.play();
  v.onplay = v.onpause = () => { if (!v.isConnected) return; $('#play').innerHTML = ic(v.paused ? I.play : I.pause, 26); $('#play').setAttribute('aria-label', v.paused ? 'Play' : 'Pause') };
  v.onplaying = () => misses = 0;
  // Links last a day. If one has run out, get new ones, then move on if the clip still won't play.
  v.onerror = async () => { if (!v.isConnected) return; if (++misses === 1) { await refresh().catch(() => {}); return play1() } if (misses < 5) return step(1); toast('This channel could not be played.') };
  v.ontimeupdate = () => { if (!v.isConnected) return; const c = chNow().clips[W.i], t = v.currentTime; if (!c) return; $('#lower').classList.toggle('on', t < 6); const near = t >= 6 && c.notes.find(x => x.at != null && x.body && t >= x.at && t < x.at + 4.5), p = $('#pop'); if (near && near !== shown) p.innerHTML = `${av(mem(near.by), 's')}<span>${esc(near.body)}</span>`; shown = near; p.classList.toggle('on', !!near) };
  const wake = () => { set.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => set.classList.add('idle'), 2600) }; set.onmousemove = set.ontouchstart = set.onkeydown = wake; wake();
  const at = keep.get('at', {})[W.k], i = chNow().clips.findIndex(c => c.id === at); W.i = Math.max(0, i); play1(true);
}
function play1(first) {
  const ch = chNow(), c = ch.clips[W.i % ch.clips.length], v = $('#v'); if (!v || !c) return; W.i %= ch.clips.length;
  v.poster = c.poster; v.src = c.src; $('#osd').textContent = 'CH ' + ch.num;
  $('#lower').innerHTML = `<b>${esc(c.title)}</b><span>${esc([has(c, 'when'), has(c, 'where')].filter(Boolean).join(' · '))}</span>`; $('#lower').classList.add('on');
  v.play().catch(e => { if (e.name === 'NotAllowedError' && !$('#go')) $('#screen').insertAdjacentHTML('beforeend', `<button class="playdot" id="go" data-act="golive">${ic(I.play)}Start watching</button>`) });
  const all = keep.get('at', {}); all[ch.k] = c.id; keep.set('at', all); keep.set('ch', ch.k);
  const nx = ch.clips[(W.i + 1) % ch.clips.length]; if (nx !== c) { ahead = document.createElement('video'); ahead.preload = 'auto'; ahead.muted = true; ahead.src = nx.src }
  let kind = ''; $('#guide').innerHTML = channels().map(x => `${x.kind !== kind ? `<h3>${kind = x.kind}</h3>` : ''}<button class="chn" data-act="tune" data-k="${esc(x.k)}" aria-pressed="${x.k === ch.k}"><span class="ch">${x.num}</span><span><b>${esc(x.name)}</b>${x.k === ch.k ? `<i>${esc(c.title)}, ${W.i + 1} of ${x.clips.length}</i>` : `<i>${n(x.clips.length, 'clip')}</i>`}</span></button>`).join('');
  if (first) { const on = $('.chn[aria-pressed=true]'), g = $('#guide'); if (on) g.scrollTop = on.offsetTop - 60 }
}
function step(by) { const l = chNow().clips.length; W.i = (W.i + by + l) % l; const v = $('#v'); if (l === 1) { v.currentTime = 0; return v.play().catch(() => {}) } play1() }
function tuneTo(k) { W.k = k; const at = keep.get('at', {})[k]; W.i = Math.max(0, chNow().clips.findIndex(c => c.id === at)); history.replaceState(null, '', '#watch-' + encodeURIComponent(k)); play1(); zap(); $(`.chn[aria-pressed=true]`)?.scrollIntoView({ block: 'nearest' }) }
function tune(by) { const l = channels(), i = l.findIndex(c => c.k === W.k); tuneTo(l[(i + by + l.length) % l.length].k) }

/* ---------- do you know this one? ---------- */
// One question at a time. "I don't know" is remembered on this device, so it isn't asked here again.
let K = { q: null, done: 0 };
const askable = () => { const no = new Set(keep.get('pass', [])); return queue().filter(([c, k]) => !no.has(c.id + k) && !opts(c, k).some(d => d.votes.includes(me.id))) };
function passQ() { if (!K.q) return; const [id, k] = K.q, said = opts(clip(id), k).some(d => d.votes.includes(me.id)); if (!said) keep.set('pass', [...keep.get('pass', []), id + k].slice(-2000)); else K.done++; K.q = null; know(); $('#know-v')?.focus({ preventScroll: true }) }
function know(fresh) {
  if (fresh) K = { q: null, done: 0 }; const left = askable();
  if (!K.q || !clip(K.q[0])) K.q = left.length ? [left[0][0].id, left[0][1]] : null;
  if (!K.q) { const no = keep.get('pass', []).length; return app.innerHTML = `<header class="top">${bar()}<div class="wrap ask plain"><div><h1>${K.done ? 'Thank you!' : 'Nothing to ask right now'}</h1><p class="sub">${K.done ? `You answered ${n(K.done, 'question')}. ` : ''}${no ? 'The ones you weren\'t sure about are left for someone else.' : 'Every clip has its who, where and when.'}</p><div class="btns" style="margin-top:26px"><a class="btn yel" href="#watch">${ic(I.tv)}Sit back and watch</a>${no ? '<button class="btn glass" data-act="askagain">Ask me those again</button>' : ''}</div></div></div></header><div class="stripes"></div>` }
  const [c, k] = [clip(K.q[0]), K.q[1]], o = opts(c, k), said = o.some(d => d.votes.includes(me.id)), used = new Set(o.map(d => d.value.toLowerCase()));
  const tips = (k === 'who' ? people().map(p => p[0]) : k === 'where' ? [...new Set(db.clips.flatMap(x => opts(x, 'where').map(d => d.value)).concat(db.events.map(e => e.place)))].filter(Boolean) : []).filter(v => !used.has(v.toLowerCase())).slice(0, 8);
  const old = $('#know') && $('#screen video')?.getAttribute('src') === c.src ? $('.tv') : null;
  const ask = `<div id="kq"><p class="left">${n(left.filter(([x, y]) => x.id !== c.id || y !== k).length + 1, 'question')} left</p><h1>${KIND[k][2]}</h1><p class="sub">${esc([c.title, has(c, 'when')].filter(Boolean).join(', '))}${eventOf(c) ? `, from ${esc(eventOf(c).title)}` : ''}</p>
  <div class="guess">${o.map(d => { const on = d.votes.includes(me.id); return `<button class="g" data-act="vote" data-id="${esc(d.id)}" aria-pressed="${on}">${esc(d.value)}<span class="n">${d.votes.length} ${d.votes.length === 1 ? 'agrees' : 'agree'}</span><span class="tick">${on ? ic(I.check, 18, 3) : ''}</span></button>` }).join('')}</div>
  ${tips.length ? `<div class="tips">${tips.map(t => `<button class="btn glass" data-act="know1" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
  <form class="answer" data-form="detail" data-clip="${esc(c.id)}" data-kind="${k}"><input name="v" id="know-v" maxlength="120" aria-label="${KIND[k][1]}" placeholder="${said && k === 'who' ? 'Anyone else?' : KIND[k][1]}" autocomplete="off"><button class="btn ${said ? 'glass' : 'yel'}">Add</button></form>
  <p style="margin-top:18px"><button class="btn ${said ? 'yel' : 'glass'}" id="know-next" data-act="passq">${said ? 'Next question' : "I don't know"}</button></p></div>`;
  if (old) return $('#kq').outerHTML = ask; // keep the clip playing while answers are added
  app.innerHTML = `<header class="top">${bar()}<section class="wrap ask" id="know">${tv(`<video src="${esc(c.src)}" poster="${esc(c.poster)}" muted loop playsinline ${calm ? 'controls' : 'autoplay'} data-act="sound"></video><button class="playdot" id="snd" data-act="sound">${ic(I.mute, 18)}Turn on sound</button>`, chan(c))}${ask}</section></header><div class="stripes"></div>`;
}
A3.askagain = () => { keep.set('pass', []); know(true) };

/* ---------- routing and events ---------- */
let view;
function route() {
  if (!me) return; if (rec) rec.stop(); const h = location.hash.slice(1), prev = view;
  view = h.startsWith('clip-') ? 'clip' : h.startsWith('event-') ? 'event' : h.startsWith('watch') ? 'watch' : h === 'know' ? 'know' : h === 'family' ? 'family' : 'library';
  view === 'clip' ? clipPage(h.slice(5)) : view === 'event' ? eventPage(h.slice(6)) : view === 'watch' ? watch(h.slice(6)) : view === 'know' ? know(true) : view === 'family' ? family() : library(); if (flipping && view === 'clip') { zap(); $('.dial').focus({ preventScroll: true }); $('#v').play().catch(() => {}) } else if (prev) scrollTo(0, 0); flipping = false;
}
const setQ = v => { F.q = v; if (view !== 'library') { location.hash = 'library'; view = 'library'; library(); const q = $('#q'); q.focus(); q.setSelectionRange(v.length, v.length) } else { drawAsk(); drawGrid() } };
async function boot() {
  try {
    const s = await store.init(); me = s.me;
    if (s.state === 'going') return; if (s.state === 'out') return gate(); if (s.state === 'uninvited') return uninvited(s.email);
    await refresh(); route();
  } catch (e) { console.error(e); app.innerHTML = `<main class="wait">${bars}<h1>We're having technical difficulties</h1><p>${esc(e.message)}</p><button class="btn yel" data-act="reload">Try again</button></main>` }
}
function flip(by) {
  if (view === 'watch') return tune(by);
  if (view === 'know') { passQ(); return zap() }
  if (view === 'clip') { const l = lineup(), i = l.findIndex(c => c.id === cur.id); flipping = true; location.hash = 'clip-' + l[(i + by + l.length) % l.length].id; return }
  if (view === 'library') { askSkip++; drawAsk(); $('.dial').focus({ preventScroll: true }); return zap() }
  promo++; $('#screen video').outerHTML = promoVid(); zap(promoCh());
}
let flipping = false;
const A = {
  async google() { if (await store.google()) boot() },
  reload() { location.reload() },
  mail(b) { b.outerHTML = `<form class="mailform" data-form="mail"><label class="vh" for="em">Your email</label><input id="em" name="email" type="email" required placeholder="name@example.com" autocomplete="email"><button class="btn glass">Send the link</button></form>`; $('#em').focus() },
  async signout() { await store.signOut(); me = view = null; gate() },
  dial() { flip(1) }, dialback() { flip(-1) },
  upload: uploadDlg, close() { if (!busy) dlg.close() }, ...A2, ...A3,
  need() { F.need = !F.need; drawGrid(); $('[data-act=need]').focus() }, clear() { F = { ...F, q: '', who: '', need: false }; library() }, skip() { askSkip++; drawAsk(); zap(); $('.skip')?.focus({ preventScroll: true }) },
  async vote(b) { const id = b.dataset.id, on = b.getAttribute('aria-pressed') !== 'true'; if (await run(() => store.vote(id, on))) redraw(); $(`[data-act=vote][data-id="${CSS.escape(id)}"]`)?.focus() },
  async confirm(b) { if (await run(() => store.confirm(b.dataset.id, b.getAttribute('aria-pressed') !== 'true'))) redraw() },
  async undetail(b) { if (await run(() => store.removeDetail(b.dataset.id), 'Answer removed')) redraw() },
  async unnote(b) { ask('Delete this memory?', "It will be gone for everyone, and there's no undo.", 'Delete it', async () => { if (await run(() => store.removeNote(b.dataset.id), 'Memory deleted')) redraw() }) },
  edit() { drawHead(true); $('#tt').select() }, canceledit() { drawHead() },
  async share() { if (await run(() => store.updateClip(cur.id, { status: 'shared' }), 'Shared with the family')) redraw() },
  async hide() { if (await run(() => store.updateClip(cur.id, { status: 'hidden' }), 'Hidden from the family')) redraw() },
  del() { ask('Delete this clip?', 'The video, its details and every story on it will be gone for everyone. The original on your own drive is not touched.', 'Delete clip', async () => { if (await run(() => store.deleteClip(cur.id, cur.paths), 'Clip deleted')) location.hash = 'library' }) },
  play() { const v = $('#v'); if (view === 'watch') $('#go')?.remove(); v.paused ? v.play() : v.pause() }, mute(b) { const v = $('#v'); v.muted = !v.muted; b.innerHTML = ic(v.muted ? I.mute : I.vol); b.setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute') },
  full() { const v = $('#v'), box = view === 'watch' && $('.set'); if (document.fullscreenElement) return document.exitFullscreen(); (box?.requestFullscreen?.() || v.requestFullscreen?.() || v.webkitEnterFullscreen?.())?.catch?.(() => toast('Full screen is not available here.')) },
  jump(b) { const v = $('#v'); v.currentTime = +b.dataset.t; v.play(); if (b.classList.contains('at')) v.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }) },
  block(b) { const m = mem(b.dataset.id); ask(`Remove ${m.name}?`, "They won't be able to get in, even while anyone can join. The clips and stories they added stay, and you can let them back in.", 'Remove', async () => { if (await run(() => store.setBlocked(m.id, true), m.name + ' was removed')) redraw() }) },
  async unblock(b) { const m = mem(b.dataset.id); if (await run(() => store.setBlocked(m.id, false), m.name + ' is back in')) redraw() },
  rec: record, async uninvite(b) { if (await run(() => store.uninvite(b.dataset.id), 'Invitation cancelled')) redraw() }
};
const S = {
  async detail(f) { const i = f.elements.v, v = i.value.trim(), id = i.id; if (!v) return i.focus(); if (await run(() => store.addDetail(f.dataset.clip, f.dataset.kind, v), 'Added. Thank you!')) { redraw(); if (view === 'clip') document.getElementById(id)?.focus() } },
  async note(f) { if (rec) return toast('Stop the recording first.'); const body = f.elements.body.value.trim(); if (!body && !voice) return $('#body').focus(); const at = $('#pin').checked ? Math.round($('#v').currentTime * 10) / 10 : null, go = $('.pri', f); go.disabled = true; if (await run(() => store.addNote(cur.id, { at, body, audio: voice }), 'Posted')) { f.reset(); voice = null; $('#voice').innerHTML = ''; $('#rec').innerHTML = ic(I.mic) + 'Record it instead'; redraw() } go.disabled = false },
  async title(f) { const t = f.elements.t.value.trim(); if (t && await run(() => store.updateClip(cur.id, { title: t }), 'Title saved')) redraw() },
  async invite(f) { const email = f.elements.email.value.trim().toLowerCase(); if (db.members.some(m => m.email.toLowerCase() === email)) return toast('They are already in the family.'); if (await run(() => store.invite(email, f.elements.role.value), 'Added to the list')) redraw() },
  async mail(f) { try { await store.email(f.elements.email.value.trim()); f.outerHTML = '<p class="say" style="margin:0">Check your email for the sign-in link.</p>' } catch (e) { toast(e.message) } },
  upload: doUpload, event: saveEvent
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) { e.preventDefault(); A[b.dataset.act](b) } });
document.addEventListener('submit', e => { e.preventDefault(); S[e.target.dataset.form]?.(e.target) });
document.addEventListener('input', e => { if (e.target.id === 'q') setQ(e.target.value); onType(e.target) });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'file') { addFiles([...t.files]); t.value = '' } onChange(t); if (t.id === 'f-who') { F.who = t.value; drawGrid(); $('#f-who').focus() } if (t.id === 'f-sort') { F.sort = t.value; drawGrid(); $('#f-sort').focus() } });
document.addEventListener('dragover', e => { e.preventDefault(); $('#drop')?.classList.toggle('over', !!e.target.closest?.('#drop')) });
document.addEventListener('drop', e => { e.preventDefault(); $('#drop')?.classList.remove('over'); if (!me) return; const fs = [...e.dataTransfer.files].filter(f => f.type.startsWith('video/')); if (fs.length) { if (!dlg.open) uploadDlg(); addFiles(fs) } });
dlg.addEventListener('cancel', e => { if (busy) e.preventDefault() });
dlg.addEventListener('close', () => { dlg.className = ''; tidyUps() });
addEventListener('beforeunload', e => { if (busy) e.preventDefault() });
// Hovering a card previews the clip.
if (!calm && matchMedia('(hover:hover)').matches) document.addEventListener('mouseover', e => { const c = e.target.closest?.('.card'), old = $('.card video'); if (old && old.closest('.card') !== c) old.remove(); if (c?.dataset.src && !$('video', c)) { const v = document.createElement('video'); Object.assign(v, { src: c.dataset.src, muted: true, loop: true, playsInline: true }); $('img', c).after(v); v.play().catch(() => v.remove()) } });
document.addEventListener('keydown', e => { if (view === 'watch' && !dlg.open && !e.target.closest('input,select')) { const k = { ArrowRight: () => step(1), ArrowLeft: () => step(-1), ArrowUp: () => tune(1), ArrowDown: () => tune(-1), f: () => A.full() }[e.key]; if (k) { e.preventDefault(); return k() } if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); return A.play() } } if (view !== 'clip' || dlg.open || e.target.closest('input,textarea,select,button,a,audio')) return; const v = $('#v'); if (e.key === ' ') { e.preventDefault(); A.play() } if (e.key === 'ArrowRight') v.currentTime += 2; if (e.key === 'ArrowLeft') v.currentTime -= 2 });
addEventListener('hashchange', route);
// Tells people with an old page open that there's a newer version. It never reloads by itself, so nothing typed is lost.
const mineV = $('meta[name=kbtv-version]')?.content;
async function anyNews() { if (!mineV || $('#news').innerHTML) return; try { const v = (await (await fetch('version.txt?' + Date.now(), { cache: 'no-store' })).text()).trim(); if (/^[0-9a-f]{8,}$/.test(v) && v !== mineV) $('#news').innerHTML = `<span>kbTV has been updated.</span><button class="btn yel" data-act="freshen">Refresh</button><button class="ico" data-act="later" aria-label="Not now">${ic(I.x, 18)}</button>` } catch (e) {} }
setInterval(anyNews, 6e5);
document.addEventListener('visibilitychange', () => { if (document.hidden) return; anyNews(); if (me && !busy && !dlg.open && Date.now() - loaded > 20 * 36e5) refresh().then(() => view !== 'watch' && redraw()).catch(() => {}) });

(async () => { try { store = cfg.supabaseUrl ? await makeSupabaseStore(cfg) : makeDemoStore(); document.title = cfg.name; await boot() } catch (e) { console.error(e); app.innerHTML = '<main class="wait">' + bars + '<h1>We\'re having technical difficulties</h1><p>Check your connection and reload the page.</p></main>' } })();
}
