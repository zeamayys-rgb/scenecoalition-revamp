import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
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
  endpoints: [trackEndpoint],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // Local: Postgres from docker-compose.yml. Vercel: Neon, which sets the same variable.
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL || '' } }),
  // ponytail: one limit for images and documents. Vercel functions cap request bodies at 4.5 MB,
  // so deployed uploads need Vercel Blob client uploads (Phase 1 provisioning step).
  upload: { limits: { fileSize: 25 * 1024 * 1024 } },
  sharp,
  // Scheduled publishing runs as a job. Locally it runs every minute inside the dev server.
  // ponytail: on Vercel, add a Vercel Schedule that calls /api/payload-jobs/run every few minutes (Phase 8 deploy step).
  // Only inside `next dev`: a running cron would keep CLI commands (seed, generate:types) from exiting.
  jobs: process.env.NEXT_RUNTIME && process.env.NODE_ENV === 'development' ? { autoRun: [{ cron: '* * * * *', queue: 'default' }] } : {},
});
