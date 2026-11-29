# Running the SCeNe Website locally (handoff notes)

What was done on 2026-11-27, on branch `knowledge-hub`, to get the app running. Use this as context for further work.

## Stack

- Next.js 16.4.6 (Turbopack) and Payload CMS 3.94.2 in one app
- Postgres 17 for local development, from `docker-compose.yml`. Production uses Neon on Vercel.
- The `.env` file sets `DATABASE_URL`, `PAYLOAD_SECRET` and `CRON_SECRET`. Do not print or commit their values.

## Steps

1. **Check for files that iCloud has offloaded.** The repo is in `~/Documents`, which iCloud syncs. If iCloud has offloaded files ("dataless" files), the dev server can hang with no output.
   ```bash
   find . -type f -flags +dataless | wc -l   # should be 0
   ```
   On 2026-11-27 the count was 0, so no fix was needed.
2. **Start Postgres.** On 2026-11-27 it was already running on `127.0.0.1:5432`. Start it if it is not:
   ```bash
   docker compose up -d
   ```
3. **Start the dev server.**
   ```bash
   npm run dev
   ```
   The server was ready in about 0.4 s at http://localhost:3000.
4. **Smoke test.** All three routes returned 200:
   | Route | Title | First load |
   |---|---|---|
   | `/` | SCeNe Coalition \| Nature-based solutions in Southeast Asia | ~1 s |
   | `/knowledge-hub` | Knowledge Hub \| SCeNe Coalition | ~4.8 s (Payload reads the database schema on the first request) |
   | `/admin` | Dashboard · SCeNe Knowledge Hub | ~2.8 s |

## Known notes

- **Node version mismatch.** The local Node is v24.15.0. `package.json` `engines` asks for `^24.22.3` or newer. The app still works. If you see strange runtime errors, upgrade Node first.
- **No email service.** Payload warns `No email adapter provided`. Emails are written to the console instead of sent. This is expected locally.
- The dev server log shows that the experimental `turbopackServerFastRefresh` flag is turned off. This is harmless.

## Other useful scripts

- `npm run seed` loads seed data. `npm run seed:taxonomies` loads taxonomies only, without sample content.
- `npm run generate:types` regenerates `payload-types.ts`.
- `npm run ci` runs `payload migrate`, then `next build`. This is the production build path.
