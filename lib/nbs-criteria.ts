import raw from './nbs-criteria.json';

// The SCeNe Coalition's Criteria for High-Integrity Nature-based Carbon Projects (v1.0), as data.
// Criterion, sub-criterion, arc, safeguard and indicator text in the JSON is verbatim from the publication:
// render it as it is, never retype, shorten or translate it. `meta.corrections` lists the four fixes made to the source.
// TODO(content): `page.*` and the Climate `overview` are summary copy drafted from the PDF, needs sign-off.

export type PillarId = 'nature' | 'people' | 'climate';
export type ArcId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type LevelId = 'minimum' | 'enhanced';
export type Cell = Record<LevelId, string[]>;
export type SubCriterion = { code: string; statement: string; description?: string; arcs: Partial<Record<ArcId, Cell>> | null };
export type Criterion = {
  id: number; pillar: PillarId; title: string; intro: string; subCriteria: SubCriterion[];
  noTableNote?: string; relatedArcs?: { arc: ArcId; text: string }[]; // Criterion 5 only: it has no arc tables
};
export type Pillar = { id: PillarId; label: string; heading: string; overview: string; criteria: number[]; arcNote?: string; safeguards: string[]; exampleIndicators: string[] };
export type Arc = { id: ArcId; name: string; short: string; summary: string } & Cell; // minimum, enhanced: the arc's own activities (its overview page in the PDF)
type Copy = { heading: string; lead: string; points?: string[] };
type Data = {
  meta: { title: string; shortName: string; version: string };
  levels: { id: LevelId; label: string; pdfLabel: string; meaning: string }[];
  pillars: Pillar[]; arcs: Arc[]; criteria: Criterion[];
  audiences: { id: string; label: string; who: string; use: string }[];
  page: Record<'what' | 'why' | 'how' | 'who', Copy>;
};

export const { meta, levels, pillars, arcs, criteria, audiences, page } = raw as unknown as Data;

const cells = criteria.flatMap((c) => c.subCriteria.flatMap((s) => Object.values(s.arcs ?? {})));

// The structure of the Criteria, counted from the data. These are the only numbers the page shows.
// Where the publication's half-circle for each arc is cut into its activities, per level, measured from the PDF's arc pages
// (0 is the left end of the base line, 1 the right end). The cuts are not even: an Enhanced activity sits over the Minimum
// activities it builds on, so the two rings share cut lines. One cut fewer than the level has activities.
export const arcCuts: Record<ArcId, Record<LevelId, number[]>> = {
  A: { minimum: [0.155, 0.4, 0.56, 0.715], enhanced: [0.4, 0.715] },
  B: { minimum: [0.185, 0.35, 0.64], enhanced: [0.35, 0.64, 0.82] },
  C: { minimum: [0.5], enhanced: [0.5] },
  D: { minimum: [], enhanced: [0.5] },
  E: { minimum: [0.255, 0.5, 0.755], enhanced: [0.5, 0.755] },
  F: { minimum: [0.73], enhanced: [0.19, 0.36, 0.545, 0.73] },
};

export const counts = {
  groups: pillars.length,
  criteria: criteria.length,
  subCriteria: criteria.reduce((n, c) => n + c.subCriteria.length, 0),
  arcs: arcs.length,
  levels: levels.length,
  tables: cells.length,
  activities: cells.reduce((n, c) => n + c.minimum.length + c.enhanced.length, 0),
};

export const criteriaOf = (p: Pillar) => criteria.filter((c) => c.pillar === p.id);

// One view of the explorer. `arc` is null where there is no arc table to show (Criterion 5).
export type Selection = { pillar: Pillar; criterion: Criterion; sub: SubCriterion; arc: ArcId | null };

// A valid selection for a sub-criterion. Keeps the wanted arc when that sub-criterion has a table for it, else takes its first.
export function select(sub: SubCriterion, arc?: string | null): Selection {
  const criterion = criteria.find((c) => c.subCriteria.includes(sub))!;
  const covered = arcs.map((a) => a.id).filter((id) => sub.arcs?.[id]);
  return { pillar: pillars.find((p) => p.id === criterion.pillar)!, criterion, sub, arc: covered.find((id) => id === arc) ?? covered[0] ?? null };
}

// Reads ?c=1A&arc=A. Anything missing or unknown falls back to the first option at that level, so the default is Nature › 1 › 1.A › Arc A.
export function parseSelection(c?: string | null, arc?: string | null): Selection {
  const m = /^(\d)\.?([a-z])?$/i.exec(c?.trim() ?? '');
  const criterion = criteria.find((x) => String(x.id) === m?.[1]) ?? criteria[0];
  const code = `${criterion.id}.${(m?.[2] ?? '').toUpperCase()}`;
  return select(criterion.subCriteria.find((s) => s.code === code) ?? criterion.subCriteria[0], arc?.trim().toUpperCase());
}

export const toQuery = (s: Selection) => `?c=${s.sub.code.replace('.', '')}${s.arc ? `&arc=${s.arc}` : ''}`;
