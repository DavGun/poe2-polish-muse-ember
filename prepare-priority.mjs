import fs from 'node:fs';
import path from 'node:path';

const missing = JSON.parse(fs.readFileSync('current-build-missing.json', 'utf8'));
const dict = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));

// Already done by Codex/Muse first500: source present in dict with different value OR in translated file.
const first500 = JSON.parse(fs.readFileSync('muse-translated-first500.json', 'utf8'));
const doneSources = new Set(first500.map(r => r.source));

function excludeReason(s) {
  if (!s.trim()) return 'whitespace-only';
  if (/^\[DNT/i.test(s) || s.startsWith('(DNT)')) return 'dnt-unused';
  if (!/[A-Za-z]{2,}/.test(s)) return 'markup-or-numbers-only';
  if (/^[A-Za-z][A-Za-z0-9_]*$/.test(s)) return 'single-token-identifier-or-name'; // CamelCase/snake/one word
  if (/^[\s<>{}\[\]%0-9.,:;\/\\|+-]+$/.test(s)) return 'markup-only';
  return null;
}

function tier(r) {
  const ctx = (r.contexts[0] || '');
  const s = r.source;
  // Tier 1: core UI + skills/passives/gems/buffs/keyword help
  if (/table=(ClientStrings|ClientStrings2|BackendErrors|KeywordPopups);/.test(ctx)) return 1;
  if (/table=(PassiveSkills|ActiveSkills|GemEffects);/.test(ctx)) return 1;
  if (/table=BuffDefinitions; column=(Description|Buff)/.test(ctx)) return 1;
  // Tier 2: stat descriptions (.csd) shown on items/skills/passives
  if (ctx.startsWith('file=Data/StatDescriptions/')) return 2;
  // Tier 3: quests, dialogue options, flavour, NPC/map labels
  if (/table=(QuestStates|NPCTalk|FlavourText|MapPins|MapCompletionAchievements|EndgamePlayerHideoutRewards);/.test(ctx)) return 3;
  if (/table=NPCs; column=(ShortName|Name)/.test(ctx)) return 3;
  // Tier 4: shop/mtx + monster/mod names that are real phrases
  if (/table=(MtxTypes|MysteryBoxes);/.test(ctx)) return 4;
  if (/table=(ModType|MonsterVarieties);/.test(ctx)) return 4;
  // Tier 5: voice-line text (dialogue lines; invented-language shouts stay unchanged)
  if (/table=(CharacterTextAudio|NPCTalkDialogueTextAudio|NPCTextAudio);/.test(ctx)) return 5;
  // Tier 6: everything else with real text
  return 6;
}

const work = [];
const excluded = [];
missing.forEach((r, index) => {
  if (doneSources.has(r.source)) return; // already translated in first500 (incl. intentionally unchanged)
  if (dict[r.source] && dict[r.source] !== r.source) return; // got translated since scan
  const ex = excludeReason(r.source);
  if (ex) { excluded.push({ index, source: r.source, contexts: r.contexts, reason: ex }); return; }
  work.push({ index, source: r.source, contexts: r.contexts, tier: tier(r) });
});

work.sort((a, b) => a.tier - b.tier || a.index - b.index);
fs.writeFileSync('muse-priority-worklist.json', JSON.stringify(work, null, 2));
fs.writeFileSync('muse-priority-excluded.json', JSON.stringify(excluded, null, 2));

const tierCounts = {};
for (const w of work) tierCounts[w.tier] = (tierCounts[w.tier] || 0) + 1;
const exCounts = {};
for (const e of excluded) exCounts[e.reason] = (exCounts[e.reason] || 0) + 1;
console.log(JSON.stringify({ worklist: work.length, tierCounts, excluded: excluded.length, exCounts }, null, 2));

// Write batches of 250 for tiers 1-4 first (voice lines tier5 later on demand).
const dir = 'muse-batches';
fs.mkdirSync(dir, { recursive: true });
const BATCH = 250;
const eligible = work.filter(w => w.tier <= 4);
let n = 0;
for (let i = 0; i < eligible.length; i += BATCH) {
  n++;
  const slice = eligible.slice(i, i + BATCH);
  const name = `pbatch-${String(n).padStart(3, '0')}.json`;
  fs.writeFileSync(path.join(dir, name), JSON.stringify(slice, null, 2));
}
console.log(JSON.stringify({ batchesTier1to4: n, batchSize: BATCH, dir }));
// Also record tier5/6 counts for later batch generation.
