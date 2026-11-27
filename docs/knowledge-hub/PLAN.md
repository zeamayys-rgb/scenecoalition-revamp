# Knowledge Hub revamp: Phase 0 audit and plan

**Status: Phases 1–8 built locally; deployment set-up in code (migrations, Blob storage, schedules; see DEPLOY.md) and waiting for review. Not deployed: needs a WRI Vercel team, Neon database and Blob store. RSVP confirmations and review notifications are logged, not sent, until Q3 is answered. Review rules use the Q7/Q8 defaults. Analytics are first-party only; GA4 and the consent banner wait for Q9. The 12 imported posts wait for editorial checks (Q14).**
Prepared 22 November 2026 against "Handoff brief: SCeNe Coalition Knowledge Hub revamp". Decisions added 26 November 2026.

## Decisions (26 November 2026)

| Question | Decision | Effect on this plan |
|---|---|---|
| Production host | **Vercel**, with real Next.js | **Option B (Payload CMS) replaces Option A.** vinext and the OpenAI Sites tooling are removed; the site builds with Next.js 16.4.6. Where this plan says D1, R2 or Drizzle, read Postgres (Neon), Vercel Blob and Payload. |
| Editor sign-in | Decide later | Payload's own email-and-password accounts for now; SSO can replace it before launch. |
| New packages | Install as needed | Payload 3.94.2 with the Postgres adapter, the Lexical editor and `sharp`. React patched to 19.2.9. |
| Database location | Local now, a WRI-owned Vercel team later | Development uses Postgres in Docker (`docker-compose.yml`). Nothing is provisioned in any Vercel account yet. The existing `scenecoalition-revamp` project sits in a personal Hobby team, so a WRI team is needed before launch. |

Still open from the questions below: Q3 (email service), Q4 to Q14.

## Start here: three decisions that block Phase 1 (answered above)

1. **Where does production run?** The brief assumes Next.js. This repo is built with **vinext**, Cloudflare's beta reimplementation of the Next.js API on Vite, and it deploys to **OpenAI Sites** (Cloudflare Workers with D1 and R2). The repo also has a `vercel.json` that would build it with real Next.js on Vercel. The CMS choice depends on the host (section 4).
2. **How do editors sign in?** On OpenAI Sites the built-in option is "Sign in with ChatGPT", so every Contributor, Reviewer and Admin would need a ChatGPT account. If WRI needs its own login (Microsoft or Google), I need to know now.
3. **Which email service** sends RSVP confirmations and review notifications? Nothing in the repo sends email today.

My recommendation, if production stays on OpenAI Sites: **build the admin inside this app on D1 and R2** (Option A, section 4).

---

## 1. What I found

### 1.1 This repository (the revamp)

| Area | Finding |
|---|---|
| Framework | `vinext 1.0.0-beta.3` on Vite 8, React 19.2, App Router. `next 16.2.6` is installed for its APIs and types. The vinext README says it is "not yet a drop-in replacement for every application or production workload." |
| Hosting | OpenAI Sites (`@openai/sites-vite-plugin`, `.openai/hosting.json`), on Cloudflare Workers. D1 and R2 bindings are wired in `vite.config.ts` but turned off (`"d1": null, "r2": null`). Sites expects database migrations in `drizzle/`. `vercel.json` also exists (`next build`), so the production host is unclear. |
| Routes | `/`, `/about`, `/contact`, `/what-we-offer/[slug]`, `/knowledge-hub`, `/knowledge-hub/[slug]`, `/design-system` (noindex). `next.config.ts` redirects `/about/scene` and `/about/secretariat`. |
| Current hub | A prototype, not the live feed. Eight "planned coverage" cards are hard-coded in `app/knowledge-hub/resources.ts`, with client-side tabs (All, Stories, Articles, Events, Technical notes), no search and no URL state. `/knowledge-hub/[slug]` is an empty article template (noindex) with typeset styles. None of this content is published. |
| Back end | None: no database, API routes, sign-in or email. The contact form is disabled on purpose. |
| Design system | `DESIGN.md`, with tokens in `app/globals.css` (`:root` is the source of truth; Tailwind v4 exposes only the brand tokens). shadcn/ui is configured (`components.json`, style `radix-nova`) and mapped onto the brand tokens, but only `Button` is installed. `radix-ui`, `lucide-react` and `class-variance-authority` are installed. Reusable now: `Shell`, `PageHero`, `ApprovalSlot` (the dashed "needs confirmation" box), the `.button-*` and `.hub-*` styles, the `details.nav-menu` dropdown and `.typeset-article` for long-form text. |
| Analytics | None. |
| SEO | Site-wide metadata in `app/layout.tsx`. No sitemap or robots route yet. |
| Working tree | 17 modified files and several untracked ones, including the hub files. I suggest committing this work before Phase 1, so that each hub phase arrives as its own clean diff. |

