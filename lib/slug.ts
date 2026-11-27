// "Mangroves & Carbon: Aceh 2026" → "mangroves-carbon-aceh-2026". Strips accents so Bahasa and other Latin-script titles stay readable.
// Long titles are cut to 80 characters at a word boundary, never mid-word.
export const slugify = (text: string) => {
  const s = text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s.length <= 80 ? s : s.slice(0, 81).replace(/-[^-]*$/, '');
};
