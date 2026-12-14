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
const files = walk('out/staging');
const texts = files.map(f => {
  const buf = fs.readFileSync(f);
  // datc64 string blobs are UTF-16LE; csd files are text (utf8) - decode both ways and concat
  return buf.toString('utf16le') + '\n' + buf.toString('utf8');
});
const probes = ['Stół Rozbiórkowy', 'Ożywienie Zombie', 'Studnia', 'Ławka ratownicza', 'Wychowaj Zombie', 'Ławka złomu'];
for (const p of probes) {
  let hits = 0; const where = [];
  texts.forEach((t, i) => { if (t.includes(p)) { hits++; where.push(path.basename(files[i])); } });
  console.log(JSON.stringify(p), 'files:', hits, where.slice(0, 5).join(', '));
}
console.log('staged files:', files.length);
