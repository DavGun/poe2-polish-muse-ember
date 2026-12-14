import fs from 'node:fs';
const events = fs.readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/).map(x => JSON.parse(x));
for (const e of events.filter(e => e.type === 'tool_use' && e.part.tool === 'task')) {
  const m = e.part.state.input.description.match(/indices (\d+)-(\d+)/);
  const o = e.part.state.output.match(/<task_result>\s*([\s\S]*?)\s*<\/task_result>/);
  try { const a = JSON.parse(o?.[1]); console.log(m?.[1], m?.[2], a.length); }
  catch (err) { console.log('BAD', m?.[0], err.message); }
}
