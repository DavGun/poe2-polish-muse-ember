import fs from 'node:fs';
const before = JSON.parse(fs.readFileSync('.cache/translations.pl.json.bak-final-2026-12-14', 'utf8'));
const cleaned = JSON.parse(fs.readFileSync('.cache/translations.pl.json', 'utf8'));
const dropped = Object.keys(before).filter(k => !(k in cleaned));
console.log('dropped total vs cleaned:', dropped.length);

function multiset(arr) { const m = new Map(); for (const x of arr) m.set(x, (m.get(x) || 0) + 1); return m; }
function sameMultiset(a, b) {
  if (a.length !== b.length) return false;
  const ma = multiset(a), mb = multiset(b);
  for (const [k, v] of ma) if (mb.get(k) !== v) return false;
  return true;
}
function matches(s, re) { return [...s.matchAll(re)].map(m => m[0]); }
function relaxedOk(src, out) {
  if (typeof out !== 'string' || !out.trim()) return { ok: false, why: 'empty' };
  if (!sameMultiset(matches(src, /\{\d+(?::[^}\s]*)?\}/g), matches(out, /\{\d+(?::[^}\s]*)?\}/g))) return { ok: false, why: 'placeholder' };
  if (!sameMultiset(matches(src, /%[A-Za-z0-9_]+%/g), matches(out, /%[A-Za-z0-9_]+%/g))) return { ok: false, why: 'percent' };
  if (!sameMultiset(matches(src, /<[^>]*>/g), matches(out, /<[^>]*>/g))) return { ok: false, why: 'tag' };
  const keys = s => [...s.matchAll(/\[([^\]|]+)(?:\|[^\]]*)?\]/g)].map(m => m[1]);
  if (!sameMultiset(keys(src), keys(out))) return { ok: false, why: 'link-key' };
  if ((src.match(/\{/g) || []).length !== (out.match(/\{/g) || []).length) return { ok: false, why: 'open-brace-count' };
  if ((src.match(/\}/g) || []).length !== (out.match(/\}/g) || []).length) return { ok: false, why: 'close-brace-count' };
  const nl = s => ((s.match(/\r\n|\n|\r/g) || []).length) + ((s.match(/\\n/g) || []).length);
  if (nl(src) !== nl(out)) return { ok: false, why: 'newlines' };
  return { ok: true };
}
let pass = 0; const fails = [];
for (const k of dropped) {
  const r = relaxedOk(k, before[k]);
  if (r.ok) pass++; else fails.push({ src: k, pl: before[k], why: r.why });
}
console.log(JSON.stringify({ relaxedPass: pass, relaxedFail: fails.length }));
const byWhy = {}; for (const f of fails) byWhy[f.why] = (byWhy[f.why] || 0) + 1;
console.log('fail reasons:', byWhy);
fails.slice(0, 8).forEach(f => console.log('FAIL', f.why, JSON.stringify(f.src.slice(0, 110)), '->', JSON.stringify(f.pl.slice(0, 110))));
