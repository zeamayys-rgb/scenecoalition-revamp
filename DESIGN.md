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

### Criterion colours

Nature, People and Climate each have a base colour and a tint, sampled from the Criteria publication (printed p.42–43). They mean one thing: which group a criterion belongs to. The homepage hero uses the same three base colours.

| Group | Criteria | Base | Tint | Classes |
|---|---|---|---|---|
| Nature | 1 | `--nature` `#07986d` | `--nature-tint` `#eeffa8` | `bg-nature`, `bg-nature-tint` |
| People | 2, 3, 4 | `--people` `#f59b31` | `--people-tint` `#fae4bf` | `bg-people`, `bg-people-tint` |
| Climate | 5, 6 | `--climate` `#1eaee1` | `--climate-tint` `#dbf6fd` | `bg-climate`, `bg-climate-tint` |

- `data-pillar="nature|people|climate"` on any element sets `--pillar` and `--pillar-tint` for everything inside it, so one component can be drawn in any group's colour with `bg-pillar`, `border-pillar`, `fill-pillar-tint` and so on.
- White text on the bases fails AA (3.67:1 on Nature, 2.18:1 on People, 2.56:1 on Climate). The bases are for fills, borders and graphics. Body text sits on white or on a tint, in `--ink`.
- Text on a base fill is `--forest`, never white: 4.92:1 on Nature, 8.27:1 on People, 7.05:1 on Climate, so it passes AA at any size.
- A base colour is not a text colour on white either: the same three failing ratios apply.
- **Deep shades, for a fill that carries white text**: `--nature-deep` `#02805b` (white is 4.95:1), `--people-deep` `#d17d01` (3.16:1), `--climate-deep` `#048eb9` (3.77:1). Same hue as the base, one shade darker. Classes `bg-nature-deep` and so on, and `fill-pillar-deep` or `text-pillar-deep` inside a `data-pillar` element. On the NbS Criteria page they colour the numbers on the three circles, and the highlight that sweeps behind a criterion title on hover or focus. The circles themselves are the base colours with white text, as printed: an exception to the rule above, chosen by the owner, and under AA for the 14px titles. People deep and Climate deep pass AA for large text only: at 14px they are short of 4.5:1 (`#ac6600` and `#047aa1` would pass).
- `--muted` text fails AA on the People and Climate tints (3.94:1 and 4.34:1). Use `--ink` on a tint.
- A base next to its tint, or next to white, is under 3:1 for People and Climate. So a selected state is never shown by colour alone: it also gets an ink ring or border.
- Every group is also named in text and every criterion carries its number.
- The six progression arcs (A to F) are not colour-coded. The publication gives each arc a colour, but two of them collide with People and Climate. An arc is identified by its letter and name.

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
- Header height: `--header-h` (66px). Anything that sticks under the header, or must stay clear of it, reads this token.
- Default controls: 6px radius. Cards and panels: 8px. Modals: 12px.
- Use large photographic fields, asymmetric editorial pacing and plain structural surfaces. Avoid repetitive card grids.

## Components

- Primary actions use solid brand teal with a darker hover state and a visible focus ring.
- Secondary actions use restrained borders or light teal surfaces.
- Navigation uses a simple active indicator and a compact mobile disclosure.
- Product pages: `lib/products.ts` has one entry per product (logo, in-page links, primary action). On a product's own pages the header shows that product's logo in place of the SCeNe mark, its links in place of About and Knowledge hub, and its action in place of "Get involved". The "Other Product" switcher marks the product as current. A new product is one more entry.
- Header tooltip: `.nav-tip` beside the link, inside a `.nav-tip-host`. It has `role="tooltip"`, is tied to the link with `aria-describedby`, shows on hover and on keyboard focus, and Escape hides it. In the mobile menu the same text is a visible line.
- Focus ring: spring green on dark surfaces (the site default). On light surfaces spring is too faint (1.58:1 on white), so sections with the class `focus-ink`, and a product's header, use an ink ring.
- Skip link: `Shell` renders "Skip to main content" first on every page. It is off screen until it takes focus.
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
- Colours: Tailwind's default palette is removed (`--color-*: initial`); only SCeNe tokens exist as colour classes. The NbS Tool V3 semantic ramps still need to be added as tokens before status colours are used. The criterion colours are tokens: `nature`, `nature-tint`, `nature-deep` and the same three for `people` and `climate`, plus `pillar`, `pillar-tint` and `pillar-deep` inside a `data-pillar` element.
- In development, the stylesheet picks up new Tailwind classes only when `globals.css` itself changes, and a rebuild takes about ten seconds. If a new class has no effect, save `globals.css` once and wait.
- Migration: new work uses Tailwind utilities; existing component classes (`.button`, `.section`, `.page-hero` …) stay until they need changing.
- Reference page: `/design-system` (noindex, not linked from navigation).
- Long-form content (rendered articles) uses shadcn typeset: wrap it in `<div className="typeset typeset-article max-w-[42em]">`. `app/(frontend)/typeset.css` is an unmodified copy of https://ui.shadcn.com/typeset.css; the `.typeset-article` preset in `globals.css` sets Poppins body, Acumin Pro Condensed headings and JetBrains Mono code. Add `not-typeset` to embedded components that keep their own styles. The Knowledge Hub article template (Phase 3) will use it.
