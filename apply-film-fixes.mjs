import fs from 'node:fs';
import { cacheEntryHealthy } from './src/translate.mjs';

const dictPath = '.cache/translations.pl.json';
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
const backup = '.cache/translations.pl.json.bak-before-film-fixes-2026-12-14';
if (!fs.existsSync(backup)) fs.copyFileSync(dictPath, backup);

const fixes = {
  'Well': 'Studnia',
  'Raise Zombie': 'Ożywienie Zombie',
  'Play': 'Graj',
  'Flask': 'Flaszka',
  'Salvage Bench': 'Stół Rozbiórkowy',
  'Salvage Bench Unlocked': 'Odblokowano Stół Rozbiórkowy',
  'Salvage Bench Unlock': 'Odblokowanie Stołu Rozbiórkowego',
  'Exit Salvage Bench': 'Wyjdź ze Stołu Rozbiórkowego',
  "Forgemaster's Salvage Bench": 'Stół Rozbiórkowy Mistrza Kuźni',
  'This quest will unlock use of the Salvage Bench.': 'To zadanie odblokuje korzystanie ze Stołu Rozbiórkowego.',
  'Colossal Hatchling Salvage Bench': 'Stół Rozbiórkowy Kolosalnego Pisklęcia',
  'Contains the Colossal Snake Egg Stash Skin, Colossal Hatchling Well and Colossal Hatchling Salvage Bench.':
    'Zawiera skórkę skrytki Kolosalne Jajo Węża, Studnię Kolosalnego Pisklęcia oraz Stół Rozbiórkowy Kolosalnego Pisklęcia.',
};

for (const [src, pl] of Object.entries(fixes)) {
  if (!(src in dict)) { console.log('MISSING KEY', JSON.stringify(src)); continue; }
  if (!cacheEntryHealthy(src, pl)) { console.log('UNHEALTHY - NOT APPLIED', JSON.stringify(src), '->', JSON.stringify(pl)); continue; }
  const old = dict[src];
  dict[src] = pl;
  console.log('FIX', JSON.stringify(src), ':', JSON.stringify(old), '=>', JSON.stringify(pl));
}
fs.writeFileSync(dictPath, JSON.stringify(dict));
console.log(JSON.stringify({ dictEntries: Object.keys(dict).length, backup }));
