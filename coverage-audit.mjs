import fs from 'node:fs';
const fresh = JSON.parse(fs.readFileSync('current-build-missing.json', 'utf8'));
const cleaned = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const fullBackup = JSON.parse(fs.readFileSync('.cache/translations.pl.json.bak-final-2026-12-14', 'utf8'));
const excluded = new Set(JSON.parse(fs.readFileSync('muse-priority-excluded.json', 'utf8')).map(e => e.source));
const work = JSON.parse(fs.readFileSync('muse-priority-worklist.json', 'utf8'));
const workSet = new Set(work.map(w => w.source));
const first500 = JSON.parse(fs.readFileSync('muse-translated-first500.json', 'utf8'));
const first500Set = new Set(first500.map(r => r.source));
const braceAddendum = JSON.parse(fs.readFileSync('poe2-polish-brace-addendum.json', 'utf8'));

const cats = { intentionalExcluded: [], keptEnglishMerged: [], braceDroppedOurs: [], braceDroppedBase: [], filmFixedPresentPolish: [], trueMissing: [] };
for (const r of fresh) {
  const s = r.source;
  if (excluded.has(s)) { cats.intentionalExcluded.push(s); continue; }
  if (s in braceAddendum) { cats.braceDroppedOurs.push(s); continue; }
  if (s in fullBackup && fullBackup[s] !== s && !(s in cleaned)) { cats.braceDroppedBase.push(s); continue; }
  if ((s in cleaned && cleaned[s] === s) || (workSet.has(s) && cleaned[s] === s) || first500Set.has(s)) { cats.keptEnglishMerged.push(s); continue; }
  cats.trueMissing.push(s);
}
const totalTranslatable = 141840; // from build/scan on current build
console.log(JSON.stringify({
  freshMissingUnique: fresh.length,
  totalTranslatableUnique: totalTranslatable,
  withPolishInCleanedDict: totalTranslatable - fresh.length,
  pctPolish: (((totalTranslatable - fresh.length) / totalTranslatable) * 100).toFixed(2) + '%',
  intentionalExcludedIdentifiersDNT: cats.intentionalExcluded.length,
  keptEnglishNamesMerged: cats.keptEnglishMerged.length,
  braceDroppedOurs: cats.braceDroppedOurs.length,
  braceDroppedJuneBase: cats.braceDroppedBase.length,
  trueMissingUnexplained: cats.trueMissing.length,
}, null, 2));
console.log('TRUE-MISSING samples:', cats.trueMissing.slice(0, 10).map(s => JSON.stringify(s.slice(0, 100))));
console.log('KEPT-ENGLISH samples:', cats.keptEnglishMerged.slice(0, 10).map(s => JSON.stringify(s.slice(0, 100))));
