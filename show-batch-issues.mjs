import fs from 'node:fs';
const [batchFile, outFile, qaFile] = process.argv.slice(2);
const batch = JSON.parse(fs.readFileSync(batchFile, 'utf8'));
const out = JSON.parse(fs.readFileSync(outFile, 'utf8'));
const qa = JSON.parse(fs.readFileSync(qaFile, 'utf8'));
const idxSet = [...new Set(qa.issues.map(i => i.index))];
for (const idx of idxSet) {
  const i = batch.findIndex(b => b.index === idx);
  console.log('IDX', idx, 'pos', i, 'CTX', batch[i].contexts[0]);
  console.log(' SRC', JSON.stringify(batch[i].source));
  console.log(' TR ', JSON.stringify(out[i]));
}
console.log('total issue indices', idxSet.length);
