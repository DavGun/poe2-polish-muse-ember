import fs from 'node:fs/promises';
const partial = JSON.parse(await fs.readFile('muse-500-partial.json','utf8'));
const gap = JSON.parse(await fs.readFile('muse-250-299-translations.json','utf8'));
const rows = [...partial, ...gap].sort((a,b)=>a.index-b.index);
if (rows.length !== 500 || rows.some((r,i)=>r.index!==i || typeof r.translation!=='string')) throw new Error('incomplete or unordered translations');
function matches(s, re) { return [...s.matchAll(re)].map(m=>m[0]).sort(); }
function bracketTokens(s) {
  return [...s.matchAll(/\[([^\]\n]+)\]/g)].map(m => {
    const token = m[1];
    return token.includes('|') ? `link:${token.split('|',1)[0]}` : `bare:${token}`;
  }).sort();
}
const issues=[];
for (const r of rows) {
  for (const [label,re] of [['placeholder',/\{\d+[^}]*\}|%[A-Za-z0-9_]+%/g],['tag',/<[^>]*>/g]]) {
    const a=matches(r.source,re), b=matches(r.translation,re);
    if (JSON.stringify(a)!==JSON.stringify(b)) issues.push({index:r.index,label,source:a,translation:b});
  }
  const sourceBrackets = bracketTokens(r.source), translatedBrackets = bracketTokens(r.translation);
  if (JSON.stringify(sourceBrackets) !== JSON.stringify(translatedBrackets)) issues.push({index:r.index,label:'bracket-markup',source:sourceBrackets,translation:translatedBrackets});
  if ((r.source.match(/\r\n|\n|\r/g)||[]).length !== (r.translation.match(/\r\n|\n|\r/g)||[]).length) issues.push({index:r.index,label:'newlines'});
}
await fs.writeFile('muse-translated-first500.json',JSON.stringify(rows,null,2));
await fs.writeFile('muse-first500-qa.json',JSON.stringify({count:rows.length,unchanged:rows.filter(r=>r.source===r.translation).length,issues},null,2));
console.log(JSON.stringify({count:rows.length,unchanged:rows.filter(r=>r.source===r.translation).length,markupIssues:issues.length,firstIssues:issues.slice(0,8)}));
