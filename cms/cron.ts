// Vercel Schedules call path targets with "Authorization: Bearer <CRON_SECRET>". No secret set = nobody gets in.
// ponytail: path targets because a Next.js route's Vercel function name can't be checked without the Vercel CLI;
// switch to private function targets (handleSchedule from @vercel/schedules) once `vercel build` shows the names.
export const cronAllowed = (headers: Headers) => {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret && secret.length >= 16 && headers.get('authorization') === `Bearer ${secret}`);
};
