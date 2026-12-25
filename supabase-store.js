// The real back end: Supabase sign-in, database and private file storage.
// Who may see or change what is enforced by the rules in schema.sql, not here.
window.makeSupabaseStore = async function (cfg) {
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.append(s); });
  await script('vendor/supabase.js');
  const sb = supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { flowType: 'pkce' } });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  const here = location.origin + location.pathname, bucket = sb.storage.from('clips');
  let me = null;
  const ext = f => (f.name?.match(/\.([a-z0-9]{2,5})$/i)?.[1] || f.type.split('/')[1]?.split(';')[0] || 'bin').toLowerCase();
  // Files live in Cloudflare R2. The "media" function checks who is asking, then hands out short-lived links.
  async function media(action, more = {}) {
    const { session } = ok(await sb.auth.getSession());
    const r = await fetch(cfg.supabaseUrl + '/functions/v1/media', { method: 'POST', headers: { authorization: 'Bearer ' + session?.access_token, apikey: cfg.supabaseKey, 'content-type': 'application/json' }, body: JSON.stringify({ action, ...more }) });
    const out = await r.json().catch(() => ({})); if (!r.ok) throw new Error(out.error || 'fetch failed'); return out;
  }
  const send = (url, blob, onBytes) => new Promise((done, fail) => {
    const x = new XMLHttpRequest(); x.open('PUT', url); x.upload.onprogress = e => onBytes(e.loaded);
    x.onload = () => x.status === 200 ? done(x.getResponseHeader('ETag')) : fail(new Error('fetch ' + x.status)); x.onerror = x.ontimeout = () => fail(new Error('network')); x.send(blob);
  });
  // Big files go up in pieces, three at a time. A piece that fails is tried again, so a hiccup doesn't start the file over.
  async function put(folder, name, file, onProgress = () => {}) {
    const job = await media('start', { folder, name, size: file.size }), etags = [], sent = job.urls.map(() => 0); let next = 0;
    const worker = async () => {
      while (next < job.urls.length) {
        const i = next++, piece = file.slice(i * job.part, (i + 1) * job.part);
        for (let tries = 0; ; tries++) {
          try { etags[i] = await send(job.urls[i], piece, n => { sent[i] = n; onProgress(sent.reduce((a, b) => a + b) / file.size) }); break }
          catch (e) { if (tries === 5) throw e; await new Promise(r => setTimeout(r, 1000 * 2 ** tries)) }
        }
      }
    };
    try { await Promise.all([worker(), worker(), worker()]); await media('finish', { key: job.key, id: job.id, etags }) }
    catch (e) { next = Infinity; media('cancel', { key: job.key, id: job.id }).catch(() => {}); throw e }
    return job.key;
  }
  return {
    demo: false,
    async init() {
      const { session } = ok(await sb.auth.getSession());
      if (!session) return { state: 'out' };
      const member = ok(await sb.rpc('join_archive'));
      if (!member?.user_id) return { state: 'uninvited', email: session.user.email };
      me = member; return { state: 'in', me: { id: me.user_id, name: me.name, email: me.email, avatar: me.avatar_url, role: me.role } };
    },
    async google() { ok(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: here } })); return false; },
    async email(email) { ok(await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: here } })); return true; },
    async signOut() { ok(await sb.auth.signOut()); },
    async load() {
      const [clips, members, invites, events] = await Promise.all([
        sb.from('clips').select('*, details(*, detail_votes(user_id)), notes(*)').order('created_at').then(ok),
        sb.from('members').select('*').then(ok), sb.from('invites').select('*').then(ok), sb.from('events').select('*').order('created_at').then(ok)]);
      const paths = clips.flatMap(c => [c.video_path, c.poster_path, ...c.notes.map(n => n.audio_path)]).filter(p => p && !p.startsWith('r2/')), url = clips.length ? await media('links') : {};
      for (let i = 0; i < paths.length; i += 500) ok(await bucket.createSignedUrls(paths.slice(i, i + 500), 86400)).forEach(s => url[s.path] = s.signedUrl);
      return {
        members: members.map(m => ({ id: m.user_id, name: m.name, email: m.email, avatar: m.avatar_url, role: m.role })), invites,
        events: events.map(e => ({ id: e.id, title: e.title, held: e.held, place: e.place, by: e.created_by, coverId: e.cover_id })),
        clips: clips.map(c => ({
          id: c.id, title: c.title, tape: c.tape, duration: c.duration, status: c.status, eventId: c.event_id, by: c.created_by, createdAt: Date.parse(c.created_at),
          src: url[c.video_path], poster: url[c.poster_path], paths: [c.video_path, c.poster_path],
          details: c.details.map(d => ({ id: d.id, kind: d.kind, value: d.value, by: d.created_by, confirmed: d.confirmed, votes: d.detail_votes.map(v => v.user_id) })),
          notes: c.notes.map(n => ({ id: n.id, by: n.created_by, at: n.at_seconds, body: n.body, audio: url[n.audio_path] || null, createdAt: Date.parse(n.created_at) }))
        }))
      };
    },
    async addDetail(clip_id, kind, value) { ok(await sb.rpc('suggest_detail', { p_clip: clip_id, p_kind: kind, p_value: value })); },
    async vote(detail_id, on) {
      ok(on ? await sb.from('detail_votes').upsert({ detail_id, user_id: me.user_id }, { ignoreDuplicates: true })
            : await sb.from('detail_votes').delete().eq('detail_id', detail_id).eq('user_id', me.user_id));
    },
    async confirm(id, confirmed) { ok(await sb.from('details').update({ confirmed }).eq('id', id)); },
    async removeDetail(id) { ok(await sb.from('details').delete().eq('id', id)); },
    async addNote(clip_id, { at, body, audio }) {
      let audio_path = null;
      if (audio) audio_path = await put(crypto.randomUUID(), 'note.' + (ext(audio) === 'mp4' ? 'm4a' : ext(audio)), audio);
      ok(await sb.from('notes').insert({ clip_id, at_seconds: at, body, audio_path }));
    },
    async removeNote(id) { ok(await sb.from('notes').delete().eq('id', id)); },
    async upload(u, onProgress) {
      const id = crypto.randomUUID(), poster_path = await put(id, 'poster.jpg', u.poster), video_path = await put(id, 'video.' + ext(u.file), u.file, onProgress);
      ok(await sb.from('clips').insert({ id, title: u.title, tape: u.tape, duration: u.duration, status: u.status, event_id: u.eventId || null, video_path, poster_path }));
      if (u.when) await this.addDetail(id, 'when', u.when); if (u.where) await this.addDetail(id, 'where', u.where);
      return id;
    },
    async addEvent(e) { const id = crypto.randomUUID(); ok(await sb.from('events').insert({ id, ...e })); return id; },
    async updateEvent(id, patch) { ok(await sb.from('events').update(patch).eq('id', id)); },
    async deleteEvent(id) { ok(await sb.from('events').delete().eq('id', id)); },
    async setEvent(ids, event_id) { if (ids.length) ok(await sb.from('clips').update({ event_id }).in('id', ids)); },
    // Links that save a file under a readable name: [{ id, name }] in, { id: { name, url } } out.
    async save(clips) { return media('save', { clips }); },
    async updateClip(id, patch) { ok(await sb.from('clips').update(patch).eq('id', id)); },
    async deleteClip(id, paths) {
      const old = paths.filter(p => !p.startsWith('r2/')), now = paths.filter(p => p.startsWith('r2/'));
      ok(await sb.from('clips').delete().eq('id', id)); if (old.length) ok(await bucket.remove(old)); if (now.length) await media('remove', { keys: now });
    },
    async invite(email, role) { ok(await sb.from('invites').upsert({ email, role })); },
    async uninvite(email) { ok(await sb.from('invites').delete().eq('email', email)); }
  };
};
