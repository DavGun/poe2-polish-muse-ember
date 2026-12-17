import fs from 'node:fs';
// Local schema patch: PoE2 MapPins rows grew by 32 bytes in the 2026-12-17 update;
// community schema v7 lacks the trailing column(s). Append 8x i32 placeholders at
// the end of the PoE2 MapPins entry so rowLength matches again. Existing string
// column offsets are unaffected (verified: Name/FlavourText dict hit rates).
const cachePath = '.cache/schema.min.json';
const backup = '.cache/schema.min.json.bak-before-mappins-fix-2026-12-17';
if (!fs.existsSync(backup)) fs.copyFileSync(cachePath, backup);
const schema = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
const entry = schema.tables.find(t => t.name === 'MapPins' && (t.validFor & 2));
if (!entry) { console.log('MapPins PoE2 entry NOT FOUND'); process.exit(1); }
const nullI32 = entry.columns.find(c => c.name == null && c.type === 'i32');
console.log('template null i32 column:', JSON.stringify(nullI32));
const already = entry.columns.length;
const NEED = 8; // 8 x 4B = 32B
for (let i = 0; i < NEED; i++) entry.columns.push(JSON.parse(JSON.stringify(nullI32)));
fs.writeFileSync(cachePath, JSON.stringify(schema));
console.log(JSON.stringify({ table: entry.name, columnsBefore: already, columnsAfter: entry.columns.length, backup }));
