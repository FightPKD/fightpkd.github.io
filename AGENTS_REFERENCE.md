# PKD Cure Tracker — Agent Reference Guide

This file is a structured guide for AI agents to understand, update, and maintain the PKD Cure Tracker website data.

**IMPORTANT:** Before making changes, read `CONSTITUTION.md` — it defines update rules, the sources log to maintain, and validation checklist.

## Project Overview

A static website (Astro 6.x + Tailwind CSS v4) deployed to GitHub Pages that tracks the drug development pipeline and therapeutic research for Polycystic Kidney Disease (PKD/ADPKD).

- **Repo:** github.com/FightPKD/fightpkd.github.io
- **Custom domain:** pkdcuretracker.com (Namecheap DNS → GitHub Pages)
- **Requires:** Node.js 22+
- **Tailwind:** Uses `@tailwindcss/vite` plugin (v4 style, no tailwind.config.mjs needed)

## Data Files

### `src/data/drugs.json`
Pipeline drugs currently in clinical trials for PKD.

**Schema:**
```json
{
  "id": "string (kebab-case slug)",
  "name": "string (display name)",
  "company": "string (sponsor/company name)",
  "companyLocation": "string (city, country)",
  "phase": "number (1, 2, or 3)",
  "status": "string (see values below)",
  "trialName": "string (trial nickname or study name)",
  "startDate": "string (YYYY-MM format)",
  "estimatedCompletion": "string (YYYY or YYYY-MM)",
  "mechanism": "string (brief mechanism of action)",
  "participants": "number (target enrollment)",
  "nctId": "string (ClinicalTrials.gov NCT number, empty if unknown)",
  "notes": "string (additional context)",
  "healthyVolunteersOnly": "boolean (optional, set by hand: true when the trial enrols no PKD patients; /recruiting shows a warning badge)",
  "recruitment": "object, recruiting drugs only — GENERATED, do not edit by hand (see below)"
}
```

**`recruitment` (generated):** `{ countries, sites, minAge, maxAge, sex, healthyVolunteers, checked }` — countries and count of sites whose status is RECRUITING on ClinicalTrials.gov, plus age range and sex. Powers the country filter on `/recruiting`. After any change to a drug's `status` or `nctId`, and on every pipeline sweep, run:
```
node scripts/update-recruitment.mjs
```
It rewrites the block for every `recruiting` drug, removes it from the others, and prints `CHECK …` when ClinicalTrials.gov no longer lists a trial as recruiting.

**Status values:**
- `recruiting` — actively enrolling patients
- `not_yet_recruiting` — approved but not yet open
- `active_not_recruiting` — ongoing but enrollment closed
- `completed` — trial finished
- `enrolling_by_invitation` — not publicly open

### `src/data/therapies.json`
Non-drug therapeutic interventions studied for PKD.

**Schema:**
```json
{
  "id": "string (kebab-case slug)",
  "name": "string (display name)",
  "category": "string (dietary | supplement | lifestyle | repurposed_drug)",
  "status": "string (completed | in_progress | observational)",
  "studyName": "string (trial or study name)",
  "institution": "string (lead institution)",
  "resultsSummary": "string (brief results or current status)",
  "link": "string (internal link like /keto, or empty)",
  "publicationDate": "string (YYYY or YYYY-MM, empty if ongoing)",
  "researchers": "string (key researchers)",
  "nctId": "string (ClinicalTrials.gov NCT number, optional)",
  "highlight": "boolean (optional, true = featured/pinned on therapies page)"
}
```

## How to Run a Sweep (start here)

A sweep is the monthly "is anything out of date?" pass. Do it in this order. The order is what keeps it cheap: the script finds the changes, and you only read about the things it flags.

1. **Run the sweep script.** It is read-only and prints only differences since the latest date in the Sources Log (or pass a date):
   ```
   node scripts/sweep.mjs [YYYY-MM-DD]
   ```
   It prints four sections:
   - tracked trials whose site data differs from ClinicalTrials.gov (status, phase, enrollment, dates) or whose record was updated since
   - PKD studies updated on ClinicalTrials.gov since, whose NCT ID appears nowhere on the site or in `CONSTITUTION.md`
   - PubMed papers added since, whose DOI appears nowhere on the site (case reports and errata are skipped)
   - new Santa Barbara Nutrients posts
