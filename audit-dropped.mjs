import fs from 'node:fs';
const before = JSON.parse(fs.readFileSync('.cache/translations.pl.json.bak-final-2026-12-14', 'utf8'));
const after = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const dropped = Object.keys(before).filter(k => !(k in after));
const work = JSON.parse(fs.readFileSync('muse-priority-worklist.json', 'utf8'));
const first500 = JSON.parse(fs.readFileSync('muse-translated-first500.json', 'utf8'));
const ours = new Set([...work.map(w => w.source), ...first500.map(r => r.source)]);
const droppedOurs = dropped.filter(k => ours.has(k));
const droppedBase = dropped.filter(k => !ours.has(k));
console.log(JSON.stringify({ before: Object.keys(before).length, after: Object.keys(after).length, droppedTotal: dropped.length, droppedFromOurNewEntries: droppedOurs.length, droppedFromJuneBase: droppedBase.length }));
for (const k of droppedOurs.slice(0, 8)) console.log('OURS-DROPPED', JSON.stringify(k.slice(0, 150)), '->', JSON.stringify(before[k].slice(0, 150)));
for (const k of droppedBase.slice(0, 5)) console.log('BASE-DROPPED', JSON.stringify(k.slice(0, 150)), '->', JSON.stringify(before[k].slice(0, 150)));
// How many of dropped are actually present in current build sources (would matter for staging)?
const missing = JSON.parse(fs.readFileSync('current-build-missing.json', 'utf8'));
const missingSet = new Set(missing.map(m => m.source));
console.log(JSON.stringify({
  droppedPresentInCurrentBuildMissing: dropped.filter(k => missingSet.has(k)).length,
  droppedOursPresentInCurrentBuildMissing: droppedOurs.filter(k => missingSet.has(k)).length,
}));
