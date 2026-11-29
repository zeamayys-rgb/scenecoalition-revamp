import type { ArcId, Cell } from '@/lib/nbs-criteria';

// TODO(content): a short label for each of the 269 activities, for the wedges of the v2 half-circle. Same order and level as the data.
// They were written for the build and are not the publication's wording. The card under the drawing always shows the activity as printed.
// The self-check (lib/nbs-criteria.check.ts) holds the counts against the data.
export const activityShort: Record<string, Partial<Record<ArcId, Cell>>> = {
  '1.A': {
    A: {
      minimum: ['Engagement on threat drivers', 'Tailored communication'],
      enhanced: ['Further disaggregated participation', 'Communication for diverse sub-groups', 'Community platforms for solutions', 'Training for community-led management', 'Regular engagement sessions'],
    },
    B: {
      minimum: ['Baseline for threat drivers', 'Projections before interventions'],
      enhanced: ['Counterfactual climate scenarios', 'Broader landscape context', 'High-resolution tools and traditional knowledge', 'Dynamic baseline, where relevant'],
    },
    C: {
      minimum: ['Prioritized activities on key threats'],
      enhanced: ['Broader, integrated activities', 'Mitigation with rights holders', 'Traditional ecological knowledge'],
    },
    D: {
      minimum: ['Threat drivers within the project zone'],
      enhanced: ['Threat work in the surrounding landscape', 'Landscape-level planning and policy'],
    },
    E: {
      minimum: ['Risk assessment of key threats', 'Updated every five years'],
      enhanced: ['Updated every two years', 'Tiered mitigation plan'],
    },
    F: {
      minimum: ['MEL strategy with clear metrics', 'Regular impact monitoring'],
      enhanced: ['Better indicators and indices', 'More frequent, wider sampling', 'Validated proxies'],
    },
  },
  '1.B': {
    A: {
      minimum: ['Consultation on restoration sites', 'Participatory activity design', 'Regular engagement sessions', 'Tailored communication'],
      enhanced: ['Further disaggregated participation', 'Training for community-led management', 'Community-led conservation and restoration', 'Communication for diverse sub-groups'],
    },
    B: {
      minimum: ['Baseline for species and habitats'],
      enhanced: ['Counterfactual biodiversity scenarios', 'Landscape-level connectivity analysis', 'High-resolution tools and traditional knowledge'],
    },
    C: {
      minimum: ['Targeted conservation and restoration', 'Critical biodiversity areas protected', 'Wildlife corridors between habitats'],
      enhanced: ['Broader, integrated activities', 'Species recovery plans', 'Population and genetic diversity', 'Key areas in the surrounding landscape', 'Protected area or OECM status', 'Measures with rights holders', 'Traditional ecological knowledge'],
    },
    D: {
      minimum: ['Within the project zone'],
      enhanced: ['Work in the surrounding landscape', 'Ecological connectivity'],
    },
    E: {
      minimum: ['Risk assessment of planned activities', 'Updated every five years'],
      enhanced: ['Updated every two years', 'Tiered mitigation plan'],
    },
    F: {
      minimum: ['MEL strategy with clear metrics', 'Regular impact monitoring'],
      enhanced: ['Better indicators and indices', 'More frequent, wider sampling', 'Validated proxies'],
    },
  },
  '2.A': {
    A: {
      minimum: ['Stakeholder analysis', 'Stakeholder engagement plan', 'Timely engagement on decisions'],
      enhanced: ['Further disaggregated analysis', 'Representation in decision-making', 'Leadership for marginalized groups'],
    },
    B: {
      minimum: ['Baseline of inequities', 'Existing governance structures'],
      enhanced: ['Trends in governance and equity', 'Richer qualitative and quantitative data'],
    },
    C: {
      minimum: ['Functioning, representative governance'],
      enhanced: ['Capacity strengthening', 'Extra equity and inclusion activities'],
    },
    E: {
      minimum: ['Social risks to participation', 'Readiness for new governance'],
      enhanced: ['Wider social risk assessment'],
    },
    F: {
      minimum: ['Monitoring participation'],
      enhanced: ['More indicators, more sub-groups', 'Monitoring stakeholder influence', 'Monitoring perceptions of equity'],
    },
  },
  '2.B': {
    A: {
      minimum: ['Communication needs assessed', 'Proactive information sharing'],
      enhanced: ['Sharing with diverse sub-groups', 'Tailored governance processes'],
    },
    B: {
      minimum: ['Baseline of information access gaps', 'Existing communication systems'],
      enhanced: ['Dedicated transparency baseline', 'More granular transparency analysis'],
    },
    C: {
      minimum: ['Defined, agreed governance structure', 'Tailored communication materials'],
      enhanced: ['Materials for diverse sub-groups', 'Targeted capacity development'],
    },
    E: {
      minimum: ['Basic transparency risks', 'Document management system'],
      enhanced: ['Targeted transparency risk assessment', 'Communication risk focal point'],
    },
    F: {
      minimum: ['Monitoring communication and transparency', 'Monitoring information access gaps'],
      enhanced: ['More indicators, more sub-groups', 'More frequent monitoring', 'Monitoring technical understanding'],
    },
  },
  '2.C': {
    A: {
      minimum: ['Consulted on GRM design', 'Access to GRM channels'],
      enhanced: ['Proactive feedback and grievances', 'Tailored grievance process'],
    },
    B: {
      minimum: ['Existing grievance practices'],
      enhanced: ['Participatory conflict baseline'],
    },
    C: {
      minimum: ['GRM defined and communicated', 'Bi-annual grievance reporting'],
      enhanced: ['Priority for high-risk complaints', 'Tailored information sessions'],
    },
    E: {
      minimum: ['Trained full-time GRM staff member', 'Human rights risk assessment', 'Exploitation and harassment risk assessment', 'Rapid-response mechanisms', 'Periodic updates (e.g., every five years)'],
      enhanced: ['Third-party GRM advocate', 'Wider discrimination risk analysis', 'Reassessment every 1-3 years', 'Dedicated GRM team'],
    },
    F: {
      minimum: ['Monitoring GRM participation and trust'],
      enhanced: ['Biannual human rights risk review', 'Monitoring GRM communication'],
    },
  },
  '3.A': {
    A: {
      minimum: ['Mapping tenure and use rights', 'Co-developed land-use plan'],
      enhanced: ['Consulting diverse sub-groups', 'Training and mentoring leaders'],
    },
    B: {
      minimum: ['Key user groups and access', 'Biodiversity effects of access'],
      enhanced: ['Participatory tenure assessment', 'Security of tenure assessed'],
    },
    C: {
      minimum: ['Rights formally recognized', 'Engagement in governance', 'GRM for rights complaints'],
      enhanced: ['Strengthening rights security', 'Support for leadership positions', 'Support for specific vulnerable groups', 'Platform for tenure conflicts'],
    },
    E: {
      minimum: ['Tenure and conflict risks', 'Biodiversity in rights assessments'],
      enhanced: ['Reassessed at least every two years', 'Updated conflict mitigation plan'],
    },
    F: {
      minimum: ['Monitoring participation in plan design'],
      enhanced: ['Monitoring design and implementation', 'More indicators, more sub-groups', 'Indicators for tenure security'],
    },
  },
  '3.B': {
    A: {
      minimum: ['Documenting cultural heritage'],
      enhanced: ['Community-led heritage governance'],
    },
    B: {
      minimum: ['Existing rights and traditional knowledge', 'Participatory heritage mapping'],
      enhanced: ['Community-led heritage baseline'],
    },
    C: {
      minimum: ['Respect for traditional knowledge'],
      enhanced: ['Platform for heritage conflicts', 'Agreements for sacred sites'],
    },
    E: {
      minimum: ['Risks to cultural heritage'],
      enhanced: ['Cultural heritage management plan', 'Third-party heritage expert'],
    },
    F: {
      minimum: ['Traditional knowledge in monitoring'],
      enhanced: ['Indicators for heritage protection', 'Frequent perception reviews'],
    },
  },
  '3.C': {
    A: {
      minimum: ['Participation in the FPIC process', 'Tailored communication tools'],
      enhanced: ['Diverse sub-groups in FPIC', 'Tools for diverse sub-groups', 'Evidence of inclusive consultations', 'Agreed times, places and formats'],
    },
    B: {
      minimum: ['Statutory and customary rights'],
      enhanced: ['Participatory consent baseline'],
    },
    C: {
      minimum: ['IP and LC customs respected', 'FPIC outcomes documented and shared'],
      enhanced: ['Capacity needs assessment', 'Capacity strengthening'],
    },
    E: {
      minimum: ['Risks to FPIC integrity'],
      enhanced: ['FPIC risks in the mitigation framework', 'Independent advisor'],
    },
    F: {
      minimum: ['FPIC monitoring system', 'Regular review of consent'],
      enhanced: ['Locally adapted monitoring tools', 'Regular feedback on FPIC', 'Published FPIC monitoring reports'],
    },
  },
  '4.A': {
    A: {
      minimum: ['Participatory Rural Appraisal', 'Tailored communication', 'Community aspirations reflected'],
      enhanced: ['Communication for diverse sub-groups', 'Inputs from diverse sub-groups'],
    },
    B: {
      minimum: ['Gender analysis'],
      enhanced: ['Participatory socio-economic baseline'],
    },
    C: {
      minimum: ['Capacity needs assessment', 'Activities for development outcomes'],
      enhanced: ['Self-governance situation analysis', 'Capacity strengthening', 'More development activities'],
    },
    E: {
      minimum: ['Key social risks'],
      enhanced: ['Targeted assessment of added risks'],
    },
    F: {
      minimum: ['Monitoring well-being indicators'],
      enhanced: ['Indicators of power and status', 'Indicators for more outcomes', 'More diverse sub-groups'],
    },
  },
  '4.B': {
    A: {
      minimum: ['Co-developed BSM', 'Aspirations reflected in the BSM', 'Tailored BSM communications'],
      enhanced: ['Communications for diverse sub-groups'],
    },
    B: {
      minimum: ['Baseline income distribution'],
      enhanced: ['Disaggregated baseline data'],
    },
    C: {
      minimum: ['Representative BSM decisions', 'Capacity needs for the BSM'],
      enhanced: ['Capacity development for the BSM', 'Short- to long-term benefits'],
    },
    E: {
      minimum: ['Protocols for equitable benefits'],
      enhanced: ['Structured distribution risk assessment', 'Opportunity and implementation costs'],
    },
    F: {
      minimum: ['Yearly BSM monitoring'],
      enhanced: ['Further disaggregated monitoring', 'Adaptive BSM management'],
    },
  },
  '4.C': {
    A: {
      minimum: ['Inclusive consultations on needs', 'Co-identified development activities'],
      enhanced: ['Communication for diverse sub-groups', 'Inputs from diverse sub-groups'],
    },
    B: {
      minimum: ['Participatory EIA'],
      enhanced: ['Baseline of development impacts'],
    },
    C: {
      minimum: ['Capacity needs identified', 'Transition to sustainable livelihoods'],
      enhanced: ['High biodiversity areas set aside', 'Awareness and skills training', 'Conservation through sustainable livelihoods'],
    },
    E: {
      minimum: ['Basic environmental risk screening', 'Biodiversity safeguards', 'Mitigation hierarchy'],
      enhanced: ['Proactive environmental risk assessment'],
    },
    F: {
      minimum: ['Ecological and socio-economic indicators'],
      enhanced: ['More ecological indicators', 'Economic value of livelihoods', 'Biodiversity alongside social outcomes', 'Monitoring that builds community capacity'],
    },
  },
  '6.A': {
    A: {
      minimum: ['Engagement on climate risks', 'Climate vulnerability assessment', 'Tailored communication tools'],
      enhanced: ['Participation of diverse sub-groups', 'Community-led resilience measures', 'Traditional knowledge in climate modelling', 'Tools for diverse sub-groups'],
    },
    B: {
      minimum: ['Baseline for climate hazards'],
      enhanced: ['Counterfactual climate scenarios', 'Landscape-level climate risks', 'High-resolution tools and traditional knowledge'],
    },
    C: {
      minimum: ['Prioritized climate risk activities'],
      enhanced: ['Broader, integrated activities', 'Aligned with adaptation priorities', 'Capacity strengthening and awareness', 'Ecosystem-based adaptation', 'Early warning systems', 'Community-led adaptation strategies'],
    },
    D: {
      minimum: ['Adaptation within the project zone', 'Activities within the project zone'],
      enhanced: ['Climate work in the surrounding landscape', 'Broader recovery systems'],
    },
    E: {
      minimum: ['Climate risk assessment', 'Updated every five years'],
      enhanced: ['Updated every two years', 'Likelihood, severity and losses'],
    },
    F: {
      minimum: ['MEL strategy with clear metrics', 'Regular impact monitoring'],
      enhanced: ['Better indicators and indices', 'More frequent, wider sampling', 'Validated proxies', 'Regular engagement sessions'],
    },
  },
};
