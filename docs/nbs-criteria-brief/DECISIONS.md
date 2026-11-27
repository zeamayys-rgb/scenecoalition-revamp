# Decisions made during the build

Written while building the NbS Criteria module on branch `nbs-criteria`, with nobody to ask. Five lists: what was already approved, the "ask first" items I reached and how I avoided them, the open choices I made, the things I saw and left alone, and the checks that would not pass.

How the module works is in `docs/nbs-criteria.md`.

## 1. Approved before the build

From the plan (28 November 2026) and your answers:

1. The module is an app route at `/products/nbs-criteria`. The offer page `/what-we-offer/criteria` is untouched.
2. Branch `nbs-criteria`, cut from the `knowledge-hub` working tree. Your pending switcher work is its own first commit.
3. English only for now. Interface text is in one object (`strings.ts`) so Indonesian is one more object later.
4. The PDF was moved to `public/products/nbs-criteria/NbS-Criteria-v1.0.pdf`.
5. A skip link was added in `Shell`, so every page has one. It is off screen until it takes focus.
6. The NbS Tool mockup's dead Criteria item is now a link to the new page (`public/products/nbs-tool/js/navbar.js`).
7. The homepage hero's contrast is left as it is. The three group colours are now theme tokens, and the hero reads them from the theme. Its colours are unchanged.
8. "Nine international environmental NGOs" stays in the hero copy.

## 2. "Ask first" items I reached, and the safe route I took

None of these needed a new dependency, a migration, a CMS change, a change to `.env`, a file over 50 MB or a change to the Criteria text. All six are changes that would alter an existing page.

| What I reached | What I did instead | What you may want to do |
|---|---|---|
| **The switcher tooltip makes every page scroll sideways on phones.** The "Other Product" tooltip is one unwrapped line, 302px wide. On a phone it reaches past the right edge, so a 390px screen gets a page about 457px wide. | Fixed for product pages only: under 900px the tooltip is not drawn there. Existing pages still scroll sideways. | In `globals.css`, drop `:has(.brand-product)` from that rule. One line fixes every page. |
| **At 320px the header is 13px too wide** on existing pages (SCeNe logo, switcher and Menu together). | Not touched. On the Criteria page the bar fits because phones get the icon mark, not the full logo. | Shrink the logo or the switcher label under 360px. |
| **The site's focus ring is too faint on white.** `--spring` on white is 1.58:1. | Ink focus ring on the Criteria page's light sections and on a product's header only. Other pages keep the spring ring. | Choose one ring colour for light surfaces site-wide. `.focus-ink` is ready to reuse. |
| **Nothing on the existing pages links to the module except the switcher.** The footer, the homepage offer list and the homepage "I shape policy or standards" card all go to the offer page `/what-we-offer/criteria`. That page's button downloads a different PDF from Google Cloud Storage, and it shows usage figures (841 visits, 284 downloads). | Not touched. | Point the offer page's button at `/products/nbs-criteria`, and its download at the same PDF. Decide whether the two usage figures stay. |
| **Downloads of this PDF are not counted.** The analytics screen in the CMS counts only files uploaded to the CMS. | No counting. The PDF is a static file. | If the count matters, either upload the PDF to the CMS and link to it, or let the analytics screen accept a named static file. |
| **The homepage hero puts white text on People orange (2.18:1) and Climate blue (2.56:1)** on hover and focus. | Left as it is, as you said. | Use `--forest` text there: it passes on all three colours. |

## 3. Open choices I made

### Branch, commits and files

- **Only the switcher work went into the first commit.** Left uncommitted, as I found them: the funder logo reorder in `app/(frontend)/page.tsx`, the two handoff notes in `docs/`, `output/forms/` and `public/NbS Logo Family/`.
- **`public/NbS Logo Family/` is not committed.** It is 11 MB of video, audio, a zip and Python sources inside the public web root, so committing it would publish it. The logos the site serves are in `public/images/products/`.
- **From the brief folder I committed** the two `.md` files, this file, `design-system/` and `screenshots/`. **Not committed:** `reference/` (5 MB of PNGs), `logo/` (same artwork as `public/images/products/`) and `data/criteria-data.js` (a second copy of the content; the brief asks for one source).
- **`data/nbs-criteria.json` moved to `lib/nbs-criteria.json`**, unchanged. It is the one source of the Criteria text. The table in section 2 of the brief still names the old path.
- **The PDF was moved, not copied**, so the repo holds one 20 MB file.
- **`npm run lint` failed before I started**, on `public/NbS Logo Family/…/render.js` (3 errors) and the Tool mockup's JavaScript (2 warnings). I added `public/products/**` and `public/NbS Logo Family/**` to the ESLint ignore list: they are static mockups and design sources, not app code.
- **No test framework was added.** There is one self-check in the repo's own pattern, `lib/nbs-criteria.check.ts`. The browser checks (keyboard, widths, print, word-for-word comparison) were scripts I ran outside the repo; they are not committed.

### Header

