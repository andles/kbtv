# kbTV

The website behind kbfamilytv.com, a private home movie archive for one family.

Plain HTML, CSS and JavaScript with no build step, served by GitHub Pages from the `main` branch. Sign-in, data and videos live in Supabase, and `schema.sql` holds the access rules.

- `config.js`: the name, tagline and Supabase address. The key in it is the publishable one, which is meant to be public. Never commit the secret key or the database password.
- `clips/`: only what plays on the public sign-in screen. Never put private family videos here.
- `shrink.js`: makes videos over `maxMB` smaller before upload, using Mediabunny (MPL-2.0, in `vendor/`).
- To let someone in, sign in as a keeper and add their email on the Family page.
