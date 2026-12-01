// Sample content for the ASEAN Knowledge Hub preview. Nothing here comes from the CMS or a database.
// ponytail: one typed file stands in for the CMS; swap the three exports for Payload queries when the hub goes live.
//
// Where the words come from:
// - `products`: the three tools as presented in "OBTGI and Result Workshop Masterslide.pptx" (Results Workshop of the ASEAN-UK
//   Green Transition Fund, Jakarta, 1–3 December 2026). Names, leads, partners and figures are from that deck and must be
//   checked with each product's owner before anything is published.
// - `items`: SAMPLE entries. Topics follow the deck, but titles, dates marked "sample", summaries and key points are written
//   for the preview and are not real publications, articles or events.

export const BASE = '/products/knowledge-hub-asean';

export const categories = [
  { slug: 'publications', name: 'Publications', blurb: 'Declarations, plans, frameworks and guidance' },
  { slug: 'articles', name: 'Articles', blurb: 'News, stories and explainers' },
  { slug: 'events', name: 'Events', blurb: 'Workshops, trainings and consultations' },
  { slug: 'gallery', name: 'Gallery', blurb: 'Photos and videos' },
  { slug: 'digital-products', name: 'Digital Products', blurb: 'Tools to plan, plant and prove restoration' },
] as const;

export type ItemCategory = 'publications' | 'articles' | 'events' | 'gallery';
export type Item = {
  slug: string; category: ItemCategory; type: string; title: string; summary: string; org: string;
  date: string; end?: string; // ISO days; `end` for events that run over several days
  place?: string;
  points: string[];
};

