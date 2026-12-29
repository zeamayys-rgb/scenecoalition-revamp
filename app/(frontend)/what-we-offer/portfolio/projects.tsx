import Image from 'next/image';
import Link from 'next/link';

// The NbS Portfolio's projects. One entry is one card on /what-we-offer/portfolio and one profile at
// /what-we-offer/portfolio/<slug>: a new project is one more entry plus its photos in public/images/portfolio.
//
// Content source: the "Website Overview" folder from the SCeNe team (one Project Overview document and one image
// folder per project, Dec 2026). The wording is the coalition's and each frontline organisation's own: do not add
// facts or figures. Spelling follows the site (organisation); statements in `voice` are quoted exactly as written.
// Photo credits are the ones named on each image folder; a photo's own `credit` overrides its project's.
// `hidden: true` keeps a project off the site (card, profile page and sitemap) until its team approves it: delete the line to publish.

type Photo = { src: string; alt: string; credit?: string };
type Block = string | readonly string[]; // a paragraph, or a list

export type Project = {
  slug: string;
  hidden?: true;
  name: string; // place and country, as the project is titled
  intro: string; // one sentence under the title
  org: string;
  approach: string;
  stage: string;
  credit: string;
  hero: Photo;
  wide: Photo;
  pair: readonly [Photo, Photo];
  about: readonly string[];
  aims: readonly Block[];
  benefits: { climate: readonly string[]; nature: readonly string[]; people: readonly string[] };
  voice?: { text: readonly string[]; by?: string };
  sources?: readonly { label: string; href: string }[];
};

const img = (name: string) => `/images/portfolio/${name}.jpg`;

