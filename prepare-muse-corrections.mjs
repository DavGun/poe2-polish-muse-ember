import fs from 'node:fs/promises';
const rows = JSON.parse(await fs.readFile('muse-translated-first500.json','utf8'));
const qa = JSON.parse(await fs.readFile('muse-first500-qa.json','utf8'));
const source = JSON.parse(await fs.readFile('current-build-missing.json','utf8'));
const map = new Map(source.map(x=>[x.source,x]));
const issues = new Set(qa.issues.map(x=>x.index));
const batch = rows.filter(x=>issues.has(x.index)).map(x=>({index:x.index,source:x.source,currentTranslation:x.translation,contexts:map.get(x.source)?.contexts??[]}));
await fs.writeFile('muse-corrections-first500.json',JSON.stringify(batch));
console.log(JSON.stringify({correctionCount:batch.length,withContexts:batch.filter(x=>x.contexts.length).length}));
