import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import path from 'path';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { Documents } from './cms/collections/Documents';
import { Items, timezones } from './cms/collections/Items';
import { Media } from './cms/collections/Media';
import { AuditLog, ReviewComments } from './cms/collections/review';
import { Rsvps } from './cms/collections/Rsvps';
import { Categories, Countries, Languages, Organisations, Topics, Types } from './cms/collections/taxonomies';
import { Users } from './cms/collections/Users';
import { retentionEndpoint } from './cms/retention';
import { cronAllowed } from './cms/cron';
import { Stats, trackEndpoint } from './cms/stats';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · SCeNe Knowledge Hub' },
    // Events are entered in the organiser's local time; the secretariat sits in Jakarta.
    timezones: { supportedTimezones: timezones, defaultTimezone: 'Asia/Jakarta' },
    components: {
      beforeNavLinks: ['/cms/admin/AnalyticsNavLink', '/cms/admin/CategoryNavLinks'],
      beforeDashboard: ['/cms/admin/ReviewQueue'],
      views: { analytics: { Component: '/cms/admin/Analytics', path: '/analytics', meta: { title: 'Analytics' } } },
    },
  },
  collections: [Items, Rsvps, Media, Documents, Categories, Types, Topics, Countries, Languages, Organisations, Users, ReviewComments, AuditLog, Stats],
  endpoints: [trackEndpoint, retentionEndpoint],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // Local: Postgres from docker-compose.yml, schema pushed automatically. Vercel: Neon, which sets the same variable;
  // production never pushes, so schema changes ship as files in migrations/, applied by `npm run ci` on each deploy.
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL || '' } }),
  upload: { limits: { fileSize: 25 * 1024 * 1024 } },
  sharp,
  plugins: [
    // Uploads go to Vercel Blob when BLOB_READ_WRITE_TOKEN is set (on Vercel), else to media/ and documents/ on disk.
    // Client uploads send files from the browser straight to Blob, past the 4.5 MB limit on Vercel function requests.
    // Files are served from Blob's CDN, not through Payload, for the same limit on responses. Both collections are public.
    vercelBlobStorage({
      token: process.env.BLOB_READ_WRITE_TOKEN,
      clientUploads: true,
      alwaysInsertFields: true, // same database columns with or without Blob, so one set of migrations fits both
      collections: { media: { disablePayloadAccessControl: true }, documents: { disablePayloadAccessControl: true } },
    }),
  ],
  // Scheduled publishing runs as a job. Locally it runs every minute inside the dev server (only inside `next dev`:
  // a running cron would keep CLI commands such as seed and generate:types from exiting).
  // On Vercel, the "publish-scheduled" schedule in vercel.json calls /api/payload-jobs/run with CRON_SECRET.
  jobs: {
    access: { run: ({ req }) => Boolean(req.user) || cronAllowed(req.headers) },
    ...(process.env.NEXT_RUNTIME && process.env.NODE_ENV === 'development' && { autoRun: [{ cron: '* * * * *', queue: 'default' }] }),
  },
});
