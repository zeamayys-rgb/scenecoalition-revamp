# Decisions made during the build

Written while building the NbS Criteria module on branch `nbs-criteria`, with nobody to ask. Three lists: what was already approved, the "ask first" items I reached and how I avoided them, and the open choices I made.

## 1. Approved before the build

From the plan (28 November 2026) and your answers:

1. The module is an app route at `/products/nbs-criteria`. The offer page `/what-we-offer/criteria` is untouched.
2. Branch `nbs-criteria`, cut from the `knowledge-hub` working tree. Your pending switcher work is its own first commit.
3. English only for now. Interface text is in one object (`strings.ts`) so Indonesian is one more object later.
4. The PDF was moved to `public/products/nbs-criteria/NbS-Criteria-v1.0.pdf`.
5. A skip link was added in `Shell`, so every page has one. It is off screen until it takes focus.
6. The NbS Tool mockup's dead Criteria item is now a link to the new page (`public/products/nbs-tool/js/navbar.js`).
7. The homepage hero's contrast is left as it is. The three group colours are now theme tokens.
8. "Nine international environmental NGOs" stays in the hero copy.

## 2. "Ask first" items I reached, and the safe route I took

| What I reached | What I did instead | What you may want to do |
|---|---|---|
| **A change that alters existing pages: the switcher tooltip makes every page scroll sideways on phones.** The "Other Product" tooltip is one unwrapped line, 302px wide. On a phone it reaches past the right edge, so the whole page is about 457px wide on a 390px screen. | Fixed for product pages only: `.site-header:has(.brand-product) .product-switch-tip{display:none}` under 900px. Existing pages still scroll sideways. | Drop `:has(.brand-product)` from that rule in `globals.css` to fix every page. One line. |
| **A change that alters existing pages: at 320px the header is 13px too wide** (SCeNe logo + switcher + Menu). | Not touched. On the Criteria page the bar fits because phones get the icon mark, not the full logo. | Shrink the logo or the switcher label under 360px. |
| **A change that alters existing pages: the site's focus ring is too faint on white** (`--spring` on white is 1.58:1). | Ink focus ring on the Criteria page and on a product's header only. Other pages keep the spring ring. | Decide on one ring colour for light surfaces site-wide. |

## 3. Open choices I made

### Branch and commits
- **Only the switcher work went into the first commit.** Left uncommitted, as I found them: the funder logo reorder in `app/(frontend)/page.tsx`, the two handoff notes in `docs/`, `output/forms/` and `public/NbS Logo Family/`.
- **`public/NbS Logo Family/` is not committed.** It is 11 MB of video, audio, a zip and Python sources inside the public web root, so committing it would publish it. The logos the site serves are in `public/images/products/`.
- **From the brief folder I committed** the two `.md` files, this file, `design-system/` and `screenshots/`. **Not committed:** `reference/` (5 MB of PNGs), `logo/` (same artwork as `public/images/products/`) and `data/criteria-data.js` (a second copy of the content; the brief asks for one source).

### Files that moved
- `data/nbs-criteria.json` → `lib/nbs-criteria.json`, unchanged. It is the one source of the Criteria text. The table in section 2 of the brief still names the old path.
- `NbS-Criteria-v1.0-web.pdf` → `public/products/nbs-criteria/NbS-Criteria-v1.0.pdf`. Moved, not copied, so the repo holds one 20 MB file.

### Lint
- **`npm run lint` failed before I started**, on `public/NbS Logo Family/…/render.js` (3 errors) and the Tool mockup's JavaScript (2 warnings). I added `public/products/**` and `public/NbS Logo Family/**` to the ESLint ignore list: they are static mockups and design sources, not app code.

### Header
- **Phones show the Criteria icon mark, not the full logo**, so the bar fits at 320px. The icon is `public/images/products/nbs-criteria-icon.svg`, taken from your `nbs-logo-family-final.zip`.
- **The four in-page links replace About and Knowledge hub** on the Criteria page, as the plan said. No second bar.
- **The tooltip is built on the existing CSS tooltip, not a new component.** It is a sibling of the link with `role="tooltip"`, tied by `aria-describedby`, shown on hover and on keyboard focus, and hidden by Escape. The link's name stays "Download".
- **Touch screens wider than 900px** (a tablet in landscape) show the desktop bar, where a tooltip cannot appear without hover. The same sentence is printed as visible text beside the download button in the closing section of the page.
- **Downloads from this button are not counted** in the CMS analytics screen, which only counts files uploaded to the CMS.
