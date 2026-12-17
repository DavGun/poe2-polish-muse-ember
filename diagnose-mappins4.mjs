import fs from 'node:fs';
import { loadSchema, ValidFor, importHeaders } from './src/schema.mjs';
import { readDatFile, getHeaderLength } from './src/poedat.mjs';

const schema = await loadSchema();
const snap = fs.readFileSync('out/source-en/Data/Balance/MapPins.datc64');
const datFile = readDatFile('.datc64', Buffer.from(snap));
console.log('file rowCount:', datFile.rowCount, 'rowLength:', datFile.rowLength);
const headers = importHeaders('MapPins', datFile, schema, ValidFor.PoE2);
console.log('headers:', headers.map(h => `${h.name}:${h.type.array ? 'arr' : ''}${h.type.string ? 'str' : h.type.integer ? `int${h.type.integer.size}` : h.type.boolean ? 'bool' : h.type.decimal ? 'f32' : h.type.key ? 'key' : '?'}@${h.offset}`).join(', '));
const last = headers[headers.length - 1];
const schemaLen = last.offset + getHeaderLength(last, datFile);
console.log('schemaRowLength:', schemaLen, 'diff (file-schema):', datFile.rowLength - schemaLen);
// raw schema entry used
const byName = schema.tables.filter(t => t.name === 'MapPins');
for (const t of byName) console.log('schema entry validFor:', t.validFor, 'cols:', t.columns.map(c => `${c.name}:${c.type}${c.array ? '[]' : ''}`).join(', '));
console.log('ValidFor.PoE2 =', ValidFor.PoE2, 'PoE1 =', ValidFor.PoE1);
