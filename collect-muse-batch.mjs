import fs from 'node:fs/promises';
const [eventFile, inputFile, outputFile] = process.argv.slice(2);
const events = (await fs.readFile(eventFile, 'utf8')).trim().split(/\r?\n/).map(x => JSON.parse(x));
const source = JSON.parse(await fs.readFile(inputFile, 'utf8'));
const translated = new Map();
for (const e of events.filter(e => e.type === 'tool_use' && e.part.tool === 'task')) {
  const m = e.part.state.input.description.match(/entries (\d+)-(\d+)/);
  const start = Number(m?.[1]), end = Number(m?.[2]);
  const result = e.part.state.output.match(/<task_result>\s*([\s\S]*?)\s*<\/task_result>/)?.[1];
  const arr = JSON.parse(result);
  if (!Number.isInteger(start) || arr.length !== end - start + 1) throw new Error(`bad slice ${m?.[0]} length=${arr.length}`);
  arr.forEach((v, i) => translated.set(start + i, v));
}
const rows = [...translated].sort((a,b)=>a[0]-b[0]).map(([index, translation]) => ({ index, source: source[index].source, translation }));
await fs.writeFile(outputFile, JSON.stringify(rows, null, 2));
console.log(JSON.stringify({ rows: rows.length, ranges: [...translated.keys()].sort((a,b)=>a-b).reduce((r,i)=>{const prev=r.at(-1); if(!prev||i!==prev[1]+1)r.push([i,i]);else prev[1]=i; return r;},[]) }));
