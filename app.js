{
const cfg = window.REEL, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), dlg = $('#dlg'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (p, s = 20, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', find: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', up: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', eye: '<path d="M3 3l18 18M10 5.3A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.8M6.5 6.8A16 16 0 0 0 2.5 12S6 19 12 19a9 9 0 0 0 4-.9"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', vol: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6a8 8 0 0 1 0 12"/>', mute: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', fam: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.2.8 3.5 2.7 3.5 5.5"/>', out: '<path d="M14 4h5v16h-5M3 12h11M10 8l4 4-4 4"/>'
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

let store, me, db = { clips: [], members: [], invites: [] }, F = { q: '', who: '', sort: 'year', need: false }, askSkip = 0, timer;
const clip = id => db.clips.find(c => c.id === id), mem = id => db.members.find(m => m.id === id) || { id: '', name: 'Former member' };
const keeper = () => me.role === 'keeper', mine = by => by === me.id || keeper();
const av = (m, s = '') => m.avatar ? `<img class="av ${s}" src="${esc(m.avatar)}" alt="" title="${esc(m.name)}" referrerpolicy="no-referrer">` : `<span class="av ${s}" style="background:${COL[Math.max(0, db.members.findIndex(x => x.id === m.id)) % COL.length]}" title="${esc(m.name)}">${esc(m.name.split(' ').pop()[0])}</span>`;
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
const ago = t => { const d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? 'today' : d < 2 ? 'yesterday' : d < 45 ? d + ' days ago' : new Date(t).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) };
const opts = (c, k) => c.details.filter(d => d.kind === k).sort((a, b) => b.confirmed - a.confirmed || b.votes.length - a.votes.length);
const top = (c, k) => opts(c, k)[0]?.value || '';
const year = c => (top(c, 'when').match(/\b(1[89]|20)\d\d\b/) || [''])[0];
// A question is open when nobody has answered, or when answers for where or when compete and none is confirmed.
const open = c => Object.keys(KIND).filter(k => { const o = opts(c, k); return !o.length || (k !== 'who' && o.length > 1 && !o[0].confirmed) });
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 3200) };
const refresh = async () => { db = await store.load() };
async function run(job, msg) { try { await job(); await refresh(); if (msg) toast(msg); return true } catch (e) { console.error(e); toast(e.message || 'That did not save. Please try again.'); return false } }

// Channels are years: 1988 is channel 88, and clips without a date sit on UHF.
const chan = c => { const y = year(c); return y ? 'CH ' + y.slice(2) : 'UHF' };
const lineup = () => [...db.clips].sort((a, b) => (year(a) || 'z').localeCompare(year(b) || 'z'));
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
  <small>${store.demo ? 'This is a demo with sample clips. No account is used.' : '<span>Private. Only people the family has invited can get in. <a href="privacy.html" style="color:inherit">Privacy</a></span>'}</small></div>${tv(promoVid(), promoCh(), { ears: 1 })}</main>`;
}
const uninvited = email => app.innerHTML = `<main class="wait">${bars}<h1>Please stand by</h1><p>${esc(email)} hasn't been invited yet. Ask whoever runs the family archive to add that address, then sign in again.</p><button class="btn yel" data-act="signout">Use a different account</button></main>`;

/* ---------- the frame around every page ---------- */
const bar = () => `<div class="wrap bar">${logo}<label class="find">${ic(I.find)}<span class="vh">Search</span><input id="q" type="search" placeholder="Search people, places, stories" value="${esc(F.q)}" autocomplete="off"></label>
  <nav class="nav"><button class="btn yel" data-act="upload" aria-label="Add clips">${ic(I.up)}<span class="t">Add clips</span></button><a class="btn glass" href="#family" aria-label="Family">${ic(I.fam)}<span class="t">Family</span></a><button class="ico glass" data-act="signout" aria-label="Sign out" title="Sign out">${ic(I.out)}</button></nav></div>`;

