# Commands for Claude Code, in order

Before you start: copy this whole folder into the SCeNe Website repo as `docs/nbs-criteria-brief/`.

Send one command at a time. Read what comes back before sending the next. Start a fresh Claude Code chat for command 1 so nothing else is in its context.

---

## 1. Orient and plan (no code)

Switch Claude Code to **Plan mode** first (Shift+Tab until it says "plan mode"), then send:

```
Read docs/nbs-criteria-brief/NBS-CRITERIA-MODULE-PROMPT.md in full, then the files it lists in section 2.
Do the orientation in section 2 and give me the plan described in section 8, step 1.
Do not write or change any code yet. List every place this repo contradicts the brief.
```

**Check in its answer:** how NbS Tool is wired and how Criteria will be, where the content will live (code or CMS), how EN/ID is handled, and whether the site already has Nature, People and Climate colours. Answer its questions. If the plan is wrong, correct it now; this is the cheapest place to do it.

## 2. Header, colours and download

Leave Plan mode, then send:

```
Plan approved. Create the feature branch and build step (a) from section 8 of the brief only:
the criterion colours in the theme, the header's NbS Criteria context, the "Other Product" entry,
and the Download button with its tooltip and the PDF in place.
Show me the existing pages are unchanged, then stop.
```

**Check:** hover and Tab onto Download. The tooltip must read "Get the Full NbS Criteria developed by SCeNe Coalition". The PDF downloads. Home page looks the same as before.

## 3. Page shell and primer

```
Build steps (b) and (c): the page with What, Why and Who, and the "How it works" primer
with the three-circle criteria overview, the six arcs and the two levels.
Follow the copy limits in section 6. Stop when it renders at desktop and phone widths.
```

**Check:** each section is one lead line and at most three points. The circles use the three colours and each criterion is clickable.

## 4. The explorer

```
Build steps (d) and (e): the cascading filters, the detail panel with Minimum and Enhanced,
and the progression arc fan. Read every activity from the data file; do not retype any text.
Then run the five spot-checks in section 9 and show me the counts.
```

**Check:** 1.A × Arc A shows 2 minimum and 5 enhanced activities. People criteria show Arc D as not covered. Criterion 5 shows its own state without a fan.

## 5. Edge cases and small screens

```
Build step (f): the small-screen accordion, URL state, every state in the States table,
the Indonesian view, and reduced motion.
```

**Check:** open the page on a phone width, and switch EN to ID.

## 6. Verify and report

```
Go through the "Done means" list in section 9 item by item. Run lint, type check and the production build.
Fix what fails. Then update the docs (section 7) and give me the report described at the end of section 9.
Do not push or open a PR until I say so.
```

## 7. Ship (when you are happy)

```
Commit on the feature branch with a clear message, push, and open a PR using this repo's conventions,
with before and after screenshots at desktop and phone widths.
```

---

**If it goes off track:** say "Stop. Re-read section N of the brief and tell me where your work differs." Do not let it rewrite or shorten the Criteria text; that text is the published wording.
