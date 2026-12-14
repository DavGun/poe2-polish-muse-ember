import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const hits = Object.entries(d).filter(([k]) => /Flask/.test(k));
console.log('keys with Flask:', hits.length);
let kolba = 0, flaszka = 0, other = 0;
for (const [, v] of hits) { if (/Kolb/.test(v)) kolba++; else if (/Flaszk/.test(v)) flaszka++; else other++; }
console.log({ kolba, flaszka, other });
hits.slice(0, 15).forEach(([k, v]) => console.log(JSON.stringify(k.slice(0, 80)), '->', JSON.stringify(v.slice(0, 80))));
console.log('--- standalone & salvage ---');
const keys = ['Flask', 'Well', 'Raise Zombie', 'Play', 'Salvage Bench', 'Salvage Bench Unlocked', 'Salvage Bench Unlock',
  'Exit Salvage Bench', "Forgemaster's Salvage Bench", 'This quest will unlock use of the Salvage Bench.',
  'Colossal Hatchling Salvage Bench',
  'Contains the Colossal Snake Egg Stash Skin, Colossal Hatchling Well and Colossal Hatchling Salvage Bench.'];
for (const k of keys) console.log(JSON.stringify(k), '->', JSON.stringify(d[k] ?? '(brak)'));
const game = process.env.POE2_DIR;
console.log('POE2_DIR env:', game || '(unset)');