/* ---------- library ---------- */
const hay = c => [c.title, c.tape, ...c.details.map(d => d.value), ...c.notes.map(x => x.body)].join(' ').toLowerCase();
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
  ${q.length > 1 ? '<button class="skip" data-act="skip">Not sure, ask me another</button>' : ''}</div></section>`;
}
const card = c => {
  const o = open(c).filter(k => !opts(c, k).length), w = opts(c, 'who').map(d => d.value);
  return `<a class="card" href="#clip-${esc(c.id)}" data-src="${esc(c.src)}"><div class="th"><img src="${esc(c.poster)}" alt="" loading="lazy">${c.status === 'hidden' ? `<span class="hid">${ic(I.eye, 16)}Hidden</span>` : ''}<span class="dur">${mmss(c.duration)}</span></div>
  <h4>${esc(c.title)}</h4><div class="meta">${esc([top(c, 'where'), w.join(', ')].filter(Boolean).join(' · ') || c.tape)}</div>${o.length ? `<span class="need">Needs ${o.join(', ').replace(/, (\w+)$/, ' and $1')}</span>` : ''}</a>`;
};
function drawGrid() {
  const ps = people();
  $('#chips').innerHTML = `<label><span class="vh">Person</span><select class="chip" id="f-who"><option value="">Everyone</option>${ps.map(([p, k]) => `<option value="${esc(p)}" ${F.who === p ? 'selected' : ''}>${esc(p)} (${k})</option>`).join('')}</select></label>
  <label><span class="vh">Order</span><select class="chip" id="f-sort"><option value="year">By year</option><option value="new" ${F.sort === 'new' ? 'selected' : ''}>Newest first</option></select></label>
  <button class="chip" data-act="need" aria-pressed="${F.need}">Needs details</button>`;
  const words = F.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = db.clips.filter(c => words.every(w => hay(c).includes(w)) && (!F.who || opts(c, 'who').some(d => d.value === F.who)) && (!F.need || open(c).length));
  if (!list.length) return $('#grid').innerHTML = db.clips.length ? `<div class="none"><h3>No clips match</h3><p>Try a first name, a place or a word from a story.</p><button class="btn sec" data-act="clear">Show all clips</button></div>` : `<div class="none"><h3>The shelf is empty</h3><p>Clips will line up here by year.</p></div>`;
  if (F.sort !== 'year') { list.sort((a, b) => b.createdAt - a.createdAt); return $('#grid').innerHTML = `<div class="grid" style="padding-block:26px">${list.map(card).join('')}</div>` }
  const y = c => year(c) || 'No date', seen = new Set();
  list.sort((a, b) => y(a).localeCompare(y(b)));
  $('#grid').innerHTML = `<div class="grid years">${list.map(c => { const k = y(c), first = !seen.has(k); seen.add(k); return `<div class="${first ? 'first' : ''}"><h3>${first ? `<span class="ch">${chan(c)}</span>${k}` : ''}</h3>${card(c)}</div>` }).join('')}</div>`;
}

/* ---------- one clip ---------- */
let cur, pinned = true, rec, voice;
function clipPage(id) {
  const c = cur = clip(id); if (!c) { location.hash = 'library'; return }
  voice = null; pinned = true;
  app.innerHTML = `<div class="stage"><div class="wrap"><div class="bk" style="padding-top:10px;display:flex;align-items:center"><a class="back" href="#library">${ic(I.back)}The lineup</a></div>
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
  const c = cur, sub = [top(c, 'when'), top(c, 'where'), c.tape].filter(Boolean).join(' · ');
  $('#head').innerHTML = editing ? `<form data-form="title" style="display:grid;gap:12px"><label class="vh" for="tt">Title</label><input class="titleedit" id="tt" name="t" maxlength="140" required value="${esc(c.title)}"><div class="btns"><button class="btn yel">Save title</button><button type="button" class="btn glass" data-act="canceledit">Cancel</button></div></form>`
  : `<h1>${esc(c.title)}</h1><p class="meta">${esc(sub)}</p><div class="btns">${mine(c.by) ? `<button class="ico glass" data-act="edit" aria-label="Edit title" title="Edit title">${ic(I.edit)}</button><button class="ico glass" data-act="del" aria-label="Delete clip" title="Delete clip">${ic(I.bin)}</button>` : ''}</div>
  ${c.status === 'hidden' ? `<p class="meta">Only you and the archive's keepers can see this.</p>${mine(c.by) ? '<div><button class="btn yel" data-act="share">Share with the family</button></div>' : ''}` : mine(c.by) ? `<div><button class="back" data-act="hide">${ic(I.eye)}Hide from the family</button></div>` : ''}`;
}
function drawFacts() {
  const all = k => [...new Set(db.clips.flatMap(c => opts(c, k).map(d => d.value)))];
  $('#facts').innerHTML = Object.keys(KIND).map(k => `<div class="fact"><h3>${KIND[k][0]}</h3>${opts(cur, k).map(d => { const on = d.votes.includes(me.id); return `<div class="opt"><b>${esc(d.value)}</b>${d.confirmed ? `<span class="ok" title="Confirmed by a keeper">${ic(I.check, 16, 3)}<span class="vh">Confirmed</span></span>` : ''}<span class="stack">${d.votes.slice(0, 4).map(v => av(mem(v), 's')).join('')}</span><button class="vote" data-act="vote" data-id="${esc(d.id)}" aria-pressed="${on}">${on ? 'You agree' : 'Agree'}</button>${keeper() ? `<button class="ico" data-act="confirm" data-id="${esc(d.id)}" aria-pressed="${d.confirmed}" aria-label="${d.confirmed ? 'Remove confirmation from' : 'Confirm'} ${esc(d.value)}" title="${d.confirmed ? 'Remove confirmation' : 'Confirm this answer'}">${ic(I.check, 18, 2.6)}</button>` : ''}${mine(d.by) ? `<button class="ico" data-act="undetail" data-id="${esc(d.id)}" aria-label="Remove ${esc(d.value)}" title="Remove">${ic(I.x, 16)}</button>` : ''}</div>` }).join('')}
  <form class="add" data-form="detail" data-clip="${esc(cur.id)}" data-kind="${k}"><input class="field" name="v" id="add-${k}" list="l-${k}" maxlength="120" aria-label="${KIND[k][1]}" placeholder="${KIND[k][1]}" autocomplete="off"><datalist id="l-${k}">${all(k).map(x => `<option value="${esc(x)}">`).join('')}</datalist><button class="btn sec">Add</button></form></div>`).join('');
}
function drawNotes() {
  const ns = [...cur.notes].sort((a, b) => (a.at ?? 1e9) - (b.at ?? 1e9) || a.createdAt - b.createdAt);
  $('#notes').innerHTML = ns.map(x => `<article class="note">${av(mem(x.by))}<div class="who"><b>${esc(mem(x.by).name)}</b>${x.at != null ? `<button class="at" data-act="jump" data-t="${+x.at}">At ${mmss(x.at)}</button>` : ''}<span>${ago(x.createdAt)}</span></div>${mine(x.by) ? `<button class="ico" style="width:36px;height:36px;color:var(--soft)" data-act="unnote" data-id="${esc(x.id)}" aria-label="Delete this memory" title="Delete">${ic(I.x, 16)}</button>` : ''}<div class="bd">${x.body ? `<p>${esc(x.body)}</p>` : ''}${x.audio ? `<audio controls preload="metadata" src="${esc(x.audio)}"></audio>` : ''}</div></article>`).join('') || '<p style="color:var(--soft)">No stories yet. Yours can be the first.</p>';
  $('#marks').innerHTML = ns.filter(x => x.at != null).map(x => `<button class="mk" style="left:${Math.min(100, x.at / (cur.duration || 1) * 100)}%" data-act="jump" data-t="${+x.at}" aria-label="${esc(mem(x.by).name)} at ${mmss(x.at)}" title="${esc(mem(x.by).name)}"></button>`).join('');
}
const redraw = () => { if (view === 'clip') { cur = clip(cur.id); const e = document.activeElement, id = e?.id; drawHead(); drawFacts(); drawNotes(); if (id && !e.isConnected) document.getElementById(id)?.focus() } else if (view === 'library') { drawAsk(); drawGrid() } else if (view === 'family') family() };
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
  ${db.members.map(m => `<div class="mem">${av(m)}<div><b>${esc(m.name)}</b><span>${n(count(m.id), 'contribution')}</span></div><span class="role">${m.role === 'keeper' ? 'Keeper' : ''}</span></div>`).join('')}
  ${db.invites.map(i => `<div class="mem"><span class="av" style="background:var(--fill);color:var(--soft)">${esc(i.email[0].toUpperCase())}</span><div><b>${esc(i.email)}</b><span>Invited, hasn't signed in yet</span></div>${keeper() ? `<button class="btn sec" data-act="uninvite" data-id="${esc(i.email)}">Cancel</button>` : ''}</div>`).join('')}</section>
  ${keeper() ? `<form class="invite" data-form="invite"><h2 style="margin:0">Invite someone</h2><p>Only addresses on this list can get in. Once you've added someone, tell them to sign in at <b>${esc(cfg.domain)}</b>.</p><label class="lab">Their email<input class="field" type="email" name="email" id="inv" required placeholder="name@example.com" autocomplete="off"></label><label class="lab">What they can do<select class="field" name="role" id="inv-role"><option value="family">Family: watch, add and comment</option><option value="keeper">Keeper: everything</option></select></label><button class="btn yel">Add to the list</button></form>` : ''}</main>`;
}

/* ---------- adding clips ---------- */
let ups = [], busy = false;
function uploadDlg() {
  ups = []; busy = false;
  dlg.innerHTML = `<form class="dl" data-form="upload"><header><h2 id="dlg-title">Add clips</h2><button type="button" class="ico" data-act="close" aria-label="Close">${ic(I.x)}</button></header>
  <label class="drop" id="drop">${ic(I.up, 38)}<b>Drop video files here</b><span>or choose them from your device. MP4 works best.</span><input class="vh" type="file" id="file" accept="video/*" multiple></label><div id="ups" style="display:grid;gap:18px"></div>
  <fieldset class="seg" id="vis" hidden><legend>Who can see these</legend><label><input type="radio" name="status" value="hidden" checked>Just keepers and me<span>Review first, share later</span></label><label><input type="radio" name="status" value="shared">The whole family<span>They appear right away</span></label></fieldset>
  <footer id="uf" hidden><button type="button" class="btn sec" data-act="close">Cancel</button><button class="btn pri" id="ugo">Add to the archive</button></footer></form>`;
  dlg.showModal();
}
const still = file => new Promise((ok, no) => {
  const v = document.createElement('video'), t = setTimeout(() => no(new Error('slow')), 15000); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
  v.onerror = () => { clearTimeout(t); no(new Error('unreadable')) }; v.onloadeddata = () => v.currentTime = Math.min(3, (isFinite(v.duration) ? v.duration : 2) * .2) + .01;
  v.onseeked = () => { clearTimeout(t); const c = document.createElement('canvas'), s = Math.min(1, 960 / v.videoWidth); c.width = v.videoWidth * s; c.height = v.videoHeight * s; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob(b => { ok({ poster: b, duration: isFinite(v.duration) ? v.duration : 0 }); URL.revokeObjectURL(v.src) }, 'image/jpeg', .85) };
});
async function addFiles(files) {
  for (const file of files) {
    const u = { file, k: 'u' + Math.random().toString(36).slice(2, 8) }, title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 140);
    $('#ups').insertAdjacentHTML('beforeend', `<div class="up" id="${u.k}"><div class="th"></div><div class="f"><label class="lab">Title<input class="field" name="title" maxlength="140" required value="${esc(title)}"></label><label class="lab">When<input class="field" name="when" maxlength="120" placeholder="Summer 1991"></label><label class="lab">Where<input class="field" name="where" maxlength="120" placeholder="If you know"></label><label class="lab" style="grid-column:1/-1">Which tape<input class="field" name="tape" maxlength="80" placeholder="What the label says"></label><div class="prog" hidden><i></i></div><p class="say2" aria-live="polite"></p></div></div>`);
    const el = document.getElementById(u.k); $('#drop').style.minHeight = '110px';
    try { Object.assign(u, await still(file)); $('.th', el).innerHTML = `<img alt="" src="${URL.createObjectURL(u.poster)}">`; ups.push(u) }
    catch (e) { $('.f', el).innerHTML = `<p class="bad">${esc(file.name)} can't be played in this browser. Convert it to MP4 (H.264) and add it again.</p>` }
    $('#uf').hidden = $('#vis').hidden = !ups.length;
  }
}
async function doUpload(form) {
  if (busy) return; busy = true; const go = $('#ugo'), status = form.elements.status.value; go.disabled = true; go.textContent = 'Uploading'; let last, count = 0;
  for (const u of [...ups]) {
    const el = document.getElementById(u.k), val = k => $(`[name=${k}]`, el).value.trim(), p = $('.prog', el), say = $('.say2', el); p.hidden = false; $('.bad', el)?.remove(); $$('input', el).forEach(i => i.disabled = true);
    const bar = (x, t) => { $('i', p).style.width = x * 100 + '%'; if (say.textContent !== t) say.textContent = t };
    try {
      const shrink = !store.demo; let file = u.file;
      if (shrink) { bar(0, 'Checking the video'); file = await shrinkVideo(u.file, cfg.maxMB, x => bar(x * .6, 'Making the video smaller. Keep this tab open.')) }
      const from = file === u.file ? 0 : .6;
      last = await store.upload({ ...u, file, title: val('title') || 'Untitled clip', when: val('when'), where: val('where'), tape: val('tape'), status }, x => bar(from + x * (1 - from), 'Uploading')); ups.splice(ups.indexOf(u), 1); el.remove(); count++ }
    catch (e) { console.error(e); p.hidden = true; say.textContent = ''; $$('input', el).forEach(i => i.disabled = false); const m = /\b413\b|size exceeded/i.test(e.message) ? 'the file is too big for our storage' : /^tus|fetch|network/i.test(e.message) ? 'the connection dropped partway' : e.message; p.insertAdjacentHTML('beforebegin', `<p class="bad">This one didn't upload: ${esc(m)}.</p>`) }
  }
  busy = false; await refresh(); if (ups.length) { go.disabled = false; go.textContent = 'Try again'; return }
  dlg.close(); toast(count === 1 ? 'Clip added' : count + ' clips added'); if (count === 1) location.hash = 'clip-' + last; else if (view === 'library') library(); else location.hash = 'library';
}
function ask(title, text, label, fn) {
  dlg.innerHTML = `<div class="dl"><h2 id="dlg-title">${esc(title)}</h2><p>${esc(text)}</p><footer><button class="btn sec" data-act="close" autofocus>Keep it</button><button class="btn pri" id="yes" style="background:#c4281f">${esc(label)}</button></footer></div>`; dlg.showModal(); $('#yes').onclick = async () => { dlg.close(); await fn() };
}

