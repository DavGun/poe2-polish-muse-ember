import fs from 'node:fs';
import { cacheEntryHealthy } from './src/translate.mjs';
const dictPath = '.cache/translations.pl.json';
const cleaned = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
const fullBackup = JSON.parse(fs.readFileSync('.cache/translations.pl.json.bak-final-2026-12-14', 'utf8'));
const backup = '.cache/translations.pl.json.bak-before-brace-restore-2026-12-14';
if (!fs.existsSync(backup)) fs.copyFileSync(dictPath, backup);
let restored = 0; const failed = [];
for (const [k, v] of Object.entries(fullBackup)) {
  if (k in cleaned) continue;
  if (cacheEntryHealthy(k, v)) { cleaned[k] = v; restored++; }
  else failed.push(k);
}
fs.writeFileSync(dictPath, JSON.stringify(cleaned));
console.log(JSON.stringify({ restored, stillUnhealthy: failed.length, dictEntries: Object.keys(cleaned).length }));
failed.slice(0, 5).forEach(k => console.log('STILL-UNHEALTHY', JSON.stringify(k.slice(0, 110))));
