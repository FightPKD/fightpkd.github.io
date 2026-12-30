# FightPKD — Constitution

This file defines the principles, processes, and reminders for maintaining this project. Any agent working on this project should read this file first.

## Core Principles

1. **Patient-first information** — All content serves PKD/ADPKD patients seeking clear, accurate information about treatments in development.
2. **Accuracy over speed** — Never publish unverified claims. If a source is uncertain, note it.
3. **Transparency about conflicts** — Always disclose conflicts of interest in research (e.g., company-funded studies, researcher financial ties).
4. **Balanced reporting** — Present both promising results AND limitations/caveats of each study.

## Update Rules

### To check what is out of date:
Run `node scripts/sweep.mjs` and follow "How to Run a Sweep" in `AGENTS_REFERENCE.md`.

### When you find new information:
1. Update the relevant data file (`src/data/drugs.json` or `src/data/therapies.json`)
2. If it's a significant finding (new trial, acquisition, major result), add it to the Sources Log below
3. If the keto page content needs updating, edit `src/pages/keto.astro` directly
4. If you touched `src/data/drugs.json`, run `node scripts/update-recruitment.mjs` to refresh the recruiting-site countries shown on `/recruiting`
5. Run `npm run build` to verify the site builds cleanly before committing

### When you find a new source:
Add it to the Sources Log section below with:
- Date found
- What it relates to
- URL or reference
- Brief note on what changed

## Sources Log