/* ---------- routing and events ---------- */
let view;
function route() {
  if (!me) return; if (rec) rec.stop(); const h = location.hash.slice(1), prev = view;
  view = h.startsWith('clip-') ? 'clip' : h === 'family' ? 'family' : 'library';
  view === 'clip' ? clipPage(h.slice(5)) : view === 'family' ? family() : library(); if (flipping && view === 'clip') { zap(); $('.dial').focus({ preventScroll: true }); $('#v').play().catch(() => {}) } else if (prev) scrollTo(0, 0); flipping = false;
}
const setQ = v => { F.q = v; if (view !== 'library') { location.hash = 'library'; view = 'library'; library(); const q = $('#q'); q.focus(); q.setSelectionRange(v.length, v.length) } else { drawAsk(); drawGrid() } };
async function boot() {
  try {
    const s = await store.init(); me = s.me;
    if (s.state === 'out') return gate(); if (s.state === 'uninvited') return uninvited(s.email);
    await refresh(); route();
  } catch (e) { console.error(e); app.innerHTML = `<main class="wait">${bars}<h1>We're having technical difficulties</h1><p>${esc(e.message)}</p><button class="btn yel" data-act="reload">Try again</button></main>` }
}
function flip(by) {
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
  upload: uploadDlg, close() { if (!busy) dlg.close() },
  need() { F.need = !F.need; drawGrid(); $('[data-act=need]').focus() }, clear() { F = { ...F, q: '', who: '', need: false }; library() }, skip() { askSkip++; drawAsk(); zap(); $('.skip')?.focus({ preventScroll: true }) },
  async vote(b) { const id = b.dataset.id, on = b.getAttribute('aria-pressed') !== 'true'; if (await run(() => store.vote(id, on))) redraw(); $(`[data-act=vote][data-id="${CSS.escape(id)}"]`)?.focus() },
  async confirm(b) { if (await run(() => store.confirm(b.dataset.id, b.getAttribute('aria-pressed') !== 'true'))) redraw() },
  async undetail(b) { if (await run(() => store.removeDetail(b.dataset.id), 'Answer removed')) redraw() },
  async unnote(b) { ask('Delete this memory?', "It will be gone for everyone, and there's no undo.", 'Delete it', async () => { if (await run(() => store.removeNote(b.dataset.id), 'Memory deleted')) redraw() }) },
  edit() { drawHead(true); $('#tt').select() }, canceledit() { drawHead() },
  async share() { if (await run(() => store.updateClip(cur.id, { status: 'shared' }), 'Shared with the family')) redraw() },
  async hide() { if (await run(() => store.updateClip(cur.id, { status: 'hidden' }), 'Hidden from the family')) redraw() },
  del() { ask('Delete this clip?', 'The video, its details and every story on it will be gone for everyone. The original on your own drive is not touched.', 'Delete clip', async () => { if (await run(() => store.deleteClip(cur.id, cur.paths), 'Clip deleted')) location.hash = 'library' }) },
  play() { const v = $('#v'); v.paused ? v.play() : v.pause() }, mute(b) { const v = $('#v'); v.muted = !v.muted; b.innerHTML = ic(v.muted ? I.mute : I.vol); b.setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute') },
  full() { const v = $('#v'); (v.requestFullscreen?.() || v.webkitEnterFullscreen?.())?.catch?.(() => toast('Full screen is not available here.')) },
  jump(b) { const v = $('#v'); v.currentTime = +b.dataset.t; v.play(); if (b.classList.contains('at')) v.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }) },
  rec: record, async uninvite(b) { if (await run(() => store.uninvite(b.dataset.id), 'Invitation cancelled')) redraw() }
};
const S = {
  async detail(f) { const i = f.elements.v, v = i.value.trim(), id = i.id; if (!v) return i.focus(); if (await run(() => store.addDetail(f.dataset.clip, f.dataset.kind, v), 'Added. Thank you!')) { redraw(); if (view === 'clip') document.getElementById(id)?.focus() } },
  async note(f) { if (rec) return toast('Stop the recording first.'); const body = f.elements.body.value.trim(); if (!body && !voice) return $('#body').focus(); const at = $('#pin').checked ? Math.round($('#v').currentTime * 10) / 10 : null, go = $('.pri', f); go.disabled = true; if (await run(() => store.addNote(cur.id, { at, body, audio: voice }), 'Posted')) { f.reset(); voice = null; $('#voice').innerHTML = ''; $('#rec').innerHTML = ic(I.mic) + 'Record it instead'; redraw() } go.disabled = false },
  async title(f) { const t = f.elements.t.value.trim(); if (t && await run(() => store.updateClip(cur.id, { title: t }), 'Title saved')) redraw() },
  async invite(f) { const email = f.elements.email.value.trim().toLowerCase(); if (db.members.some(m => m.email.toLowerCase() === email)) return toast('They are already in the family.'); if (await run(() => store.invite(email, f.elements.role.value), 'Added to the list')) redraw() },
  async mail(f) { try { await store.email(f.elements.email.value.trim()); f.outerHTML = '<p class="say" style="margin:0">Check your email for the sign-in link.</p>' } catch (e) { toast(e.message) } },
  upload: doUpload
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) { e.preventDefault(); A[b.dataset.act](b) } });
document.addEventListener('submit', e => { e.preventDefault(); S[e.target.dataset.form]?.(e.target) });
document.addEventListener('input', e => { if (e.target.id === 'q') setQ(e.target.value) });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'file') { addFiles([...t.files]); t.value = '' } if (t.id === 'f-who') { F.who = t.value; drawGrid(); $('#f-who').focus() } if (t.id === 'f-sort') { F.sort = t.value; drawGrid(); $('#f-sort').focus() } });
document.addEventListener('dragover', e => { e.preventDefault(); $('#drop')?.classList.toggle('over', !!e.target.closest?.('#drop')) });
document.addEventListener('drop', e => { e.preventDefault(); $('#drop')?.classList.remove('over'); if (!me) return; const fs = [...e.dataTransfer.files].filter(f => f.type.startsWith('video/')); if (fs.length) { if (!dlg.open) uploadDlg(); addFiles(fs) } });
dlg.addEventListener('cancel', e => { if (busy) e.preventDefault() });
// Hovering a card previews the clip.
if (!calm && matchMedia('(hover:hover)').matches) document.addEventListener('mouseover', e => { const c = e.target.closest?.('.card'), old = $('.card video'); if (old && old.closest('.card') !== c) old.remove(); if (c && !$('video', c)) { const v = document.createElement('video'); Object.assign(v, { src: c.dataset.src, muted: true, loop: true, playsInline: true }); $('img', c).after(v); v.play().catch(() => v.remove()) } });
document.addEventListener('keydown', e => { if (view !== 'clip' || dlg.open || e.target.closest('input,textarea,select,button,a,audio')) return; const v = $('#v'); if (e.key === ' ') { e.preventDefault(); A.play() } if (e.key === 'ArrowRight') v.currentTime += 2; if (e.key === 'ArrowLeft') v.currentTime -= 2 });
addEventListener('hashchange', route);
(async () => { try { store = cfg.supabaseUrl ? await makeSupabaseStore(cfg) : makeDemoStore(); document.title = cfg.name; await boot() } catch (e) { console.error(e); app.innerHTML = '<main class="wait">' + bars + '<h1>We\'re having technical difficulties</h1><p>Check your connection and reload the page.</p></main>' } })();
}
