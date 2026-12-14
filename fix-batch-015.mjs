import fs from 'node:fs';
const batchFile = 'muse-batches/pbatch-015.json';
const outFile = 'muse-batches/pbatch-015.out.json';
const batch = JSON.parse(fs.readFileSync(batchFile, 'utf8'));
const out = JSON.parse(fs.readFileSync(outFile, 'utf8'));
const bak = outFile + '.bak-before-supervisor-fixes';
if (!fs.existsSync(bak)) fs.copyFileSync(outFile, bak);

const fixes = {
  34498: 'Twoi [Minion|Słudzy] zadają większe obrażenia, a ty odzyskujesz [EnergyShield|Tarczę energetyczną] po Zabójstwie w Przymierzu. Zabójstwa dają [SoulEaterMonster|Pożeracza dusz] [Allies|sprzymierzonym] [Minion|Sługom] w Przymierzu.',
  34538: 'Twój podstawowy Próg ogłuszenia równa się twojemu maksymalnemu życiu. [Hit], które zadaje obrażenia równe lub większe od twojego Progu ogłuszenia, gwarantuje ci [Stun], a szansa liniowo maleje przy mniejszych obrażeniach [Hit|Trafień]. Szansa na [Stun] mniejsza niż 10% jest traktowana jako 0%.',
  34541: 'Twoje szkolenie w Blackguard pokazało ci moc szokującej brutalności. Twoje [Slam|Uderzenia] [Trigger] Ostrza Blackguard, by wybuchły w miejscu ich celu, zadając obrażenia pobliskim celom. Ostrza te mogą zostać naładowane wiązkami [Chain|Łańcuchowych] [Lightning], sprawiając, że okresowo wystrzelą własny [Chain] [Lightning].',
  34716: 'Rozstawione przez ciebie [Banner|Banery] okresowo wytryskują z ziemi [Earthen] występy, które zadają obrażenia wrogom i [Buff] [Allies].',
  34717: 'Rozstawione przez ciebie [Banner|Banery] okresowo wytryskują z ziemi [Earthen] występy. [Warcry|Okrzyki bojowe] wykonywane w ich pobliżu sprawią, że się rozpadną, [Slam|Uderzając] otaczających wrogów i [Buff|Wzmacniając] pobliskich [Allies].',
  635: '[Deflect] [Hit|Trafienia], które otrzymujesz, jeśli nie [Deflect|Odparłeś] [Recently]',
  642: '[Deflect|Odparcie] daje [Charges|Ładunek] Szaleństwa, jeśli nie [Deflect|Odparłeś] [Recently]',
  987: 'Potwory [Essence] mają {0}% [Surpassing] szansy na\\nnieistniejącą-placeholder',
  995: '[Evasion|Punktacja uniku] jest podwajana, jeśli nie zostałeś [Hit] [Recently]',
  1026: 'Umiejętności [Fragment] wystrzeliwują {0} dodatkowych [Projectile|Pocisków], jeśli nie wyzwolono żadnych [Fragment|Fragmentów] [Recently]',
};
// Fix 987 properly (literal backslash-n before "dodatkową", mirroring source break position):
fixes[987] = 'Potwory [Essence] mają {0}% [Surpassing] szansy na\\ndodatkową Esencję za każdy Jawny Modyfikator na Mapie';

let n = 0;
for (const [idxStr, text] of Object.entries(fixes)) {
  const idx = Number(idxStr);
  const i = batch.findIndex(b => b.index === idx);
  if (i < 0) throw new Error('index not in batch: ' + idx);
  out[i] = text; n++;
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ appliedFixes: n, backup: bak }));
