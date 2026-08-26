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

- Display and headlines: Acumin Pro Condensed with Barlow Semi Condensed as the web fallback.
- Body and interface: Poppins.
- Avoid unrelated families and monospace as a decorative brand shortcut.

## Layout

- 4px spacing base using the supplied 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 and 100 steps.
- Responsive content width: 1200px maximum with fluid page gutters.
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
