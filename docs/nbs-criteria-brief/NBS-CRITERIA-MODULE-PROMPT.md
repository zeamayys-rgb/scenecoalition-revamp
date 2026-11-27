# Build the NbS Criteria module (SCeNe Website repo)

> **For Abdan — how to use this file**
> 1. Copy this whole folder into the SCeNe Website repo as `docs/nbs-criteria-brief/`.
> 2. In Claude Code, give the commands in `COMMANDS.md` one at a time, in order.
> 3. Everything below this box is written to Claude Code.

---

## 1. The job

Build the **NbS Criteria module** in this repo (the SCeNe Coalition website): one public page that explains the SCeNe Coalition's *Criteria for High-Integrity Nature-based Carbon Projects* (v1.0) and lets a visitor explore them with filters and a visualisation.

It sits beside what already exists here: the **SCeNe Coalition** site and the **NbS Tool** product. An **NbS Portfolio** module comes next, so anything you add to shared code (header, "Other Product" switcher, product layout) must take a third product as a small addition, not a rewrite. Do not build the Portfolio page now.

The page answers four questions, in this order:

| | Question | Source in the PDF |
|---|---|---|
| **What** | What are the NbS Criteria? | 1.2, 2.2 |
| **Why** | Why do they matter? | 1.1, 1.2 |
| **How** | How are the Criteria for Nature, People and Climate measured? | 2.2, 3.0, 4.0–6.0 |
| **Who** | Who are they for? | 1.3 |

"How" is the heart of the page and where most of the work is.

**This brief was written without sight of this repo.** I know only what a screenshot shows: a Next.js app (`app/`, `components/`, `lib/`, `components.json`, `cms/`, `migrations/`), an `AGENTS.md`, a header with the SCeNe Coalition logo, an "Other Product" switcher, About, Knowledge hub, an EN/ID language toggle and a "Get involved" button, and `public/products/{nbs-tool,nbs-criteria,nbs-portfolio}` plus `public/NbS Logo Family`. So section 2 is not optional. **Where this brief and the repo disagree on anything mechanical (framework, file names, components, how products are routed, how copy is translated), the repo wins.** The content model, the content rules, the colours, the information design and the acceptance list are the parts that do not bend.

## 2. Orient first, before writing any code

Read, then report back with a plan (section 8, step 1). No code in this step.

1. `AGENTS.md` and anything it points to, the `docs/` folder, `package.json` (framework version, scripts, package manager from the lockfile), `components.json`, the global stylesheet and theme (CSS variables, Tailwind config or `@theme`), and the fonts in `public/fonts`.
2. **How a product is wired today.** Find out what the "Other Product" switcher links to and how NbS Tool is reached: an app route, a static bundle served from `public/products/nbs-tool/`, or an external link. Look at what is already inside `public/products/nbs-criteria/` and `public/products/nbs-portfolio/` and at `public/NbS Logo Family/`. The Criteria module is wired the same way NbS Tool is, unless that way cannot support an interactive page; if so, say why and propose the alternative.
3. **The header.** Find the component, how its links and its primary button ("Get involved") are defined, and whether it already changes per page or per product.
4. **Language.** Find how EN/ID works (routing, dictionaries, CMS fields) and how other pages handle strings.
5. **Content source.** Find out whether page copy lives in code, in the CMS (`cms/`, `migrations/`) or in both. Do not create or run a migration, and do not touch `.env`, without asking.
6. **Existing UI parts** you can reuse: buttons, tabs, tooltip, accordion, segmented control, section and container components, reveal or motion helpers, icon set.
7. Everything in this folder:

