import fs from 'node:fs';
import path from 'node:path';
import { loadSchema, ValidFor } from './src/schema.mjs';
import { patchTable } from './src/datWriter.mjs';

const schema = await loadSchema();
const dir = 'out/source-en/Data/Balance';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.datc64')).sort();
const nullTables = [];
let ok = 0;
for (const f of files) {
  const name = f.replace(/\.datc64$/, '');
  const bytes = fs.readFileSync(path.join(dir, f));
  let res = null;
  try { res = patchTable(bytes, name, schema, ValidFor.PoE2, () => null); } catch { res = null; }
  if (res) ok++; else nullTables.push(name);
}
console.log(JSON.stringify({ snapshotTables: files.length, patchable: ok, nullSkipped: nullTables.length }));
console.log('null tables:', nullTables.join(', '));
