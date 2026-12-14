import fs from 'node:fs';
import { cacheEntryHealthy } from './src/translate.mjs';
const dictPath = '.cache/translations.pl.json';
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
const backup = '.cache/translations.pl.json.bak-before-update-strings-2026-12-15';
if (!fs.existsSync(backup)) fs.copyFileSync(dictPath, backup);
const adds = {
  '[Poison] has 2% more [BuffEffect|Effect] on targets per Festering Wound they have. Targets can have up to 20 Festering Wounds, each of which lasts for 8 seconds by default.':
    '[Poison] ma o 2% większy [BuffEffect|Efekt] na celach za każdą posiadaną Ropiejącą Ranę. Cele mogą mieć do 20 Ropiejących Ran, z których każda domyślnie trwa 8 sekund.',
  'Only the map owner can start the battle':
    'Tylko właściciel mapy może rozpocząć walkę',
};
for (const [src, pl] of Object.entries(adds)) {
  if (!cacheEntryHealthy(src, pl)) { console.log('UNHEALTHY - NOT APPLIED', JSON.stringify(src)); process.exit(1); }
  dict[src] = pl;
  console.log('ADDED', JSON.stringify(src.slice(0, 80)), '->', JSON.stringify(pl.slice(0, 80)));
}
fs.writeFileSync(dictPath, JSON.stringify(dict));
fs.writeFileSync('translations-update-2026-12-15.json', JSON.stringify(adds, null, 2));
console.log(JSON.stringify({ dictEntries: Object.keys(dict).length, backup, addendum: 'translations-update-2026-12-15.json' }));
