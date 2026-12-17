import fs from 'node:fs';
const fresh = JSON.parse(fs.readFileSync('current-build-missing.json', 'utf8'));
const prev = JSON.parse(fs.readFileSync('current-build-missing-2026-12-15.json', 'utf8'));
const cleaned = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const excluded = new Set(JSON.parse(fs.readFileSync('muse-priority-excluded.json', 'utf8')).map(e => e.source));
const prevSet = new Set(prev.map(r => r.source));
const freshSet = new Set(fresh.map(r => r.source));
const added = fresh.filter(r => !prevSet.has(r.source));
const removed = prev.filter(r => !freshSet.has(r.source));
function genericExclude(s) {
  if (!s.trim()) return 'whitespace';
  if (/^\[DNT/i.test(s) || s.startsWith('(DNT)')) return 'dnt';
  if (!/[A-Za-z]{2,}/.test(s)) return 'markup/numbers';
  if (/^[A-Za-z][A-Za-z0-9_]*$/.test(s)) return 'single-token-identifier';
  return null;
}
const toTranslate = [], generic = [], known = [];
for (const r of added) {
  const g = genericExclude(r.source);
  if (g) generic.push({ ...r, genericReason: g });
  else if (excluded.has(r.source) || cleaned[r.source] === r.source) known.push(r);
  else toTranslate.push(r);
}
console.log(JSON.stringify({ freshMissing: fresh.length, prevMissing: prev.length, added: added.length, removed: removed.length, addedGenericExclude: generic.length, addedKnownExcludedOrKept: known.length, addedToTranslate: toTranslate.length }));
console.log('\n--- TO TRANSLATE (new real strings) ---');
for (const r of toTranslate) console.log(JSON.stringify(r.source.slice(0, 200)), 'ctx=', r.contexts[0]);
console.log('\n--- GENERIC (identifiers/dnt/markup) sample ---');
for (const r of generic.slice(0, 15)) console.log(r.genericReason, JSON.stringify(r.source.slice(0, 120)), 'ctx=', r.contexts[0]);
console.log('\n--- KNOWN sample ---');
for (const r of known.slice(0, 10)) console.log(JSON.stringify(r.source.slice(0, 120)), 'ctx=', r.contexts[0]);
console.log('\n--- REMOVED sample ---');
for (const r of removed.slice(0, 15)) console.log(JSON.stringify(r.source.slice(0, 140)), 'ctx=', r.contexts[0]);
fs.writeFileSync('update-2026-12-17-added-to-translate.json', JSON.stringify(toTranslate, null, 2));
fs.writeFileSync('update-2026-12-17-added-generic.json', JSON.stringify(generic, null, 2));
console.log('\nwrote update-2026-12-17-added-to-translate.json');
