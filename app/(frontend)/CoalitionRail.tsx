import Image from 'next/image';

export const members = [
  { name: 'BirdLife International', logo: 'Birdlife.png', url: 'https://www.birdlife.org/' },
  { name: 'Conservation International', logo: 'CI.png', url: 'https://www.conservation.org/' },
  { name: 'Mandai Nature', logo: 'Mandai Nature.png', url: 'https://www.mandainature.org/' },
  { name: 'RECOFTC', logo: 'Recoftc.png', url: 'https://www.recoftc.org/' },
  { name: 'The Nature Conservancy', logo: 'TNC.png', url: 'https://www.nature.org/' },
  { name: 'Wildlife Conservation Society', logo: 'WCS.png', url: 'https://www.wcs.org/' },
  { name: 'WRI Indonesia', logo: 'WRI Indonesia.png', url: 'https://wri-indonesia.org/en' },
  { name: 'WWF Singapore', logo: 'WWF.png', url: 'https://www.wwf.sg/' },
  { name: 'Zoological Society of London', logo: 'ZSL.png', url: 'https://www.zsl.org/' },
];

function MemberLogo({ member, duplicate = false }: {
  member: (typeof members)[number];
  duplicate?: boolean;
}) {
  return <a
    className="coalition-logo"
    href={member.url}
    target="_blank"
    rel="noreferrer"
    aria-label={duplicate ? undefined : `Visit ${member.name}`}
    tabIndex={duplicate ? -1 : undefined}
    aria-hidden={duplicate || undefined}
  >
    <Image
      src={`/images/coalition/${member.logo}`}
      alt={duplicate ? '' : member.name}
      width={398}
      height={222}
      sizes="(max-width: 600px) 150px, 190px"
    />
    <span>{member.name}<b aria-hidden="true">↗</b></span>
  </a>;
}

export default function CoalitionRail() {
  return <section className="coalition-rail" aria-labelledby="coalition-rail-title">
    <div className="coalition-rail-copy">
      <h2 id="coalition-rail-title">Nine organisations. One coalition.</h2>
      <p>SCeNe brings regional conservation experience, technical knowledge and field relationships into one shared effort for Southeast Asia.</p>
    </div>
    <div className="coalition-marquee">
      <div className="coalition-track">
        <div className="coalition-set">{members.map(member => <MemberLogo key={member.name} member={member} />)}</div>
        <div className="coalition-set" aria-hidden="true">{members.map(member => <MemberLogo key={member.name} member={member} duplicate />)}</div>
      </div>
    </div>
  </section>;
}