export const items: Item[] = [
  // Publications
  { slug: 'leaders-declaration-obtgi', category: 'publications', type: 'Declaration', date: '2026-11-12', org: 'ASEAN',
    title: 'ASEAN Leaders’ Declaration on the One Billion Trees Growing Initiative',
    summary: 'Adopted at the 49th ASEAN Summit, the declaration brings forest restoration, sustainable forest management and inclusive partnerships under one shared ASEAN effort.',
    points: ['Commends the initiative as a regional effort for tree planting, forest restoration and sustainable forest management.', 'Encourages native and climate-resilient species in degraded forests, mangroves, peatlands and watersheds.', 'Promotes digital technologies and traceability tools for monitoring, transparency and scale.'] },
  { slug: 'obtgi-implementation-plan', category: 'publications', type: 'Plan', date: '2026-11-20', org: 'ASEAN Secretariat',
    title: 'Implementation Plan of the ASEAN One Billion Trees Growing Initiative',
    summary: 'Five strategic measures turn the commitment into delivery: policy and governance, finance, stakeholder engagement, monitoring and reporting, and knowledge and capacity.',
    points: ['2026–2027: set foundations, from governance and financing mechanisms to training hubs.', '2028–2029: scale and integrate policy, investment, community enterprises and data.', '2030: evidence and renewal, with a regional impact assessment and a final milestone report.'] },
  { slug: 'asean-nbs-mrv-framework', category: 'publications', type: 'Framework', date: '2026-12-01', org: 'WRI Indonesia',
    title: 'Proposed ASEAN Nature-based Solutions MRV Framework',
    summary: 'A proposed regional framework for measuring, reporting and verifying nature-based solutions, set in the context of the One Billion Trees Growing Initiative.',
    points: ['Core regional indicators, with room for nationally defined ones such as survival rates, biodiversity and carbon sequestration.', 'Interoperability among existing national MRV systems through a regional reporting framework.', 'Participatory monitoring with communities.'] },
  { slug: 'gedsi-guidance-nbs', category: 'publications', type: 'Guidance', date: '2026-10-15', org: 'The Asia Foundation',
    title: 'Gender equality, disability and social inclusion in nature-based solutions',
    summary: 'Practical guidance for policymakers and practitioners on bringing GEDSI principles into nature-based solutions.',
    points: ['Understand tenure and resource control, unpaid care and whose knowledge counts in landscape decisions.', 'Recognise and respect the knowledge, traditions and choices of local communities.', 'Questions to ask at each stage of a project.'] },
  { slug: 'investment-ready-nbs-projects', category: 'publications', type: 'Brief', date: '2026-09-30', org: 'WWF-Singapore',
    title: 'Designing investment-ready nature-based solutions projects',
    summary: 'What funders look for in a restoration project, and how public, philanthropic and blended finance suit different projects.',
    points: ['Conservation integrity, participatory monitoring, community knowledge and fair access matter to funders.', 'Safeguards, local ownership and proportionate due diligence.', 'Different paths for public and philanthropic finance and for blended and commercial finance.'] },

  // Articles
  { slug: 'three-tools-one-journey', category: 'articles', type: 'News', date: '2026-12-01', org: 'ASEAN-UK Green Transition Fund',
    title: 'Three tools, one journey from idea to impact',
    summary: 'NbS Tool, Diversity for Restoration and My Farm Trees were presented together in Jakarta, connected so that a project can move from a feasibility study to a verified forest.',
    points: ['Plan: analyse the site, choose the pathway and document a feasible project.', 'Plant right: native species and seed sources matched to every zone of the site.', 'Prove it: communities monitor, verify and are rewarded for trees that grow.'] },
  { slug: 'tree-growing-beyond-planting', category: 'articles', type: 'Explainer', date: '2026-11-24', org: 'ASEAN Secretariat',
    title: 'Tree growing, beyond planting',
    summary: 'A restoration project is judged years after planting day, by how many trees survived and not by how many went in. This is what that means for monitoring.',
    points: ['Evidence of survival is expensive to collect across thousands of smallholder plots.', 'Most of that evidence lives with the communities who planted the trees.', 'Funders see planting numbers; whether trees are alive two years later is rarely proven.'] },
  { slug: 'restoring-forests-perak', category: 'articles', type: 'Story', date: '2026-11-05', org: 'Seed to Tree',
    title: 'Restoring forests with Temiar and Jahai communities in Perak',
    summary: 'In Perak, Malaysia, Indigenous Temiar and Jahai people are restoring forests as central partners in the work.',
    points: ['Indigenous peoples and local communities as central partners in restoration.', 'Better access to quality planting material from local nurseries.', 'Species chosen to match the site and the community’s objectives.'] },
  { slug: 'what-data-would-you-trust', category: 'articles', type: 'Workshop note', date: '2026-12-01', org: 'ASEAN-UK Green Transition Fund',
    title: 'What data would you trust to prove that trees are growing?',
    summary: 'The question put to delegates on the first day of the Results Workshop, and the three groups asked to answer it.',
    points: ['Country delegates: what can you report today, and where do you need support?', 'Nurseries and seed collectors: what data do you need, and at which stage of a project?', 'Frontline organisations: what would make monitoring worthwhile for communities?'] },

  // Events
  { slug: 'gtf-results-workshop-jakarta', category: 'events', type: 'Workshop', date: '2026-12-01', end: '2026-12-03', place: 'Jakarta, Indonesia', org: 'ASEAN-UK Green Transition Fund',
    title: 'Results Workshop of the ASEAN-UK Green Transition Fund: NbS for Climate Mitigation',
    summary: 'Three days with one thread: proving that trees grow.',
    points: ['Day 1. Setting the scene, the launch of the Green Transition Fund tools, and the data we would trust.', 'Day 2. Design for impact and invest: indicators, tools for investment-ready projects, and what funders need from MRV.', 'Day 3. From ideas to collaborative action: GEDSI, transboundary landscapes, and draft definitions and indicators.'] },
  { slug: 'd4r-species-selection-training', category: 'events', type: 'Training', date: '2027-02-09', place: 'Online', org: 'Bioversity International',
    title: 'Choosing native species with Diversity for Restoration',
    summary: 'A hands-on session for restoration planners and nurseries on turning a site and its objectives into a species and seed plan.',
    points: ['Describe a site and its conditions.', 'Weigh restoration objectives against each other.', 'Read species scores and seed zones.'] },
  { slug: 'obtgi-indicators-consultation', category: 'events', type: 'Consultation', date: '2027-03-16', end: '2027-03-17', place: 'Bangkok, Thailand', org: 'ASEAN Secretariat',
    title: 'Regional consultation on draft definitions and indicators',
    summary: 'ASEAN Member States review draft definitions and core regional indicators for monitoring and reporting.',
    points: ['Draft definitions for tree growing and restoration.', 'Core regional indicators and nationally defined ones.', 'Reporting through national systems where possible.'] },
  { slug: '49th-asean-summit', category: 'events', type: 'Summit', date: '2026-11-10', end: '2026-11-12', place: 'Philippines', org: 'ASEAN',
    title: '49th ASEAN Summit',
    summary: 'The summit at which ASEAN Leaders adopted the declaration on the One Billion Trees Growing Initiative.',
    points: ['Adoption of the Leaders’ Declaration.', 'Voluntary contributions in line with national circumstances.', 'Cooperation through ASEAN Sectoral Bodies, with the support of the ASEAN Secretariat.'] },

  // Gallery
  { slug: 'results-workshop-jakarta-photos', category: 'gallery', type: 'Photos', date: '2026-12-01', org: 'ASEAN-UK Green Transition Fund',
    title: 'Results Workshop in Jakarta', summary: 'Sessions, group work and the launch of the three tools.',
    points: ['Opening session.', 'Launch of the Green Transition Fund tools.', 'Group work on indicators.'] },
  { slug: 'nbs-tool-demo-video', category: 'gallery', type: 'Video', date: '2026-12-01', org: 'WRI Indonesia',
    title: 'NbS Tool demonstration', summary: 'Explore the map and analyse an area, create a monitoring plan, then generate and download a document.',
    points: ['Explore the map and analyse an area.', 'Create a monitoring plan.', 'Generate and download a document.'] },
  { slug: 'community-nurseries-photos', category: 'gallery', type: 'Photos', date: '2026-11-05', org: 'Seed to Tree',
    title: 'Community nurseries and seed collection', summary: 'From seed collection to seedlings ready for planting.',
    points: ['Seed collection.', 'Raising native seedlings.', 'Planting with the community.'] },
  { slug: 'd4r-demo-video', category: 'gallery', type: 'Video', date: '2026-12-01', org: 'Bioversity International',
    title: 'Diversity for Restoration demonstration', summary: 'Five inputs in, species and seed recommendations out.',
    points: ['Locate the site and describe its conditions.', 'Set objectives and a climate scenario.', 'Read the species scores and seed zones.'] },
];

