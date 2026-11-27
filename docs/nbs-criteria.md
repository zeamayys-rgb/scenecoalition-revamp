# NbS Criteria module

One public page, `/products/nbs-criteria`, that explains the SCeNe Coalition's *Criteria for High-Integrity Nature-based Carbon Projects* (v1.0) and lets a visitor explore them. It answers four questions in order: What, Why, How, Who.

The brief that this was built from is `docs/nbs-criteria-brief/NBS-CRITERIA-MODULE-PROMPT.md`. The choices made during the build are in `docs/nbs-criteria-brief/DECISIONS.md`.

## Where things are

| File | What it holds |
|---|---|
| `lib/nbs-criteria.json` | **The content.** All criterion, sub-criterion, arc, safeguard and indicator text, verbatim from the publication. The one source. |
| `lib/nbs-criteria.ts` | Types for the JSON, the counts shown on the page, and the rules for a valid selection (`select`, `parseSelection`, `toQuery`). |
| `lib/nbs-criteria.check.ts` | Self-check. Run `npx tsx lib/nbs-criteria.check.ts`. |
| `lib/products.ts` | One entry per product: logo, in-page links, primary action. Drives the header and the "Other Product" switcher. |
| `app/(frontend)/products/nbs-criteria/page.tsx` | The page: hero (What), Why, the "How it works" primer, Who, closing download. Server-rendered. |
| `app/(frontend)/products/nbs-criteria/Explorer.tsx` | The explorer: filters, trail, detail panel, arc rows, Criterion 5 state, disclosures. The only client code. |
| `app/(frontend)/products/nbs-criteria/Fan.tsx` | The half-circle fan, which is also the arc selector. |
| `app/(frontend)/products/nbs-criteria/strings.ts` | Interface text, in English. |
| `public/products/nbs-criteria/NbS-Criteria-v1.0.pdf` | The publication, compressed for the web. |
| `app/(frontend)/globals.css` | Criterion colour tokens, and a short block at the end for product pages and the explorer. |

## How the content is organised

- **3 groups**: Nature, People, Climate.
- **6 criteria**: Nature has 1. People has 2, 3, 4. Climate has 5, 6.
- **18 sub-criteria**: a sub-criterion is a project requirement that satisfies its criterion.
- **6 progression arcs**, A to F: the dimensions each sub-criterion is measured on.
- **2 levels** per arc: Minimum and Enhanced.

One cell of content is *sub-criterion × arc × level → a list of activities*. There are 63 arc tables and 269 activities.

Three irregularities are real and the page shows them as they are:

1. Criteria for People (2 to 4) have no Arc D tables. The page shows Arc D as "Not covered" with the publication's reason.
2. Criterion 5 has no arc tables at all. It has its own state on the page.
3. Safeguards exist for Nature (4) and People (11), none for Climate. The disclosure is hidden when a group has none.

## Decisions

These are the decisions to keep when the page changes.

1. **Colour means one thing: the group.** Nature `#07986d`, People `#f59b31`, Climate `#1eaee1`, each with a tint. The values and the contrast rules are in `DESIGN.md` under "Criterion colours".
2. **Arcs are not colour-coded.** The publication gives each arc a colour, but two of them collide with People and Climate. An arc is its letter and its name.
3. **The cascade is the answer to Hick's law.** There are four layers and 269 activities, and the page never shows them at once. Each control asks one question and offers at most three options: group, then criterion, then sub-criterion, then one of six arcs. A level with one option is plain text, not a control. Everything has a default (Nature › Criterion 1 › 1.A › Arc A), so there is no empty state.
4. **Counts are not scores.** The fan shows how many activities a sub-criterion lists in each band, as a number and one dot per activity. They are labelled as activity counts. Nothing on the page rates a project.
5. **Criterion 5 has its own state.** In place of the fan: its six statements, the publication's note, the three related arcs, and a link to the ICVCM Core Carbon Principles.
6. **Criteria text stays in English.** It is the wording of a published document. Elements that hold it carry `lang="en"`. It must not be machine-translated, paraphrased, shortened or retyped into components.

Other choices worth knowing:

