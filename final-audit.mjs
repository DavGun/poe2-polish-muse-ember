import fs from 'node:fs';
const work = JSON.parse(fs.readFileSync('muse-priority-worklist.json', 'utf8'));
const excluded = JSON.parse(fs.readFileSync('muse-priority-excluded.json', 'utf8'));
const first500 = JSON.parse(fs.readFileSync('muse-translated-first500.json', 'utf8'));
const progress = JSON.parse(fs.readFileSync('muse-progress.json', 'utf8'));
const dict = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));

const mergedIndices = new Set();
let mergedCount = 0, mergedUnchanged = 0;
for (const p of progress) {
  mergedCount += p.count; mergedUnchanged += p.unchanged;
  const rows = JSON.parse(fs.readFileSync(`muse-batches/${p.batch}.merged.json`, 'utf8'));
  for (const r of rows) mergedIndices.add(r.index);
}
const workNotMerged = work.filter(w => !mergedIndices.has(w.index));
const workPolish = work.filter(w => dict[w.source] && dict[w.source] !== w.source);
const workKeptEnglish = work.filter(w => !dict[w.source] || dict[w.source] === w.source);
const byTier = {};
for (const w of work) {
  byTier[w.tier] ??= { total: 0, polish: 0, keptEnglish: 0 };
  byTier[w.tier].total++;
  if (dict[w.source] && dict[w.source] !== w.source) byTier[w.tier].polish++;
  else byTier[w.tier].keptEnglish++;
}
console.log(JSON.stringify({
  dictEntries: Object.keys(dict).length,
  progressBatches: progress.length,
  mergedEntries: mergedCount,
  mergedUnchangedTotal: mergedUnchanged,
  worklistTotal: work.length,
  workNotInMergedBatches: workNotMerged.length,
  workWithPolish: workPolish.length,
  workKeptEnglishNamesOrIdents: workKeptEnglish.length,
  byTier,
  excludedIntentional: excluded.length,
  first500FromCodex: first500.length,
  accountingCheck: first500.length + excluded.length + work.length,
}, null, 2));
