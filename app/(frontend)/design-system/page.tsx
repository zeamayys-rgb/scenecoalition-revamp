import type { Metadata } from 'next';
import { ApprovalSlot, Shell } from '../components';

// ponytail: internal reference page — not linked from nav, noindex. Swatches read live CSS vars, so it can't drift from globals.css.
export const metadata: Metadata = { title: 'Design system | SCeNe Coalition', robots: { index: false, follow: false } };

const colors = [
  ['primary', 'Brand'], ['primary-mid', 'Brand mid'], ['primary-deep', 'Brand hover'], ['forest', 'Deepest surface'],
  ['spring', 'Accent (dark surfaces only)'], ['primary-tint', 'Light teal surface'], ['ink', 'Text'], ['muted', 'Secondary text'],
  ['line', 'Stroke'], ['surface', 'Surface'], ['surface-2', 'Surface 2'], ['surface-3', 'Surface 3'],
];
// Which group a criterion belongs to (NbS Criteria). Fills, borders and large type only: see DESIGN.md.
const criterion = [['nature', 'Nature'], ['nature-tint', 'Nature tint'], ['nature-deep', 'Nature deep'], ['people', 'People'], ['people-tint', 'People tint'], ['people-deep', 'People deep'], ['climate', 'Climate'], ['climate-tint', 'Climate tint'], ['climate-deep', 'Climate deep']];
const onDark = [['on-dark', 'forest'], ['on-dark-muted', 'forest'], ['on-brand-muted', 'primary']];
const spacing = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 100];
const radii = [['Controls', 'rounded-control', '6px'], ['Cards & panels', 'rounded-card', '8px'], ['Modals', 'rounded-modal', '12px']];
const shadows = ['shadow-1', 'shadow-2', 'shadow-3'];
const layout = [['--pad-x', 'Page gutter, caps content at 1776px'], ['--section-y', 'Full section padding'], ['--band-y', 'CTA bands, logo rail'], ['--heading-gap', 'Heading → content'], ['--lead', 'Lead copy size (text-lead)']];