- **The URL is the explorer's state**: `?c=1A&arc=A`. A view can be linked and the Back button works. Unknown values fall back to the default.
- **The default view is in the static HTML.** The explorer reads the URL with `useSearchParams`, inside a `<Suspense>` whose fallback is the default view. So the page is static, and the default view shows before, or without, JavaScript.
- **Selection is never shown by colour alone.** People and Climate are under 3:1 against their tints and against white, so a selected option or wedge also gets an ink ring, and the selected arc letter sits in an ink disc.
- **The fan is plain SVG**, with no chart library. All of its geometry is one constant, `FAN`, in `Fan.tsx`.
- **Under 768px, and in print**, the fan gives way to six arc rows that open in place.

## How to

**Change the Criteria text or publish a new version.** Edit `lib/nbs-criteria.json` only, then run `npx tsx lib/nbs-criteria.check.ts`. The check holds the publication's totals (18, 63, 269) and five spot-checks; update them if the publication itself changed. Replace the PDF at the same path, or change `CRITERIA_PDF` in `lib/products.ts`. The page reads the file size from the PDF at build, and the build fails if the PDF is missing.

**Add Indonesian.** The site has no language switch yet. When it does: add a second object of the same shape as `t` in `strings.ts`, and translate the `page` block of the JSON (the drafted What, Why, How, Who copy). Leave all other JSON text in English, keep `lang="en"` on it, and add one short line saying the Criteria are published in English.

**Add NbS Portfolio.** In `lib/products.ts`, give the Portfolio entry an `href`, its `links` and its `action`, and remove `soon`. The header, the switcher and the sitemap read from that entry.

## Checks

```bash
npm run lint
npx tsc --noEmit
npx tsx lib/nbs-criteria.check.ts
npm run build        # needs the local Postgres running: the sitemap reads the CMS at build
```

## Contrast

Every text and background pair on the page meets WCAG AA.

| Text | Background | Where | Ratio |
|---|---|---|---|
| white | `--forest` | Hero heading | 18.06:1 |
| `--on-dark` | `--forest` | Hero lead | 17.30:1 |
| `--on-dark-muted` | `--forest` | Hero points, strip, file note | 11.70:1 |
| `--spring` | `--forest` | Hero publication line | 11.45:1 |
| `--forest` | `--spring` | "Explore the Criteria" button | 11.45:1 |
| `--primary-deep` | white | "Download the full PDF" button | 9.96:1 |
| `--ink` | white | Body text, headings, option labels, trail | 15.33:1 |
| `--muted` | white | Secondary text, legends, fan note, arc note | 4.89:1 |
| `--ink` | `--surface-2` | Primer and Who text | 14.80:1 |
| `--muted` | `--surface-2` | Primer and Who secondary text | 4.72:1 |
| `--primary` | `--surface-2` | Arc letters in the primer | 6.68:1 |
| `--primary` | white | "Read more", active header link | 6.92:1 |
| `--ink` | `--nature-tint` | Nature circle, selected option, Enhanced column | 14.24:1 |
| `--ink` | `--people-tint` | People circle, selected option, Enhanced column | 12.35:1 |
| `--ink` | `--climate-tint` | Climate circle, selected option, Enhanced column, Criterion 5 note | 13.59:1 |
| `--forest` | `--nature` | Number discs, code chip, hub, selected wedge (large text) | 4.92:1 |
| `--forest` | `--people` | The same, for People (large text) | 8.27:1 |
| `--forest` | `--climate` | The same, for Climate (large text) | 7.05:1 |
| white | `--ink` | Selected arc letter, header tooltip | 15.33:1 |
| `--muted` | `--surface-3` | "Not covered" on the neutral wedge | 4.57:1 |
| white | `--primary` | Header Download button, closing heading | 6.92:1 |
| `--on-brand-muted` | `--primary` | Closing line and file note | 5.74:1 |
| `--ink` | `--primary-tint` | "Minimum" ring label in the primer | 13.99:1 |
| `--primary-deep` | `--primary-tint` | ICVCM link | 9.09:1 |

## Open items

- **Content sign-off.** The What, Why, How and Who copy (`page` in the JSON) and the Climate overview were drafted from the PDF. The interface text in `strings.ts` was written for the build. Both are marked `TODO(content)`.
- **Indonesian.** Not built: the site has no translation mechanism yet.
- **Download counts.** The CMS analytics screen counts only files uploaded to the CMS, so downloads of this PDF are not counted.
- **Images.** The hero has no image and the page uses the site's default social image. Both are marked `TODO(design)`.
