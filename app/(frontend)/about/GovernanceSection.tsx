import Image from 'next/image';

const committee = [
  { name: 'Tamara Singh', role: 'Managing Director, Singapore & Senior Advisor, Regional Programmes', organisation: 'The Nature Conservancy (TNC)', image: '/images/steering-committee/tamara.webp' },
  { name: 'Jeffrey Silverman', role: 'Senior Director, Carbon Development, APAC Region', organisation: 'Conservation International (CI) Asia Pacific', image: '/images/steering-committee/jeffrey.webp' },
  { name: 'Heather D’Agnes', role: 'Regional Director, Southeast Asia Pacific', organisation: 'Wildlife Conservation Society (WCS)', image: '/images/steering-committee/heather.webp' },
  { name: 'Nirarta Samadhi', role: 'Country Director', organisation: 'World Resources Institute (WRI) Indonesia', image: '/images/steering-committee/nirarta.webp' },
  { name: 'David Ganz', role: 'Executive Director', organisation: 'RECOFTC', image: '/images/steering-committee/david.webp' },
  { name: 'Sonja Luz', role: 'Chief Executive Officer', organisation: 'Mandai Nature', image: '/images/steering-committee/sonja.webp' },
  { name: 'Vinayagan Dharmarajah', role: 'Regional Director, Asia', organisation: 'BirdLife International', image: '/images/steering-committee/vinayagan.webp' },
  { name: 'Rueban Manokara', role: 'Global Lead, Carbon Finance and Markets Taskforce', organisation: 'World Wide Fund for Nature (WWF) Singapore', image: '/images/steering-committee/rueban.webp' },
  { name: 'Reuben Clements', role: 'Senior Sustainable Finance Specialist, Asia', organisation: 'Zoological Society of London (ZSL)', image: '/images/steering-committee/reuben.webp' },
] as const;

// Member logos live in /images/coalition (shared with the coalition rail).
const logos = {
  'BirdLife International': 'Birdlife.png',
  'Conservation International': 'CI.png',
  'Mandai Nature': 'Mandai Nature.png',
  'RECOFTC': 'Recoftc.png',
  'The Nature Conservancy': 'TNC.png',
  'Wildlife Conservation Society': 'WCS.png',
  'WRI Indonesia': 'WRI Indonesia.png',
  'WWF': 'WWF.png',
  'Zoological Society of London': 'ZSL.png',
} as const;
type Member = keyof typeof logos;

const groups: { name: string; members: Member[]; outputs: string[] }[] = [
  { name: 'NbS Resources', members: ['WRI Indonesia', 'Wildlife Conservation Society', 'BirdLife International', 'The Nature Conservancy'], outputs: ['NbS Tool', 'NbS Criteria', 'NbS Guidebooks'] },
  { name: 'NbS Portfolio', members: ['Mandai Nature', 'The Nature Conservancy', 'Zoological Society of London'], outputs: ['NbS Incubator'] },
  { name: 'NbS Enablers', members: ['Conservation International', 'RECOFTC', 'WWF'], outputs: ['Policy & Capacity Building', 'Finance & Capacity Building'] },
  { name: 'Fundraising', members: ['Wildlife Conservation Society', 'Mandai Nature', 'RECOFTC', 'The Nature Conservancy'], outputs: ['Relationship Management'] },
];

const Logo = ({ name }: { name: Member }) => <Image src={`/images/coalition/${logos[name]}`} alt={name} width={374} height={222} sizes="150px" />;

export default function GovernanceSection() {
  return <section className="section governance focus-ink" id="coalition-governance">
    <div className="governance-intro"><h2>How the coalition works.</h2><p>Nine steering committee members guide four working groups. A secretariat keeps the shared work moving and connects decisions across the coalition.</p></div>
    <div className="governance-committee">
      <h3>Steering Committee</h3>
      <p>Nine leaders from the member organisations guide coalition decisions and shared priorities.</p>
      <div className="committee-grid">
        {committee.map(member => <article key={member.name}>
          <div className="committee-portrait"><Image src={member.image} alt="" fill sizes="124px" /></div>
          <div className="committee-profile"><h4>{member.name}</h4><p>{member.role}</p><strong>{member.organisation}</strong></div>
        </article>)}
      </div>
    </div>
    <figure className="governance-figure">
      <div className="gov-chart">
        <h3>Governance structure</h3>
        <div className="gov-steering">
          <h4>Steering Committee</h4>
          <p>Executive leadership of all member organisations</p>
          <div className="gov-officers">
            <div><p>Chair</p><Logo name="WWF" /></div>
            <div><p>Vice Chair</p><Logo name="The Nature Conservancy" /></div>
          </div>
        </div>
        <ul className="gov-groups">
          {groups.map(group => <li key={group.name}>
            <h4>{group.name}</h4>
            <ul className="gov-logos" aria-label={`${group.name} members`}>{group.members.map(name => <li key={name}><Logo name={name} /></li>)}</ul>
            <ul className="gov-outputs" aria-label={`${group.name} workstreams`}>{group.outputs.map(output => <li key={output}>{output}</li>)}</ul>
          </li>)}
        </ul>
      </div>
      <figcaption>The Steering Committee guides four working groups: NbS Resources, NbS Portfolio, NbS Enablers and Fundraising. Each group is led by coalition members.</figcaption>
    </figure>
  </section>;
}