function Section({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return <section className="section border-t border-line">
    <div className="section-heading"><h2>{title}</h2>{intro && <p>{intro}</p>}</div>
    {children}
  </section>;
}

const Label = ({ children }: { children: React.ReactNode }) => <code className="block font-mono text-xs text-muted-foreground">{children}</code>;
const SubHeading = ({ children }: { children: React.ReactNode }) => <h3 className="mt-12 mb-4">{children}</h3>;

function Swatch({ token, name }: { token: string; name: string }) {
  return <div className="overflow-hidden rounded-card border border-line">
    <div className="h-24 border-b border-line" style={{ background: `var(--${token})` }} />
    <div className="p-3 text-sm leading-snug"><strong className="block">{name}</strong><Label>{token}</Label></div>
  </div>;
}

function TypeSample({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-1 [&>*]:m-0">{children}</div></div>;
}

export default function DesignSystem() {
  return <Shell><main>
    <section className="section bg-forest text-on-dark">
      <p className="m-0 text-xs font-semibold uppercase tracking-widest text-spring">Internal reference</p>
      <h1 className="my-3 font-display text-h1 leading-[.93] tracking-[-.03em]">Design system</h1>
      <p className="m-0 max-w-[65ch] text-on-dark-muted">Calm, spatial and evidence-led. Built with Tailwind classes mapped to the tokens in <code className="text-spring">app/globals.css</code>. Rules and rationale live in <code className="text-spring">DESIGN.md</code>.</p>
    </section>

    <Section title="Color" intro="Spring green is reserved for dark brand surfaces. Semantic ramps are never used decoratively.">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        {colors.map(([t, n]) => <Swatch key={t} token={t} name={n} />)}
      </div>
      <SubHeading>Criterion colours</SubHeading>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        {criterion.map(([t, n]) => <Swatch key={t} token={t} name={n} />)}
      </div>
      <p className="text-sm text-muted-foreground">Nature, People and Climate: which group a criterion belongs to. White text fails AA on all three bases, so body text sits on white or on a tint, and a selected state always has an ink ring as well. The deep shades are for a fill that carries white text.</p>
      <SubHeading>On-dark text</SubHeading>
      <div className="grid gap-4 sm:grid-cols-3">
        {onDark.map(([fg, bg]) => <div key={fg} className="rounded-card p-5 text-sm" style={{ background: `var(--${bg})`, color: `var(--${fg})` }}>
          <strong className="block text-lg">Readable on {bg}</strong><code className="text-xs">text-{fg}</code>
        </div>)}
      </div>
      <p className="text-sm text-muted-foreground"><code>on-dark-muted</code> fails AA on brand teal. Use <code>on-brand-muted</code> there.</p>
    </Section>

    <Section title="Typography" intro="Acumin Pro Condensed for display and headlines. Poppins for body and interface.">
      <div className="grid gap-8">
        <TypeSample label="h1 · text-h1 (40px phones → 92px desktop)"><p className="font-display text-h1 leading-[.93] tracking-[-.03em] font-bold">Nature-based solutions</p></TypeSample>
        <TypeSample label="h2"><h2>Start with what you need.</h2></TypeSample>
        <TypeSample label="h3"><h3>I protect a place or community.</h3></TypeSample>
        <TypeSample label="lead · text-lead"><p className="max-w-[65ch] text-lead">Helping frontline organisations across Southeast Asia design and scale credible nature-based solutions.</p></TypeSample>
        <TypeSample label="supporting · text-sm"><p className="text-sm text-muted-foreground">Supporting copy sits at 14px in the secondary text colour.</p></TypeSample>
        <TypeSample label="meta / eyebrow · text-xs (12px minimum)"><p className="text-xs font-semibold uppercase tracking-widest text-primary">For funders and investors</p></TypeSample>
      </div>
    </Section>

    <Section title="Spacing & layout" intro="4px base: Tailwind's spacing scale (p-1 = 4px) already matches. Don't hand-write section padding; use the rhythm tokens.">
      <div className="grid gap-2">
        {spacing.map(s => <div key={s} className="flex items-center gap-4 text-sm">
          <code className="w-24 text-muted-foreground">{s}px · {s / 4}</code>
          <span className="h-3 max-w-[calc(100%-112px)] rounded-sm bg-primary" style={{ width: s * 3 }} />
        </div>)}
      </div>
      <SubHeading>Layout tokens</SubHeading>
      <dl className="m-0 grid gap-3 text-sm">
        {layout.map(([v, d]) => <div key={v} className="grid grid-cols-[160px_1fr] gap-4"><dt><code>{v}</code></dt><dd className="m-0 text-muted-foreground">{d}</dd></div>)}
      </dl>
    </Section>

    <Section title="Radius & elevation" intro="Shadows only when elevation communicates hierarchy.">
      <div className="grid gap-6 sm:grid-cols-3">
        {radii.map(([n, cls, px]) => <div key={n} className={`grid h-28 place-items-center border-2 border-primary bg-primary-tint text-sm ${cls}`}><span><strong>{n}</strong> · {px} · <code>{cls}</code></span></div>)}
        {shadows.map(s => <div key={s} className={`grid h-28 place-items-center rounded-card bg-surface text-sm ${s}`}><code>{s}</code></div>)}
      </div>
    </Section>

    <Section title="Components">
      <h3 className="mt-0 mb-4">Buttons</h3>
      <div className="flex flex-wrap gap-3">
        <a className="button button-primary" href="#">Primary</a>
        <a className="button button-secondary" href="#">Secondary</a>
      </div>
      <div className="mt-4 flex flex-wrap gap-3 rounded-card bg-forest p-6">
        <a className="button button-spring" href="#">Spring (on dark)</a>
        <a className="button button-light" href="#">Light (on dark)</a>
      </div>
      <SubHeading>Text link</SubHeading>
      <a className="text-link" href="#">Explore the regional pipeline</a>
      <SubHeading>Approval placeholder</SubHeading>
      <ApprovalSlot title="Hectares under restoration" detail="Figure pending sign-off from the project team. Never present as finished impact evidence." />
    </Section>
  </main></Shell>;
}
