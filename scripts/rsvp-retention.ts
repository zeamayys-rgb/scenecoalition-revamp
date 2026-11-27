// Runs the RSVP clean-up by hand (cms/retention.ts). On Vercel it runs daily from vercel.json.
import { getPayload } from 'payload';
import { deleteOldRsvps } from '../cms/retention';
import config from '../payload.config';

await deleteOldRsvps(await getPayload({ config }));
process.exit(0);
