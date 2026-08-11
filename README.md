# Mindchord Provider Dashboard

🔗 https://dash.mindchord.net

The provider dashboard for the Mindchord app. Providers use it to manage clients, set protocols, review sessions, and administer the organization.
This repo was split from the `mindchord-website` repo so the full history can be found there.

## Links

*Prod* https://dash.mindchord.net

*Hosting* https://app.netlify.com

*Domain management* https://dash.cloudflare.com/

*Database* https://supabase.com/dashboard

## Stack

* **Netlify** for hosting and server-side functions
* **Eleventy** for static generation and templating
* **Supabase API** for auth (email OTP) and DB read and write. Gated by RLS

## Dev

### Requirements

* npm

### Scripts

* `npm run dev` runs the dev server at http://localhost:8080

* `npm run build` builds to `dist/`

(Netlify functions can only be tested in prod)

## Deployment

Netlify auto-deploys on git pushes to `main` and runs `npm install && npm run build`(see `netlify.toml`)

## Environment variables

Stored at Netlify → Site settings → Environment variables.

| Variable                    | Used by                      | Notes                                                                                         |
| --------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------- |
| `SUPABASE_URL`              | all functions                | Falls back to a hardcoded project URL.                                                        |
| `SUPABASE_SERVICE_ROLE_KEY` | `add-client`, `mint-licence` | Bypasses RLS, so every function using it must authenticate its caller itself.                 |
| `MINDCHORD_LICENCE_KEY`     | `mint-licence`               | Base64-encoded 32-byte Ed25519 seed. Must match the public key embedded in the desktop build. |

The browser-side publishable anon key is hardcoded in `src/scripts/console_auth.js`.