- **Phones show the Criteria icon mark, not the full logo**, so the bar fits at 320px. The icon is `public/images/products/nbs-criteria-icon.svg`, taken from your `nbs-logo-family-final.zip`.
- **The four in-page links replace About and Knowledge hub** on the Criteria page, as the plan said. No second bar.
- **The section in view is marked with `aria-current="location"`** and the header's existing underline.
- **The tooltip is built on the existing CSS tooltip, not a new component.** It sits beside the link with `role="tooltip"`, is tied to it by `aria-describedby`, shows on hover and on keyboard focus, and Escape hides it. The link's name stays "Download".
- **Touch screens wider than 900px** (a tablet in landscape) show the desktop bar, where a tooltip cannot appear without hover. The same sentence is printed beside the download button in the page's closing section.
- **The skip link lands on an empty anchor before each page's `<main>`**, so no existing page had to be edited to give its `<main>` an id.

### Page

- **The hero is dark green with no image.** The publication's photographs are credited to member organisations. Marked `TODO(design)`.
- **In the hero, the two actions come straight after the definition**, before the three points and the strip. The brief lists them last; this keeps them on the first screen.
- **The line above the heading is the publication's full title and version**, read from the data.
- **The page uses the site's default social image**, as the other pages do. A Criteria image would be new artwork. Marked `TODO(design)`.

### Primer

- **The three circles have a tint fill and a ring in the base colour**, with ink text. The PDF's graphic puts white text on the base colours, which fails AA on all three.
- **Circles appear from a 1280px-wide screen; below that they are three cards.** Narrower than that, the People circle cannot hold its three titles. I measured the fit at 1280, 1440 and 1920: the tightest corner has 21px to spare.
- **An arc link keeps the sub-criterion you are on**, unless that sub-criterion has no table for the arc. Then it opens 1.A.

### Explorer

- **The filters are a column beside the content from 1280px, and stacked above it below that.** The brief asks for a sticky filter bar. With criterion titles in the options, the People filters are too tall for a bar. So: from 1280px the column is sticky; below 1280px only the one-line trail is sticky.
- **The sticky column keeps one position**, clear of the header whether the header is showing or not. The header slides away on scroll down; if the column followed it, the controls would move under the pointer.
- **Filters are real radio groups**, drawn as buttons. Arrow keys move within a group.
- **Criterion options show number and full title. Sub-criterion options show the code (1.A, 1.B).** The selected sub-criterion's statement is the heading of the content beside it.
- **Selected is an ink ring plus the group's tint**, never colour alone. People and Climate are under 3:1 against their tints and against white.
- **Text on a base colour is `--forest`, not white**, and always large: the number discs, the code chip, the hub and the selected wedge. Forest passes AA on all three (4.92, 8.27, 7.05); white passes on none at body size.
- **The fan shows each count twice: a number and one dot per activity.** The dots are what makes the shape change. A filled bar would have read as a score.
- **The wedges carry letters, not names.** The name is in the heading under the fan, in the wedge's accessible name and in its hover title. Six names do not fit on a 30° wedge.
- **Arc D under People can be reached with the arrow keys, so it can be read, but it cannot be selected.**
- **Every change adds a history entry**, so Back steps through the views one at a time.
- **Criterion 5's state also shows the criterion's intro**, since it has no description of its own. Its URL is `?c=5A`.
- **Without JavaScript the filters do nothing**, so one line says so and points to the PDF. The default view is still there.
- **Opening an arc row on a phone scrolls its heading back into view.** Closing the row above it would otherwise pull it off the top of the screen.

### Data the page does not show

The brief does not place these, so they are in the data and not on the page:

- Each arc's 37 general activities (`arcs[].minimum` and `arcs[].enhanced`, from section 3.0 of the publication).
- Each criterion's `intro` (shown for Criterion 5 only) and `buildsOn`.
- Each group's `overview`.
- The printed page numbers (`pdfFolio`).

### Language

- **Elements that hold Criteria text carry `lang="en"` now.**
- **The line "the Criteria are published in English" is not shown**, because there is no Indonesian view to show it in.
- **No Indonesian strings were written.** What will need translating: the 39 keys in `strings.ts`; the header text in `lib/products.ts` (What, Why, How, Who, Download and the tooltip); the `page` block of the JSON; and "Skip to main content" in `Shell`.

## 4. Things I saw and left alone

- `/favicon.ico` returns 404 on every page. The site has `public/favicon.svg` only.
- The NbS Tool mockup's own links (`interactive-map.html`, `help.html`, `technical-docs.html`, `dashboard.html`, `login.html`) have no files behind them. Only its home screen was copied.
- Local Node is v24.15.0, below the `engines` range in `package.json` (^24.22.3). Everything ran.
- In development, the stylesheet picks up new Tailwind classes only when `globals.css` itself changes, and a rebuild takes about ten seconds. Noted in `DESIGN.md`.
- `/design-system` now shows the six criterion colours. It is the only existing page that looks different.

## 5. Checks that failed three times

None. Every check that failed was fixed on the first or second try.