| File | What it is |
|---|---|
| `data/nbs-criteria.json` | **The content.** Import it, or convert it to the repo's preferred form (typed module, CMS seed). |
| `data/criteria-data.js` | The same content as a plain script that sets `window.NBS_CRITERIA`, for a static page. |
| `NbS-Criteria-v1.0-web.pdf` | The publication, compressed for the web (20 MB). The file the Download button serves. |
| `reference/overview-of-the-criterion_pdf-p43.png` | The PDF's overview graphic. **The source of the three criterion colours.** |
| `reference/progression-arc-A_pdf-p20-21.png` | How the PDF draws a progression arc: a half-circle fan, inner ring Minimum, outer ring Enhanced. |
| `reference/criterion-1A-table_pdf-p48-49.png` | How the PDF lays out one sub-criterion: six arc tables, each with a Minimum and an Enhanced column. |
| `design-system/` | The NbS Tool design system for reference: `tokens.css`, `tokens.json`, `TOKENS.md`, `nav.css`. |
| `logo/` | The NbS Criteria logo family (final). `_dark` is dark ink for light backgrounds, `_light` is white ink. Use the copies already in `public/NbS Logo Family/` if they are the same files. |

A PDF file page is a two-page spread: file page *p* shows printed pages 2*p*−2 and 2*p*−1. Page numbers in this brief and in the data (`pdfFolio`) are **printed** page numbers.

## 3. The content model

This is the mental model the page has to teach. Keep these exact words in the UI.

- **3 groups**: Nature, People, Climate.
- **6 criteria**: Criterion for Nature = 1. Criteria for People = 2, 3, 4. Criteria for Climate = 5, 6.
- **18 sub-criteria**: 1.A–1.B, 2.A–2.C, 3.A–3.C, 4.A–4.C, 5.A–5.F, 6.A. A sub-criterion is a project requirement that satisfies its criterion.
- **6 progression arcs**, A to F. They are the dimensions each sub-criterion is measured on:
  A Quality of stakeholder participation · B Quality of baseline projection · C Scope of project activities · D Geographic scale of project activities · E Quality of risk and mitigation plan · F Quality of monitoring, evaluation and learning plan.
- **2 levels** per arc: **Minimum** project activity and **Enhanced** project activity.

So one cell of content is: *sub-criterion × arc × level → a list of activities*. Example, Criterion 1.A × Arc A:

- Minimum (2 activities): rights holders and stakeholders are informed, consulted and engaged in identifying key drivers of threats; communication methods are tailored to language, literacy and preferences.
- Enhanced (5 activities): further disaggregation within groups; communication tailored to more sub-groups; community platforms design local solutions; training for community-led management; regular engagement sessions to review threat mitigation.

Three irregularities are real and the UI must handle them honestly, not hide them:

1. **Criteria for People (2–4) have no Arc D tables.** The PDF explains why; the text is in `pillars[people].arcNote`.
2. **Criterion 5 has no arc tables at all.** Its six sub-criteria are statements only, and the PDF points readers to the ICVCM Core Carbon Principles. It names three related arcs (B, E, F) in `criteria[5].relatedArcs`. Use `noTableNote`.
3. **Safeguards** exist for Nature (4) and People (11), none for Climate. They are conditions every project must meet, separate from the arcs.

### The data file

It has: `meta`, `levels`, `pillars` (colour, overview, safeguards, example indicators, arc notes), `arcs` (name, summary, general minimum and enhanced activities), `criteria` (title, intro, `subCriteria[]` each with `statement`, `description` and `arcs.{A–F}.{minimum[], enhanced[]}`), `audiences`, and `page` (drafted lead copy for What, Why, How, Who).

Rules for it:

- **All criterion, sub-criterion, arc, safeguard and indicator text is verbatim from the publication** (63 tables, 269 activities, checked against the pages). Render it as it is. Do not paraphrase, shorten, merge, reorder or "improve" it, and do not retype it into components. The page reads from the data. If text is too long for a layout, change the layout or put it behind a disclosure.
- Keep it as one source. If the repo wants TypeScript, generate a typed module from the JSON (or import the JSON with types); do not hand-copy strings.
- The only drafted copy is `page.*` and `pillars[climate].overview`. It summarises the PDF sections named in `source`. You may tighten it, but add no new facts, figures or claims. Mark it `TODO(content): summary copy drafted from the PDF, needs sign-off`.
- The counts 3, 6, 18, 6 and 2 are structure, so they are safe to show. Compute them from the data rather than typing them. Show no other numbers.
- `meta.corrections` lists the four tiny fixes made to the source text. `meta.knownSourceIssues` lists inconsistencies in the PDF itself. The overview graphic in `reference/` prints the wrong text for 3.a; the data has the right one. This is one reason the graphic is rebuilt, not embedded.

