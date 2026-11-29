// Interface text for the NbS Criteria page, in English. Indonesian will be a second object of the same shape.
import type { ArcId, LevelId } from '@/lib/nbs-criteria';
// The Criteria text is not here: it comes from lib/nbs-criteria.json and stays in English in every language.
// TODO(content): interface copy written for the build, needs sign-off.
export const t = {
  heroCredit: 'Image © Annisa Nindyarini/WRI Indonesia', // as the publication credits its cover image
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
    arcs: {
      heading: 'The progression arcs',
      hint: 'Select an arc to see its activities on the half-circle.',
      one: 'Progression arc',
      shortNote: 'Long activities are shortened on the drawing. Hover a label for the publication\u2019s wording.',
      open: (id: string) => `Open arc ${id} in the explorer`,
    },
    levels: { heading: 'The two levels' },
    handover: 'Pick a criterion,\nthen read it arc by arc.', // the line break is shown (whitespace-pre-line)
  },
  // The explorer: one sub-criterion, one arc, two levels at a time.
  explorer: {
    heading: 'Explore the Criteria',
    trail: 'You are here',
    group: 'Criterion group',
    criterion: 'Criterion',
    sub: 'Sub-criterion',
    level: 'Level',
    readMore: 'Read more',
    readLess: 'Show less',
    notCovered: 'Not covered',
    wheelPlace: (level: string, i: number, n: number) => `${level} activity ${i} of ${n}`,
    // These are counts of the activities listed in the publication. They are not scores.
    counts: (minimum: number, enhanced: number) => `Activities: ${minimum} minimum · ${enhanced} enhanced`,
    activities: (n: number) => `${n} ${n === 1 ? 'activity' : 'activities'}`,
    // The fan: six wedges, one per arc. Each wedge is a tab with a full name.
    arcs: 'Progression arcs',
    arcTab: (id: string, name: string, minimum: number, enhanced: number) => `Arc ${id}, ${name}: ${minimum} minimum ${minimum === 1 ? 'activity' : 'activities'}, ${enhanced} enhanced ${enhanced === 1 ? 'activity' : 'activities'}`,
    arcTabOff: (id: string, name: string) => `Arc ${id}, ${name}: not covered`,
    fanNote: 'Each dot is one activity listed in the publication. The numbers are activity counts, not scores.',
    noScript: 'Changing the selection needs JavaScript. Every criterion, arc and activity is in the PDF.',
    safeguards: (n: number) => `Safeguards every project must meet (${n})`,
    indicators: (n: number) => `Example indicators (${n})`,
    noTables: { subs: 'Sub-criteria', related: 'Related progression arcs', link: 'ICVCM Core Carbon Principles', newTab: 'opens in a new tab' },
  },
  closing: { heading: 'Read the full Criteria.', credit: 'Image © Filip Agoo & Everland' }, // credit as printed in the publication
};

// TODO(content): short labels for the half-circle in the primer, one per activity of each arc, in the publication's order and level.
// They were written for the build and are not the publication's wording; an activity of 45 characters or fewer is kept as printed.
// The self-check holds the counts against the data.
export const arcShort: Record<ArcId, Record<LevelId, string[]>> = {
  A: {
    minimum: ['Conduct stakeholder mapping.', 'Community involvement', 'Undertake FPIC process with rights holders.', 'Co-develop management plans.', 'Tailored consultations'],
    enhanced: ['Further stakeholder disaggregation', 'Capacity building', 'Further tailored consultations'],
  },
  B: {
    minimum: ['Projections before interventions', 'Project-level baseline', 'Static baseline or projected trend', 'Standard protocols with ground-truthing'],
    enhanced: ['Landscape-level baseline, where relevant', 'Dynamic baseline, where relevant', 'More in-situ data, fewer proxies', 'High-resolution tools and traditional knowledge'],
  },
  C: {
    minimum: ['Activities necessary for positive impact', 'Satisfies methodology requirements'],
    enhanced: ['Additional activities to increase impact', 'Exceeds methodology requirements'],
  },
  D: {
    minimum: ['Activities within the project zone'],
    enhanced: ['Assess including the surrounding landscape', 'Scale to the surrounding landscape, where relevant'],
  },
  E: {
    minimum: ['Risk assessment', 'Risk register', 'Risk management structure and roles', 'Periodic updates (e.g., every five years)'],
    enhanced: ['Wider risk analysis', 'More risk management capacity', 'More frequent updates (e.g., every two years or less)'],
  },
  F: {
    minimum: ['MEL strategy with clear metrics', 'Regular monitoring and adaptive management'],
    enhanced: ['Increase quality of indicators and indices.', 'Increase number of indicators and indices.', 'More frequent data, wider sampling', 'Decrease use of proxies.', 'Periodic revision of indicators and indices'],
  },
};
