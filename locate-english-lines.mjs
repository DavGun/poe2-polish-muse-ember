import fs from 'node:fs';
import path from 'node:path';
function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}
const needles = ['metre cone', 'fragments per shot', 'shatter on impact'];
for (const root of ['out/source-en', 'out/staging']) {
  const files = walk(root);
  console.log(`\nROOT ${root}: ${files.length} files`);
  for (const n of needles) {
    const hits = [];
    for (const f of files) {
      const buf = fs.readFileSync(f);
      const t16 = buf.toString('utf16le');
      const t8 = buf.toString('utf8');
      if (t16.includes(n) || t8.includes(n)) hits.push(path.relative(root, f));
    }
    console.log(` "${n}": ${hits.length} files`, hits.slice(0, 6).join(', '));
  }
}
// declension forms of śrub* in dict PL (bolt-context only counted by caller later)
const dict = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const forms = {};
for (const [k, v] of Object.entries(dict)) {
  if (!/bolt/i.test(k)) continue;
  for (const m of v.matchAll(/śrub\w*/gi)) forms[m[0]] = (forms[m[0]] || 0) + 1;
}
console.log('\nśrub* forms in bolt-context PL:', JSON.stringify(forms));
const fragForms = {};
for (const [, v] of Object.entries(dict)) for (const m of v.matchAll(/fragmentuj\w*/gi)) fragForms[m[0]] = (fragForms[m[0]] || 0) + 1;
console.log('fragmentuj* forms in PL:', JSON.stringify(fragForms));
