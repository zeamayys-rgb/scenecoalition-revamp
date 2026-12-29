// SCeNe's digital products. One entry drives the header on that product's pages: the logo beside the "Other Product"
// switcher, the links in the bar and the primary action. A new product (NbS Portfolio) is one more filled-in entry.
export type Product = {
  slug: string;
  name: string;
  logo: string; // horizontal logo, dark ink, 76 units tall
  width: number;
  icon?: string; // the mark alone, shown in the bar on phones
  href?: string;
  soon?: boolean;
  links?: readonly { href: string; label: string }[]; // in-page anchors shown in place of the site links: at most four
  action?: { label: string; href: string; tip: string }; // a download, shown in place of "Get involved"
};

export const CRITERIA_PDF = '/products/nbs-criteria/NbS-Criteria-v1.0.pdf';

// NbS Tool opens its mockup in public/products; Portfolio opens its page under What we offer.
export const products: readonly Product[] = [
  { slug: 'tool', name: 'NbS Tool', logo: '/images/products/nbs-tool.svg', width: 274, href: '/products/nbs-tool' },
  {
    slug: 'criteria', name: 'NbS Criteria', logo: '/images/products/nbs-criteria.svg', width: 340, icon: '/images/products/nbs-criteria-icon.svg', href: '/products/nbs-criteria',
    links: [{ href: '#what', label: 'What' }, { href: '#why', label: 'Why' }, { href: '#how', label: 'How' }, { href: '#who', label: 'Who' }],
    action: { label: 'Download', href: CRITERIA_PDF, tip: 'Get the Full NbS Criteria developed by SCeNe Coalition' },
  },
  { slug: 'portfolio', name: 'NbS Portfolio', logo: '/images/products/nbs-portfolio.svg', width: 356, icon: '/images/products/nbs-portfolio-icon.svg', href: '/what-we-offer/portfolio' },
];
