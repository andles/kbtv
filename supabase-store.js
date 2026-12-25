// The real back end: Supabase sign-in, database and private file storage.
// Who may see or change what is enforced by the rules in schema.sql, not here.
window.makeSupabaseStore = async function (cfg) {
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.append(s); });
  await Promise.all([script('vendor/supabase.js'), script('vendor/tus.js')]);
  const sb = supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { flowType: 'pkce' } });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  const here = location.origin + location.pathname, bucket = sb.storage.from('clips');
  let me = null;
  const ext = f => (f.name?.match(/\.([a-z0-9]{2,5})$/i)?.[1] || f.type.split('/')[1]?.split(';')[0] || 'bin').toLowerCase();
  async function put(path, file, onProgress) {
    const { session } = ok(await sb.auth.getSession());
    if (!onProgress) return ok(await bucket.upload(path, file, { contentType: file.type }));
    // Large files go up in resumable 6 MB pieces, so a dropped connection doesn't start over.
    await new Promise((done, fail) => new tus.Upload(file, {
      endpoint: cfg.supabaseUrl + '/storage/v1/upload/resumable', chunkSize: 6 * 1024 * 1024, retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: { authorization: 'Bearer ' + session.access_token, apikey: cfg.supabaseKey }, uploadDataDuringCreation: true, removeFingerprintOnSuccess: true,
      metadata: { bucketName: 'clips', objectName: path, contentType: file.type, cacheControl: '3600' },
      onProgress: (a, b) => onProgress(a / b), onSuccess: done, onError: fail
    }).start());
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
      const [clips, members, invites] = await Promise.all([
        sb.from('clips').select('*, details(*, detail_votes(user_id)), notes(*)').order('created_at').then(ok),
        sb.from('members').select('*').then(ok), sb.from('invites').select('*').then(ok)]);
      const paths = clips.flatMap(c => [c.video_path, c.poster_path, ...c.notes.map(n => n.audio_path)]).filter(Boolean), url = {};
      for (let i = 0; i < paths.length; i += 500) ok(await bucket.createSignedUrls(paths.slice(i, i + 500), 86400)).forEach(s => url[s.path] = s.signedUrl);
      return {
        members: members.map(m => ({ id: m.user_id, name: m.name, email: m.email, avatar: m.avatar_url, role: m.role })), invites,
        clips: clips.map(c => ({
          id: c.id, title: c.title, tape: c.tape, duration: c.duration, status: c.status, by: c.created_by, createdAt: Date.parse(c.created_at),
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
      if (audio) { audio_path = `${me.user_id}/${crypto.randomUUID()}/note.${ext(audio)}`; await put(audio_path, audio); }
      ok(await sb.from('notes').insert({ clip_id, at_seconds: at, body, audio_path }));
    },
    async removeNote(id) { ok(await sb.from('notes').delete().eq('id', id)); },
    async upload(u, onProgress) {
      const id = crypto.randomUUID(), dir = `${me.user_id}/${id}`, video_path = `${dir}/video.${ext(u.file)}`, poster_path = `${dir}/poster.jpg`;
      await put(poster_path, u.poster); await put(video_path, u.file, onProgress);
      ok(await sb.from('clips').insert({ id, title: u.title, tape: u.tape, duration: u.duration, status: u.status, video_path, poster_path }));
      if (u.when) await this.addDetail(id, 'when', u.when); if (u.where) await this.addDetail(id, 'where', u.where);
      return id;
    },
    async updateClip(id, patch) { ok(await sb.from('clips').update(patch).eq('id', id)); },
    async deleteClip(id, paths) { ok(await bucket.remove(paths)); ok(await sb.from('clips').delete().eq('id', id)); },
    async invite(email, role) { ok(await sb.from('invites').upsert({ email, role })); },
    async uninvite(email) { ok(await sb.from('invites').delete().eq('email', email)); }
  };
};