2. **Look up only what was flagged.** One compact call covers several trials:
   ```
   https://clinicaltrials.gov/api/v2/studies?filter.ids=NCT1,NCT2&format=csv&fields=NCT%20Number,Study%20Title,Study%20Status,Phases,Enrollment,Start%20Date,Primary%20Completion%20Date,Completion%20Date,Last%20Update%20Posted
   ```
   (CSV takes column names, not API field names. For sites, summary and investigators, use the JSON form with `fields=NCTId,BriefSummary,OverallOfficialName,LocationCountry,LocationStatus,LocationCity`.)
3. **Check the sources the script cannot see** (table below). Only the rows marked "manual".
4. **Edit the data**, then run `node scripts/update-recruitment.mjs` and `npm run build`.
5. **Bump the stamps:** `lastReviewed` in `src/pages/index.astro`, "Last updated" in `src/pages/pipeline.astro`, and `lastReviewed` in `keto.astro` only if the keto page changed.
6. **Log it** in the Sources Log in `CONSTITUTION.md`, including things reviewed and deliberately not added. Logging an NCT ID or DOI there stops the script from flagging it again.

Known noise in the script output: `empagliflozin` always shows phase, participants and start differences, because that entry combines three trials and its `nctId` is only EMPA-PKD.

### Where news shows up

| What | Where | How |
|------|-------|-----|
| Trial status, dates, enrollment, sites, new registrations | ClinicalTrials.gov API v2 | script |
| New papers | PubMed E-utilities | script |
| KetoCitra / Ren-Nu / Weimbs lab | santabarbaranutrients.com/blogs/news.atom | script |
| Farabursen Phase 3 (TARGET-PKD, NCT07981012): new sites and countries | ClinicalTrials.gov | script (`update-recruitment.mjs`) |
| Farabursen company statements | Novartis quarterly results deck (late Jan, Apr, Jul, Oct) and novartis.com/news | manual, quarterly |
| GSK4771261 | gsk.com/en-gb/innovation/pipeline | manual, only when the registry record changes |
| PYC-003 | PYC Therapeutics ASX announcements | manual |
| VX-407, AZD1613, ABBV-CLS-628 | sponsor quarterly results and pipeline pages | manual, quarterly |
| European trials not on CT.gov | euclinicaltrials.eu (CTIS) | manual, quarterly |
| Australian/NZ trials | anzctr.org.au | manual, quarterly |
| Conference data | ASN Kidney Week (Oct/Nov), ERA (May/Jun), WCN (Feb to Apr) abstract sites | manual, only in the weeks after each meeting |
| Community announcements | pkdcure.org | manual |

General web search is a poor way to find the last month's news: on the November 2026 sweep it returned nothing newer than October. Search for a specific sponsor page or document, not for "ADPKD news".

## How to Update Drug Information

1. **Search ClinicalTrials.gov API:**
   ```
   GET https://clinicaltrials.gov/api/v2/studies?query.cond=polycystic+kidney+disease&query.intr={DRUG_NAME}&fields=NCTId,BriefTitle,OverallStatus,StartDateStruct,PrimaryCompletionDateStruct,Phase,EnrollmentInfo
   ```

2. **Check key fields:** `OverallStatus`, `StartDateStruct`, `Phase`, `EnrollmentInfo`

3. **Update the corresponding entry** in `src/data/drugs.json`

4. **If a drug moves to a new phase**, update the `phase` field

5. **If enrollment status changes**, update `status` using the values listed above

6. **Update the drug article** in `src/data/drug-articles.json` if significant news emerges (new results, acquisition, trial design change)

## How to Add a New Drug

1. Search ClinicalTrials.gov for new PKD/ADPKD interventional studies:
   ```
   GET https://clinicaltrials.gov/api/v2/studies?query.cond=polycystic+kidney+disease&filter.overallStatus=RECRUITING,NOT_YET_RECRUITING&fields=NCTId,BriefTitle,OverallStatus,LeadSponsorName,InterventionName,Phase
   ```

2. Create a new entry in `src/data/drugs.json` following the schema

3. `PipelineTracker.astro` will automatically render it as a row on `/pipeline`

4. Assign an appropriate `id` (kebab-case of the drug name)

## How to Update Therapy Information

1. Search PubMed for recent publications:
   - Query: `"polycystic kidney disease" AND "{therapy_name}"`
   - Filter: last 12 months

2. Check ClinicalTrials.gov for trial status updates

