// ponytail: Tailwind was only wired into vite.config.ts, so `next build`
// (used for Vercel) dropped `@import 'tailwindcss'` and its preflight reset.
const config = {
  plugins: ['@tailwindcss/postcss'],
};

export default config;
