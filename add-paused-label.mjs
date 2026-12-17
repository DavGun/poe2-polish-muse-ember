import fs from 'node:fs';
import { cacheEntryHealthy } from './src/translate.mjs';
const dictPath = '.cache/translations.pl.json';
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
const backup = '.cache/translations.pl.json.bak-before-paused-2026-12-17';
if (!fs.existsSync(backup)) fs.copyFileSync(dictPath, backup);
if (!cacheEntryHealthy('Paused', 'Pauza')) { console.log('UNHEALTHY'); process.exit(1); }
dict['Paused'] = 'Pauza';
fs.writeFileSync(dictPath, JSON.stringify(dict));
console.log('ADDED Paused -> Pauza; entries:', Object.keys(dict).length);
