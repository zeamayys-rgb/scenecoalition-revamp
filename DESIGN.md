# SCeNe Coalition Design System

## Direction

Calm, spatial and evidence-led. White and near-white surfaces are anchored by the existing NbS Tool teal. The marketing site uses more scale and photographic space than the product UI while retaining the same tokens and interaction language.

## Color

- Brand: `#066653`; hover: `#044c3e`; deepest surface: `#041a14`.
- Accent: `#5fe6a0`; use selectively on dark brand surfaces.
- Text: `#252525`; secondary text: `#68727d`.
- Surfaces: `#ffffff`, `#fafbfc`, `#f7f7f8`.
- Stroke: `#eaebf0`.
- Semantic colors retain the supplied Tool V3 ramps and may not be repurposed decoratively.

## Typography

- Display and headlines: Acumin Pro Condensed, weight 600, self-hosted from `public/fonts/` (sourced from Vizzuality/wri-guidelines). Every rule using `var(--display)` sets `font-weight:600`. The source repo has no Condensed Semibold file, so 600 currently renders the Bold file; adding a Semibold `.woff` declared at `font-weight:600` would take over automatically.
- Body and interface: Poppins Regular (400), with 500/600 for emphasis.
- Avoid unrelated families and monospace as a decorative brand shortcut.

## Layout

- 4px spacing base using the supplied 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 and 100 steps.
- Responsive content width: fluid page gutters of `clamp(20px, 5vw, 72px)`, with content capped at 1776px above ~1920px viewports.
  Implemented as `--pad-x` in `globals.css`: `max(var(--gutter), (100% - 1776px) / 2)`. Sections stay full-bleed and the padding
  absorbs the excess, so coloured and photographic backgrounds still run edge to edge. Yields 1296px @ 1440 and 1776px @ 1920.
- Vertical rhythm tokens in `globals.css`: `--section-y` (all full sections), `--band-y` (CTA bands, logo rail), `--heading-gap`
  (section heading → content). Don't hand-write section padding; adjacent sections sharing a background halve the seam.
  `.gap-section` is the deliberate exception (taller, map-driven).
- Type floor: lead copy `--lead` (17px, 15px ≤900px), supporting copy 14px, meta/eyebrows 12px minimum.
- On-dark text: `--on-dark` and `--on-dark-muted` on forest; `--on-brand-muted` on brand teal (`--on-dark-muted` fails AA there).
- Default controls: 6px radius. Cards and panels: 8px. Modals: 12px.
- Use large photographic fields, asymmetric editorial pacing and plain structural surfaces. Avoid repetitive card grids.

## Components

- Primary actions use solid brand teal with a darker hover state and a visible focus ring.
- Secondary actions use restrained borders or light teal surfaces.
- Navigation uses a simple active indicator and a compact mobile disclosure.
- Approval placeholders are dashed, clearly named and never presented as finished impact evidence.
- Shadows use the supplied layered low-opacity ladder only when elevation communicates hierarchy.

## Motion

GSAP is available for future orchestrated motion. Current motion is restrained to purposeful menu and disclosure transitions, with all non-essential animation removed under `prefers-reduced-motion`.

## Tailwind

- Tailwind v4 is active, including its reset (preflight). All `@import` lines must stay at the very top of `app/(frontend)/globals.css`, above `@font-face` and every other rule; an import below any rule is silently dropped.
- Site tokens are exposed as Tailwind classes via `@theme inline`: `bg-primary`, `text-muted`, `border-line`, `bg-forest`, `text-spring`, `font-display`, `text-lead`, `rounded-control|card|modal`, `shadow-1|2|3`. `:root` stays the single source of truth.
- Existing site CSS lives in `@layer components`, so Tailwind utilities override it.
- Values the site used to inherit from browser defaults are now explicit: heading weight 700, paragraph margins `1em`, base line height `normal`.
- H1: one size on every page, `--h1` / `text-h1` = `clamp(2.5rem, 6.4vw, 5.75rem)` (40px phones → 92px desktop). Width rules stay per context: home hero `40vw` (none ≤900px), inner page heroes `13ch`.
- Colours: Tailwind's default palette is removed (`--color-*: initial`); only SCeNe tokens exist as colour classes. The NbS Tool V3 semantic ramps still need to be added as tokens before status colours are used.
- Migration: new work uses Tailwind utilities; existing component classes (`.button`, `.section`, `.page-hero` …) stay until they need changing.
- Reference page: `/design-system` (noindex, not linked from navigation).
- Long-form content (rendered articles) uses shadcn typeset: wrap it in `<div className="typeset typeset-article max-w-[42em]">`. `app/(frontend)/typeset.css` is an unmodified copy of https://ui.shadcn.com/typeset.css; the `.typeset-article` preset in `globals.css` sets Poppins body, Acumin Pro Condensed headings and JetBrains Mono code. Add `not-typeset` to embedded components that keep their own styles. Used by the Knowledge Hub article template, `/knowledge-hub/[slug]` (noindex until pieces are written).
