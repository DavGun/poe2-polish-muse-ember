import * as fs from 'node:fs/promises';
import { loadSchema, ValidFor, POE2_LANG_PATH } from './src/schema.mjs';
import { readScalarStrings } from './src/datWriter.mjs';
import { shouldTranslate, valueIsNonText } from './src/translatable.mjs';
import { collectCsdStrings } from './src/csd.mjs';
import { makeLoader, listDirFiles } from './src/loader.mjs';

const game = process.env.POE2_DIR || 'D:\\SteamLibrary\\steamapps\\common\\Path of Exile 2';
const dict = JSON.parse(await fs.readFile('.cache/translations.pl.json', 'utf8'));
const schema = await loadSchema();
const loader = await makeLoader(game);
const missing = new Map();
function add(s, context) {
  if (!s || (dict[s] && dict[s] !== s)) return;
  let e = missing.get(s);
  if (!e) missing.set(s, e = { source: s, contexts: [] });
  if (!e.contexts.includes(context) && e.contexts.length < 8) e.contexts.push(context);
}
const seen = new Set();
let readable = 0, skipped = 0;
for (const t of schema.tables) {
  if (!(t.validFor & ValidFor.PoE2) || seen.has(t.name) || !t.columns.some(c => c.type === 'string')) continue;
  seen.add(t.name);
  const raw = await loader.tryGetFileContents(`${POE2_LANG_PATH.English}/${t.name}.datc64`);
  if (!raw) continue;
  try {
    const cols = readScalarStrings(raw, t.name, schema, ValidFor.PoE2);
    readable++;
    for (const [col, vals] of Object.entries(cols)) for (const s of vals) {
      if (shouldTranslate(col, s, t.name)) add(s, `table=${t.name}; column=${col}`);
      else skipped++;
    }
  } catch { /* newer/unsupported schema rows are safely skipped */ }
}
let csdFiles = [];
try { csdFiles = await listDirFiles(game, 'Data/StatDescriptions', '.csd'); } catch {}
for (const f of csdFiles) {
  const raw = await loader.tryGetFileContents(`Data/StatDescriptions/${f}`);
  if (!raw) continue;
  for (const s of collectCsdStrings(raw)) if (!valueIsNonText(s)) add(s, `file=Data/StatDescriptions/${f}`);
}
const rows = [...missing.values()].sort((a,b) => a.source.localeCompare(b.source));
await fs.writeFile('current-build-missing.json', JSON.stringify(rows, null, 2));
console.log(JSON.stringify({ readableTables: readable, csdFiles: csdFiles.length, missingUnique: rows.length, contexts: rows.reduce((n,r)=>n+r.contexts.length,0), output: 'current-build-missing.json' }, null, 2));
