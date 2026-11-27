// Cutover check (PLAN.md 7.6): every /knowledge-hub URL in the live sitemap must answer 200 or a permanent redirect
// on the new site. Usage: npm run check:cutover -- [new site, default http://localhost:3000]
// Imported posts redirect only once they are published, so run this again after publishing them.
const LIVE = 'https://scenecoalition.org';
const target = process.argv[2] ?? 'http://localhost:3000';
const xml = await (await fetch(`${LIVE}/sitemap.xml`, { headers: { 'User-Agent': 'SCeNe Knowledge Hub cutover check' } })).text();
const paths = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => p.startsWith('/knowledge-hub'));
let failed = 0;
for (const path of paths) {
  const res = await fetch(target + path, { redirect: 'manual' });
  const ok = res.status === 200 || res.status === 301 || res.status === 308;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${res.status} ${path}${res.headers.get('location') ? ` → ${res.headers.get('location')}` : ''}`);
}
console.log(`${paths.length - failed} of ${paths.length} Knowledge Hub URLs answer correctly on ${target}.`);
process.exit(failed ? 1 : 0);