3. Update the corresponding entry in `src/data/therapies.json`

4. If a new therapy study is published, add a new entry

### `src/data/keto-studies.json`
Dedicated research pages for ketogenic/metabolic intervention studies in PKD.

**Schema:**
```json
{
  "study-id": {
    "title": "string (study title)",
    "subtitle": "string (one-line summary)",
    "type": "string (clinical_trial | observational | preclinical | post_hoc)",
    "status": "string (completed | interim | recruiting)",
    "date": "string (month year or year)",
    "presentation": "string (conference name, optional)",
    "publication": "string (journal name, optional)",
    "doi": "string (DOI, optional)",
    "authors": ["string array"],
    "institution": "string",
    "design": "string (study design paragraph)",
    "intervention": "string (intervention description)",
    "results": [{"label": "string", "value": "string", "detail": "string", "positive": boolean}],
    "comparison": "string (context vs other treatments, optional)",
    "conclusion": "string (significance paragraph)",
    "tags": ["string array"]
  }
}
```

**Current studies (15):**
- `juntendo-12-month` — WCN 2026, first kidney volume decrease in ADPKD
- `juntendo-3-month` — ASN 2025, controlled study, -5.01% TKV
- `cleveland-clinic` — NCT07454174, independent validation (recruiting)
- `ren-nu-real-world` — 103 patients, Frontiers in Nutrition 2025
- `keto-adpkd-post-hoc` — Re-analysis of Cologne RCT
- `ketosis-cell-metabolism-2019` — Landmark preclinical paper
- `food-restriction-2016` — First dietary intervention evidence
- `crystals-citrate-2019` — JCI, rationale for citrate
- `ketosis-diabetic-ckd` — 262 patients, Virta Health
- `ohio-state-volek` — Ohio State ketogenic trial (recruiting)
- `systematic-review-2026` — Metabolism Open, first systematic review of keto in ADPKD
- `weimbs-case-series-2026` — Frontiers in Nutrition, long-term KMT + exogenous BHB
- `nutritional-adequacy-2026` — J Nephrol, PKD-Keto meal plans are nutritionally adequate
- `bhb-renoprotective-hormone-2026` — AJP-Endo review, BHB as renoprotective hormone
- `virta-ckd-prevention-2026` — Diabetes Obes Metab, 22,154 adults, CKD incidence

Note: narrative and systematic reviews use `type: "post_hoc"` — the keto page and research
template only render `clinical_trial`, `observational`, `post_hoc`, and `preclinical`.

## How to Update the Keto Page

The keto page (`src/pages/keto.astro`) is a long-form article. To update it:

1. Search for new publications from Weimbs lab, Mueller group, or DIPAK consortium
2. Check for new clinical trial registrations with "ketogenic" or "ketone" + "polycystic kidney"
3. Edit the relevant section in the Astro file directly
4. Key sections: Juntendo trial, KETO-ADPKD results, KetoCitra/Ren-Nu data, preclinical evidence

## How to Add a New Keto Research Study

1. Add a new entry to `src/data/keto-studies.json` following the schema above
2. The dynamic route `src/pages/research/[id].astro` will automatically generate the page
3. Update `src/pages/keto.astro` if the study is significant enough for the overview page
4. Consider updating `src/data/therapies.json` if it's a new clinical trial
5. Link from relevant sections on the keto page with "Read full analysis →"

## Key Search Sources

| Source | URL | Use For |
|--------|-----|---------|
| ClinicalTrials.gov API v2 | https://clinicaltrials.gov/api/v2/studies | Trial status, enrollment, phases |
| PubMed | https://pubmed.ncbi.nlm.nih.gov/ | Published results, new research |
| PKD Foundation | https://pkdcure.org/ | Patient-facing news, research updates |
| EudraCT/CTIS | https://euclinicaltrials.eu/ | European trials not yet on CT.gov |
| ANZCTR | https://www.anzctr.org.au/ | Australian/NZ trials (PYC-003, Royal Melbourne keto) |
| Santa Barbara Nutrients | https://santabarbaranutrients.com/blogs/news.atom, /pages/clinical-trials, /pages/publications | KetoCitra/Ren-Nu press releases, trial list (often ahead of registries), Weimbs lab papers |
| Company press releases | Various | Pipeline updates, acquisition news |

## Drug Names & Aliases

When searching, use these alternative names:

| Drug | Aliases |
|------|---------|
| ABBV-CLS-628 | CLS-628, Calico compound |
| AL01211 | AceLink GCS inhibitor |
| AZD1613 | AstraZeneca PAPPA-1 inhibitor, PIONEER-PKD |
| Farabursen | RGLS8429, CYX082, anti-miR-17, Regulus, Novartis |
| PYC-003 | PYC Therapeutics antisense, peptide-PMO |
| VX-407 | Vertex PKD modulator, AGLOW |
| JMKX003142 | Jemincare |
| Bempedoic Acid | BEAT-PKD, bempedoic |
| Dapagliflozin | STOP-PKD, Farxiga/Forxiga |
| Empagliflozin | EMPA-PKD, SIDIA, Jardiance |
| Metformin | IMPEDE-PKD, TAME-PKD |

## Citation Standards

All scientific claims on this site must be traceable to primary sources. LLM-generated content is prone to hallucinated DOIs, misspelled author names, and conflated study details. Follow these rules strictly:

### DOI Requirements
- Every published paper referenced in any data file **MUST** have a DOI.
- Conference abstracts without DOIs get presentation venue + date instead.
- Recruiting trials with no publication get NCT ID only.
- **Before adding a DOI**, verify it resolves via `https://doi.org/{doi}` — the redirect should land on the correct publisher and paper.

### DOI Prefix Validation
The DOI prefix identifies the publisher. Common prefixes in our data:
| Prefix | Publisher |
|--------|-----------|
| `10.1016` | Elsevier (Cell Metabolism, Kidney International Reports, iScience, Metabolism Open) |
| `10.3389` | Frontiers (Frontiers in Nutrition) |
| `10.1172` | JCI (Journal of Clinical Investigation) |
| `10.1152` | American Physiological Society (Am J Physiol Renal) |
| `10.1093` | Oxford University Press (Journal of Nephrology) |
| `10.1681` | ASN (JASN) |

If the DOI prefix doesn't match the claimed journal's publisher, the DOI is likely wrong.

### Author Name Rules
- List first author, last/senior author, and corresponding author at minimum.
- Spell names **exactly** as they appear on the paper's DOI metadata or PubMed listing.
- Never use "Multiple" or "Various" as an author placeholder — find at least first and last author.
- Common pitfalls: Kruger vs Kruber, Müller vs Mueller, Gina vs Gail, Kyaw vs Kody.

### Study Outcome Accuracy
- Numeric claims (p-values, percentages, sample sizes, correlation coefficients) must be copied **verbatim** from the paper abstract or results.
- Never paraphrase statistics — "P<0.001" is not the same as "P<0.0001".
- Enrollment numbers must match ClinicalTrials.gov `EnrollmentInfo` (use "actual" when available, "estimated" when trial is ongoing).
- If citing a subgroup result, explicitly state the subgroup size (e.g., "SNK subgroup, n=17").

### Source URL Rules
- Every news item must link to a primary source: DOI link, ClinicalTrials.gov study page, or official press release.
- Don't link to secondary coverage (news articles about a paper) when the paper itself is accessible.
- Verify URLs resolve (HTTP 200) before committing.

### NCT ID Rules
- Use the ClinicalTrials.gov API to verify: `https://clinicaltrials.gov/api/v2/studies/{NCT_ID}`
- If a drug entry describes a planned/future trial that hasn't been registered yet, leave `nctId` empty and note this in the `notes` field.
- Don't use the NCT ID of a completed Phase 1 trial to represent a planned Phase 3 — they are different studies.

### Verification Workflow
When adding or updating any citation:
1. Fetch `https://doi.org/{doi}` and confirm it redirects to the correct paper
2. Compare first/last author names against the resolved page
3. Confirm the journal name matches
4. For NCT IDs, fetch from CT.gov API and verify status, enrollment, and sponsor match

## Pipeline Page

`/pipeline` is one list, rendered by `PipelineTracker.astro` from `drugs.json`: drugs grouped by phase (Approved, Phase 3, 2, 1), one expandable row (`<details>`) per drug. There are no separate drug cards.

- **Track** (desktop only): a thin line from Phase 1 up to the drug's current phase, ending in a pill colored by status. It deliberately shows no progress *within* a phase, because we have no data for that.
- **Status colors** are defined once in the component (`statuses`) and match the homepage timeline.
- **Expanded row**: mechanism, notes, the healthy-volunteers warning, links to the drug article and ClinicalTrials.gov, and the trial facts.
- One markup serves desktop and mobile; there are no duplicated views to keep in sync.

