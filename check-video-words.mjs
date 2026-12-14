import fs from 'node:fs';
const current = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const backup = JSON.parse(fs.readFileSync('.cache/translations.pl.json.bak-final-2026-12-14', 'utf8'));

const phrases = [
  'Play', 'Well', 'Salvage Bench', 'Chest', 'Chaos Bolt', 'Raise Zombie', 'Spirit', 'Dreadnought', 'You have died',
  'Phoenix Suit', 'Waxed Jacket', "Brutus' Lead Sprinkler", 'Lead Sprinkler',
  'Orb of Transmutation', 'Orb of Augmentation', 'Regal Orb', 'Exalted Orb', 'Chaos Orb', 'Orb of Alchemy', 'Divine Orb', 'Mirror of Kalandra',
  'Essence Drain', 'Contagion', 'The Hooded One', 'Flask', 'Damage', 'Wand',
  'Healthy', 'of the Starfish', 'of the Flatworm', 'of the Penguin', 'Starfish', 'Flatworm', 'Penguin', 'Rotund',
];
for (const p of phrases) {
  const inCur = p in current, inBak = p in backup;
  console.log(`PHRASE ${JSON.stringify(p)} | current: ${inCur ? JSON.stringify(current[p]) : '(brak)'} | backup-przed-build: ${inBak ? JSON.stringify(backup[p]) : '(brak)'}`);
}

const substrings = ['Starfish', 'Flatworm', 'Penguin', 'Sprinkler', 'Phoenix', 'Hooded', 'Salvage', 'Dreadnought'];
for (const sub of substrings) {
  const hits = Object.entries(backup).filter(([k]) => k.includes(sub));
  console.log(`\nSUBSTR ${sub}: ${hits.length} kluczy w słowniku (backup)`);
  for (const [k, v] of hits.slice(0, 6)) console.log(`  EN ${JSON.stringify(k.slice(0, 120))} -> PL ${JSON.stringify(v.slice(0, 120))}`);
}

// Healthy variants (declension problem from the video)
const healthy = Object.entries(backup).filter(([k]) => k.includes('Healthy'));
console.log(`\nHEALTHY keys: ${healthy.length}`);
for (const [k, v] of healthy.slice(0, 10)) console.log(`  EN ${JSON.stringify(k.slice(0, 120))} -> PL ${JSON.stringify(v.slice(0, 120))}`);
