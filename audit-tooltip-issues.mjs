import fs from 'node:fs';
const dict = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const entries = Object.entries(dict);
function show(title, hits, sample = 6) {
  console.log(`\n=== ${title}: ${hits.length}`);
  for (const [k, v] of hits.slice(0, sample)) console.log(' EN', JSON.stringify(k.slice(0, 130)), '\n PL', JSON.stringify(v.slice(0, 130)));
}
// 1) English lines from screenshot
for (const needle of ['metre cone', 'fragments per shot', 'shatter on impact']) {
  show(`EN key contains "${needle}"`, entries.filter(([k]) => k.toLowerCase().includes(needle)));
}
// 2) Permafrost description key
show('EN key contains "icy bolts" or Permafrost description', entries.filter(([k]) => /load your crossbow with icy/i.test(k) || /frost bolts|permafrost bolts.*shatter/i.test(k)), 4);
// 3) śrub* in PL values
const sruby = entries.filter(([, v]) => /śrub/i.test(v));
console.log('\n=== PL contains śrub*: total', sruby.length);
let boltCtx = 0, screwCtx = 0, otherCtx = 0;
for (const [k, v] of sruby) { if (/bolt/i.test(k)) boltCtx++; else if (/screw/i.test(k)) screwCtx++; else otherCtx++; }
console.log(JSON.stringify({ boltCtx, screwCtx, otherCtx }));
sruby.slice(0, 8).forEach(([k, v]) => console.log(' EN', JSON.stringify(k.slice(0, 110)), '\n PL', JSON.stringify(v.slice(0, 110))));
// 4) Magnitudo
show('PL contains Magnitudo', entries.filter(([, v]) => /Magnitudo/i.test(v)));
// 5) Magnitude dealt templates
show('EN contains "Magnitude" and "dealt"', entries.filter(([k]) => /Magnitude/i.test(k) && /dealt/i.test(k)), 5);
// 6) fragmentują calque
show('PL contains fragmentuj', entries.filter(([, v]) => /fragmentuj/i.test(v)), 5);
// 7) buildup -> Nagromadzenie
const nag = entries.filter(([k, v]) => /buildup/i.test(k) && /nagromadzenie/i.test(v));
console.log('\nEN buildup -> PL Nagromadzenie:', nag.length);
nag.slice(0, 5).forEach(([k, v]) => console.log(' EN', JSON.stringify(k.slice(0, 110)), '\n PL', JSON.stringify(v.slice(0, 110))));
// 8) English lines in Dec17 missing scan?
const missing = JSON.parse(fs.readFileSync('current-build-missing.json', 'utf8'));
for (const needle of ['metre cone', 'fragments per shot', 'shatter on impact']) {
  const hits = missing.filter(r => r.source.toLowerCase().includes(needle));
  console.log(`\nDec17 missing scan "${needle}": ${hits.length}`);
  hits.slice(0, 4).forEach(r => console.log(' ', JSON.stringify(r.source.slice(0, 150)), r.contexts[0]));
}
