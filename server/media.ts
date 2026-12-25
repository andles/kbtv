// kbTV media: hands out short-lived links to files in Cloudflare R2.
// Every request runs as the signed-in person, so the database's own rules decide what they may see.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { AwsClient } from "npm:aws4fetch@1.0.20";

const ROOT = "https://d4bc209592de327ae279bf3c396cd86b.r2.cloudflarestorage.com/kbtv-clips/";
const SITE = "https://kbfamilytv.com", PART = 16 * 1024 * 1024, MAX = 5e9, HOUR = 3600;
const env = (k: string) => Deno.env.get(k) ?? "";
const first = (k: string) => { try { return Object.values(JSON.parse(env(k)))[0] as string } catch { return "" } };
const PUBLIC_KEY = env("SUPABASE_ANON_KEY") || first("SUPABASE_PUBLISHABLE_KEYS"), ADMIN_KEY = env("SUPABASE_SERVICE_ROLE_KEY") || first("SUPABASE_SECRET_KEYS");
const r2 = new AwsClient({ accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY"), service: "s3", region: "auto" });
const cors = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST", "Vary": "Origin" };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const url = (key: string, q: Record<string, string | number> = {}) => { const u = new URL(ROOT + key); for (const k in q) u.searchParams.set(k, String(q[k])); return u };
const sign = async (key: string, method = "GET", q = {}, seconds = 24 * HOUR) => (await r2.sign(url(key, { ...q, "X-Amz-Expires": seconds }), { method, aws: { signQuery: true } })).url;
const TYPES: Record<string, string> = { mp4: "video/mp4", mov: "video/mp4", webm: "video/webm", jpg: "image/jpeg", m4a: "audio/mp4", ogg: "audio/ogg" };
class Refused extends Error { constructor(m: string, public status = 403) { super(m) } }

async function r2ok(key: string, q: Record<string, string>, init: RequestInit) {
  const r = await r2.fetch(url(key, q), init), text = await r.text();
  if (!r.ok || text.includes("<Error>")) { console.error("R2", r.status, text.slice(0, 300)); throw new Refused("Storage did not accept that. Please try again.", 502) }
  return text;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (req.method !== "POST") throw new Refused("Not found", 404);
    const body = await req.json();

    if (body.action === "backup") {
      const admin = createClient(env("SUPABASE_URL"), ADMIN_KEY);
      const { data: allowed } = await admin.rpc("backup_key_ok", { p_key: String(body.key ?? "") });
      if (allowed !== true) throw new Refused("Not allowed");
      const out: Record<string, unknown> = { made: new Date().toISOString() };
      for (const t of ["members", "invites", "events", "clips", "details", "detail_votes", "notes"]) {
        const rows: unknown[] = [];
        for (let i = 0; ; i += 1000) { const { data, error } = await admin.from(t).select("*").range(i, i + 999); if (error) throw error; rows.push(...data); if (data.length < 1000) break }
        out[t] = rows;
      }
      const key = `backups/kbtv-${new Date().toISOString().slice(0, 10)}.json`;
      await r2ok(key, {}, { method: "PUT", body: JSON.stringify(out), headers: { "Content-Type": "application/json" } });
      return reply({ saved: key });
    }

    const db = createClient(env("SUPABASE_URL"), PUBLIC_KEY, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace(/^Bearer /i, ""));
    if (!user) throw new Refused("Please sign in again.", 401);
    const { data: member } = await db.rpc("is_member"); if (member !== true) throw new Refused("Only invited family can do that.");
    const mine = `r2/${user.id}/`, own = (k: unknown): k is string => typeof k === "string" && k.startsWith(mine) && /^r2\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[a-z]+\.[a-z0-9]{2,5}$/.test(k);

    if (body.action === "links") { // links for everything this person is allowed to see
      const keys = new Set<string>();
      for (const [t, cols] of [["clips", ["video_path", "poster_path"]], ["notes", ["audio_path"]]] as [string, string[]][])
        for (let i = 0; ; i += 1000) { const { data, error } = await db.from(t).select(cols.join()).range(i, i + 999); if (error) throw error; for (const r of data as any[]) for (const c of cols) if (r[c]?.startsWith("r2/")) keys.add(r[c]); if (data.length < 1000) break }
      return reply(Object.fromEntries(await Promise.all([...keys].map(async (k) => [k, await sign(k)]))));
    }
    if (body.action === "save") { // the same, for one clip or a whole event, but the browser saves the file under a readable name
      const want = new Map<string, string>((Array.isArray(body.clips) ? body.clips : []).slice(0, 500).map((c: any) => [String(c.id), String(c.name).replace(/[^\p{L}\p{N} ._(),'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "Clip"]));
      const { data, error } = await db.from("clips").select("id,video_path").in("id", [...want.keys()]); if (error) throw error;
      return reply(Object.fromEntries(await Promise.all(data.filter((c) => c.video_path.startsWith("r2/")).map(async (c) => {
        const name = `${want.get(c.id)}.${c.video_path.split(".").pop()}`, coded = encodeURIComponent(name).replace(/['()*]/g, (x) => "%" + x.charCodeAt(0).toString(16).toUpperCase());
        return [c.id, { name, url: await sign(c.video_path, "GET", { "response-content-disposition": `attachment; filename*=UTF-8''${coded}` }) }];
      }))));
    }
    if (body.action === "start") {
      const ext = String(body.name).split(".").pop() ?? "", size = Number(body.size);
      if (!own(body.key = `${mine}${body.folder}/${body.name}`) || !TYPES[ext]) throw new Refused("That kind of file can't be added.", 400);
      if (!(size > 0 && size <= MAX)) throw new Refused("That file is too big.", 400);
      const xml = await r2ok(body.key, { uploads: "" }, { method: "POST", headers: { "Content-Type": TYPES[ext] } }), id = xml.match(/<UploadId>([^<]+)</)?.[1];
      if (!id) throw new Refused("Storage did not start the upload.", 502);
      const parts = Math.ceil(size / PART);
      return reply({ key: body.key, id, part: PART, urls: await Promise.all(Array.from({ length: parts }, (_, i) => sign(body.key, "PUT", { partNumber: i + 1, uploadId: id }, 12 * HOUR))) });
    }
    if (body.action === "finish") {
      if (!own(body.key) || !Array.isArray(body.etags)) throw new Refused("Not allowed");
      const xml = `<CompleteMultipartUpload>${body.etags.map((e: string, i: number) => `<Part><PartNumber>${i + 1}</PartNumber><ETag>"${String(e).replace(/[^\w-]/g, "")}"</ETag></Part>`).join("")}</CompleteMultipartUpload>`;
      await r2ok(body.key, { uploadId: String(body.id) }, { method: "POST", body: xml }); return reply({ key: body.key });
    }
    if (body.action === "cancel") { if (!own(body.key)) throw new Refused("Not allowed"); await r2ok(body.key, { uploadId: String(body.id) }, { method: "DELETE" }); return reply({ ok: true }) }
    if (body.action === "remove") {
      const { data: keeper } = await db.rpc("is_keeper"), keys = (body.keys ?? []).filter((k: unknown) => typeof k === "string" && k.startsWith("r2/"));
      if (!keys.every((k: string) => keeper === true || own(k))) throw new Refused("Not allowed");
      for (const k of keys) await r2ok(k, {}, { method: "DELETE" }); return reply({ ok: true });
    }
    throw new Refused("Not found", 404);
  } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message }, e.status);
    console.error(e); return reply({ error: "Something went wrong. Please try again." }, 500);
  }
});
