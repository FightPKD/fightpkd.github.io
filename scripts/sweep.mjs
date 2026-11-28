// Sweep helper: prints only what changed since the last sweep, so nobody (human or
// agent) has to read registries entry by entry. Read-only, edits nothing.
// Usage: node scripts/sweep.mjs [YYYY-MM-DD]   (default: latest date in the Sources Log)
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const constitution = read('CONSTITUTION.md');
const since =
  process.argv[2] ?? [...constitution.matchAll(/^\| (\d{4}-\d{2}-\d{2}) /gm)].map((m) => m[1]).sort().at(-1);
// Everything the site already mentions: an NCT ID or DOI found here is not news.
const seen =
  readdirSync(new URL('src/data/', root)).map((f) => read('src/data/' + f)).join('\n') +
  constitution +
  read('src/pages/keto.astro');
const known = new Set(seen.match(/NCT\d{8}/g));

const get = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  return r;
};
const section = async (title, fn) => {
  console.log(`\n## ${title}`);
  try {
    if ((await fn()) === 0) console.log('(nothing)');
  } catch (e) {
    console.log(`FAILED: ${e.message}`);
  }
};
const CT = 'https://clinicaltrials.gov/api/v2/studies';
const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';

console.log(`Sweep since ${since}`);

await section('Tracked trials: site data vs ClinicalTrials.gov (differences only)', async () => {
  let n = 0;
  const check = async (kind, item, compare) => {
    if (!item.nctId) return;
    const p = (await (await get(`${CT}/${item.nctId}`)).json()).protocolSection;
    const s = p.statusModule;
    const diffs = compare(p, s);
    const updated = s.lastUpdatePostDateStruct?.date;
    if (updated >= since) diffs.push(`record updated ${updated}`);
    if (diffs.length) n += 1, console.log(`${kind} ${item.id} (${item.nctId}): ${diffs.join('; ')}`);
  };
  for (const d of JSON.parse(read('src/data/drugs.json'))) {
    if (d.status === 'approved') continue; // tolvaptan: marketed, its registry record is historical
    await check('drug', d, (p, s) => {
      const diffs = [];
      const status = s.overallStatus.toLowerCase();
      const phases = p.designModule?.phases ?? [];
      const count = p.designModule?.enrollmentInfo?.count;
      const start = s.startDateStruct?.date;
      const ends = [s.primaryCompletionDateStruct?.date, s.completionDateStruct?.date];
      if (status !== d.status) diffs.push(`status ${d.status} → ${status}`);
      if (!(phases.join().match(/\d/g) ?? []).includes(String(d.phase))) diffs.push(`phase ${d.phase} → ${phases}`);
      if (count !== d.participants) diffs.push(`participants ${d.participants} → ${count}`);
      if (!start?.startsWith(d.startDate)) diffs.push(`start ${d.startDate} → ${start}`);
      if (!ends.some((x) => x?.startsWith(d.estimatedCompletion)))
        diffs.push(`completion ${d.estimatedCompletion} → primary ${ends[0]}, study ${ends[1]}`);
      return diffs;
    });
  }
  for (const t of JSON.parse(read('src/data/therapies.json'))) {
    await check('therapy', t, (p, s) =>
      (s.overallStatus === 'COMPLETED') === (t.status === 'completed')
        ? []
        : [`status ${t.status} → ${s.overallStatus.toLowerCase()}`],
    );
  }
  return n;
});

await section('ClinicalTrials.gov: PKD studies updated since, not mentioned on the site', async () => {
  const q = new URLSearchParams({
    'query.cond': 'polycystic kidney',
    'filter.advanced': `AREA[LastUpdatePostDate]RANGE[${since},MAX]`,
    fields: 'NCTId,BriefTitle,OverallStatus,LeadSponsorName,Phase,StudyType,StudyFirstPostDate',
    pageSize: '200',
  });
  const { studies = [] } = await (await get(`${CT}?${q}`)).json();
  const fresh = studies.map((s) => s.protocolSection).filter((p) => !known.has(p.identificationModule.nctId));
  for (const p of fresh) {
    console.log(
      [
        p.identificationModule.nctId,
        p.statusModule.overallStatus,
        p.designModule?.phases?.join('/') || p.designModule?.studyType,
        p.sponsorCollaboratorsModule?.leadSponsor?.name,
        `first posted ${p.statusModule.studyFirstPostDateStruct?.date}`,
        p.identificationModule.briefTitle,
      ].join(' | '),
    );
  }
  return fresh.length;
});

await section('PubMed: PKD papers added since, DOI not on the site', async () => {
  const q = new URLSearchParams({
    db: 'pubmed',
    retmode: 'json',
    retmax: '300',
    term: 'polycystic kidney[tiab]',
    datetype: 'edat',
    mindate: since.replaceAll('-', '/'),
    maxdate: '3000',
  });
  const ids = (await (await get(`${EUTILS}/esearch.fcgi?${q}`)).json()).esearchresult.idlist;
  if (!ids.length) return 0;
  const { result } = await (await get(`${EUTILS}/esummary.fcgi?db=pubmed&retmode=json&id=${ids}`)).json();
  let n = 0;
  for (const id of ids) {
    const a = result[id];
    const doi = a.articleids?.find((x) => x.idtype === 'doi')?.value ?? '';
    if (doi && seen.includes(doi)) continue;
    if (/Case Reports|Erratum/.test(a.pubtype)) continue; // never site content
    n += 1;
    console.log(`${id} | ${a.source} | ${a.pubtype?.join(',')} | ${doi} | ${a.title}`);
  }
  return n;
});

await section('Santa Barbara Nutrients news feed since', async () => {
  const xml = await (await get('https://santabarbaranutrients.com/blogs/news.atom')).text();
  let n = 0;
  for (const e of xml.split('<entry>').slice(1)) {
    const date = e.match(/<published>([^<]+)/)?.[1]?.slice(0, 10);
    if (date < since) continue;
    n += 1;
    console.log(`${date} | ${e.match(/<title[^>]*>([^<]+)/)?.[1]} | ${e.match(/<link[^>]*href="([^"]+)"/)?.[1]}`);
  }
  return n;
});
