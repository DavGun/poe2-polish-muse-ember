import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
for (const term of ['Glory', 'Defiler', 'Affinity', 'Eviscerate', 'Liberator', 'Festering Wound', 'Supply Chest', 'Supplies', 'Castle', 'Siege', 'Tempest', 'map owner', 'Paused']) {
  const hits = Object.entries(d).filter(([k]) => k.includes(term));
  console.log(`\nTERM ${term}: ${hits.length}`);
  hits.slice(0, 4).forEach(([k, v]) => console.log(' ', JSON.stringify(k.slice(0, 90)), '->', JSON.stringify(v.slice(0, 90))));
}
// Prepare two batches of 39 from to-translate list
const list = JSON.parse(fs.readFileSync('update-2026-12-17-added-to-translate.json', 'utf8'));
const withIdx = list.map((r, i) => ({ index: i, source: r.source, contexts: r.contexts, tier: 7 }));
const half = Math.ceil(withIdx.length / 2);
fs.writeFileSync('update-2026-12-17-batch-a.json', JSON.stringify(withIdx.slice(0, half), null, 2));
fs.writeFileSync('update-2026-12-17-batch-b.json', JSON.stringify(withIdx.slice(half), null, 2));
console.log(JSON.stringify({ total: withIdx.length, batchA: half, batchB: withIdx.length - half }));