const allProjects: readonly Project[] = [
  {
    slug: 'teluk-pambang',
    name: 'Teluk Pambang, Indonesia',
    intro: 'Community-led conservation of coastal ecosystems, combining forest protection, mangrove restoration and sustainable forest resource management.',
    org: 'LPHD Teluk Pambang, with support from Yayasan Konservasi Alam Nusantara (YKAN)',
    approach: 'Avoided deforestation and mangrove restoration',
    stage: 'Feasibility assessment ongoing',
    credit: 'Photo: LPHD Teluk Pambang for WRI Indonesia/SCeNe Coalition',
    hero: { src: img('teluk-pambang-hero'), alt: 'Mangrove trees along a muddy shoreline at low tide in Teluk Pambang' },
    wide: { src: img('teluk-pambang-river'), alt: 'Mangrove forest lining a river, with a small boat moored at the bank, in Teluk Pambang', credit: 'Photo: Gabrielle Malcolm for the SCeNe Coalition' },
    pair: [
      { src: img('teluk-pambang-fishing'), alt: 'A man in a wooden boat tending a fishing line on the water in Teluk Pambang' },
      { src: img('teluk-pambang-mapping'), alt: 'Community members drawing a map together around a table at a workshop in Teluk Pambang' },
    ],
    about: [
      'The Teluk Pambang project is implemented in partnership with local stakeholders and the Village Forest Management Institution, known as LPHD Teluk Pambang, with support from Yayasan Konservasi Alam Nusantara (YKAN). The project is grounded in a community-led conservation model, with local institutions, regional government agencies and Indigenous groups, including the Akit Tribe, reflected in the project’s multi-stakeholder approach.',
    ],
    aims: [
      'The project aims to strengthen community-led conservation of coastal ecosystems by combining forest protection, mangrove restoration and sustainable forest resource management. At this stage, project activities could include avoiding deforestation and degradation, restoring degraded tidal wetlands, and improving community well-being through livelihood development, institutional strengthening and biodiversity protection.',
    ],
    benefits: {
      climate: ['Teluk Pambang is being assessed for its potential to generate climate benefits through avoided deforestation and mangrove restoration.'],
      nature: [
        'The project contributes to biodiversity conservation within a coastal landscape supporting at least 84 recorded species of flora and fauna, including species categorised as endangered or vulnerable.',
        'Participatory HCV mapping identified important biodiversity values, including mangrove forest, peat swamp forest, habitats for endangered and protected species, and areas used as migratory bird stopovers.',
      ],
      people: [
        'The project emphasises community livelihoods and participatory governance as core components of project design.',
        'Participatory HCV mapping identified community values linked to food sources, livelihoods, timber supply for construction and sacred sites.',
      ],
    },
    // TODO(content): the source document gives this statement without a name or organisation. Add `by` once the team confirms who it is from.
    voice: {
      text: [
        'Teluk Pambang is home to some of the richest mangrove forests on Bengkalis Island, stretching along the Kembung River. This is also home to the Akit Tribe, an Indigenous community whose name comes from “rakit,” or raft, recalling how their ancestors once lived and traveled along these waters. These dense mangrove forests store significant carbon and support a rich diversity of species, from migratory birds to fish and shellfish that local families depend on for food and income.',
        'For years, that richness also made the forest a target for resource extraction. Charcoal producers came from across the region to log its wood. Shrimp ponds and oil palm plantations kept expanding into the mangrove edges, and unprotected coastline eroded by as much as three meters a year. Today, the situation has changed because the community itself has taken the lead in protecting it. Ten community groups, with nearly 100 members, now restore and patrol the mangroves. The Village Forest Management Institution, the LPHD, has grown from five founding members to 170 active members and has secured village regulations that protect more than 950 hectares of forest. As a result, mangrove degradation has dropped by 84 percent over the past five years.',
        'What motivates us most is that this effort is not driven by outsiders, but by a community that has taken charge of its own coastline. Protecting carbon is just one motivation for safeguarding this area. The fish it sustains, the storms it buffers, the culture it maintains, and the future it ensures for our children are equally important and will persist beyond any carbon initiative.',
      ],
    },
    sources: [
      { label: 'Teluk Pambang Village in Bengkalis has successfully reduced its mangrove degradation rate', href: 'https://www.ykan.or.id/en/publications/articles/press-release/reduced-mangrove-degradation-rate-teluk-pambang-village-in-bengkalis/' },
      { label: 'Mangrove Conservation is More Than Just Planting', href: 'https://www.ykan.or.id/en/publications/articles/perspectives/mangrove-conservation-is-more-than-just-planting/' },
      { label: 'The Role of the Community in Teluk Pambang in Preserving the Largest Mangrove Ecosystem on Bengkalis Island', href: 'https://www.ykan.or.id/en/publications/articles/perspectives/the-community-in-teluk-pambang-in-preserving-the-largest-mangrove-ecosystem/' },
      { label: 'Collective Efforts in Preserving Mangroves in Teluk Pambang Village, Bengkalis', href: 'https://www.ykan.or.id/en/publications/articles/perspectives/preserving-mangrove-in-teluk-pambang-village/' },
    ],
  },
  {
    slug: 'mbeliling',
    hidden: true, // waiting for approval (Kaylee, 23 Dec 2026)
    name: 'Mbeliling, Indonesia',
    intro: 'A landscape-wide, community-governance approach to conservation in a globally important Key Biodiversity Area.',
    org: 'Burung Indonesia',
    approach: 'Ecosystem restoration and conservation-linked agroforestry',
    stage: 'Feasibility assessment ongoing',
    credit: 'Photo: Reinaldo Budijaya Ngolong, Burung Indonesia/SCeNe Coalition',
    hero: { src: img('mbeliling-hero'), alt: 'Aerial view of farm plots and houses below forested mountains in the Mbeliling landscape' },
    wide: { src: img('mbeliling-village'), alt: 'Aerial view of a village surrounded by forest and small terraced fields in the Mbeliling landscape' },
    pair: [
      { src: img('mbeliling-forest'), alt: 'Dense forest interior with vines and understorey plants in the Mbeliling landscape' },
      { src: img('mbeliling-trail'), alt: 'People walking along a grassy track through trees during a field visit in the Mbeliling landscape' },
    ],
    about: [
      'The Mbeliling project is driven by Burung Indonesia’s long-standing presence and leadership in the landscape. The project brings together Burung Indonesia, the Manggarai Barat District Government, community groups and village institutions through a collaborative partnership model.',
    ],
    // The source's second aims paragraph (the Key Biodiversity Area figures) repeats the Nature benefit almost word for word,
    // so it appears once, under Nature.
    aims: [
      'The project sits within a complex landscape of state forest areas, community-managed lands and conservation zones, including the Wae Wuul Nature Reserve.',
      'Mbeliling’s forests are also vital for water security, supporting communities across the landscape and downstream areas including Labuan Bajo. The rapid development of Labuan Bajo as a tourism hub and gateway to Komodo National Park is increasing demand for land and water, creating additional pressure on forests, agroforestry systems and other natural resources.',
      'Burung Indonesia’s community-governance approach extends across all 36 villages in the landscape. It works through three connected mechanisms:',
      [
        'Village Resource Management Agreements, through which communities agree how natural resources should be managed;',
        'Village Land-Use Plans, which incorporate biodiversity, livelihoods and development priorities into spatial planning; and',
        'Local Conservation Groups, which provide community-level institutions to support implementation, monitoring and long-term stewardship.',
      ],
      'Together, these mechanisms empower communities to manage biodiversity and help mainstream biodiversity priorities into village and local-government planning and decision-making. The aim is for biodiversity conservation to become part of everyday local governance, livelihoods and the wider economy, rather than remaining a separate conservation activity.',
      'More detailed feasibility and implementation work is beginning in two pilot villages, including ecosystem restoration, biodiversity monitoring, Payment for Ecosystem Services for water and conservation-linked agroforestry. For this landscape-wide approach to remain economically viable, communities and local institutions require sustained capacity, incentives and financing. The project is therefore also exploring long-term financing mechanisms that can support conservation while creating tangible economic and livelihood benefits.',
    ],
    benefits: {
      climate: ['Feasibility work has assessed the potential to generate climate benefits primarily through ecosystem restoration and conservation-linked agroforestry. The landscape-wide governance programme also supports forest protection and improved natural-resource management across Mbeliling.'],
      nature: [
        'Mbeliling–Tanjung Kerita Mese is a globally important Key Biodiversity Area. The landscape supports 24 of the 27 restricted-range bird species represented within the regional KBA network. Seven are endemic to Flores, including one bird species known only from the Mbeliling landscape.',
        'At least 19 species recorded in the landscape are globally threatened, classified as Critically Endangered, Endangered or Vulnerable on the IUCN Red List. The landscape’s biodiversity importance extends beyond birds to endemic and threatened mammals, reptiles and plants, including the Komodo dragon.',
        'Participatory High Conservation Value mapping in the two pilot villages identified forests and caves that provide habitat for threatened and protected wildlife, including the Flores Monarch, Flores Hanging-parrot, Flores Crow, Flores Hawk-eagle and threatened or data-deficient bat species.',
      ],
      people: [
        'Community empowerment is central to the Mbeliling approach. Across all 36 villages, Village Resource Management Agreements, Village Land-Use Plans and Local Conservation Groups provide connected mechanisms through which communities can identify priorities, establish local rules and participate in the long-term management of biodiversity and natural resources.',
        'These community-led processes also support the mainstreaming of biodiversity into village and local-government planning. Participatory mapping has identified values associated with livelihoods, water sources, medicinal plants, sacred sites and culturally important caves.',
        'The project is also exploring sustainable financing, including Payment for Ecosystem Services, ecosystem restoration and conservation-linked agroforestry, so that protecting biodiversity can become an economically viable part of local life and the landscape economy.',
      ],
    },
    // TODO(content): the source has a leadership statement marked "RESPONSE NEEDED FROM BURUNG - agree this text". Add it as `voice` once Burung Indonesia agrees the wording.
  },
  {
    slug: 'semendo',
    name: 'Semendo, Indonesia',
    intro: 'Avoided deforestation and ecosystem restoration across social forestry sites.',
    org: 'Hutan Kita Institute (HaKI)',
    approach: 'Avoided deforestation and ecosystem restoration',
    stage: 'Feasibility assessment ongoing',
    credit: 'Photo: Mushaful Imam, Hutan Kita Institute/SCeNe Coalition',
    hero: { src: img('semendo-rainbow'), alt: 'A rainbow over forested hills in Semendo, Indonesia' },
    wide: { src: img('semendo-terraces'), alt: 'Rice terraces below forested hills in Semendo' },
    pair: [
      { src: img('semendo-cleared'), alt: 'Cleared land beside a road, with forest and hills beyond, in Semendo' },
      { src: img('semendo-granary'), alt: 'A wooden rice granary on stilts in a rice field at the edge of a village in Semendo' },
    ],
    about: [
      'Hutan Kita Institute (HaKI) plays a central role in the Semendo project, supporting project facilitation and technical implementation across the social forestry sites. HaKI works closely with Village Forest Management Institutions, known as LPHDs, which hold formal management rights and permits for the project area.',
    ],
    aims: [
      'The project landscape includes natural forest, agroforestry systems and community-managed land that supports watershed protection, biodiversity conservation, climate regulation and local livelihoods.',
      'Through an integrated approach combining avoided deforestation and ecosystem restoration, the Semendo project aims to maintain existing forest cover while improving the productivity and ecological function of degraded areas through reforestation, revegetation and agroforestry.',
    ],
    benefits: {
      climate: ['Semendo is being assessed for its potential to deliver climate benefits through avoided deforestation, reforestation, revegetation and agroforestry.'],
      nature: ['The landscape supports important biodiversity values, including habitats for endangered and protected species such as Sumatran tiger, Enggang Gading, Rangkong Badak, Kucing emas, pangolin, tapir and sun bear, particularly in intact or undisturbed forest areas.'],
      people: [
        'The project is grounded in Indonesia’s social forestry framework, with LPHDs holding formal management rights and permits.',
        'Participatory mapping identified key community values, including water sources, agroforestry crops, medicinal plants, sacred sites, old graveyards and traditional rice granaries.',
      ],
    },
    voice: {
      text: [
        '“Semendo is more than a project landscape—it is a living system where forests, biodiversity, water, climate and communities are deeply interconnected. At HaKI, we believe that protecting nature and improving people’s well-being must go hand in hand.',
        'Communities are not merely beneficiaries; they are the custodians and key actors of this landscape. By strengthening their rights, institutions and capacity, we can protect remaining forests, restore degraded ecosystems, and develop sustainable agroforestry while creating tangible benefits for local livelihoods.',
        'Our commitment is clear: to keep forests standing, restore what has been degraded, and ensure that the people who care for the landscape are at the heart of its future. Semendo can demonstrate that climate action, biodiversity protection and community prosperity are not competing goals—they are one shared pathway toward a resilient future.”',
      ],
      by: 'Hutan Kita Institute (HaKI)',
    },
  },
  {
    slug: 'kibongcog',
    hidden: true, // waiting for approval (Kaylee, 23 Dec 2026)
    name: 'Kibongcog, Philippines',
    intro: 'Restoring degraded areas and strengthening the protection of critical forest habitats under Indigenous stewardship.',
    org: 'Philippine Eagle Foundation (PEF)',
    approach: 'Ecosystem restoration, mainly through agroforestry',
    stage: 'Feasibility assessment ongoing',
    credit: 'Photo: Memora for WRI Indonesia/SCeNe Coalition',
    hero: { src: img('kibongcog-hero'), alt: 'Tall trees standing over dense green vegetation on a hillside in Kibongcog' },
    wide: { src: img('kibongcog-valley'), alt: 'A person walking through a grassy valley with boulders and forested slopes in Kibongcog' },
    pair: [
      { src: img('kibongcog-rafflesia'), alt: 'A Rafflesia flower in bloom on the forest floor in Kibongcog' },
      { src: img('kibongcog-mapping'), alt: 'A hand marking a printed map with a pen and coloured stickers during a participatory mapping session' },
    ],
    about: [
      'At the heart of the Kibongcog project is the Philippine Eagle Foundation (PEF), a non-profit organisation formally established in 1987 to address the conservation needs of the critically endangered Philippine Eagle and the forest habitat it depends on. PEF began with a focus on preventing the species’ extinction through research, captive breeding, and conservation education. For thirty-nine (39) years, its work expanded to include community-based and culture-based conservation, habitat protection, environmental education, and forest restoration, recognising that the survival of the Philippine Eagle is closely linked to the health of its forest habitat and the well-being of communities living alongside it.',
      'PEF’s evolution toward community-centred conservation is reflected in initiatives such as its first Community-based Conservation Program in 1996, the Forest Guard Program in 2011, and the Culture-based Conservation Initiative in 2012. These efforts strengthened partnerships with Indigenous and upland communities and emphasised their important role in protecting forests and wildlife. This approach provides an important foundation for the Kibongcog project, where PEF works with local government units and the Kibongcog Tigwahanon Indigenous Cultural Community to support conservation while recognising Indigenous stewardship and customary land governance.',
      'In Kibongcog, PEF applies this integrated approach through community participation, forest management, habitat restoration, conservation education, and sustainable livelihood opportunities. The project reflects PEF’s broader mission of protecting the Philippine Eagle and the biodiversity it represents while supporting sustainable forest use and community well-being. In this way, Kibongcog represents the continuing evolution of PEF’s conservation work, from saving a single critically endangered species to protecting the ecosystems and communities that are essential to its survival.',
    ],
    aims: [
      'The Kibongcog Tigwahanon Ancestral Domain (KTAD) in San Fernando, Bukidnon, is situated within the Mt. Tangkulan Range, an ecologically important landscape that encompasses the upper headwaters and watershed basin of the Tigwa River. The Tigwa River forms part of the larger Pulangi River system, which contributes to the broader Mindanao River Basin. This strategic location highlights the importance of protecting and restoring the KTAD forests, which support rich biodiversity, regulate water resources, maintain critical ecosystem functions, and sustain communities within and downstream of the ancestral domain.',
      'Within this landscape, the Kibongcog project aims to restore degraded areas and strengthen the protection of critical forest habitats under Indigenous stewardship. The project focuses on ecosystem restoration, particularly through agroforestry, while promoting community-led conservation, sustainable land management, and livelihood opportunities. By integrating forest restoration with Indigenous knowledge, customary land governance, and community participation, the project seeks to strengthen both ecological resilience and the long-term well-being of the Kibongcog Tigwahanon community.',
    ],
    benefits: {
      climate: ['The project is being assessed for its potential to generate climate benefits through ecosystem restoration, mainly through agroforestry.'],
      nature: [
        'The Kibongcog landscape forms part of a Key Biodiversity Area and supports globally significant species, including the critically endangered Philippine Eagle.',
        'Participatory HCV mapping also identified closed forest areas as important habitats for endangered and protected species, including the Philippine Eagle, Rafflesia and Large Flying Fox, as well as stopover habitat for flying foxes.',
      ],
      people: ['The project is grounded in Indigenous stewardship and participatory governance, with the Kibongcog Tigwahanon community expected to play a central role in decisions related to forest management and potential carbon finance.'],
    },
    // TODO(content): under "Hear from the frontline organization leadership" the source has a table of ten PEF staff names and
    // positions and no statement. Left off until the team says whether the list or a statement belongs here.
  },
];

export const projects = allProjects.filter(p => !p.hidden);

// Project cards: the whole card is one link, made by the heading's link. Styles in portfolio.css.
export function ProjectCards({ items, sizes = '(max-width: 899px) 100vw, 50vw' }: { items: readonly Project[]; sizes?: string }) {
  return <ul className="project-grid">
    {items.map(p => <li key={p.slug} className="project-card">
      <figure>
        <Image src={p.hero.src} alt={p.hero.alt} fill sizes={sizes} />
        <figcaption>{p.hero.credit ?? p.credit}</figcaption>
      </figure>
      <h3><Link href={`/what-we-offer/portfolio/${p.slug}`}>{p.name}</Link></h3>
      <dl>
        <div><dt>Frontline organisation</dt><dd>{p.org}</dd></div>
        <div><dt>Approach</dt><dd>{p.approach}</dd></div>
      </dl>
      <p className="project-more" aria-hidden="true">View project profile</p>
    </li>)}
  </ul>;
}
