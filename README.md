# kbTV

The website behind kbfamilytv.com, a private home movie archive for one family.

Plain HTML, CSS and JavaScript with no build step, served by GitHub Pages from the `main` branch. Sign-in and data live in Supabase. Videos live in a private Cloudflare R2 bucket, `kbtv-clips`.

The `server` folder holds copies of what runs in Supabase: `schema.sql`, `r2.sql`, `events.sql` and `open.sql`, run in that order, for the access rules, weekly backup, events and who can join, and `media.ts`, the Edge Function that checks who is asking before it hands out links to videos. Its two R2 keys are stored in Supabase as Edge Function secrets, never here.

- `config.js`: the name, tagline and Supabase address. The key in it is the publishable one, which is meant to be public. Never commit the secret key or the database password.
- `clips/`: only what plays on the public sign-in screen. Never put private family videos here.
- To let someone in, sign in as a keeper and add their email on the Family page.