type Pair = { title: string; text?: string };
export type Product = {
  slug: string; name: string; stage: string; tagline: string;
  what: string; lead: string; leadNote: string; purpose: string; helps: string; // the four answers shown on every product
  challenge: { title: string; text: string; points: Pair[] };
  users: Pair[];
  how: { title: string; steps: Pair[]; outputs?: Pair[] };
  figures?: { rows: [string, string][]; source: string };
  where: string;
};

// In journey order: plan, plant right, prove it. The layout holds up to six.
export const products: Product[] = [
  {
    slug: 'nbs-tool', name: 'NbS Tool', stage: 'Plan',
    tagline: 'Catalysing regional action to plan, monitor and scale nature-based solutions in Southeast Asia.',
    what: 'A map-based geospatial tool for analysing a site, seeing its potential benefits and documenting its feasibility.',
    lead: 'World Resources Institute (WRI) Indonesia',
    leadNote: 'A SCeNe Coalition product, funded by the ASEAN-UK Green Transition Fund.',
    purpose: 'Closing the gap between the potential of nature-based solutions and their large-scale implementation across ASEAN.',
    helps: 'Frontline organisations get site data, a suitable pathway (protect, manage or restore) and feasibility documents that funders recognise, without in-house GIS skills or consultant costs.',
    challenge: {
      title: 'Frontline organisations develop the projects, and the groundwork is heavy',
      text: 'Frontline organisations are the local NGOs, civil society organisations, Indigenous Peoples and local communities, and private sector groups that develop and implement projects on the ground. To reach finance, their projects must align with global standards and national policies, which demands complex data analysis and documentation.',
      points: [
        { title: 'Scoping', text: 'Accessible spatial, socio-economic and environmental data for their site.' },
        { title: 'Designing', text: 'Guidance to select the right pathway, grounded in site conditions and threat drivers.' },
        { title: 'Documenting', text: 'Standards-aligned feasibility documentation that donors and financiers recognise.' },
      ],
    },
    users: [
      { title: 'Frontline organisations', text: 'Who develop and implement nature-based solutions projects on the ground.' },
      { title: 'Communities', text: 'Identifying, prioritising and planning projects on their own land.' },
      { title: 'ASEAN Member States', text: 'Its indicators are proposed as a basis for monitoring and reporting under the One Billion Trees Growing Initiative.' },
    ],
    how: { title: 'Three steps from a site to a document', steps: [{ title: 'Explore the map and analyse an area' }, { title: 'Create a monitoring plan' }, { title: 'Generate and download a document' }] },
    where: 'Refined through pilot sites in Indonesia, Cambodia and the Philippines.',
  },
  {
    slug: 'diversity-for-restoration', name: 'Diversity for Restoration', stage: 'Plant right',
    tagline: 'Native species and seed sources for degraded sites.',
    what: 'A free web tool that turns five inputs into site-specific species and seed recommendations.',
    lead: 'Bioversity International',
    leadNote: 'Scaled to Southeast Asia with the ASEAN-UK Green Transition Fund. Implementing partners: Tropical Rainforest Conservation and Research Centre (TRCRC), Malaysia, and the Forest Restoration Research Unit (FORRU), Chiang Mai University, Thailand.',
    purpose: 'Getting the species, and the seed, right before a single seedling goes in.',
    helps: 'Scores each species against the site and your objectives, shows how far seed can be sourced from, and gives propagation information where it is available.',
    challenge: {
      title: 'Where trees need to be planted, four questions need an answer',
      text: 'Most initiatives still draw on a limited number of easily available species, while tens of thousands of tropical tree species could contribute. Get one answer wrong, and the forest you planned is not the forest that grows.',
      points: [
        { title: 'Objectives', text: 'Which species match the restoration objectives?' },
        { title: 'Stress', text: 'Which species resist local stress conditions?' },
        { title: 'Climate', text: 'Which species are adapted to present and future conditions?' },
        { title: 'Seed', text: 'Where to get the seeds?' },
      ],
    },
    users: [
      { title: 'Restoration planners and practitioners', text: 'Moving from a feasibility study to a planting plan.' },
      { title: 'Community groups and nurseries', text: 'Who grow, collect and plant the seedlings, and live with the result.' },
      { title: 'Public agencies', text: 'Turning national tree-planting targets into plans that survive on the ground.' },
      { title: 'Investors and donors', text: 'Who need the species choice to be defensible, not just available.' },
    ],
    how: {
      title: 'Five inputs in, three answers out',
      steps: [{ title: 'Where the restoration site is' }, { title: 'Site conditions' }, { title: 'Restoration objectives, and their weight' }, { title: 'How many, and what kind of species to plant' }, { title: 'Climate change scenario and time horizon' }],
      outputs: [
        { title: 'Species recommendations and scores', text: 'Each species scored on site conditions and on your objectives, with local names and uses.' },
        { title: 'Seed zones', text: 'How far seed can be sourced from while avoiding the risk of maladaptation.' },
        { title: 'Propagation information', text: 'How to grow the recommended species, where available for the region.' },
      ],
    },
    figures: { rows: [['24', 'countries across the tropics'], ['≈500', 'tree species across ASEAN']], source: 'As presented at the Results Workshop of the ASEAN-UK Green Transition Fund, December 2026.' },
    where: 'Available in ASEAN today: Malaysia, Thailand (North), Brunei Darussalam, Indonesia (West Kalimantan), Singapore, Lao PDR* and Viet Nam*. *Not funded by the Green Transition Fund.',
  },
  {
    slug: 'my-farm-trees', name: 'My Farm Trees', stage: 'Prove it',
    tagline: 'Farmer- and community-led native tree restoration with verifiable results.',
    what: 'A mobile and blockchain platform where communities register the trees they plant and report how they grow.',
    lead: 'Bioversity International',
    leadNote: 'Brought to Southeast Asia with the ASEAN-UK Green Transition Fund. Implementing partners: Tropical Rainforest Conservation and Research Centre (TRCRC), Malaysia, and the Forest Restoration Research Unit (FORRU), Chiang Mai University, Thailand.',
    purpose: 'Showing that trees are growing, not only that they were planted.',
    helps: 'Communities track their own trees, funders get one transparent record from seed to tree, and digital payments reward survival rather than planting day.',
    challenge: {
      title: 'How do we know the trees are growing?',
      text: 'A restoration project is judged years after planting day, by how many trees survived and not by how many went in. Across thousands of smallholder plots that evidence is expensive to collect, and most of it lives with the communities who planted the trees.',
      points: [
        { title: 'Data lives in the field', text: 'Many restoration activities rely on the community to collect the data, on paper if at all.' },
        { title: 'Survival goes unverified', text: 'Funders see planting numbers; whether the trees are alive two years later is rarely proven.' },
        { title: 'Little reward for care', text: 'The people who water, weed and protect young trees rarely see tree growing as worth their time.' },
      ],
    },
    users: [
      { title: 'Smallholders, communities and schools', text: 'Who plant and care for the trees on their own land, and should be rewarded when they grow.' },
      { title: 'Nurseries and seed collectors', text: 'Who supply quality native seedlings and need demand they can plan for.' },
      { title: 'Project teams and researchers', text: 'Who must report survival, not just planting.' },
      { title: 'Funders and agencies', text: 'Who pay for results and need those results to be verifiable.' },
    ],
    how: {
      title: 'From seed to forest: monitor, verify, reward',
      steps: [
        { title: 'Monitor', text: 'Farmers, groups and schools register the trees they plant and report how they grow, from their phones, on their own land.' },
        { title: 'Verify', text: 'Mobile data and blockchain link seed collection, nursery, planting and growth into a record funders can trust.' },
        { title: 'Reward', text: 'Digital payments reward survival, not planting day, and keep native seedlings flowing from local nurseries.' },
      ],
    },
    figures: {
      rows: [['355,500+', 'native seedlings planted'], ['4,027', 'farmers paid for results'], ['3,056 ha', 'under restoration'], ['350+', 'nurseries supported'], ['2,200+', 'seed collectors'], ['US$500k+', 'paid to farmers']],
      source: 'Global figures. Alliance of Bioversity International and CIAT, My Farm Trees: Impact at a glance (2026).',
    },
    where: 'Pilots in Africa. Expansion is being explored in Indonesia, Malaysia and Viet Nam.',
  },
];

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (iso: string) => day.format(new Date(iso));
// "1–3 December 2026" inside one month, otherwise both dates in full.
export const formatWhen = (i: Item) => !i.end ? formatDate(i.date)
  : i.end.slice(0, 7) === i.date.slice(0, 7) ? `${+i.date.slice(8)}–${formatDate(i.end)}` : `${formatDate(i.date)} – ${formatDate(i.end)}`;

export const hrefOf = (i: Item) => `${BASE}/${i.category}/${i.slug}`;
export const productHref = (p: Product) => `${BASE}/digital-products/${p.slug}`;
export const newest = (list: Item[]) => [...list].sort((a, b) => b.date.localeCompare(a.date));
const today = () => new Date().toISOString().slice(0, 10);
export const isUpcoming = (i: Item) => (i.end ?? i.date) >= today(); // an event stays "upcoming" through its last day
export const matches = (q: string, ...fields: string[]) => fields.join(' ').toLowerCase().includes(q.trim().toLowerCase());