## Recruiting Page

`/recruiting` lists every drug in `drugs.json` with status `recruiting`, grouped by phase (3, 2, 1) as flat rows. Drugs with `healthyVolunteersOnly: true` go in a last group, "Not open to PKD patients", and are left out of the headline count and the per-country counts.

- The country menu filters rows by `recruitment.countries`. The choice is kept in the URL (`?country=France`) and in `localStorage` (`trial_country`), so a returning visitor sees their country again.
- "My country is not listed" (`?country=none`) hides every trial and shows a short explanation above the newsletter form.
- The script rewrites the newsletter title to name the chosen country, through the `data-newsletter-title` attribute on `NewsletterSignup.astro`. The email itself is the same list for everyone: the country is not sent to Kit.

## Homepage

`src/pages/index.astro` opens with two blocks, both computed from the JSON data:

- **Lead story** (dark band): the article in `news.json` with the most recent `date` is the headline; the next 4 are listed beside it.
- **Trial timeline** ("When each trial expects to finish"): one bar per drug in `drugs.json` whose status is not `completed`/`approved`, drawn from `startDate` to `estimatedCompletion`, grouped by phase and colored by status (same colors as `PipelineTracker.astro`). A trial whose `estimatedCompletion` is already in the past is labelled "record not updated".

One thing to maintain by hand: **`lastReviewed`** (ISO date) at the top of the file. Update it whenever data changes. It drives the visible "as of" date in the `<h1>` and the JSON-LD `lastReviewed`. Also bump `lastReviewed` in `keto.astro` when the keto page changes.

The timeline axis sizes itself from the data, and the "Today" line follows the visitor's date. The "record not updated" labels are decided at build time, so they only change when the site is redeployed.

### "New since your last visit"

`src/components/NewSince.astro` (used on the homepage and `/news`) remembers in the visitor's `localStorage` which news ids existed at their last visit. On a later visit it reveals the hidden `[data-new]` badge inside each `[data-news-id]` element that is new to them, and on the homepage fills the `[data-new-summary]` pill ("3 updates since your last visit on Oct 12"). First-time visitors and visitors without JavaScript see nothing. Any new list of news items needs `data-news-id` and a hidden `[data-new]` badge to take part. Renaming an article's `id` makes it show as new again.

## Page Headers (shared look)

Every page except the homepage opens with `src/components/PageHeader.astro`: a dark band with the `<h1>`, an optional lede (default slot), optional breadcrumbs (`crumbs` prop, ancestors only), badges above the title (`before` slot) and controls below it (`after` slot). Pass `width` to match the page body's container (`max-w-7xl` by default).

- New pages must use `PageHeader` instead of writing their own `<h1>` block.
- **Mobile first.** Most visitors are on phones. Check every UI change at about 390px wide: no horizontal scroll, no text cut off with "…", nothing important hidden. Lists are flat rows separated by a thin rule (not cards), and reading pages put their body on a white band at `max-w-3xl` text width.
- The shared classes live in `src/styles/global.css`: `.ink` (dark band, also used by the footer), `.display` (heavy, tight headings), `.page-title`, `.ink-link` (links inside a dark band).
- Drug pages (`drugs/[id].astro`) show a start-to-completion bar in the header for trials that are not completed/approved. Its "time until completion" text is computed at build time.

## Share and Print

Detail pages (`news/[id]`, `drugs/[id]`, `research/[id]`) end with `src/components/Share.astro`. "Share this page" opens the system share sheet where the browser has one and copies the link otherwise. `<Share print />` adds "Print for your doctor" (drug and study pages).

- The print layout is the `@media print` block in `src/styles/global.css`: it hides everything outside `<main>`, turns the dark band black-on-white, and prints the address after external links. It applies to every page, so add `print:hidden` to anything new that should stay off paper.
- Each click sends a GA `share` event with `method` = `native`, `copy` or `print`.
- New detail-page templates should include `<Share />`.

## Update Frequency Recommendation

- **News page:** Weekly or biweekly — timely updates on drugs, trials, conferences
- **Drug pipeline:** Monthly — trial statuses change frequently
- **Therapy research:** Quarterly — publications come in waves
- **Keto page:** Quarterly or when major new publications appear
- **Full audit:** Every 6 months — check for removed/cancelled trials