### 1.2 The live site (scenecoalition.org)

- **Separate codebase.** It is a standard Next.js build behind Cloudflare, and its code is not in this repo.
- **Content source.** The hub calls `GET /api/posts` in the browser: one JSON list with no paging and no search. Detail pages live at `/knowledge-hub/post/{id}`.
- **Analytics.** Google Analytics 4 (`G-EFF3V5BNGM`) through Google Tag Manager (`GTM-NBSTBJK9`). The Criteria page in the revamp quotes "841 visits / 284 downloads", which probably came from this property. Please confirm.
- **Sitemap.** It lists `/`, `/criteria`, `/knowledge-hub`, `/about/scene`, `/about/secretariat` and the 12 post URLs.

**Content to migrate** (the live API returned 12 posts on 22 November 2026):

| Label | Count | IDs | Note |
|---|---|---|---|
| article | 4 | 1, 4, 5, 10 | |
| press | 2 | 2, 7 | |
| event | 6 | 0, 3, 6, 8, 9, 13 | `date` is the post date, not the event date. Event dates appear only in titles and body text. |

- Every post's author is "Administrator", so no real authors or organisations are recorded.
- Bodies are block lists: paragraphs (HTML), headings (h1, h2, h5, h6), images with captions, two YouTube embeds and horizontal rules. No files are attached.
- Images are served from `/article/*.webp` on the live site and have no alt text.
- IDs 11 and 12 do not exist, in the API or in the sitemap, so they need no redirect.

### 1.3 Reference: discoverforgiveness.org

The site is built on Webflow. Every item renders into one page and is filtered in the browser. Its markup confirms these patterns:

- A toolbar with Filter, Search and Favorites.
- Facet groups (topic, region, audience) plus the sentence filter "I want to find [type] related to [topic] from [region] for [audience]".
- "Selected" chips and "Clear all filters".
- Deep links through query parameters, used in the navigation and on detail-page tags: `/resources?type=Research`, `/resources?topics=physical-and-mental-health`.
- A detail page with "Back to Resources", title, authors, metadata (date, paper type, open access, sample size), an abstract, Download and Explore Resource buttons, tags that link into the filtered directory, Share, and Related Resources with "View all resources".

Also leave out, on top of the brief's list:

- Each card repeats its title three times in the markup, so screen readers announce it three times.
- Pagination uses an opaque parameter (`?1f438c2a_page=2`).
- Filtering waits until the whole library has loaded in the browser. With several hundred items, we filter on the server.

### 1.4 Where the brief and the repo disagree

