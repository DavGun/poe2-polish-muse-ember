import fs from 'node:fs';
const missing = JSON.parse(fs.readFileSync('current-build-missing.json', 'utf8'));
const dict = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));

// Glossary probe: exact dictionary translations for key terms
const probe = ['Life', 'Maximum Life', 'Damage', 'Fire Damage', 'Cold Damage', 'Lightning Damage', 'Physical Damage', 'Critical Hit Chance', 'Attack', 'Spell', 'Skill', 'Buff', 'Debuff', 'Mana', 'Energy Shield', 'Armour', 'Evasion', 'Block', 'Hit', 'Hits', 'Enemy', 'Enemies', 'Player', 'Chance', 'Increased Damage', 'Item', 'Area', 'Duration', 'Cooldown', 'Charges', 'Power Charge', 'Frenzy Charge', 'Endurance Charge'];
for (const p of probe) console.log(`GLOSS ${JSON.stringify(p)} -> ${JSON.stringify(dict[p] ?? '(none)')}`);

// Samples per top context
const byCtx = new Map();
for (const r of missing) {
  const c = r.contexts[0] || '?';
  if (!byCtx.has(c)) byCtx.set(c, []);
  if (byCtx.get(c).length < 4) byCtx.get(c).push(r.source);
}
const top = [...byCtx.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 18);
// note: entries above capped at 4, so recount properly
const counts = {};
for (const r of missing) { const c = r.contexts[0] || '?'; counts[c] = (counts[c] || 0) + 1; }
const topCtx = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 18);
for (const [ctx, n] of topCtx) {
  console.log(`\n=== ${ctx} (n=${n})`);
  for (const s of (byCtx.get(ctx) || [])) console.log('  ' + JSON.stringify(s.slice(0, 160)));
}

// Category sanity counts
const cats = {
  whitespaceOrMarkupOnly: 0, pureIdentifier: 0, inventedOrShortExclaim: 0,
};
for (const r of missing) {
  const s = r.source;
  if (!s.trim() || /^[\s<>{}\[\]%0-9.,:;\/\\|+-]+$/.test(s)) cats.whitespaceOrMarkupOnly++;
  else if (/^[a-z0-9_]+$/.test(s) || /^[A-Z][A-Za-z0-9_]+$/.test(s) && !s.includes(' ')) cats.pureIdentifier++;
}
console.log('\nCATS', cats, 'total', missing.length);
// remaining after first500 merge (translation differs or absent)
const remaining = missing.filter(r => !(dict[r.source] && dict[r.source] !== r.source));
console.log('remaining-without-Polish-after-merge:', remaining.length);
