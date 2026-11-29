// Self-check for the NbS Criteria data and the explorer's URL selection: npx tsx lib/nbs-criteria.check.ts
import assert from 'node:assert/strict';
import { activityShort } from '../app/(frontend)/products/nbs-criteria-v2/activityShort';
import { arcShort } from '../app/(frontend)/products/nbs-criteria/strings';
import { arcCuts, arcs, audiences, counts, criteria, criteriaOf, page, parseSelection, pillars, toQuery } from './nbs-criteria';

// Totals in the publication: 18 sub-criteria, 63 arc tables, 269 activities.
assert.deepEqual(counts, { groups: 3, criteria: 6, subCriteria: 18, arcs: 6, levels: 2, tables: 63, activities: 269 });

// Spot-checks against the PDF (brief, section 9): sub-criterion × arc → minimum, enhanced.
for (const [code, arc, min, enh] of [['1.A', 'A', 2, 5], ['1.B', 'C', 3, 7], ['2.C', 'E', 5, 4], ['4.C', 'F', 1, 4], ['6.A', 'C', 1, 6]] as const) {
  const s = parseSelection(code, arc);
  assert.equal(s.sub.code, code);
  assert.deepEqual([s.sub.arcs![arc]!.minimum.length, s.sub.arcs![arc]!.enhanced.length], [min, enh], `${code} × ${arc}`);
}

// The three irregularities are in the data, not papered over.
for (const c of criteria.filter((x) => x.pillar === 'people')) for (const s of c.subCriteria) assert.ok(s.arcs && !s.arcs.D, `${s.code} has no Arc D table`);
assert.ok(pillars.find((p) => p.id === 'people')!.arcNote, 'People explains the missing Arc D');
const c5 = criteria.find((c) => c.id === 5)!;
assert.ok(c5.subCriteria.every((s) => s.arcs === null) && c5.noTableNote && c5.relatedArcs?.length === 3, 'Criterion 5 has statements only');
assert.deepEqual(pillars.map((p) => [p.id, p.safeguards.length]), [['nature', 4], ['people', 11], ['climate', 0]]);

// Deep links: unknown values fall back to the default, never an error.
assert.equal(toQuery(parseSelection(null, null)), '?c=1A&arc=A');
assert.equal(toQuery(parseSelection('zz', '9')), '?c=1A&arc=A');
assert.equal(toQuery(parseSelection('9Z', 'C')), '?c=1A&arc=C');
assert.equal(toQuery(parseSelection('2b', 'e')), '?c=2B&arc=E');
assert.equal(toQuery(parseSelection('2.B', 'D')), '?c=2B&arc=A', 'Arc D is not covered under People');
assert.equal(toQuery(parseSelection('4', 'F')), '?c=4A&arc=F');
assert.equal(toQuery(parseSelection('4Z', 'F')), '?c=4A&arc=F');
assert.equal(toQuery(parseSelection('5C', 'B')), '?c=5C', 'Criterion 5 has no arc to select');

// Hick's law: no level of the cascade offers more than six options.
assert.ok([pillars.length, arcs.length, ...pillars.map((p) => criteriaOf(p).length), ...criteria.map((c) => c.subCriteria.length)].every((n) => n >= 1 && n <= 6));

// The drafted copy types two counts by hand. They must match the data.
assert.ok(page.how.points![0].startsWith(`${counts.criteria} criteria in ${counts.groups} groups`));
assert.ok(page.how.points![2].startsWith(`${counts.arcs} progression arcs`));

// Copy limits (brief, section 6): one lead plus at most three points, no paragraph over about 40 words.
const words = (s: string) => s.trim().split(/\s+/).length;
for (const k of ['what', 'why', 'who'] as const) {
  assert.ok((page[k].points?.length ?? 0) <= 3, `${k}: at most three points`);
  for (const s of [page[k].lead, ...(page[k].points ?? [])]) assert.ok(words(s) <= 40, `${k}: "${s.slice(0, 40)}…" is over 40 words`);
}
assert.equal(audiences.length, 3);

// The primer's short labels: one per arc activity, same level, and a short activity is kept as printed.
for (const arc of arcs) for (const level of ['minimum', 'enhanced'] as const) {
  assert.equal(arcShort[arc.id][level].length, arc[level].length, `arc ${arc.id} ${level}: one short label per activity`);
  const cuts = arcCuts[arc.id][level];
  assert.equal(cuts.length, arc[level].length - 1, `arc ${arc.id} ${level}: one cut fewer than activities`);
  assert.ok([0, ...cuts, 1].every((c, i, all) => i === 0 || c > all[i - 1]), `arc ${arc.id} ${level}: cuts run left to right`);
  arc[level].forEach((full, i) => { if (full.length <= 45) assert.equal(arcShort[arc.id][level][i], full, `arc ${arc.id} ${level} ${i + 1}: kept as printed`); });
}

// v2's short labels: one per activity of every table, same level.
for (const c of criteria) for (const sub of c.subCriteria) for (const [arc, cell] of Object.entries(sub.arcs ?? {})) for (const level of ['minimum', 'enhanced'] as const)
  assert.equal(activityShort[sub.code]?.[arc as 'A']?.[level].length, cell[level].length, `${sub.code} arc ${arc} ${level}: one short label per activity`);

console.log('nbs criteria: ok');