| # | Brief | Repo | Proposal |
|---|---|---|---|
| 1 | The live site is Next.js; keep the stack | The live site is Next.js, but in a different codebase. This repo is vinext on OpenAI Sites. | Treat this repo as the stack, because it is the one that will replace the live site. Decide the host (Q1). |
| 2 | Study the code behind the current hub | The live hub's code is not here, and the repo's hub is a prototype | Migrate from the live `/api/posts` (section 7) and replace the prototype. |
| 3 | WCAG 2.1 AA | `PRODUCT.md` targets WCAG 2.2 AA | Build to 2.2 AA, which includes everything in 2.1. |
| 4 | Card grid for mixed lists | `DESIGN.md`: "Avoid repetitive card grids" | Use the existing hairline `.hub-grid` for mixed lists only. Use rows, a media grid or a date list everywhere else. |
| 5 | No new colours | CMS status badges need semantic colours, and `DESIGN.md` says the NbS Tool V3 semantic ramps must become tokens first | I need the V3 ramp values (Q12). Until then, statuses use text, an icon and existing neutrals. |
| 6 | Countries: ASEAN plus "Regional" | Live events include a summit in Brussels and an APAC-wide summit | Add a "Global" value (Q6). |
| 7 | (no route named) | The prototype route `/knowledge-hub/[slug]` would collide with the new `/knowledge-hub/[category]` | Replace the prototype route, which is inside the hub's scope. The eight planned pieces can become Draft items (Q13). |
| 8 | Update the sitemap | The revamp has no sitemap | Add `app/sitemap.ts` covering the whole site. I'm flagging it because the file is site-wide, not hub-only. |

Outside the hub's scope, for your information: the revamp has no redirect for the live `/criteria` URL (only the two `/about/*` ones). I will leave it alone.

---

## 2. Content model

The content lives in D1 (SQLite) and is accessed through Drizzle. Table and field names are working names.

### 2.1 Taxonomies (admins edit these in the CMS)

| Table | Fields | Starting values |
|---|---|---|
| categories | slug, name, description, sort | Gallery, Publications, Articles, Events, Technical Resources |
| types | category, slug, name, sort, active | The 17 types in the brief. "NbS R&D Financing" starts inactive until it is confirmed. |
| topics | slug, name, sort | Draft list in Q5 |
| countries | code, name, group | 11 ASEAN member states, "Regional (Southeast Asia)", "Global" (Q6) |
| languages | code, name | `en` (`id` added later) |
| organisations | name, url, logo | Authors and contributing organisations |

The category comes from the type. One field, type, decides both the filter and which form an editor sees.

### 2.2 Items (every content type)

**Shared fields:** title, slug, type, summary, cover image, publish date, authors (names as text), organisations, topics, countries, language, status, SEO title, SEO description, Open Graph image, sample flag and legacy ID.

**Fields per category.** Each category has its own validation. Fields sit in a typed JSON column unless they need to be queried.

| Category | Fields | Stored as columns or tables for queries |
|---|---|---|
| Gallery | Album: images with caption, credit and required alt text, in order. Video: YouTube URL, duration, optional transcript. Link to an event. | `item_media` (order), event relation |
| Publications | One or more files (PDF or DOCX, with size and page count), year, citation text, external link | `item_files` (downloads are counted per file), year |
| Articles | Block body: headings, paragraphs, images with captions, quotes, embeds (YouTube only), pull-outs | Body text is copied into the search index |
| Events | Start and end (date, time and time zone), venue or online link, agenda rows (time, session, speaker, description), RSVP settings, recap links | `starts_at`, `ends_at` for upcoming and past |
| Technical Resources | External URL or on-page body, version, last-updated date | None |

### 2.3 Relationships

- `item_relations (from, to, kind)` has two kinds:
  - `related`: any item to any item.
  - `part_of_event`: an album, video, publication or article to an event. An event page lists everything that points to it.
- Detail pages show the editor's manual picks first, then fill up to three related items that share a topic.

### 2.4 Versions and statuses

- Every save writes a version (`item_versions`, a full copy).
- The public site reads only the **published version**. Editing a live item changes nothing on the public page until the new version is published.
- The status belongs to the latest version: Draft → In review → Changes requested or Approved → Scheduled or Published → Archived.
- When a version is published, its public fields are copied onto the item and into the search index. This keeps directory queries simple and fast.

### 2.5 Ready for Bahasa Indonesia later

Each item has `language` and `translation_of` (a pointer to the English item), and slugs are unique within a language. There is no translation interface now.

### 2.6 Sample data