### Language (EN / ID)

The publication exists in English only.

- **Criteria text stays in English in both languages.** It is the official wording of a published standard-like document. Do not machine-translate it. In the ID view, show it in English with `lang="en"` on the containing element and one short line saying the Criteria are published in English.
- **Interface text** (headings, filter labels, buttons, the tooltip, the four overview sections) goes through the site's existing translation mechanism. Write the English now. Add Indonesian only where you can do it the way the rest of the site does, and mark every Indonesian string `TODO(content): needs review by a native speaker`. If the site's ID copy is written by people and not in code, leave the keys empty in the way the site expects and list them in your report.

## 4. Design system

Use what the site already has. Do not start a second system.

- **The site's theme comes first**: its colour variables, type scale, spacing, radii, shadows, motion, and its existing components. Build the page out of those.
- **The NbS Tool design system is the reference behind it** (`design-system/` in this folder): brand green `#077F68` and `#044C3E`, Acumin Pro Condensed for display headings, Poppins for text, a 4px spacing scale. In your orientation report, say how the site's theme maps to it. Where the site lacks something this page needs, take the value from `design-system/tokens.css` and add it to the site's theme in the site's own naming, not as a one-off literal.
- **No literal colours, sizes or durations in the new code** beyond where the theme is defined.
- **Icons**: the site's existing icon set. Do not add another icon library, and do not hand-draw interface icons.
- **No new illustration or photography.** Do not lift photos or artwork from the PDF: the photos are credited to member organisations. If a section wants an image, use one the repo already has, or leave a `TODO(design)`.
- **No new dependencies** without asking. The fan (section 6) is plain SVG; it does not need a chart library.

### Criterion colours (new theme values, approved)

Colour on this page means one thing: **which group a criterion belongs to**. The values are sampled from the PDF overview spread (printed p.42–43) and I, the design owner, approve adding them.

| Group | Criteria | Base | Tint |
|---|---|---|---|
| Nature | 1 | `#07986D` | `#EEFFA8` |
| People | 2, 3, 4 | `#F59B31` | `#FAE4BF` |
| Climate | 5, 6 | `#1EAEE1` | `#DBF6FD` |

Check first whether the site already has Nature, People and Climate colours (its hero names all three). If it does and they differ from these, **stop and show me both sets** before choosing. Otherwise add these six to the theme once, named for their role. A clean way to theme the explorer is one attribute on its root, for example `data-pillar="nature"`, that remaps two local custom properties.

**Contrast rules. These are hard rules.**

- White text on these bases fails WCAG AA for normal text (about 3.7:1 on the green, 2.2:1 on the orange, 2.6:1 on the blue). So the base colours are for fills, borders, graphics and large display type only.
- Body-size text sits on white or on a tint, in the site's main text colour.
- Text on a People or Climate base fill is always dark. On the Nature base, use white only for large text (24px and up, or 18.66px and up when bold); smaller text goes on the tint.
- Check every text and background pair you ship and list the ratios in your report.
- Never use colour alone. Every group is also named in text and every criterion carries its number.

**Arcs are not colour-coded.** The PDF gives each arc its own colour, but two of them (C orange, D sky blue) collide with the People and Climate colours. On this page an arc is identified by its letter and name. The PDF arc colours are kept in the data (`arcs[].pdfColor`) for reference only.

Follow whatever the site does about dark mode. If it has none, neither does this page.

## 5. Header and download

Extend the site's existing header component. Do not write a second header.

