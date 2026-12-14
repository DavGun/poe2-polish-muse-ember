import fs from 'node:fs';
const batchFile = 'muse-batches/pbatch-027.json';
const outFile = 'muse-batches/pbatch-027.out.json';
const batch = JSON.parse(fs.readFileSync(batchFile, 'utf8'));
const out = JSON.parse(fs.readFileSync(outFile, 'utf8'));
const bak = outFile + '.bak-before-supervisor-fixes';
if (!fs.existsSync(bak)) fs.copyFileSync(outFile, bak);
const fixes = { 30914: 'Jesteś niewrażliwy na [Bleeding]' };
for (const [idxStr, text] of Object.entries(fixes)) {
  const i = batch.findIndex(b => b.index === Number(idxStr));
  if (i < 0) throw new Error('not in batch ' + idxStr);
  out[i] = text;
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 2));
console.log('applied', Object.keys(fixes).length, 'backup', bak);
