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
  closing: { heading: 'Read the full Criteria.' },
};
