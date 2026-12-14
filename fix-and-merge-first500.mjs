import fs from 'node:fs';

const rows = JSON.parse(fs.readFileSync('muse-translated-first500.json', 'utf8'));
const dictPath = '.cache/translations.pl.json';
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));

// How do existing dictionary CSD entries handle literal \n ?
let litSrc = 0, litBoth = 0, realTr = 0;
for (const [s, v] of Object.entries(dict)) {
  if (s.includes('\\n')) {
    litSrc++;
    if (v.includes('\\n')) litBoth++;
    if (v.includes('\n')) realTr++;
  }
}
console.log(JSON.stringify({ dictLiteralBackslashN_SOURCES: litSrc, ofWhichTranslationKeepsLiteral: litBoth, translationHasRealLF: realTr }));

// Fix entries where source uses literal \n but translation has real newlines.
let fixed = 0;
for (const r of rows) {
  if (r.source.includes('\\n') && !r.translation.includes('\\n')) {
    const before = r.translation;
    r.translation = r.translation.replace(/\r\n|\n|\r/g, '\\n');
    if (before !== r.translation) { fixed++; console.log('fixed literal-nl idx', r.index); }
  }
}

function matches(s, re) { return [...s.matchAll(re)].map(m => m[0]).sort(); }
function bracketTokens(s) {
  return [...s.matchAll(/\[([^\]\n]+)\]/g)].map(m => {
    const t = m[1];
    return t.includes('|') ? `link:${t.split('|', 1)[0]}` : `bare:${t}`;
  }).sort();
}
function nlCount(s) {
  // count real newlines AND literal \n sequences as line breaks
  const real = (s.match(/\r\n|\n|\r/g) || []).length;
  const lit = (s.match(/\\n/g) || []).length;
  return real + lit;
}
const issues = [];
for (const r of rows) {
  for (const [label, re] of [['placeholder', /\{\d+[^}]*\}|%[A-Za-z0-9_]+%/g], ['tag', /<[^>]*>/g]]) {
    const a = matches(r.source, re), b = matches(r.translation, re);
    if (JSON.stringify(a) !== JSON.stringify(b)) issues.push({ index: r.index, label, source: a, translation: b });
  }
  const a = bracketTokens(r.source), b = bracketTokens(r.translation);
  if (JSON.stringify(a) !== JSON.stringify(b)) issues.push({ index: r.index, label: 'bracket-markup', source: a, translation: b });
  if (nlCount(r.source) !== nlCount(r.translation)) issues.push({ index: r.index, label: 'newlines', src: nlCount(r.source), tr: nlCount(r.translation) });
}
console.log('QA issues:', issues.length, JSON.stringify(issues.slice(0, 5)));

// Always save corrected rows + QA.
fs.writeFileSync('muse-translated-first500.json', JSON.stringify(rows, null, 2));
fs.writeFileSync('muse-first500-qa.json', JSON.stringify({
  count: rows.length,
  unchanged: rows.filter(r => r.source === r.translation).length,
  issues,
}, null, 2));

if (issues.length) { console.log('NOT merging into dict due to QA issues.'); process.exit(2); }

// Backup then merge.
const backup = '.cache/translations.pl.json.bak-before-muse500-2026-12-14';
if (!fs.existsSync(backup)) fs.copyFileSync(dictPath, backup);
let added = 0, overwritten = 0, same = 0;
for (const r of rows) {
  if (dict[r.source] === r.translation) same++;
  else if (r.source in dict) { dict[r.source] = r.translation; overwritten++; }
  else { dict[r.source] = r.translation; added++; }
}
fs.writeFileSync(dictPath, JSON.stringify(dict));
console.log(JSON.stringify({ merged: rows.length, added, overwritten, same, dictEntries: Object.keys(dict).length, backup }));
