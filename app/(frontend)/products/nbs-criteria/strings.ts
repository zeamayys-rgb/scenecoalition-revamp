// Interface text for the NbS Criteria page, in English. Indonesian will be a second object of the same shape.
// The Criteria text is not here: it comes from lib/nbs-criteria.json and stays in English in every language.
// TODO(content): interface copy written for the build, needs sign-off.
export const t = {
  version: (v: string) => `Version ${v}`,
  // The structural strip: "6 criteria · 6 progression arcs · 2 levels". The numbers are counted from the data.
  strip: { criteria: 'criteria', arcs: 'progression arcs', levels: 'levels' },
  explore: 'Explore the Criteria',
  downloadPdf: 'Download the full PDF',
  fileNote: (megabytes: number) => `PDF, ${megabytes} MB`,
  criterion: (id: number) => `Criterion ${id}`,
  arc: (id: string) => `Arc ${id}`,
  // "How it works": the primer that makes the explorer readable.
  primer: {
    criteria: { heading: 'The criteria', hint: 'Select a criterion to open it in the explorer.' },
    arcs: { heading: 'The progression arcs', hint: 'Select an arc to open it in the explorer.' },
    levels: { heading: 'The two levels', diagram: 'Half-circle diagram: the inner ring is Minimum, the outer ring is Enhanced.' },
    handover: 'Pick a criterion, then read it arc by arc.',
  },
  closing: { heading: 'Read the full Criteria.' },
};
