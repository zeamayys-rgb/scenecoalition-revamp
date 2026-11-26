// Shared by the hub grid (client) and article pages (server), so it lives outside the 'use client' module.
/* Planned coverage, not published work. Every card links to the relevant offer
   page rather than an article, so nothing here is presented as a finished
   resource — see the approval slot rendered above the grid. Swap an entry's
   `planned` to false once the piece itself exists and `href` points at it. */
export const resources = [
  {
    type: 'Stories',
    label: 'Field story',
    title: 'Turning ancestral-domain knowledge into a stronger project plan',
    summary: 'How community priorities, local stewardship and spatial evidence can come together before a nature-based project seeks finance.',
    audience: 'For frontline organisations',
    image: '/images/project-feature.jpg',
    href: '/what-we-offer/tool',
    related: 'Explore the NbS Tool',
  },
  {
    type: 'Stories',
    label: 'Field story',
    title: 'Making social-forestry evidence useful beyond the permit',
    summary: 'A practical look at documenting land, livelihoods and conservation outcomes so community plans remain useful to future partners.',
    audience: 'For community project teams',
    image: '/images/testimonials/adios.jpg',
    href: '/what-we-offer/incubator',
    related: 'Explore the Incubator',
  },
  {
    type: 'Articles',
    label: 'Explainer',
    title: 'What high-integrity nature-based solutions look like in practice',
    summary: 'A plain-language introduction to the climate, biodiversity and social safeguards that strengthen projects from the beginning.',
    audience: 'For implementers and funders',
    image: '/images/overview-bg.jpg',
    href: '/what-we-offer/criteria',
    related: 'Read the NbS Criteria',
  },
  {
    type: 'Articles',
    label: 'Explainer',
    title: 'Why early spatial screening changes project design',
    summary: 'The questions spatial data can answer before pre-feasibility—and the local knowledge it cannot replace.',
    audience: 'For project teams',
    image: '/images/asean.png',
    href: '/what-we-offer/tool',
    related: 'Explore the NbS Tool',
  },
  {
    type: 'Events',
    label: 'Learning session',
    title: 'Regional clinic: using the NbS Tool with a real project area',
    summary: 'A guided working session for teams that want to interpret baseline layers, compare opportunities and prepare evidence for next steps.',
    audience: 'For frontline organisations',
    image: '/images/project-small.jpg',
    href: '/contact',
    related: 'Ask about the next clinic',
  },
  {
    type: 'Events',
    label: 'Roundtable',
    title: 'Building a credible regional pipeline for nature finance',
    summary: 'A focused exchange between project developers and funders on what makes an early-stage opportunity ready for serious review.',
    audience: 'For funders and investors',
    image: '/images/hero-bg.jpg',
    href: '/what-we-offer/portfolio',
    related: 'Explore the Portfolio',
  },
  {
    type: 'Technical notes',
    label: 'Practical guide',
    title: 'A checklist for climate, biodiversity and social integrity',
    summary: 'Use the minimum requirements and progression pathway to identify gaps, document decisions and strengthen project safeguards.',
    audience: 'For implementers and reviewers',
    image: '/images/overview-bg.jpg',
    href: '/what-we-offer/criteria',
    related: 'Use the NbS Criteria',
  },
  {
    type: 'Technical notes',
    label: 'Technical note',
    title: 'Reading spatial data for a pre-feasibility assessment',
    summary: 'A concise guide to interpreting baseline conditions, estimated benefits and limitations before results enter project documentation.',
    audience: 'For technical project teams',
    image: '/images/asean.png',
    href: '/what-we-offer/tool',
    related: 'Explore the NbS Tool',
  },
] as const;

export type Resource = (typeof resources)[number];

// URL slug for an article page, derived from its title.
export const slugOf = (r: Resource) => r.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
