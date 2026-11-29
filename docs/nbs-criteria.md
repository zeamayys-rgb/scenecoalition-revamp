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
| `app/(frontend)/products/nbs-criteria/ArcLevels.tsx` | The primer's arc list and its half-circle. Client code: choosing an arc shows that arc's activities on the rings. |
| `app/(frontend)/products/nbs-criteria/Fan.tsx` | The half-circle fan, which is also the arc selector. |
| `app/(frontend)/products/nbs-criteria/strings.ts` | Interface text, in English, and `arcShort`: the short labels the primer's half-circle uses for long arc activities. |
| `public/products/nbs-criteria/NbS-Criteria-v1.0.pdf` | The publication, compressed for the web. |
| `public/images/products/nbs-criteria-overview.svg` | The publication's artwork for the three circles: the three faint marks and the emblem in the middle. |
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
- **The three circles follow the publication's "Overview of the Criterion" graphic** (printed p.42–43): base-colour fills, interlocked so that People lies over Nature, Nature over Climate and Climate over People, with the emblem in the middle and a "Criterion" badge on each number. The circles are plain SVG; their geometry is one constant, `VENN`, in `page.tsx`. The text is HTML placed over them by eye (`PLACE` and `ROW` in the same file), so a change to `VENN` or to the type sizes means placing it again.
- **The text on the circles is white and each number is its group's colour, as printed.** The circles are the base colours. White is under AA on them, so on hover or keyboard focus a criterion title gets a highlight in the group's deep shade (`--nature-deep`, `--people-deep`, `--climate-deep`: the same hue, one shade darker), which sweeps from the first word to the last in half a second. The numbers use the deep shade too. The People mark is drawn at 20%, not the printed 40%, so text stays readable where it crosses it. The cards below 1280px keep the base colour on the number discs, with `--forest` numbers.
- **The sub-criterion panels beside the printed circles are not rebuilt.** Sub-criteria appear in the explorer, not in the primer.
- **The circles show from a 1280px-wide screen**, at a fixed 860 by 900px. Below that the three groups are cards.
- **The artwork was traced.** The PDF holds the graphic only as a picture (2449 by 1754px), so the emblem and the three marks were traced from it into `nbs-criteria-overview.svg`, which is drawn on the same 860 by 900 grid as the circles.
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

Every text and background pair on the page meets WCAG AA, except the white text on the three circles (second table).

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
| `--ink` | `--nature-tint` | Selected option, Enhanced column | 14.24:1 |
| `--ink` | `--people-tint` | The same, for People | 12.35:1 |
| `--ink` | `--climate-tint` | The same, for Climate, and the Criterion 5 note | 13.59:1 |
| `--forest` | `--nature` | Number discs on the cards, code chip, hub, selected wedge | 4.92:1 |
| `--forest` | `--people` | The same, for People | 8.27:1 |
| `--forest` | `--climate` | The same, for Climate | 7.05:1 |
| white | `--ink` | Selected arc letter, header tooltip | 15.33:1 |
| `--muted` | `--surface-3` | "Not covered" on the neutral wedge | 4.57:1 |
| white | `--primary` | Header Download button, closing heading | 6.92:1 |
| `--on-brand-muted` | `--primary` | Closing line and file note | 5.74:1 |
| `--ink` | `--primary-tint` | "Minimum" ring label in the primer | 13.99:1 |
| `--primary-deep` | `--primary-tint` | ICVCM link | 9.09:1 |

**The three circles (1280px and wider).** White text on each group's base colour, as printed. On hover or focus a criterion title sits on the deep shade. The number is in the deep shade on a white disc.

| Text | Background | Where | Ratio |
|---|---|---|---|
| white | `--nature` | Heading (36px), criterion title (14px), curved word | 3.67:1 |
| white | `--climate` | The same, for Climate | 2.56:1 |
| white | `--people` | The same, for People | 2.18:1 |
| white | `--nature-deep` | Criterion title on hover or focus; the number has the same ratio on its disc | 4.95:1 |
| white | `--climate-deep` | The same, for Climate | 3.77:1 |
| white | `--people-deep` | The same, for People | 3.16:1 |

At rest, only the Nature heading meets AA (large text, 3:1). The 14px titles are under 4.5:1 on all three circles, and the People and Climate headings are under 3:1. This is the owner's choice (29 November 2026), after darker fills were tried: the publication's colours come first here. `--forest` text would pass on all three.

## Open items

- **Content sign-off.** The What, Why, How and Who copy (`page` in the JSON) and the Climate overview were drafted from the PDF. The interface text in `strings.ts` was written for the build. Both are marked `TODO(content)`.
- **Indonesian.** Not built: the site has no translation mechanism yet.
- **Download counts.** The CMS analytics screen counts only files uploaded to the CMS, so downloads of this PDF are not counted.
- **Images.** The hero has no image and the page uses the site's default social image. The artwork on the three circles was traced from the PDF's page image and should be replaced by the designer's vector file when there is one. All three are marked `TODO(design)`.