- Two or three items per type, about 40 in total, all with `is_sample = true`.
- Samples carry a visible "Sample" badge, are noindex, stay out of the sitemap and can be deleted in one action.
- Sample text is placeholder copy, with no invented statistics or impact claims.

---

## 3. Route map

### 3.1 Public

| Route | Purpose |
|---|---|
| `/knowledge-hub` | Hub index: compact header with search, the five category tiles (types and live counts), an upcoming-events strip (only when there are upcoming events), then the "Latest" directory with its toolbar. While a search or filter is active, the tiles and strip are hidden and the page shows results. |
| `/knowledge-hub/[category]` | The same directory with the category fixed and a layout to match: a media grid for `gallery`, compact rows with format badge and download for `publications`, a card grid for `articles`, upcoming then past for `events`, rows for `technical-resources`. |
| `/knowledge-hub/[category]/[slug]` | Detail template for the category |
| `/knowledge-hub/events/[slug]/calendar.ics` | Calendar file |
| `/knowledge-hub/files/[id]` | Download: records the download, then serves the file from R2 |
| `/knowledge-hub/post/[id]` | Old URLs, permanently redirected (301) to the new ones |
| `/sitemap.xml`, `/robots.txt` | New, site-wide |

**Query parameters,** the same on every directory view, so any view can be shared or linked from the navigation:

- `q`, `type`, `topic`, `country`, `year`, `format` and `lang`. These can repeat, for example `?topic=mrv&topic=carbon-markets`.
- `sort`: `newest`, `oldest` or `az`.
- `page`.

Example: `/knowledge-hub/publications?type=technical-note&topic=mrv&sort=newest`

A filter is shown only when it would narrow the results. For example, Language stays hidden while every item is in English, and File format appears only for Publications.

### 3.2 Admin

Every admin route requires sign-in and a role, checked on the server for every action.