| Date | Drug/Therapy | Source | Notes |
|------|-------------|--------|-------|
| 2026-05-21 | All drugs | ClinicalTrials.gov API v2 | Initial data population |
| 2026-05-21 | Keto/KetoCitra | PubMed, Cell Reports Medicine | KETO-ADPKD trial results, Ren-Nu data |
| 2026-05-21 | Farabursen | Novartis press releases, ClinicalTrials.gov | Novartis acquired Regulus ($1.7B, closed Jun 2025). Phase 1b showed htTKV growth halted. Phase 3 planned. Internal code: CYX082. NCT05521191 |
| 2026-05-21 | Farabursen | ASN Kidney Week 2025, WCN 2026 (Yokohama) | Oral + poster presentations confirming PC1/PC2 biomarker increases, 300mg dose selected |
| 2026-06-05 | Farabursen | Novartis ERA 2026 press release (May 26, 2026) | Global Phase 3 trial design presented at ERA 2026 Glasgow (Abstract #3398, oral June 4). Phase 3 imminent. |
| 2026-06-05 | JMKX003142 | ClinicalTrials.gov | Multiple Phase 1 studies registered (NCT07565441, NCT07470177, NCT07463053). DDI study est. start May 2026. |
| 2026-06-05 | Rotigotine | ClinicalTrials.gov | Phase 2 for ADPKD registered (NCT06291116), dopamine agonist, est. start March 2026. |
| 2026-08-21 | All drugs | ClinicalTrials.gov API v2 | Full pipeline sweep (records updated since 2026-06-01). VX-407 closed enrollment (n=26, active not recruiting). Bempedoic acid start slipped to Sep 2026. PYC-003 target raised to 166. Completion dates extended: ABBV-CLS-628 (2029-08), AZD1613 (2027-05), dapagliflozin (2030-05), rotigotine (2030-07, first patient May 2026). |
| 2026-08-21 | GSK4771261 | ClinicalTrials.gov (NCT06734234) | New entry. GSK Phase 1a/1b in healthy volunteers + ADPKD, n=86, 23 sites/8 countries, active not recruiting Jul 2026. Mechanism undisclosed; ADA endpoints imply a biologic (inference, not company-stated). |
| 2026-08-21 | Hydrochlorothiazide | ClinicalTrials.gov (NCT05373264) | New entry. HYDRO-PROTECT Phase 3, UMC Groningen, n=300, HCTZ 25mg vs placebo on top of tolvaptan. Primary completion 2030-07. |
| 2026-08-21 | Lanreotide | Kidney International, 10.1016/j.kint.2026.05.018 | Negative 3-year RCT (NCT02127437, n=144): no mGFR benefit; hypoglycemia 11.1% vs 1.4%. Added as news, not added to pipeline. |
| 2026-08-21 | Keto / BHB | Am J Physiol Endocrinol Metab, 10.1152/ajpendo.00067.2026 | Torres, Sharpe, Weimbs narrative review (Jul 30 2026): BHB as renoprotective signaling hormone. Added to keto-studies + news. |
| 2026-08-21 | Low-carb / CKD | Diabetes Obes Metab, 10.1111/dom.71086 | Virta VINT matched cohort, n=22,154: HR 0.64 new CKD, 0.57 stage 3+, 0.38 stage 4+; no renal safety signal. Weimbs co-author. Added to keto-studies + news. |
| 2026-08-21 | Camurus CAM2029 | ClinicalTrials.gov (NCT05281328) | POSITANO Phase 2/3 octreotide SC depot — polycystic *liver* disease (incl. ADPKD-associated). Reviewed and deliberately not added: out of scope for the kidney pipeline. |
| 2026-10-28 | All drugs | ClinicalTrials.gov API v2 | Sweep of PKD records updated since 2026-08-21. BEAT-PKD (NCT07282821) now recruiting at UVM, UMaryland, Tufts; corrected earlier claim that TKV is primary — primary endpoints are safety/tolerability, eGFR + htTKV secondary, primary completion 2029-09. Tamibarotene (NCT06289998) and atorvastatin (NCT05870007) still list 2025-12 primary completion, records not updated by sponsors. |
| 2026-10-28 | GV-100 | ClinicalTrials.gov (NCT07788014) | New entry. Gilva Therapeutics, oral, first-in-human SAD/MAD/FE/DDI in 80 healthy volunteers at CMAX Adelaide, started 2026-06. Mechanism undisclosed. |
| 2026-10-28 | GBP-213 | ClinicalTrials.gov (NCT07891364) | New entry. RenJi Hospital Shanghai, SC injection, early Phase 1 in 24 rapidly progressive ADPKD patients, est. start 2026-11. Mechanism undisclosed. |
| 2026-10-28 | VX-407 | ClinicalTrials.gov (NCT07792408, NCT07868926) | Two healthy-volunteer Phase 1 support studies (oral contraceptive DDI n=148, 14C mass balance n=8). Noted in pipeline entry, not separate entries. |
| 2026-10-28 | Farabursen | ClinicalTrials.gov; EU CTIS; Novartis Q3 2026 investor presentation (Oct 27, slide "Key innovation milestones in 2026") | Phase 3 not registered on CT.gov (searched farabursen, CYX082, RGLS8429, Novartis-sponsored PKD) or CTIS. Novartis lists "Farabursen ADPKD – PhIII FPFV" as an H2 2026 key study start, status blank at end of Q3, so not yet started. Community reports of recruitment unverified. WHO ICTRP search could not be verified. |
| 2026-10-29 | Empagliflozin | JASN, 10.1681/ASN.0000001271 (PMID 42925875); Clin Kidney J, 10.1093/ckj/sfag349 (PMID 42936265) | Feasibility RCT (NCT05510115, n=50): safe, but htTKV 10.5%/yr vs 5.1%/yr placebo, P=0.001. SIDIA crossover (n=15): primary endpoint null, copeptin +26%. Pipeline, article and news updated. |
| 2026-10-29 | SGLT2 class | Diabetes Res Clin Pract, 10.1016/j.diabres.2026.113496 (PMID 42586506) | Kanbay … Zoccali meta-analysis, 6 studies, n=451: "Current evidence is insufficient to establish a beneficial effect". Cited in dapagliflozin article and empagliflozin news. |
| 2026-10-29 | PYC-003 | ASN Kidney Week 2026 TH-OR060; PYC ASX announcement "PKD Program - ASN Presentation" (Oct 2026) | Mechanism corrected: blocks miR-17 binding site on PKD1 mRNA (not mutation-targeted exon skipping). Single doses to 2.4 mg/kg in 18 ADPKD patients: no treatment-related SAEs, directional uPC1 increase, early TKV "directionally encouraging". |
| 2026-10-29 | AZD1613 | ASN Kidney Week 2026 FR-PO0098 (controlId 4559669) | First human data, HV study NCT06995820, n=64: no SAEs, dose-proportional PK, cleaved IGFBP4 suppressed >100 days. Mechanism clarified as human mAb vs PAPPA. |
| 2026-10-29 | GSK4771261 | gsk.com/en-gb/innovation/pipeline | GSK lists it as "Monoclonal antibody against novel kidney target". Replaced inference wording. |
| 2026-10-29 | Keto | ASN Kidney Week 2026 SA-PO0115 (4558934), SA-PO0107 (4556170) | Weimbs case report: CKD stage 4 → 3b on Ren-Nu + KetoCitra (eGFR 21.8 → 32.2). Cologne uEV proteome from KETO-ADPKD: fibrosis-related cell death and mTOR proteins down with KD. News item added. No new peer-reviewed keto/BHB papers in PubMed in the window. |
| 2026-10-29 | Not added (candidates for a future update) | PubMed; EU CTIS | Tolvaptan pediatric 2-yr OLE (Kidney Int Rep, 10.1016/j.ekir.2026.107077); daily caloric restriction RCT protocol (Am J Nephrol, NCT04907799); salt/amiloride RCT (Kidney Int Rep, 10.1016/j.ekir.2026.107110); PREVENT-ADPKD pain post hoc (Kidney360, DOI not yet resolving); semaglutide TriNetX cohort; ETERNAL-PKD rotigotine design paper; GSK/Mayo PAPP-A antibody preclinical paper (Kidney Int, 10.1016/j.kint.2026.08.020); CTIS: UZ Leuven azathioprine Phase 2 in ADPKD (2025-524313-86-00), second GSK4771261 SC study (2025-525073-37-00). |
| 2026-10-28 | Exogenous ketones (KETO-CKD) | ClinicalTrials.gov (NCT06867471) | Completed 2025-12, actual enrollment 45. Results not yet published. |
| 2026-10-28 | Keto + KetoCitra (Royal Melbourne) | ANZCTR ACTRN12625000785404; santabarbaranutrients.com/pages/clinical-trials | New therapy entry. 12-week single-arm low-carb/keto + KetoCitra + CGM, PI Karen Dwyer. SBN lists as recruiting, up to 50; registry last updated 2025-07 (not yet recruiting). |
| 2026-10-29 | Homepage stat | PubMed esearch (pdat 2026) | 652 PKD publications in 2026 (was 534+). |
| 2026-11-27 | All drugs | `node scripts/sweep.mjs` (ClinicalTrials.gov API v2, PubMed, SBN feed) | Sweep of records updated since 2026-10-29. Completion dates corrected to the registry: metformin IMPEDE-PKD 2030-12, tirzepatide 2029-06, probenecid completed 2025-12. BEAT-PKD record updated 2026-11-27, still 3 recruiting sites. Ohio State keto (NCT06325644) still recruiting, primary completion 2026-12. No new Santa Barbara Nutrients posts. |
| 2026-11-27 | GSK4771261 | ClinicalTrials.gov (NCT06734234, posted 2026-11-25; NCT07600450) | Back to recruiting, 21 of 23 sites open in 8 countries, completion moved to 2027-10. Record does not say which part is enrolling. Separate healthy-volunteer study NCT07600450 (n=30) recruiting. News item added. |
| 2026-11-27 | JMKX003142 | ClinicalTrials.gov (NCT07909070) | Hepatic impairment PK study registered 2026-11-02, n=32, not yet recruiting. Noted in pipeline entry. |
| 2026-11-27 | Carb-restricted plant-dominant diet | ClinicalTrials.gov (NCT07651397) | New therapy entry + news. Shamir (Assaf-Harofeh) Medical Center, randomized crossover, n=36, primary urinary MCP-1/creatinine, enrolling by invitation. No investigator named on the record. |
| 2026-11-27 | Farabursen | ClinicalTrials.gov | Phase 3 still not registered. Novartis sources and CTIS not rechecked this sweep; web search returned nothing newer than October. Next hard checkpoint: Novartis Q4 results deck (late January 2027). |
| 2026-11-27 | Not added | ClinicalTrials.gov; PubMed; web search | Observational, out of scope: NCT07217158 (Mayo biomarkers), NCT07260071 (KCL paediatric hypertension), NCT06747572 (Vertex PKD1 variant groups), NCT07950878 (CHOP ARPKD quality of life). Papers: caloric restriction RCT protocol now published (Am J Nephrol, 10.1159/ajn/ablag025); tolvaptan urine osmolality and prognosis (Nephron, 10.1159/nef/adtag020); tolvaptan uric acid ratio and eGFR slope (Clin Exp Nephrol, 10.1007/s10157-026-02955-1); SGLT2 intrafamilial letter (10.55730/1300-0144.6410). HighTide HTD1801 preclinical organoid data at Kidney Week 2026 (secondary coverage only, not verified). |
| 2026-12-29 | All drugs | `node scripts/sweep.mjs` (ClinicalTrials.gov API v2, PubMed, SBN feed) | Sweep of records updated since 2026-11-27. Tirzepatide (NCT06582875, updated 2026-12-03) and BEAT-PKD (NCT07282821): no change to status, dates, enrollment or sites. GBP-213 patient study (NCT07891364) still not yet recruiting. No new Santa Barbara Nutrients posts. |
| 2026-12-29 | Farabursen | ClinicalTrials.gov (NCT07981012, first posted 2026-12-08, updated 2026-12-16); EU CTIS 2025-524049-28-00 | Phase 3 TARGET-PKD registered and recruiting. n=966, two fixed doses vs placebo, primary endpoints TKV at week 52 and eGFR change at week 104, primary completion 2030-06-28. Six US sites recruiting. Tolvaptan or somatostatin analogue within 3 months of screening excludes. Doses in mg, dosing interval and randomization ratio are not on the record. No Novartis press release found (novartis.com blocks automated requests; web search found none). Pipeline, article and news updated. |
| 2026-12-29 | GBP-213 | ClinicalTrials.gov (NCT07999212, posted 2026-12-17) | GondolaBio (with GondolaBio Australia) sponsors a single ascending dose study in 28 healthy adults in Melbourne, not yet recruiting. First record naming a company behind GBP-213. Pipeline entry updated; no news article (healthy volunteers only). Mechanism still undisclosed. |
| 2026-12-29 | Fasting-mimicking diet | Am J Physiol Renal Physiol, 10.1152/ajprenal.90131.2026 (PMID 43190528) | Qing … Zhou, Liu. Pkd1RC/RC mice (6 cycles) plus non-randomized pilot, 18 patients (12 FMD, 6 controls, 3 monthly cycles): tolerated and feasible; abstract reports no kidney outcome in patients. News + therapy entry. Written from the abstract only; full text not read. |
| 2026-12-29 | Keto + KetoCitra (Royal Melbourne) | ClinicalTrials.gov (NCT08010405, posted 2026-12-28) | Same study as ACTRN12625000785404, now recruiting on CT.gov: n=50, started 2026-01-22, primary completion 2026-12. CT.gov record describes KetoCitra only, not the diet program. Therapy entry and October news article updated. |
| 2026-12-29 | PYC-003; community | Web search; pkdcure.org | No PYC ASX announcement on PYC-003 found after July 2026 (pyctx.com blocks automated requests, so not checked at the source). PKD Foundation: Living Donor Protection Act statement (2026-12-04), not pipeline news. |
| 2026-12-29 | Not added | ClinicalTrials.gov; PubMed | Preclinical: mebendazole in Pkd1 mice (Sci Rep, 10.1038/s41598-026-69807-6); PC1-SIRT3 axis (JASN, 10.1681/ASN.0000001370); Rab7 deletion (10.1152/ajpcell.90205.2026). Observational, out of scope: NCT06970028 (KU Leuven somatosensory phenotyping), NCT01873235 (UMaryland PKD core study). Papers: GI symptoms linked to anxiety, not organ volume (J Nephrol, 10.1093/joneph/aajag320); tolvaptan real-world and prescribing-variation papers (10.1186/s12882-026-05374-2, 10.1371/journal.pone.0347439, 10.1186/s43058-026-01087-7, 10.1186/s12882-026-05350-w); γ-adducin variants and tolvaptan response (Kidney360, 10.34067/KID.0000001428); SGLT2 narrative review (Cureus, 10.7759/cureus.119259); organoids as drug development tools (Nephron, 10.1159/000553552); Mayo prognostic tool in Southeast Asia (10.1186/s12882-026-05360-8). |

## Data Validation Checklist

Before pushing updates, verify:
- [ ] `npm run build` passes
- [ ] Drug phases match ClinicalTrials.gov
- [ ] Status values use allowed enum: `recruiting`, `not_yet_recruiting`, `active_not_recruiting`, `completed`, `enrolling_by_invitation`
- [ ] Dates use YYYY or YYYY-MM format
- [ ] NCT IDs are valid (format: NCTxxxxxxxx) and verified via CT.gov API
- [ ] No broken internal links
- [ ] DOIs resolve to the correct paper (spot-check at least 3 per update)
- [ ] Author names match DOI/PubMed metadata exactly
- [ ] Numeric claims (p-values, enrollment counts) match source papers

## SEO Requirements

Every page must use `BaseLayout.astro` which provides:
- Meta description, Open Graph, Twitter Card, canonical URL, JSON-LD, keywords
- Automatic sitemap inclusion via `@astrojs/sitemap`
- `robots.txt` at `public/robots.txt` (allow all, reference sitemap)

**Rules:**
- Every new page needs a unique `title` (≤60 chars) and `description` (≤160 chars) prop
- Use semantic HTML hierarchy (one h1 per page, logical h2-h6 nesting)
- Add internal links between related pages where natural
- Never block crawling (`noindex`, `nofollow`) without explicit approval
- After adding a new page, verify it appears in `dist/sitemap-0.xml`

## Key Decisions

- **Data format:** JSON files as single source of truth (not hardcoded in templates)
- **No database:** Static site, all data lives in repo
- **Inline styles for dynamic colors:** Tailwind conditional classes break in Astro templates; use `style` attributes for computed colors
- **Node.js 22+:** Required by Astro 6.x
- **GitHub Pages via Actions:** Not branch-based deployment

## Contact & Context

- Maintained by Renato Molina
- Repo: github.com/FightPKD/fightpkd.github.io
- Custom domain: pkdcuretracker.com
- Deploy target: GitHub Pages (via Actions on push to main)
