import fs from 'node:fs';
import { cacheEntryHealthy } from './src/translate.mjs';

const dictPath = '.cache/translations.pl.json';
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
const backup = '.cache/translations.pl.json.bak-before-tooltip-fixes-2026-12-17';
if (!fs.existsSync(backup)) fs.copyFileSync(dictPath, backup);

const boltForms = {
  'śruby': 'bełty', 'śruba': 'bełt', 'śrubę': 'bełt', 'śrubie': 'bełcie',
  'śrubach': 'bełtach', 'śrubami': 'bełtami', 'śrub': 'bełtów', 'śrubą': 'bełtem', 'śrubie': 'bełcie',
};
function capLike(orig, repl) {
  return orig[0] === orig[0].toUpperCase() && orig[0] !== orig[0].toLowerCase()
    ? repl[0].toUpperCase() + repl.slice(1) : repl;
}
function replaceTokens(text, mapFn) {
  return text.split(/([^\p{L}]+)/u).map(part => {
    if (/^[^\p{L}]+$/u.test(part) || !part) return part;
    return mapFn(part);
  }).join('');
}

let boltFixes = 0, magFixes = 0, fragFixes = 0;
const otherSruba = [];
const applied = [];
for (const [src, pl] of Object.entries(dict)) {
  let out = pl;
  if (/bolt/i.test(src)) {
    out = replaceTokens(out, (tok) => {
      const repl = boltForms[tok.toLowerCase()];
      return repl ? capLike(tok, repl) : tok;
    });
  } else if (/śrub/i.test(pl)) {
    otherSruba.push([src, pl]);
  }
  const magNew = out.replace(/\[BuffMagnitude\|Magnitudo\]/g, '[BuffMagnitude|Wielkość]');
  if (magNew !== out) magFixes++;
  out = magNew;
  const fragNew = replaceTokens(out, (tok) =>
    /^fragmentuj/i.test(tok) ? capLike(tok, 'rozpadają się') : tok);
  if (fragNew !== out) fragFixes++;
  out = fragNew;
  if (out !== pl) {
    if (!cacheEntryHealthy(src, out)) { console.log('UNHEALTHY SKIP', JSON.stringify(src.slice(0, 80))); continue; }
    if (/bolt/i.test(src) && /śrub/i.test(pl)) boltFixes++;
    dict[src] = out;
    applied.push(src);
  }
}
fs.writeFileSync(dictPath, JSON.stringify(dict));
console.log(JSON.stringify({ boltContextEntriesFixed: boltFixes, magnitudoEntriesFixed: magFixes, fragmentEntriesFixed: fragFixes, totalChanged: applied.length, dictEntries: Object.keys(dict).length }));
console.log('other-context śrub* entries left untouched:', otherSruba.length);
otherSruba.forEach(([k, v]) => console.log(' EN', JSON.stringify(k.slice(0, 110)), '\n PL', JSON.stringify(v.slice(0, 110))));