## Site Architecture

```
src/
├── pages/
│   ├── index.astro          (home page: lead story + trial timeline)
│   ├── pipeline.astro       (drug pipeline dashboard)
│   ├── phases.astro         (interactive clinical trial phases explainer)
│   ├── drugs/
│   │   ├── index.astro      (drug articles index, grouped by phase)
│   │   └── [id].astro       (dynamic route → individual drug article pages)
│   ├── research/
│   │   ├── index.astro      (keto research index, grouped by type)
│   │   └── [id].astro       (dynamic route → individual study pages)
│   ├── therapies.astro      (therapeutic research dashboard)
│   ├── keto.astro           (dedicated keto overview page)
│   └── news/
│       ├── index.astro      (news feed, reverse chronological)
│       └── [id].astro       (dynamic route → individual news articles)
├── components/
│   ├── NewsCard.astro       (renders one news article card on feed)
│   ├── PipelineTracker.astro (the /pipeline list: phase groups, expandable drug rows)
│   ├── TherapyCard.astro    (renders one therapy entry)
│   ├── NewsletterSignup.astro (Kit form, compact or full-width mode)
│   ├── Share.astro          (share + print buttons on detail pages)
│   ├── Header.astro         (navigation)
│   └── Footer.astro
├── data/
│   ├── drugs.json           ← UPDATE THIS (trial data)
│   ├── drug-articles.json   ← UPDATE THIS (article content per drug)
│   ├── news.json            ← UPDATE THIS (timely news articles)
│   ├── keto-studies.json    ← UPDATE THIS (keto/metabolic research)
│   └── therapies.json       ← UPDATE THIS
├── layouts/
│   └── BaseLayout.astro
└── styles/
    └── global.css
```

## Drug Articles System

Each drug has an in-depth article page at `/drugs/{id}`. Articles are stored in `src/data/drug-articles.json` keyed by drug ID.

**Article schema:**
```json
{
  "drug-id": {
    "headline": "string (article headline, one sentence)",
    "summary": "string (2-3 sentence summary)",
    "background": "string (context and history paragraph)",
    "mechanism_detail": "string (detailed mechanism of action)",
    "trial_detail": "string (clinical trial design, endpoints, sites)",
    "potential": "string (why this drug is promising)",
    "concerns": "string (limitations, risks, caveats)",
    "tags": ["string array (categorical tags)"]
  }
}
```

**When to update articles:**
- New trial results published → update `trial_detail` and potentially `potential`/`concerns`
- Drug changes phase → update `trial_detail` and `headline`
- Company acquisition/partnership → update `background`
- New mechanism insights → update `mechanism_detail`

**Adding a new drug article:**
1. Add the drug to `drugs.json` first
2. Add a corresponding entry in `drug-articles.json` with the full article
3. The dynamic route `[id].astro` will automatically generate the page
4. The drug's row on `/pipeline` links to it when expanded

## News System

The news page at `/news` displays timely updates about PKD drug/therapy developments. Individual articles are at `/news/{id}`. News articles are stored in `src/data/news.json`.

**Schema:**
```json
[
  {
    "id": "string (kebab-case slug, used in URL)",
    "title": "string (headline)",
    "date": "string (YYYY-MM-DD)",
    "updated": "string (YYYY-MM-DD, optional — set when correcting an existing article; feeds JSON-LD dateModified)",
    "category": "string (clinical-data | regulatory | trial-update | conference | acquisition | approval)",
    "summary": "string (1-3 sentences for the feed card)",
    "body": ["string array (one string per paragraph for the full article)"],
    "relatedDrugs": ["string array (drug IDs from drugs.json)"],
    "sourceUrl": "string (URL to primary source)",
    "sourceName": "string (display label for source)",
    "tags": ["string array"]
  }
]
```

**Category values:**
- `clinical-data` — new trial results or data presentations
- `regulatory` — FDA/EMA interactions, approvals, designations
- `trial-update` — enrollment changes, new trial registrations, design updates
- `conference` — presentations at ERA, ASN, WCN, etc.
- `acquisition` — company acquisitions, partnerships, licensing deals
- `approval` — drug approvals for PKD indication

### How to Add a News Article

