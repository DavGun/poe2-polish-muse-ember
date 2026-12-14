// Usage: node fix-batch-brackets.mjs muse-batches/pbatch-002.json muse-batches/pbatch-002.out.json
// Positionally aligns [...] tokens source<->translation. If source is bare [Key]
// but translation made it a link [Key|...], restore bare [Key]. Reverse case is
// NOT auto-fixed (would need a display translation) -> reported.
import fs from 'node:fs';
const [batchFile, outFile] = process.argv.slice(2);
const batch = JSON.parse(fs.readFileSync(batchFile, 'utf8'));
const out = JSON.parse(fs.readFileSync(outFile, 'utf8'));
if (batch.length !== out.length) { console.error('length mismatch'); process.exit(1); }

const bracketRe = /\[([^\]\n]+)\]/g;
function tokens(s) { return [...s.matchAll(bracketRe)].map(m => ({ full: m[0], inner: m[1], index: m.index })); }

let bak = outFile + '.bak-before-bracket-fix';
if (!fs.existsSync(bak)) fs.copyFileSync(outFile, bak);
let fixed = 0; const attention = [];
for (let i = 0; i < batch.length; i++) {
  const src = tokens(batch[i].source), tr = tokens(out[i]);
  if (src.length !== tr.length) { attention.push({ index: batch[i].index, why: `token count src=${src.length} tr=${tr.length}` }); continue; }
  let s = out[i]; let changed = false;
  // Replace from the end so offsets stay valid.
  for (let j = src.length - 1; j >= 0; j--) {
    const sk = src[j].inner.split('|')[0];
    const tk = tr[j].inner.split('|')[0];
    if (sk !== tk) { attention.push({ index: batch[i].index, why: `pos ${j} key src=${sk} tr=${tk}` }); continue; }
    const srcIsBare = !src[j].inner.includes('|');
    const trIsLink = tr[j].inner.includes('|');
    if (srcIsBare && trIsLink) {
      s = s.slice(0, tr[j].index) + `[${sk}]` + s.slice(tr[j].index + tr[j].full.length);
      changed = true;
    } else if (!srcIsBare && !trIsLink) {
      attention.push({ index: batch[i].index, why: `pos ${j} link->bare key=${sk} needs manual display` });
    }
  }
  if (changed) { out[i] = s; fixed++; console.log('fixed idx', batch[i].index); }
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ fixedEntries: fixed, attention, backup: bak }));
