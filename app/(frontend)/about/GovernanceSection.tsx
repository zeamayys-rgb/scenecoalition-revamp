import Image from 'next/image';

const committee = [
  { name: 'Allison Lewin', role: 'Director, APAC Climate Partnerships', organisation: 'The Nature Conservancy (TNC)', image: '/images/steering-committee/allison.webp' },
  { name: 'Jeffrey Silverman', role: 'Senior Director, Carbon Development, APAC Region', organisation: 'Conservation International (CI) Asia Pacific', image: '/images/steering-committee/jeffrey.webp' },
  { name: 'Colin Moore', role: 'Regional Carbon Advisor for Southeast Asia', organisation: 'Wildlife Conservation Society (WCS)', image: '/images/steering-committee/colin.webp' },
  { name: 'Nirarta Samadhi', role: 'Country Director', organisation: 'World Resources Institute (WRI) Indonesia', image: '/images/steering-committee/nirarta.webp' },
  { name: 'Regan Pairojmahakij', role: 'Climate Change Programme Lead', organisation: 'RECOFTC', image: '/images/steering-committee/regan.webp' },
  { name: 'Sonja Luz', role: 'Chief Executive Officer', organisation: 'Mandai Nature', image: '/images/steering-committee/sonja.webp' },
  { name: 'Tran Quynh Chi', role: 'Regional Director, Asia Landscape', organisation: 'IDH, the Sustainable Trade Initiative', image: '/images/steering-committee/tran.webp' },
  { name: 'Vinayagan Dharmarajah', role: 'Regional Director, Asia', organisation: 'BirdLife International', image: '/images/steering-committee/vinayagan.webp' },
  { name: 'Vivek Kumar', role: 'Chief Executive Officer', organisation: 'World Wide Fund for Nature (WWF) Singapore', image: '/images/steering-committee/vivek.webp' },
] as const;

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
      <a href="/images/governance-structure.png"><Image
        src="/images/governance-structure.png"
        alt="Governance structure. The Steering Committee, the executive leadership of all member organisations, is chaired by WWF with The Nature Conservancy as vice chair. Below it are four working groups: NbS Resources (NbS Tool and NbS Criteria), NbS Portfolio (NbS Incubator), NbS Enablers (policy, finance and capacity building) and Fundraising (relationship management)."
        width={2672}
        height={1998}
        sizes="(max-width: 1240px) 100vw, 1100px"
      /></a>
      <figcaption>The Steering Committee guides four working groups: NbS Resources, NbS Portfolio, NbS Enablers and Fundraising. Each group is led by coalition members. Select the diagram to open it at full size.</figcaption>
    </figure>
  </section>;
}
