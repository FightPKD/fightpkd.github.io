// Refreshes the `recruitment` block (countries, site count, age, sex) of every
// recruiting drug in src/data/drugs.json from the ClinicalTrials.gov API v2.
// Run on each pipeline sweep: node scripts/update-recruitment.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../src/data/drugs.json', import.meta.url);
const drugs = JSON.parse(readFileSync(file, 'utf8'));
const today = new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
let failed = false;

for (const drug of drugs) {
  if (drug.status !== 'recruiting' || !drug.nctId) {
    delete drug.recruitment; // no stale site lists on trials that stopped recruiting
    continue;
  }
  const res = await fetch(`https://clinicaltrials.gov/api/v2/studies/${drug.nctId}`);
  if (!res.ok) {
    console.error(`FAILED ${drug.nctId} (${drug.id}): HTTP ${res.status} — kept old data`);
    failed = true;
    continue;
  }
  const p = (await res.json()).protocolSection;
  const ctStatus = p.statusModule.overallStatus;
  if (ctStatus !== 'RECRUITING') {
    console.warn(`CHECK ${drug.id}: drugs.json says recruiting, ClinicalTrials.gov says ${ctStatus}`);
  }
  // Only sites that are open now; planned, closed and withdrawn sites don't help a patient today.
  const open = (p.contactsLocationsModule?.locations ?? []).filter((l) => l.status === 'RECRUITING');
  const e = p.eligibilityModule ?? {};
  drug.recruitment = {
    countries: [...new Set(open.map((l) => l.country))].sort(),
    sites: open.length,
    minAge: e.minimumAge ?? null,
    maxAge: e.maximumAge ?? null,
    sex: e.sex ?? 'ALL',
    healthyVolunteers: e.healthyVolunteers ?? false,
    checked: today,
  };
  console.log(`${drug.id}: ${open.length} open sites in ${drug.recruitment.countries.join(', ') || '(none listed)'}`);
}

writeFileSync(file, JSON.stringify(drugs, null, 2) + '\n');
process.exit(failed ? 1 : 0);