| Route | Access |
|---|---|
| `/admin` | All roles: my drafts, waiting for my review, recently published |
| `/admin/content` | All roles. List with search, filters (category, type, status, author) and bulk actions. |
| `/admin/content/new?type=…`, `/admin/content/[id]` | All roles. The form for that type, with tabs: Content; Review (comments, status); History (versions, compare, restore); Numbers (this item's analytics). |
| `/admin/media` | All roles. Images need alt text before they can be used. |
| `/admin/taxonomies` | Admin |
| `/admin/events/[id]/rsvps` and `.csv` export | Admin, and possibly the event owner (Q7) |
| `/admin/analytics` | All roles |
| `/admin/users`, `/admin/audit` | Admin |

---

## 4. CMS recommendation

### 4.1 Options

The host decides what is possible. On OpenAI Sites the app runs as a Cloudflare Worker, so a separate Node server such as Strapi or Directus cannot run there. A third-party write-up reports that Sites gives no Cloudflare dashboard or Wrangler access to production. I could not confirm this in official docs.

| | A. Own admin in this app (D1, R2, Drizzle) | B. Payload CMS 3 | C. Sanity (hosted) |
|---|---|---|---|
| Runs on the current hosting | Yes. It uses the bindings Sites already wires and the Drizzle migration path Sites expects. | Not reliably. Payload is a Next.js app. Running it under vinext needs a community plugin (`vite-plugin-vinext-payload` v0.5, about 7 GitHub stars). The official Cloudflare route uses real Next.js through OpenNext and is recommended on the paid Workers plan because of bundle size. | Yes. The site fetches content from Sanity's API, and Sanity hosts the editing app. |
| Comes ready-made | Nothing. We build the lists, forms, media library, versions and preview. | Admin interface, per-type forms, uploads with validation, drafts, autosave, versions, scheduled publishing, live preview, roles and its own logins | Editor, history and real-time editing. Comments and scheduled drafts on the Growth plan and above. |
| Review workflow, with "approved by someone else" enforced on the server | Custom, fully under our control | Custom (access-control hooks), a strong fit | Custom roles are Enterprise-only, so server-side enforcement is weak on lower plans |
| RSVP data and analytics | Same database, same role checks | Can live in Payload collections | Need our own back end anyway (D1), so editors use two admin areas |
| Ongoing cost | No new service | No licence fee, but it needs a host that runs Next.js | Per-seat pricing. A third party lists Growth at about $15 per seat per month; verify. |
| Main risk | We carry the build effort and the upkeep | Moving off OpenAI Sites, or depending on a beta plus a community plugin | Vendor lock-in, features tied to plans, two admin areas |

Git-based CMSs (Decap, Sveltia, Keystatic) are ruled out: they have no server-side roles, approval rule, RSVP handling or analytics.

### 4.2 Recommendation

- **If production stays on OpenAI Sites, choose Option A.** It is the only option built entirely from parts the host officially supports. The hardest parts of the brief are custom work in all three options anyway: the approval rule, review comments, audit log, RSVP access and analytics.
- **If you are willing to host on real Next.js, choose Option B,** with Payload inside this app at `/admin`. The host could be Vercel (per `vercel.json`) or Cloudflare through OpenNext. Payload removes about half of the CMS build (lists, forms, media library, versions, autosave, preview, logins), and it is a maintained product that other developers already know.

**What Option A adds to the project** (each needs your approval before I install it):

- `drizzle-orm` and `drizzle-kit`: the database schema and migrations, in the form Sites expects.
- Tiptap: the block editor. It stores JSON, and the public site renders that JSON with our own components inside `.typeset`, so Tiptap is never sent to visitors.
- `zod`: server-side validation of every form and upload.
- shadcn components (Table, Dialog, Sheet, Select, Tabs, Badge and others), added through the CLI. They use the brand tokens already mapped in `globals.css`, with no new colours, fonts or radii.

**Built without new libraries:** the field-by-field version comparison, CSV export, `.ics` files, the lightbox (native `<dialog>`), the mobile filter sheet (Radix Dialog, already installed) and the filters themselves (a plain GET form that works without JavaScript).

### 4.3 How Option A covers the harder requirements

- **Scheduled publishing without a cron job.** A cheap query publishes any due items before the hub reads content. If Sites turns out to support scheduled triggers (public sources are unclear), we switch to one.
- **Autosave.** The working version is saved every few seconds during editing.
- **Live preview.** The real public template renders the chosen version, for signed-in users only.
- **Audit log.** Each admin action writes its audit entry in the same database transaction.
- **Search.** SQLite full-text search (FTS5) over title, summary, body, topics and file names. The Phase 1 spike confirms that D1 supports it.
- **Backups.** We may have no direct database access on Sites, so Admins get an "Export all content" download (JSON plus a file list). This protects against data loss and is not optional.

---

## 5. Analytics approach

The live site already uses GA4 through GTM. The revamp has no analytics and no cookie-consent banner.

I propose two sources, each used for what it does well.

1. **First-party content events,** stored in D1 as daily totals, with no cookies and no personal data. They cover:
   - hub page views and downloads per file
   - search terms, and whether each search returned results
   - filters used
   - video plays, gallery opens and outbound clicks
   - RSVP submissions
   - visitor country (from Cloudflare's request header) and the referring site

   These numbers drive the CMS dashboard and the per-item figures. They are exact, and they count whether or not a visitor accepts cookies.
2. **GA4, using the existing property, for site-wide visitors.** Counting unique visitors needs an identifier, so this stays in GA4. GTM loads only after the visitor consents, using Google's Consent Mode. The CMS dashboard can show GA4 visitor numbers through the GA4 Data API, with a service-account key stored as a secret. In the first version it can simply link to GA4.

**Search-term privacy.** Terms are lower-cased, trimmed and cut to 80 characters. Anything that looks like an email address or phone number is dropped before it is stored.

**Dependencies:**

- A consent banner, which is a site-wide component (Q9).
- YouTube embeds use `youtube-nocookie.com` behind a click-to-play preview, so YouTube sets no cookies until a visitor presses play.

---

## 6. Events, RSVP and personal data

- **Per-event settings:** extra form questions, capacity, closing date, and a required consent checkbox with privacy text.
- **Closing and recap.** The form closes when capacity is reached or the closing date passes. After the end date, the page shows the recap: the album, recordings and materials linked to the event.
- **Spam protection:**
  - a hidden honeypot field
  - a minimum time before the form can be submitted
  - a submission limit per IP address
  - Cloudflare Turnstile, added later if spam still gets through (it needs a Cloudflare account key)
- **Confirmation email** with an `.ics` calendar attachment, sent through the email service chosen in Q3.
- **Access.** Only Admins see the attendee list and CSV export by default.
- **Proposed retention.** Names and contact details are deleted 90 days after the event ends, and anonymous counts are kept. Please confirm this with WRI's privacy or legal contact.

---

## 7. Migration plan

1. **Import.** A script reads the 12 posts from the live `/api/posts` and copies every image into R2.
2. **Mapping:**

   | Live field | New field |
   |---|---|
   | `label: article` | Articles / Article |
   | `label: press` | Articles / Press Release |
   | `label: event` | Events / Event |
   | `subtitle` (contains HTML) | Summary, as plain text |
   | Body blocks | Editor JSON. Headings re-levelled to h2/h3; only bold, italic and links kept; YouTube becomes an embed block. |
   | `date` | Publish date |

3. **Human checks before publishing.** Migrated items arrive as **In review**, not Published. Someone needs to:
   - write alt text for up to 24 images (12 covers and 12 inline, some of them repeats)
   - confirm start and end dates for the six events (I'll pre-fill them from the titles, marked as unverified)
   - add authors and organisations (every post currently says "Administrator")
   - assign topics and countries
4. **Redirects.** Each `/knowledge-hub/post/{id}` redirects permanently (301) to its new URL, using the `legacy_id` column. If a slug changes after publishing, the old slug also redirects.
5. **Prototype content.** If you agree, the eight planned pieces in `resources.ts` become Draft items, and the prototype files are then removed.
6. **Cutover check.** Every `/knowledge-hub` URL in the old sitemap returns 200 or 301 on the new site.

---

## 8. Build order

Each phase ends with a summary of what changed, how to view it locally and what is still open, then waits for your go-ahead. Phases 2 and 3 can be reviewed with sample data before the editor exists.

| Phase | Delivers | Relative size |
|---|---|---|
| 1. Content model, CMS setup, seed data | **Short spike first:** turn on D1 and R2 on Sites; confirm sign-in, FTS5, image serving from R2 and server-action origin checks under vinext. **Then:** schema and migrations, taxonomies, sample seed, admin shell with sign-in and roles, content list, per-type forms, media library, versions and autosave, export. | Large |
| 2. Directory, filters, search, hub index | Shared directory component (server-rendered, works without JavaScript), facet panel and mobile sheet, chips and "Clear all", sort, result count, pagination, search with help for zero results, hub index. The sentence filter can come in here as an option, since it writes the same URL. | Medium |
| 3. Detail templates | Publication, article, album (with lightbox), video, technical resource; related items, tags, share, and "back to your results" | Medium |
| 4. Events and RSVP | Event page, agenda, RSVP form, capacity and closing date, recap state, `.ics`, attendee list and CSV, retention clean-up | Medium |
| 5. Review workflow and roles | Statuses and transitions, approval rule, review comments, version comparison, notifications (an in-admin queue first, then email once the service is chosen), audit log | Medium |
| 6. Analytics | Event tracking, daily totals, dashboard with a date range, per-item numbers, GA4 with consent | Medium |
| 7. Migration, redirects, navigation | Import of the 12 posts, redirects, and the Knowledge Hub dropdown on desktop and mobile (same pattern as "What we offer") | Small |
| 8. Accessibility, performance, SEO | Keyboard and screen-reader pass, contrast check, image sizes, caching for detail pages, per-item metadata and Open Graph image, structured data for articles and events, sitemap | Small |

---

## 9. Risks and things to verify

- **vinext is beta.** A public WRI site plus an admin area on it carries compatibility risk. The Phase 1 spike tests the specific features we rely on.
- **OpenAI Sites limits.** Public sources don't confirm scheduled tasks, email sending or direct database access. Nothing in this design depends on them.
- **Image resizing.** Resizing images uploaded to R2 is unconfirmed on Sites. Fallback: editors upload web-sized images, within a size cap.
- **Approval bottleneck.** With a small team, "someone else approves" can stall publishing when people are away (Q8).

---

## 10. Questions for you

**Blocking Phase 1**

1. Production host: OpenAI Sites, Vercel or something else? This decides Option A or B.
2. Admin sign-in: is "Sign in with ChatGPT" acceptable for every editor, or do you need WRI accounts (Microsoft or Google)?
3. Email service for RSVP confirmations and notifications: does WRI already have one (an SMTP relay, Postmark, Resend, Amazon SES or other)?

**From the brief**

4. Technical Resources: hosted on this site or linking out? I suggest allowing both per item, expecting most to link out to GitHub or external docs.
5. Topic values. This draft list is based on the site's existing copy; please edit it:
   - Spatial data and the NbS Tool
   - MRV (measurement, reporting and verification)
   - Carbon markets and NbS finance
   - High-integrity criteria and standards
   - Capacity building
   - Community rights and social safeguards
   - Biodiversity
   - Policy and governance
6. Countries: the 11 ASEAN member states (including Timor-Leste, admitted in October 2025), "Regional (Southeast Asia)", and "Global" for events like the Brussels summit?
7. Who holds the Reviewer and Admin roles? Is "approved by someone other than the author" acceptable? Can the event owner see that event's RSVPs?
8. If the approval rule stands:
   - May an Admin override it in an emergency, with a required reason recorded in the audit log?
   - May a reviewer who edited the text still approve it?
9. Analytics:
   - Who owns GA4 `G-EFF3V5BNGM` and GTM `GTM-NBSTBJK9`, and can the revamp use them?
   - Did the Criteria page figures come from that property?
   - May I add a site-wide consent banner?

**Content and design**

10. Is RSVP retention of 90 days after the event acceptable?
11. Should "NbS R&D Financing" stay an inactive type until it is confirmed?
12. Can you share the NbS Tool V3 semantic colour ramps, so that status badges can use them as tokens?
13. Should the eight planned pieces become Draft items in the CMS?
14. Who can write alt text and confirm event dates for the 12 migrated posts?

---

## Sources

- Live site: `https://scenecoalition.org/knowledge-hub`, `/api/posts`, `/sitemap.xml` (fetched 22 November 2026)
- Reference: `https://www.discoverforgiveness.org/resources` and one resource detail page (fetched 22 November 2026)
- vinext README: `node_modules/vinext/README.md`; Sites plugin README: `node_modules/@openai/sites-vite-plugin/README.md`
- [Cloudflare blog: Payload CMS on Workers](https://blog.cloudflare.com/payload-cms-workers/)
- [Payload: deploy onto Cloudflare in a single click](https://payloadcms.com/posts/blog/deploy-payload-onto-cloudflare-in-a-single-click)
- [vite-plugin-vinext-payload (community)](https://raw.githubusercontent.com/block65/vite-plugin-vinext-payload/HEAD/docs/cloudflare-d1.md)
- [Sanity docs: roles](https://www.sanity.io/docs/user-guides/roles), [Sanity pricing](https://www.sanity.io/pricing), [third-party Sanity pricing guide (2026)](https://dev.to/nayankyada/sanity-cms-pricing-in-2026-free-plan-growth-and-when-you-need-enterprise-40e9)
- Third-party notes on ChatGPT Sites (not official docs): [flaviocopes.com](https://flaviocopes.com/chatgpt-sites/), [stacktr.ee](https://stacktr.ee/blog/what-is-chatgpt-sites), [playcode.io](https://playcode.io/blog/chatgpt-sites-explained)
