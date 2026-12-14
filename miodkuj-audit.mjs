import fs from 'node:fs';
import path from 'node:path';

// Load all our merged Muse translations (102 batches)
const progress = JSON.parse(fs.readFileSync('muse-progress.json', 'utf8'));
let rows = [];
for (const p of progress) {
  const merged = JSON.parse(fs.readFileSync(`muse-batches/${p.batch}.merged.json`, 'utf8'));
  rows.push(...merged);
}
console.log('merged rows scanned:', rows.length);

const markers = {
  officialese: [/w celu\b/i, /należy\b/i, /\bdokonać\b/i, /niniejsz/i, /w ramach\b/i, /w zakresie\b/i, /z uwagi na\b/i, /w dniu dzisiejszym/i],
  inflatedAdjectives: [/kluczow/i, /fundamentaln/i, /kompleksow/i, /przełomow/i, /holistyczn/i, /innowacyjn/i],
  throatClearing: [/warto zauważyć/i, /należy podkreślić/i, /co istotne/i, /jak widać/i, /innymi słowy/i],
  formulaic: [/nie tylko\b[^.]*ale także/i, /zarówno\b[^.]*jak i\b/i],
  calqueHelpers: [/jest to\b/i, /\bpoprzez\b/i, /stanowi\b/i],
};
function stripLinks(s) { return s.replace(/\[[^\]]*\]/g, ' '); }
for (const [group, res] of Object.entries(markers)) {
  let count = 0; const examples = [];
  for (const r of rows) {
    const t = stripLinks(r.translation);
    if (res.some(re => re.test(t))) { count++; if (examples.length < 3) examples.push([r.source, r.translation]); }
  }
  console.log(`\nMARKER ${group}: ${count} entries`);
  examples.forEach(([s, t]) => console.log(`  EN ${JSON.stringify(s.slice(0, 110))} -> PL ${JSON.stringify(t.slice(0, 110))}`));
}

// Mechanical checks
const typo = rows.filter(r => /\bFlasza\b/.test(r.translation));
console.log('\nTYPO "Flasza" in our merged:', typo.length);
const doubleWord = rows.filter(r => /\b([\p{L}]{3,})\s+\1\b/iu.test(stripLinks(r.translation)));
console.log('DOUBLE-WORD repeats:', doubleWord.length);
doubleWord.slice(0, 5).forEach(r => console.log('  ', JSON.stringify(r.translation.slice(0, 120))));
// English residue outside link keys/tags
const engResidue = rows.filter(r => /\b(the|and you|your|with this)\b/i.test(stripLinks(r.translation).replace(/<[^>]*>/g, ' ')));
console.log('ENGLISH-RESIDUE candidates:', engResidue.length);
engResidue.slice(0, 5).forEach(r => console.log('  EN', JSON.stringify(r.source.slice(0, 90)), '-> PL', JSON.stringify(r.translation.slice(0, 90))));

// Deterministic sample for manual reading: every 3000th row + tier-group samples
console.log('\nSAMPLE (every ~3000th merged row):');
rows.filter((_, i) => i % 3000 === 0).slice(0, 10).forEach(r =>
  console.log(` [T${r.tier}] EN ${JSON.stringify(r.source.slice(0, 110))} -> PL ${JSON.stringify(r.translation.slice(0, 110))}`));
