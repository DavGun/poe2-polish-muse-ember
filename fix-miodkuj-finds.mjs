import fs from 'node:fs';
import { cacheEntryHealthy } from './src/translate.mjs';
const dictPath = '.cache/translations.pl.json';
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
const backup = '.cache/translations.pl.json.bak-before-miodkuj-fix-2026-12-14';
if (!fs.existsSync(backup)) fs.copyFileSync(dictPath, backup);
const src = 'Perform a series of three extended slashes that open wounds in your target. [Bleeding] targets [Hit] have their [Bleeding] [Rupture|Ruptured], causing the [Bleeding] damage to be dealt more quickly. The [FinalStrike|Final Strike] has a longer range, [Rupture|Ruptures] more [Bleeding], and is performed immediately if you use this Skill from [ReadyStance|Ready Stance]. [Hit|Hitting] a [Bleeding] target causes its blood to erupt in an explosion of gore.';
const old = dict[src];
if (!old) { console.log('KEY NOT FOUND in cleaned dict'); process.exit(1); }
const fixed = old.replace('otwierają rany w celu.', 'otwierają rany w twoim celu.');
if (fixed === old) { console.log('PATTERN NOT FOUND in:', JSON.stringify(old.slice(0, 200))); process.exit(1); }
if (!cacheEntryHealthy(src, fixed)) { console.log('UNHEALTHY'); process.exit(1); }
dict[src] = fixed;
fs.writeFileSync(dictPath, JSON.stringify(dict));
console.log('FIXED:', JSON.stringify(old.slice(0, 120)), '=>', JSON.stringify(fixed.slice(0, 120)));
console.log('backup:', backup);
