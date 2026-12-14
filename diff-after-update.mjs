import fs from 'node:fs';
const fresh = JSON.parse(fs.readFileSync('current-build-missing.json', 'utf8'));
const prev = JSON.parse(fs.readFileSync('current-build-missing-after-brace-2026-12-14.json', 'utf8'));
const cleaned = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const excluded = new Set(JSON.parse(fs.readFileSync('muse-priority-excluded.json', 'utf8')).map(e => e.source));
const prevSet = new Set(prev.map(r => r.source));
const freshSet = new Set(fresh.map(r => r.source));
const added = fresh.filter(r => !prevSet.has(r.source));
const removed = prev.filter(r => !freshSet.has(r.source));
console.log(JSON.stringify({ freshMissing: fresh.length, prevMissing: prev.length, addedSincePrevScan: added.length, removedSincePrevScan: removed.length }));
console.log('\n--- ADDED (new missing after update) ---');
for (const r of added) {
  const cat = excluded.has(r.source) ? 'old-excluded' : (cleaned[r.source] === r.source ? 'kept-english' : 'NEW-UNCLASSIFIED');
  console.log(`[${cat}] ${JSON.stringify(r.source.slice(0, 160))} ctx=${r.contexts[0]}`);
}
console.log('\n--- REMOVED (were missing, now gone/translated) sample ---');
for (const r of removed.slice(0, 20)) console.log(JSON.stringify(r.source.slice(0, 140)), 'ctx=', r.contexts[0]);
fs.writeFileSync('update-added-missing.json', JSON.stringify(added, null, 2));
console.log('\nwrote update-added-missing.json');
