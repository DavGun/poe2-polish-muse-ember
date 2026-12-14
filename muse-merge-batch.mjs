// Usage: node muse-merge-batch.mjs muse-batches/pbatch-001.json muse-batches/pbatch-001.out.json
import fs from 'node:fs';
import path from 'node:path';

const [batchFile, outFile] = process.argv.slice(2);
if (!batchFile || !outFile) { console.error('usage: muse-merge-batch.mjs <batch.json> <translations.out.json>'); process.exit(1); }

const batch = JSON.parse(fs.readFileSync(batchFile, 'utf8'));
const translations = JSON.parse(fs.readFileSync(outFile, 'utf8'));
if (!Array.isArray(translations) || translations.length !== batch.length || translations.some(v => typeof v !== 'string')) {
  console.error(JSON.stringify({ error: 'bad output length/type', expected: batch.length, got: Array.isArray(translations) ? translations.length : typeof translations }));
  process.exit(1);
}

function matches(s, re) { return [...s.matchAll(re)].map(m => m[0]).sort(); }
function bracketTokens(s) {
  // [Key|Display]: key must be identical. Bare [Key] (single token, no spaces,
  // no placeholders) is a glossary key and must be identical. Bare brackets
  // containing spaces/placeholders (e.g. "[{2} In Storage]") are DISPLAY text
  // and may be translated inside the brackets.
  return [...s.matchAll(/\[([^\]\n]+)\]/g)].map(m => {
    const t = m[1];
    if (t.includes('|')) return `link:${t.split('|', 1)[0]}`;
    if (/[\s{]/.test(t)) return 'bare-display';
    return `bare:${t}`;
  }).sort();
}
function nlCount(s) {
  return ((s.match(/\r\n|\n|\r/g) || []).length) + ((s.match(/\\n/g) || []).length);
}

const rows = batch.map((b, i) => ({ ...b, translation: translations[i] }));
const issues = [];
for (const r of rows) {
  // True placeholders only: {N} / {N:format} with no spaces (display blocks like
  // "{12% increased Damage}" contain translatable text and are not placeholders).
  for (const [label, re] of [['placeholder', /\{\d+(?::[^}\s]*)?\}|%[A-Za-z0-9_]+%/g], ['tag', /<[^>]*>/g]]) {
    const a = matches(r.source, re), bb = matches(r.translation, re);
    if (JSON.stringify(a) !== JSON.stringify(bb)) issues.push({ index: r.index, label, source: a, translation: bb });
  }
  const a = bracketTokens(r.source), bb = bracketTokens(r.translation);
  if (JSON.stringify(a) !== JSON.stringify(bb)) issues.push({ index: r.index, label: 'bracket-markup', source: a, translation: bb });
  if (nlCount(r.source) !== nlCount(r.translation)) issues.push({ index: r.index, label: 'newlines', src: nlCount(r.source), tr: nlCount(r.translation) });
  if ((r.source.match(/\{/g) || []).length !== (r.translation.match(/\{/g) || []).length ||
      (r.source.match(/\}/g) || []).length !== (r.translation.match(/\}/g) || []).length)
    issues.push({ index: r.index, label: 'brace-count' });
  // Edge whitespace (leading/trailing) is structural in PoE strings.
  const lead = s => (s.match(/^\s*/) || [''])[0], trail = s => (s.match(/\s*$/) || [''])[0];
  if (r.source.trim() && (lead(r.source) !== lead(r.translation) || trail(r.source) !== trail(r.translation)))
    issues.push({ index: r.index, label: 'edge-whitespace', source: JSON.stringify(lead(r.source) + '|' + trail(r.source)), translation: JSON.stringify(lead(r.translation) + '|' + trail(r.translation)) });
}

const base = path.basename(batchFile).replace(/\.json$/, '');
const qaPath = outFile.replace(/\.out\.json$/, '.qa.json');
const unchanged = rows.filter(r => r.source === r.translation).length;
fs.writeFileSync(qaPath, JSON.stringify({ batch: base, count: rows.length, unchanged, issues }, null, 2));

if (issues.length) {
  console.log(JSON.stringify({ batch: base, status: 'QA-FAILED-NOT-MERGED', count: rows.length, unchanged, issueCount: issues.length, firstIssues: issues.slice(0, 6), qa: qaPath }));
  process.exit(2);
}

const dictPath = '.cache/translations.pl.json';
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
const backup = `.cache/translations.pl.json.bak-before-${base}-2026-12-14`;
if (!fs.existsSync(backup)) fs.copyFileSync(dictPath, backup);
let added = 0, overwritten = 0, same = 0;
for (const r of rows) {
  if (dict[r.source] === r.translation) same++;
  else if (r.source in dict) { dict[r.source] = r.translation; overwritten++; }
  else { dict[r.source] = r.translation; added++; }
}
fs.writeFileSync(dictPath, JSON.stringify(dict));

const mergedPath = outFile.replace(/\.out\.json$/, '.merged.json');
fs.writeFileSync(mergedPath, JSON.stringify(rows, null, 2));

let progress = [];
try { progress = JSON.parse(fs.readFileSync('muse-progress.json', 'utf8')); } catch {}
progress = progress.filter(p => p.batch !== base);
progress.push({ batch: base, file: batchFile, count: rows.length, unchanged, added, overwritten, same, mergedAt: new Date().toISOString() });
fs.writeFileSync('muse-progress.json', JSON.stringify(progress, null, 2));

console.log(JSON.stringify({ batch: base, status: 'MERGED', count: rows.length, unchanged, added, overwritten, same, dictEntries: Object.keys(dict).length, merged: mergedPath }));