1. **Product context.** On the Criteria page the header shows that the visitor is in NbS Criteria: the NbS Criteria logo next to (or in place of, whichever NbS Tool's page does) the SCeNe Coalition mark. Drive this from one small per-product config (logo, name, links, primary action), so Portfolio is one more entry.
2. **"Other Product" switcher.** NbS Criteria becomes a real entry that links to the new page, marked current when you are on it (`aria-current="page"`). Keep the wording the switcher already uses for it, if any.
3. **Links.** On the Criteria page, in-page anchors, at most four: **What · Why · How · Who**, with the section in view marked. If the site header must keep About and Knowledge hub everywhere, keep them and put the four anchors in a slim secondary bar under the header instead. Tell me which you chose and why.
4. **Download button.** In the header's primary-action position on the Criteria page (where "Get involved" sits on the Coalition pages):
   - Label: **Download**, with a download icon.
   - A real link to the PDF with the `download` attribute, in the header's primary button style.
   - Tooltip on hover **and** on keyboard focus, with exactly this text: **Get the Full NbS Criteria developed by SCeNe Coalition**
   - Use the site's tooltip component if it has one. The tooltip adds information, so it must be exposed to assistive tech (`role="tooltip"` and `aria-describedby`), and it must not be the link's only accessible name.
   - On touch and in the mobile menu there is no hover, so the tooltip text shows as a visible line with the button.
   - Keep the EN/ID toggle.
5. **The PDF.** Copy `NbS-Criteria-v1.0-web.pdf` from this folder to where the site keeps downloadable documents (look at `public/` and `documents/`; if there is no convention, `public/products/nbs-criteria/NbS-Criteria-v1.0.pdf`). State the real file size next to the download link in the page body ("PDF, 20 MB"), read from the file. Do not commit the 57 MB print original, and **ask me before committing any file over 50 MB**.

## 6. The page

Route and file names follow the repo (step 2 of your orientation decides). Whatever the wiring, the overview sections must be in the server-rendered HTML, and only the explorer needs client-side state.

### Hick's law is the organising rule

There are four layers of information here (group, criterion, sub-criterion, arc) and two levels. Shown at once that is 269 activities. The page must never do that. Concretely:

- **One decision at a time.** Each control asks one question and offers at most six options, usually three. The filters cascade: 3 groups → up to 3 criteria → up to 3 sub-criteria → 6 arcs → 2 levels. Never a flat list of 18 sub-criteria.
- **Never an empty state.** Everything has a default selection: Nature → Criterion 1 → 1.A → Arc A. The first thing a visitor sees in the explorer is real content.
- **One arc's content at a time.** Details change in place when a filter changes.
- **Progressive disclosure.** Sub-criterion descriptions are clamped to about three lines with "Read more". Safeguards and example indicators are closed by default.
- **Overview copy is short.** Each of What, Why and Who is one lead sentence plus at most three points. No paragraph over about 40 words. If it does not fit, cut it, and let the PDF download carry the detail.
- **Always show where you are.** The explorer keeps a one-line trail in view, for example "Nature › Criterion 1 › 1.A › Arc A".

### Sections, top to bottom

**1. Hero (What).** `page.what`: the one-sentence definition as the heading's supporting line, then the three points. A quiet structural strip, "6 criteria · 6 progression arcs · 2 levels", computed from the data. Two actions: **Explore the Criteria** (jumps to the explorer) and **Download the full PDF**.

**2. Why.** `page.why`: one lead sentence and three points. No statistics.

**3. How it works (the entry point).** This is the primer that makes the explorer readable. Brief, visual, three parts:

- *The criteria.* Rebuild the PDF's "Overview of the Criterion" graphic as live HTML and SVG: three overlapping circles in the three group colours, each listing its criterion numbers and titles from the data. It is the map of the page. Each criterion is a link or button that opens the explorer on that criterion. Sub-criteria are **not** listed here (that would be 18 more lines); they appear in the explorer. On small screens the circles become three stacked cards. Do not embed the PNG.
- *The progression arcs.* Six compact items, A to F: letter, name and the one-sentence `summary`. Each opens the explorer on that arc.
- *The two levels.* One line each for Minimum and Enhanced, from `levels[].meaning`, with a small diagram of the half-circle showing the inner ring as Minimum and the outer ring as Enhanced. This teaches the visitor how to read the big arc before they meet it.

Close with one sentence that hands over: pick a criterion, then read it arc by arc.

**4. The explorer (How).** The core of the module.

*Filter bar* (sticky while the explorer is in view):
- **Group**: a three-option segmented control, Nature, People, Climate, each in its colour and with its name. Choosing one re-themes the whole explorer.
- **Criterion**: the criteria in that group, as number plus title. For Nature there is one, so show it as a heading, not a control with a single option.
- **Sub-criterion**: A, B, C… with the statement visible for the selected one.
- Changing a higher filter resets the lower ones to their first option, and keeps the selected arc if that arc exists for the new selection.

*The progression arc* (the visualisation):
- An SVG half-circle fan modelled on the PDF's own diagram: six equal wedges labelled A to F, each split into an inner band (Minimum) and an outer band (Enhanced). The hub shows the sub-criterion code. The ring labels "Minimum" and "Enhanced" are printed on the diagram, as in the PDF.
- It is drawn in the selected group's colour: the selected wedge in the base colour, the others in the tint.
- Each band shows how many activities that sub-criterion has there, taken from the data, so the shape changes with every sub-criterion and a visitor can see where the detail is. Label these as activity counts. They are not scores, and nothing on the page should read as a rating of a project.
- An arc with no table for this sub-criterion (Arc D under People) is drawn as unavailable: neutral fill, dashed outline, "Not covered" in text, and it is not selectable. Its explanation (`arcNote`) is shown in text near the fan.
- The wedges are the arc selector. Build them as a `tablist` of six `tab`s with roving focus (Left and Right arrows move, Home and End jump, Enter or Space selects), each with a full accessible name, for example "Arc A, Quality of stakeholder participation: 2 minimum activities, 5 enhanced activities". Hit targets at least 44px.

*The detail panel* (the `tabpanel` for the selected arc):
- Arc letter and full name, then two columns side by side: **Minimum project activity** and **Enhanced project activity**, each a list of the activities, verbatim. An arrow or similar cue between them shows the direction of progress.
- On narrow screens the two columns become a two-option switch (Minimum, Enhanced) so the visitor reads one list at a time.
- Under the panel, two closed disclosures for the current group: "Safeguards every project must meet (n)" and "Example indicators (n)". Hide a disclosure when its list is empty.

*Criterion 5* has no arcs to draw. In place of the fan, show: the six sub-criteria as a plain list, the `noTableNote`, the three `relatedArcs` with their text, and a link out to the ICVCM Core Carbon Principles (`https://icvcm.org`, opens in a new tab and says so). Design it as a proper state, not a gap.

*State in the URL.* Reflect the selection in the query string (for example `?c=1A&arc=A`) so a view can be linked and the Back button works. An unknown value falls back to the default without an error.

*Small screens (under about 768px).* The fan does not survive at this width. Replace it with a list of six arc rows (letter, name, the two counts) that expand in place as an accordion, one open at a time. The same accordion is the print layout.

**5. Who.** `page.who` lead plus three cards from `audiences`: the label, who they are, and how they use the Criteria. Three cards, equal weight.

**6. Closing action.** One line and the download button again, with the file type and size. The site footer follows.

### States

The data ships with the page, so there is no loading or failed-fetch state to design. These states do exist and each needs a deliberate design:

| State | What the page does |
|---|---|
| JavaScript off or not yet hydrated | The overview sections and the default explorer view (1.A, Arc A) are in the HTML. The page is never blank. |
| Sub-criterion with no tables (5.A–5.F) | The Criterion 5 state above. |
| Arc not covered (D under People) | Unavailable wedge plus the PDF's explanation. |
| Very long activity text (some run past 400 characters) | Wraps cleanly at every width. No truncation of activity text, ever. |
| One activity versus seven in a column | Columns align at the top. A short column does not stretch or look broken. |
| Unknown deep link | Falls back to the default selection. |
| Indonesian view | Interface in Indonesian where available, Criteria text in English and marked `lang="en"`. |
| Reduced motion | No transitions on the fan or panels. |
| PDF missing | The download link is not shipped pointing at nothing. Ask me. |

### Accessibility

- One `h1`. Sections are landmarks with headings in order. Skip link as on the other pages.
- Every control works by keyboard, has a visible focus ring, and has a real role and name.
- Changing a filter updates the panel without moving focus. Announce the change politely (an `aria-live="polite"` region that reads the new trail line is enough).
- The fan is not the only way to the content: the same information is in the detail panel as text, and the accordion layout is fully linear.
- Decorative SVG is `aria-hidden`. Meaningful SVG is labelled.
- Works at 320px wide and at 200% zoom with no horizontal scroll.

### Metadata

Page title, description and social image in the way the site's other pages set them. Add the page to the sitemap if the site generates one.

## 7. Keep the repo's docs true

Update whatever this repo keeps: `AGENTS.md` if it lists routes or conventions, the `docs/` folder, any changelog, any component or token documentation. Record these decisions where the repo records decisions (or in a short `docs/nbs-criteria.md` if it has nowhere): the criterion colours, arcs not being colour-coded, the cascade as the Hick's law answer, counts not being scores, Criterion 5's own state, and Criteria text staying in English.

## 8. How to work

1. **Plan first.** After orienting (section 2), give me a short written plan and stop: how products are wired here and how Criteria will be, the files you will add and change, how the theme maps to the NbS Tool design system, how EN/ID will be handled, whether content goes in code or the CMS, and everything in the repo that contradicts this brief. **Wait for my go-ahead.**
2. **Branch.** A feature branch from the current default branch, named in the repo's style (for example `feat/nbs-criteria-module`). Do not deploy. Do not push unless I ask.
3. **Build in this order**, checking each in the browser before the next: (a) theme colours and header (product context, switcher, Download with tooltip), with existing pages unchanged; (b) page shell with What, Why and Who; (c) "How it works" primer; (d) explorer filters and detail panel; (e) the fan; (f) small-screen accordion, URL state, edge states, ID view; (g) docs.
4. **Verify.** Run the repo's dev server, lint, type check and production build. All must pass before you call a step done.
5. **Ask first** before: adding a dependency; creating or running a migration or changing CMS schema; touching `.env`; committing a file over 50 MB; changing a shared component in a way that alters an existing page; changing any text in the data.

## 9. Done means

- [ ] The four questions are answered in order, and each overview section fits the copy limits in section 6.
- [ ] On the Criteria page the header shows the NbS Criteria context and a Download button. The tooltip reads exactly "Get the Full NbS Criteria developed by SCeNe Coalition" on hover and on keyboard focus, and the PDF downloads.
- [ ] "Other Product" links to NbS Criteria from every page and marks it current on the Criteria page.
- [ ] Every sub-criterion with tables shows the right activities for every arc and level. Spot-check against the PDF: 1.A × A (2 minimum, 5 enhanced), 1.B × C (3, 7), 2.C × E (5, 4), 4.C × F (1, 4), 6.A × C (1, 6). Totals in the rendered data: 18 sub-criteria, 63 arc tables, 269 activities.
- [ ] People criteria show Arc D as not covered, with the reason. Criterion 5 shows its own state.
- [ ] No control offers more than six options, and the default selection shows content immediately.
- [ ] Group colours match section 4, come only from the theme, and every text pair meets AA. Ratios listed in the report.
- [ ] No literal colour, size or duration values in the new code outside the theme.
- [ ] EN and ID views both work; Criteria text is English in both and marked `lang="en"` in the ID view.
- [ ] Full keyboard pass, a screen-reader pass of the explorer, and checks at 320, 768, 1280 and 1440px wide and at 200% zoom.
- [ ] Existing pages look and behave as they did. Lint, type check and production build pass.
- [ ] Docs updated.

**Report back with:** what you built, what differs from this brief and why, the contrast ratios, anything in the content that looked wrong, every `TODO(design)` and `TODO(content)` you left, and the list of Indonesian strings that need review.

## 10. Out of scope

The NbS Portfolio page. Any self-assessment, scoring or checklist feature. Sign-in. Translating the Criteria text. Editing the Criteria text. New illustration or photography. CMS schema changes, unless I approve them in the plan.