1. Add a new entry to the array in `src/data/news.json`
2. Use a descriptive `id` slug (e.g., `farabursen-phase-3-design-era-2026`)
3. Set `date` to the publication/announcement date
4. Write a concise `summary` (shown on the feed card) and detailed `body` paragraphs (shown on the detail page)
5. Link `relatedDrugs` to existing drug IDs in `drugs.json` where applicable
6. The `NewsCard` component and dynamic route `[id].astro` will automatically render it
7. The homepage automatically shows the 5 articles with the most recent `date` (the newest as the headline). An article entered with an older `date` will not appear there, so check the homepage after adding news. When adding several items in one sweep, check which one ends up as the headline: a minor item with a later date displaces the important one. Fold minor items into the pipeline entry instead of giving them an article

### Key Sources for PKD News

| Source | Use For |
|--------|---------|
| Novartis press releases (novartis.com/news) | Farabursen updates |
| ClinicalTrials.gov (new registrations, status changes) | Trial updates |
| ERA/ASN/WCN conference abstracts | Data presentations |
| PKD Foundation (pkdcure.org) | Community-facing announcements |
| Company press releases (AstraZeneca, Vertex, Otsuka) | Pipeline updates |
| STAT News, Reuters Health | Industry coverage |

### When to Add News

- New trial registered on ClinicalTrials.gov for PKD
- Phase advancement or trial completion
- Conference data presentations (ERA, ASN, WCN)
- Company acquisition or partnership involving PKD drugs
- Regulatory milestones (FDA designations, approvals)
- Significant enrollment milestones

### News Article Freshness

News articles should generally cover events from the last 1-3 months. Older articles remain on the page as an archive but naturally move down the feed. Consider archiving or removing articles older than 12 months.

## Build & Deploy

```bash
npm install          # install dependencies
npm run dev          # local development server
npm run build        # build static site to ./dist/
```

Deployment is automated via GitHub Actions (`.github/workflows/deploy.yml`) — push to `main` triggers a build and deploy to GitHub Pages. Node.js 22 is required in the workflow.

## Static Assets

- `public/logo.png` — Site logo displayed in the header (h-12). Source file is `logo-pkd.png` at project root. To update: copy `logo-pkd.png` to `public/logo.png`.
- `public/favicon.svg` — SVG favicon (kidney + crosshair design, teal-to-blue gradient).
- `public/CNAME` — Contains `pkdcuretracker.com` for GitHub Pages custom domain.

## SEO Requirements

The site has SEO infrastructure built into `BaseLayout.astro`. When adding or modifying pages, ensure:

### Every page must have:
- A unique `title` prop (rendered as `{title} | PKD Cure Tracker`; homepage uses a standalone branded title)
- A unique `description` prop (meta description, OG description, Twitter description)
- Canonical URL (auto-generated from `Astro.url.pathname`)
- Open Graph tags (type, url, title, description, site_name)
- Twitter Card meta (summary card)
- robots meta: `index, follow`

### Site-wide SEO infrastructure:
- **Sitemap:** Auto-generated by `@astrojs/sitemap` integration (outputs `sitemap-index.xml` and `sitemap-0.xml` in dist)
- **robots.txt:** `public/robots.txt` — allows all crawlers, points to sitemap at `https://pkdcuretracker.com/sitemap-index.xml`
- **JSON-LD:** WebSite schema in `BaseLayout.astro` `<head>` (publisher: PKD Cure Tracker)
- **Canonical URLs:** Prevent duplicate content issues; derived from `Astro.site` + page pathname
- **Keywords meta:** PKD-related terms in BaseLayout
- **Font preconnect:** `fonts.googleapis.com` and `fonts.gstatic.com` for performance

### When adding a new page:
1. Use `BaseLayout` and pass a descriptive `title` and `description`
2. The sitemap, canonical URL, OG tags, and Twitter tags are handled automatically by the layout
3. Add the page to `Header.astro` navigation if it should appear in the nav
4. Verify the page appears in `dist/sitemap-0.xml` after building

### SEO maintenance:
- Keep page descriptions under 160 characters
- Keep page titles under 60 characters (before the ` | PKD Cure Tracker` suffix)
- Use semantic HTML (h1-h6 hierarchy, proper landmark elements)
- Ensure internal links between pages where contextually relevant

## Important Implementation Notes

- **Dynamic colors must use inline `style` attributes**, not Tailwind class interpolation. Astro templates don't support dynamic Tailwind classes (they get purged at build time).
- **Homepage `lastReviewed` variable** (top of index.astro) should be updated whenever data changes.
