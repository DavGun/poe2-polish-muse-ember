import fs from 'node:fs';
const fresh = JSON.parse(fs.readFileSync('current-build-missing.json', 'utf8'));
const prev9931 = new Set(JSON.parse(fs.readFileSync('current-build-missing-after-brace-2026-12-14.json', 'utf8')).map(r => r.source));
const generic = JSON.parse(fs.readFileSync('update-2026-12-17-added-generic.json', 'utf8'));
const genericSet = new Set(generic.map(r => r.source));
const cleaned = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const unexpected = [];
let inPrev = 0, inGeneric = 0;
for (const r of fresh) {
  if (prev9931.has(r.source)) inPrev++;
  else if (genericSet.has(r.source)) inGeneric++;
  else unexpected.push(r);
}
console.log(JSON.stringify({ totalMissing: fresh.length, inPreviousIntentionalSet: inPrev, inNewGenericSet: inGeneric, unexpected: unexpected.length }));
for (const r of unexpected.slice(0, 20)) console.log('UNEXPECTED', JSON.stringify(r.source.slice(0, 150)), 'ctx=', r.contexts[0], 'dictHas=', r.source in cleaned ? JSON.stringify(cleaned[r.source]).slice(0, 60) : 'no');
console.log('generic-not-paused remaining:', [...genericSet].filter(s => fresh.some(r => r.source === s)).length);
