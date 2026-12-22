const values = [
  { title: 'Cross-sector collaboration', text: 'Connect field organisations, technical experts, public institutions and finance.' },
  { title: 'Evidence-based action', text: 'Make claims defensible through practical data and documented outcomes.' },
  { title: 'Equity and community empowerment', text: 'Keep local people central to project design, benefits and decisions.' },
];

export default function CoalitionValues() {
  return <section className="section grid gap-12 bg-primary text-surface lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20" aria-labelledby="about-values">
    <div className="min-w-0">
      <h2 id="about-values" className="max-w-[15ch] [overflow-wrap:break-word]">Working together for effective and equitable nature solutions.</h2>
      <p className="mb-0 max-w-[44ch] text-lead text-on-brand-muted">Collaboration across sectors, reliable data and community-centred action are what make nature-based solutions work.</p>
    </div>
    <ol className="m-0 min-w-0 list-none p-0">
      {values.map(value => <li key={value.title} className="border-t border-on-brand-muted/30 py-8 first:border-t-0 first:pt-0 last:pb-0 lg:first:pt-3">
        <h3 className="m-0">{value.title}</h3>
        <p className="mb-0 mt-3 max-w-[48ch] text-lead text-on-brand-muted">{value.text}</p>
      </li>)}
    </ol>
  </section>;
}
