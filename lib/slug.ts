// "Mangroves & Carbon: Aceh 2026" → "mangroves-carbon-aceh-2026". Strips accents so Bahasa and other Latin-script titles stay readable.
export const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
