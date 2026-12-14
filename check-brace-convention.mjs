import fs from 'node:fs';
const dict = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const batch = JSON.parse(fs.readFileSync('muse-batches/pbatch-001.json', 'utf8'));
const out = JSON.parse(fs.readFileSync('muse-batches/pbatch-001.out.json', 'utf8'));
for (const idx of [1975, 2973, 2974, 2975, 2976]) {
  const i = batch.findIndex(b => b.index === idx);
  console.log('IDX', idx, 'SRC', JSON.stringify(batch[i].source));
  console.log('IDX', idx, 'TR ', JSON.stringify(out[i]));
  console.log('CTX', batch[i].contexts);
}
// Existing dict: sources containing {<digit>...} blocks with letters (display text inside braces)
let total = 0, innerTranslated = 0, innerKeptEnglish = 0;
const exT = [], exK = [];
for (const [s, v] of Object.entries(dict)) {
  const m = s.match(/\{(\d[^}]*)\}/);
  if (!m || !/[A-Za-z]{3,}/.test(m[1])) continue;
  total++;
  // crude: if translation brace block equals source brace block -> kept; else changed
  const mv = v.match(/\{(\d[^}]*)\}/);
  if (mv && mv[1] === m[1]) { innerKeptEnglish++; if (exK.length < 4) exK.push([s, v]); }
  else { innerTranslated++; if (exT.length < 4) exT.push([s, v]); }
}
console.log(JSON.stringify({ braceDisplayBlocksInDict: total, innerKeptIdentical: innerKeptEnglish, innerChanged: innerTranslated }));
console.log('KEPT examples:'); exK.forEach(([s, v]) => console.log('  S', JSON.stringify(s.slice(0, 140)), '\n  V', JSON.stringify(v.slice(0, 140))));
console.log('CHANGED examples:'); exT.forEach(([s, v]) => console.log('  S', JSON.stringify(s.slice(0, 140)), '\n  V', JSON.stringify(v.slice(0, 140))));
// Bare bracket containing placeholder+words, e.g. [{2} In Storage] — how does dict handle bare tokens with spaces?
const bareSpace = Object.entries(dict).filter(([s]) => /\[[^\]|]*\s[^\]]*\]/.test(s)).slice(0, 5);
console.log('BARE-WITH-SPACE examples in dict:');
bareSpace.forEach(([s, v]) => console.log('  S', JSON.stringify(s.slice(0, 140)), '\n  V', JSON.stringify(v.slice(0, 140))));
