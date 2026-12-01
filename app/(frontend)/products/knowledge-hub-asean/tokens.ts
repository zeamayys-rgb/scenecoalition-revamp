// The one place the ASEAN Knowledge Hub's colours and fonts are set. layout.tsx puts them on the module's wrapper as CSS variables,
// and the design-system page reads this same list, so the page cannot drift from what ships.
// The variable names are the SCeNe site's own (--primary, --ink, --line …). Overriding them inside the wrapper re-themes every shared
// Tailwind utility (bg-primary, text-muted-foreground, border-line) without touching globals.css.
// "measured" = read from computed styles on https://asean.org/ on 2026-12-01. "derived" = ours, not on asean.org.

export type Token = { name: string; hex: string; label: string; use: string; source: 'measured' | 'derived' };

export const colors: Token[] = [
  { name: 'primary', hex: '#004478', label: 'ASEAN navy', use: 'Title bands, primary buttons, headings on tint', source: 'measured' },
  { name: 'primary-deep', hex: '#003760', label: 'Deep navy', use: 'Footer, hover on navy', source: 'measured' },
  { name: 'primary-mid', hex: '#0060a9', label: 'Link blue', use: 'Links, outline buttons, heading rule', source: 'measured' },
  { name: 'accent-blue', hex: '#1e73be', label: 'Bright blue', use: 'Feature bands, focus ring', source: 'measured' },
  { name: 'primary-tint', hex: '#d1eaff', label: 'Sky tint', use: 'Tags, thumbnails, hover fills', source: 'measured' },
  { name: 'on-dark-muted', hex: '#aacae3', label: 'Muted on navy', use: 'Secondary text on navy only', source: 'measured' },
  { name: 'accent-red', hex: '#fe4a4a', label: 'Signal red', use: 'Bars and large labels. Too light for small white text', source: 'measured' },
  { name: 'accent-red-deep', hex: '#c9252b', label: 'Signal red, text-safe', use: 'Small tags with white text', source: 'derived' },
  { name: 'ink', hex: '#333333', label: 'Text', use: 'Body and headings', source: 'measured' },
  { name: 'muted', hex: '#626262', label: 'Secondary text', use: 'Dates, captions, meta', source: 'measured' },
  { name: 'line', hex: '#dadada', label: 'Stroke', use: 'Borders, dividers', source: 'measured' },
  { name: 'surface', hex: '#ffffff', label: 'Surface', use: 'Page', source: 'measured' },
  { name: 'surface-2', hex: '#f9f9f9', label: 'Surface 2', use: 'Alternating sections', source: 'measured' },
  { name: 'surface-3', hex: '#f1f1f1', label: 'Surface 3', use: 'Inset panels', source: 'measured' },
];

const hex = (name: string) => colors.find((c) => c.name === name)!.hex;

// Applied as inline style on the wrapper. The last lines point the SCeNe-only names at ASEAN values, so a shared component that
// uses them (the dark footer's --forest, the accent --spring) cannot show SCeNe green inside this module.
export const vars = {
  ...Object.fromEntries(colors.map((c) => [`--${c.name}`, c.hex])),
  '--forest': hex('primary-deep'), '--spring': hex('on-dark-muted'), '--on-dark': '#ffffff', '--on-brand-muted': hex('on-dark-muted'),
  '--display': 'var(--font-rubik), Arial, sans-serif', // asean.org headings: Rubik 600/700
  '--text': 'Arial, Helvetica, sans-serif', // asean.org body: Arial
  '--radius': '3px', // asean.org corners are 2–3px; nothing is rounded further
} as React.CSSProperties;

// WCAG 2 contrast ratio between two hex colours.
const luminance = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
