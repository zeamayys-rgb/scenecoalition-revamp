# Deploying the Knowledge Hub to Vercel

What the code already does, and the steps that need a WRI account. Nothing here has been run against a real Vercel project yet.

## Already in the code

- **Database migrations.** `migrations/` holds the full database layout. `npm run ci` (the Vercel build command in `vercel.json`) runs `payload migrate` and then `next build`, so each deploy applies new migrations before the site goes live. Locally the database still updates itself while `npm run dev` runs.
- **File storage.** When `BLOB_READ_WRITE_TOKEN` is set, images and documents go to Vercel Blob and are served from its CDN. Editors' browsers upload straight to Blob, so files up to the 25 MB limit work (Vercel functions stop at 4.5 MB). Without the token, files stay on disk as now.
- **Schedules** (`vercel.json`):
  - `publish-scheduled`, every 15 minutes (the most the Hobby plan allows; every 5 on Pro): publishes items whose scheduled time has passed.
  - `rsvp-retention`, daily at 03:00 Jakarta time: deletes RSVP details 90 days after an event ends.
  - Both are refused unless the request carries `CRON_SECRET`.

## One-time setup (needs a WRI Vercel team)

1. Create the project from this repository in WRI's Vercel team. The framework is detected; the build command comes from `vercel.json`.
2. Add a Neon Postgres database from the Vercel Marketplace and connect it to the project. It sets `DATABASE_URL`. Turn on a separate database branch per Preview deployment, so previews never migrate production.
3. Create a Blob store and connect it to the project. It sets `BLOB_READ_WRITE_TOKEN`.
4. Set the other variables for Production (and Preview, with different values): `PAYLOAD_SECRET`, `CRON_SECRET` and `NEXT_PUBLIC_SERVER_URL`. See `.env.example`.
5. Deploy. The first build creates all tables.
6. Create the first Admin: open `/admin` on the deployed site and fill in the first-user form. Do this straight after the first deploy, because whoever gets there first becomes Admin.
7. Bring in content, from a computer with the production `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN` in `.env`:
   - `npm run seed:taxonomies` adds the types, topics, countries and languages, without the sample items. (Plain `npm run seed` also adds the 35 samples; use it only on preview databases.)
   - `npm run import:live` re-imports the 12 old posts and their 21 images straight from the live site into Blob. The local copies are not needed.
8. Check the Schedules tab in the Vercel project: both schedules should show a next run. Use **Run Schedule** once on each and expect a 200.
9. Before switching the domain, run `npm run check:cutover` against the new site. It should show no failures once the 12 imported posts are published.

## Changing the content model later

After changing a collection or field: `npm run migrate:create <name>`, then commit the new files in `migrations/`. Never edit a migration that has already been deployed.

## Notes

- Functions run in Singapore (`regions` in `vercel.json`), next to the Neon database and Blob store.
- The project is on the Hobby plan: schedules run at most every 15 minutes, with up to 15 minutes of delay, so a scheduled item can go live up to about 30 minutes late. On Pro, change `publish-scheduled` back to `*/5 * * * *`. Hobby is for personal, non-commercial use; move the project to a WRI team before launch.
- The schedules call public addresses protected by `CRON_SECRET`. Vercel recommends private function targets instead. Switch once `vercel build` shows the function names; see `cms/cron.ts`.
