// Restoration Druid healing simulator for WoW: Forever, level 60.
// Runs in a Web Worker on the site and in Node for the validation tests.
// Spell values, mana rules and proc rates: github.com/wowsims/forever (MIT), docs/evidence.
'use strict';

const BASE = { mana: 1244, crit: 1.8, critPerInt: 0.0167, int: 100, spi: 110 };
const RACES = { nightelf: { int: 0, spi: 0 }, tauren: { int: -5, spi: 2 }, highorder: { int: 4, spi: -3 }, windshaper: { int: -1, spi: 3 } };

// d: direct [average, coefficient]  t: tick [base, coefficient]
const SPELLS = {
  rej10: { fam: 'rej', name: 'Rejuvenation', rank: 10, cost: 335, t: [161, .2] },
  rej9: { fam: 'rej', name: 'Rejuvenation', rank: 9, cost: 280, t: [124, .2] },
  rej8: { fam: 'rej', name: 'Rejuvenation', rank: 8, cost: 235, t: [94, .2] },
  rej7: { fam: 'rej', name: 'Rejuvenation', rank: 7, cost: 195, t: [71, .17] },
  rej1: { fam: 'rej', name: 'Rejuvenation', rank: 1, cost: 25, t: [8, .0207] },
  rg9: { fam: 'rg', name: 'Regrowth', rank: 9, cost: 525, cast: 2, d: [1021, .286], t: [142, .071] },
  rg8: { fam: 'rg', name: 'Regrowth', rank: 8, cost: 445, cast: 2, d: [847, .286], t: [113, .071] },
  rg7: { fam: 'rg', name: 'Regrowth', rank: 7, cost: 370, cast: 2, d: [671.5, .286], t: [88, .071] },
  rg6: { fam: 'rg', name: 'Regrowth', rank: 6, cost: 305, cast: 2, d: [527.5, .272], t: [68, .0677] },
  rg5: { fam: 'rg', name: 'Regrowth', rank: 5, cost: 250, cast: 2, d: [414.5, .186], t: [52, .0462] },
  wg3: { fam: 'wg', name: 'Wild Growth', rank: 3, cost: 1050, cast: 3, t: [97, .066] },
  wg1: { fam: 'wg', name: 'Wild Growth', rank: 1, cost: 550, cast: 3, t: [48, .066] },
  sm: { fam: 'sm', name: 'Swiftmend', cost: 249 },
  ht10: { fam: 'ht', name: 'Healing Touch', rank: 10, cost: 755, cast: 3.5, d: [1946.5, 1] },
  tq4: { fam: 'tq', name: 'Tranquility', rank: 4, cost: 925, channel: 10, t: [285, .067] },
};
const FAMS = ['rg', 'rej', 'wg', 'bloom', 'sm', 'ht', 'tq'];

const SETS = {
  2112: { name: 'Grovekeeper Raiment', b: { 2: { spi: 10 }, 4: { hp: 26 }, 5: { smcd: 3 } } },
  182: { name: 'Vestments of the Devout', b: { 3: { hp: 18 }, 5: { manaproc: 1 }, 6: { mp5: 8 } } },
  185: { name: 'Wildheart Raiment', b: { 3: { hp: 18 }, 5: { bounty: 1 }, 6: { mp5: 8 } } },
  551: { name: "Lieutenant Commander's Refuge", b: { 2: { hp: 44 } } },
  539: { name: "Champion's Refuge", b: { 2: { hp: 44 } } },
  1667: { name: 'Feralheart Raiment', b: { 3: { mp5: 8 }, 4: { bounty: 1 }, 6: { hp: 23 } } },
  2114: { name: 'Grovekeeper Eclipse', b: { 4: { hp: 14 } } },
  181: { name: "Magister's Regalia", b: { 3: { hp: 18 }, 5: { manaproc: 1 }, 6: { mp5: 8 } } },
  183: { name: 'Dreadmist Raiment', b: { 3: { hp: 18 }, 6: { mp5: 8 } } },
  122: { name: 'Necropile Raiment', b: { 5: { hp: 23 } } },
  81: { name: 'The Postmaster', b: { 3: { hp: 23 } } },
  421: { name: 'Bloodvine Garb', b: { 3: { crit: 28 } } },
  442: { name: 'Blood Tiger Harness', b: { 2: { crit: 14 } } },
  473: { name: "The Highlander's Intent", b: { 3: { crit: 14 } } },
  485: { name: "The Defiler's Intent", b: { 3: { crit: 14 } } },
  479: { name: "Haruspex's Garb", b: { 2: { mp5: 4 } } },
  2076: { name: "Warlord's Refuge", b: { 6: { hp: 44 } } },
  2077: { name: "Field Marshal's Refuge", b: { 6: { hp: 44 } } },
  2078: { name: "Field Marshal's Wildhide", b: { 6: { hp: 23 } } },
  2079: { name: "Warlord's Wildhide", b: { 6: { hp: 23 } } },
  2080: { name: "Champion's Wildhide", b: { 2: { hp: 23 } } },
  2081: { name: "Lieutenant Commander's Wildhide", b: { 2: { hp: 23 } } },
  144: { name: 'Ironfeather Armor', b: { 2: { hp: 20 } } },
};

// c.gear: {hp,int,spi,mp5,crit,haste}  c.fx: list of effect keys  c.sets: {setId: pieces}
function stats(c) {
  const g = { hp: 0, int: 0, spi: 0, mp5: 0, crit: 0, haste: 0, ...c.gear }, b = c.buffs || {}, k = c.cons || {}, t = c.talents || {};
  const fx = new Set(c.fx || []); let smcd = 0;
  for (const id in c.sets || {}) for (const n in (SETS[id] || { b: {} }).b) if (c.sets[id] >= +n) for (const [s, v] of Object.entries(SETS[id].b[n]))
    s === 'smcd' ? smcd += v : (s === 'manaproc' || s === 'bounty') ? fx.add(s) : g[s] += v;
  if (fx.has('swiftness')) smcd += 3;
  const r = RACES[c.race] || RACES.nightelf, all = b.mark ? 16 : 0, kings = b.kings ? 1.1 : 1;
  let int = BASE.int + r.int + g.int + all + (b.arcane ? 31 : 0) - (k.kreeg ? 5 : 0);
  let spi = BASE.spi + r.spi + g.spi + all + (b.spirit ? 40 : 0) + (k.kreeg ? 25 : 0) + (k.food === 'smoothie' ? 20 : 0);
  const im = (1 + .02 * (t.heartOfTheWild || 0)) * kings;
  const sm = (1 + .05 * (t.livingSpirit || 0)) * kings * (fx.has('mushroom') ? 1.05 : 1);
  int *= im;
  const hp = g.hp + (k.cleric ? 40 : 0) + (k.food === 'tea' ? 44 : 0) + (k.oil ? 20 : 0);
  const mp5 = g.mp5 + (k.mageblood ? 20 : 0) + (k.oil ? 10 : 0);          // multiplied by Innervate
  const tick5 = (b.wisdom ? 36 : 0) + (b.manaspring ? 25 : 0);            // not multiplied by Innervate
  const crit = BASE.crit + int * BASE.critPerInt + [0, 2, 4][t.naturesMajesty || 0] + (b.critaura ? 3 : 0) + g.crit / 14;
  const mana = BASE.mana + Math.min(int, 20) + 15 * Math.max(0, int - 20) + (k.flask ? 2000 : 0);
  return { hp, int, spiBase: spi, sm, spi: spi * sm, mp5, tick5, crit, haste: g.haste / 10 + (c.hastePct || 0), mana, smcd, fx };
}

const regenOf = s => s <= 50 ? s / 4 : 6.25 + s / 8;

function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Binary heap of [time, ...] events
function Heap() { const h = []; return {
  get top() { return h.length ? h[0][0] : Infinity; },
  push(e) { let i = h.push(e) - 1; while (i) { const p = i - 1 >> 1; if (h[p][0] <= e[0]) break; h[i] = h[p]; i = p; } h[i] = e; },
  pop() { const r = h[0], e = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= e[0]) break; h[i] = h[c]; i = c; } h[i] = e; } return r; } }; }

function fight(c, st, R, out) {
  const T = c.length, t = c.talents || {}, k = c.cons || {}, N = Math.max(5, c.targets || 10), wgN = c.wgTargets || 5;
  const gon = 1 + .02 * (t.giftOfNature || 0), gen = 1 + .02 * (t.genesis || 0), irej = 1 + .05 * (t.improvedRejuvenation || 0);
  const spl = !!t.naturesSplendor, rejTicks = spl ? 5 : 4, rgTicks = spl ? 9 : 7, share = [0, .17, .33, .5][t.reflection || 0];
  const tranq = 1 - .02 * (t.tranquilSpirit || 0), nat = .1 * (t.naturalist || 0), rgCrit = 10 * (t.improvedRegrowth || 0);
  const fx = st.fx, H = st.hp, act = Math.min(1, Math.max(.3, c.activity || 1));
  const ev = Heap(), rej = new Array(N).fill(null), rg = new Array(N).fill(null);
  let now = 0, mana = st.mana, lastCast = -9, cc = 0, omenICD = 0, serial = 0, ns = 0, nsCD = 0, smCD = 0, wgCD = 0, tqCD = 0, ngUntil = -1;
  let potCD = 0, runeCD = 0, innUntil = -1, innLeft = c.innervates == null ? 1 : c.innervates, innNext = 0, nInn = 0;
  let insight = -1, insightCD = 0, dragon = -1, serenity = -1, serCD = 0, elune = -1, eluneCD = 0, ley = -1, leyCD = 0, burst = -1, burstCD = 0, windUntil = -1, windCD = 0, sigCD = 0, recCD = 0, tapUntil = -1, tapCD = 0, manaICD = 0;
  const buckets = out.tl, bw = out.bw, src = out.src;

  const spirit = () => (st.spiBase + (now < dragon ? 150 : 0) + (now < serenity ? 72 : 0)) * st.sm * (now < insight ? 2 : 1);
  const crit = extra => Math.min(1, (st.crit + extra + (now < elune ? 10 : 0)) / 100);
  const heal = (fam, amount, extra) => {
    if (now > T) return;
    const v = R() < crit(extra) ? amount * 1.5 : amount; out.raw[fam] += v; buckets[Math.min(buckets.length - 1, now / bw | 0)].heal += v;
  };
  const gain = (key, v) => { const g = Math.min(v, st.mana - mana); mana += g; src[key] += g; };
  const step = d => { // regenerate for d seconds, with buffs constant during it
    const casting = now - lastCast < 5, inn = now < innUntil, s = regenOf(spirit()) * (casting && !inn ? share : 1), lm = now < ley ? (c.leyline || 1.5) : 1;
    const base = (s + st.mp5 / 5) * lm * d; gain('spirit', s * lm * d); gain('mp5', (st.mp5 / 5 * lm + st.tick5 / 5) * d);
    if (inn) gain('innervate', base * 4);
    if (now < windUntil) gain('trinket', 63 * d); if (now < tapUntil) gain('trinket', 125 * d);
    now += d;
  };
  const events = () => { while (ev.top <= now + 1e-9) { const e = ev.pop(), keep = now; now = e[0]; e[1](); now = keep; } };
  const advance = to => { // small steps so buff ends, the five second rule and HoT events fall in the right place
    while (now < to - 1e-9) { const nx = Math.min(to, ev.top > now ? ev.top : now + 1e-6, now + .5); step(Math.max(nx - now, 1e-6)); events();
      const b = now / 5 | 0; while (out.mi <= b && out.mi < out.mana.length) out.mana[out.mi++] += mana / st.mana; }
  };
  const bloom = () => { if (t.bloom) heal('bloom', spirit(), 0); };
  const hot = (arr, i, ticks, per, amount, fam, extra) => {
    const id = ++serial, start = now; arr[i] = { id, end: now + ticks * per };
    for (let n = 1; n <= ticks; n++) ev.push([start + n * per, () => { if (!arr[i] || arr[i].id !== id) return; heal(fam, amount, extra); if (n === ticks) { arr[i] = null; bloom(); } }]);
  };
  const cooldowns = () => {
    const miss = st.mana - mana;
    if (k.potion && now >= potCD && miss >= 2250) { gain('potion', 1350 + 900 * R()); potCD = now + 120; out.pots++; }
    if (k.rune && now >= runeCD && miss >= 1500) { gain('rune', 900 + 600 * R()); runeCD = now + 120; out.runes++; }
    if (fx.has('sigil') && now >= sigCD && miss > 500) { gain('trinket', 400); sigCD = now + 180; }
    if (fx.has('recomb') && now >= recCD && miss > 400) { gain('trinket', 228 + 152 * R()); recCD = now + 300; }
    if (fx.has('wind') && now >= windCD && miss > 700) { windUntil = now + 10; windCD = now + 900; }
    if (fx.has('mindtap') && now >= tapCD && miss > 1300) { tapUntil = now + 10; tapCD = now + 420; }
    if (fx.has('burst') && now >= burstCD && miss > 600) { burst = now + 10; burstCD = now + 360; }
    if (innLeft > 0 && now >= innUntil && now >= innNext && (mana < st.mana * .6 || T - now < 25 * innLeft)) {
      innLeft--; nInn++; innUntil = now + 20; innNext = now + 20;
      if (nInn === 1) { mana -= 62; if (fx.has('serenity') && now >= serCD) { serenity = now + 15; serCD = now + 360; } advance(now + gcd()); }
    } else if (fx.has('serenity') && now >= serCD && innLeft <= 0 && miss > 1000) { serenity = now + 15; serCD = now + 360; }
    if (c.race === 'nightelf' && now >= eluneCD) { elune = now + 15; eluneCD = now + 180; }
    if ((c.race === 'highorder' || c.race === 'windshaper') && now >= leyCD && miss > 1500) { ley = now + 15; leyCD = now + 120; }
    if (t.naturesSwiftness && now >= nsCD) { ns = 1; }
  };
  const speed = () => (1 + st.haste / 100) * (now < ngUntil ? 1.1 : 1);
  const gcd = () => Math.max(1, 1.5 / speed());

  // ----- rotation -----
  const list = c.rotation.list, mix = c.rotation.mode === 'mix' ? c.rotation.mix : null;
  const sumMix = mix ? mix.reduce((a, m) => a + m[1], 0) : 0, done = mix ? mix.map(() => 0) : null; let nDone = 0;
  const last = list ? list.map(() => -1e9) : null;
  const costOf = id => { if (cc) return 0; const s = SPELLS[id]; let v = s.cost * (s.fam === 'ht' || s.fam === 'tq' ? tranq : 1); if (now < burst) v = Math.max(0, v - 150); return v; };
  const count = arr => { let n = 0; for (const x of arr) if (x) n++; return n; };
  const ready = id => {
    const f = SPELLS[id].fam;
    if (f === 'rej') return rej.some(x => !x); if (f === 'rg') return rg.some(x => !x);
    if (f === 'wg') return !!t.wildGrowth && now >= wgCD; if (f === 'tq') return now >= tqCD;
    if (f === 'sm') return !!t.swiftmend && now >= smCD && (rej.some(x => x) || rg.some(x => x));
    return true;
  };
  const choose = () => {
    // Free Clearcasting casts go to Wild Growth when it is ready, as good players do
    if (cc && c.smartCC !== false && ready('wg3') && (mix ? mix : list.map(a => [a.off ? '' : a.spell])).some(m => m[0] === 'wg3')) {
      if (mix) { const i = mix.findIndex(m => m[0] === 'wg3'); return { id: 'wg3', ok() { done[i]++; nDone++; } }; }
      const i = list.findIndex(a => a.spell === 'wg3' && !a.off); return { id: 'wg3', ok() { last[i] = now; } }; }
    if (mix) { let b = -1, bd = -1e9; for (let i = 0; i < mix.length; i++) { if (!ready(mix[i][0])) continue; const d = mix[i][1] / sumMix * (nDone + 1) - done[i]; if (d > bd) { bd = d; b = i; } }
      if (b < 0 || mana < costOf(mix[b][0])) return null; return { id: mix[b][0], ok() { done[b]++; nDone++; } }; }
    const pct = mana / st.mana * 100;
    for (let i = 0; i < list.length; i++) { const a = list[i]; if (a.off || !SPELLS[a.spell]) continue;
      if (pct < (a.manaAbove || 0) || (a.manaBelow && pct > a.manaBelow) || now - last[i] < (a.every || 0) || mana < costOf(a.spell) || !ready(a.spell)) continue;
      const f = SPELLS[a.spell].fam; if (a.max && ((f === 'rej' && count(rej) >= a.max) || (f === 'rg' && count(rg) >= a.max))) continue;
      if (a.clearcast && !cc) continue;
      return { id: a.spell, ok() { last[i] = now; } }; }
    return null;
  };
  const pick = arr => { // a free target; Regrowth prefers one that already has Rejuvenation when the idol rewards it
    if (arr === rg && fx.has('idolrejuv')) for (let i = 0; i < N; i++) if (!rg[i] && rej[i]) return i;
    for (let j = 0; j < N; j++) { const i = arr === rg ? N - 1 - j : j; if (!arr[i]) return i; } return 0; };

  while (now < T) {
    cooldowns();
    const a = choose();
    if (!a) { if (out.oom > now && mana < 335) out.oom = now; advance(now + .25); continue; }
    const s = SPELLS[a.id], cost0 = costOf(a.id), free = cc && cost0 === 0, f = s.fam;
    let ct = s.cast ? s.cast - (f === 'ht' || f === 'wg' ? nat : 0) : 0; const baseCt = ct;
    if (ns && ct && (f === 'ht' || f === 'wg' || f === 'rg') && (f !== 'rg' || !mix || !mix.some(m => /wg|ht/.test(m[0])))) { ct = 0; ns = 0; nsCD = now + 180; }
    ct /= speed(); const g = gcd(), begin = now;
    if (ct) advance(now + ct);
    if (now > T) break;
    mana -= cost0; out.spent += cost0; if (free) cc = 0; else lastCast = now;
    a.ok(); out.casts[a.id] = (out.casts[a.id] || 0) + 1;
    if (f === 'rej') hot(rej, pick(rej), rejTicks, 3, (s.t[0] + s.t[1] * H) * gon * irej * gen, 'rej', 0);
    else if (f === 'rg') { const i = pick(rg); let d = (s.d[0] + s.d[1] * H) * gon; if (fx.has('idolrejuv') && rej[i]) d *= 1.05; const was = R; const cr = crit(rgCrit);
      if (t.naturesGrace && R() < cr) ngUntil = now + 3; heal('rg', d, rgCrit); hot(rg, i, rgTicks, 3, (s.t[0] + s.t[1] * H) * gon * gen, 'rg', rgCrit); rg[i].rank = s; }
    else if (f === 'wg') { wgCD = now + 6; const m = gon * gen, b = (s.t[0] + s.t[1] * H) * m, d = s.t[0] * m / 7, z = now;
      for (let n = 1; n <= 7; n++) ev.push([z + n, () => { for (let q = 0; q < wgN; q++) heal('wg', b + (4 - n) * d, 0); }]); }
    else if (f === 'sm') { smCD = now + 15 - st.smcd; let best = 0;
      for (let i = 0; i < N; i++) { if (rg[i]) best = Math.max(best, rgTicks * (rg[i].rank.t[0] + .071 * H) * gon * gen); if (rej[i]) best = Math.max(best, rejTicks * (161 + .2 * H) * gon * irej * gen); }
      heal('sm', best, 0); }
    else if (f === 'ht') heal('ht', (s.d[0] + s.d[1] * H) * gon, 0);
    else if (f === 'tq') { tqCD = now + 300 * (1 - .3 * (t.improvedTranquility || 0)); const v = (s.t[0] + s.t[1] * H) * gen, z = now;
      for (let n = 1; n <= 5; n++) ev.push([z + 2 * n, () => { for (let q = 0; q < wgN; q++) heal('tq', v, 0); }]); advance(now + 10 / speed()); }
    if (fx.has('synthesis') && (f === 'rej' || f === 'rg')) smCD -= 1;
    // procs
    const pt = Math.max(1.5, baseCt); let rolls = f === 'wg' ? wgN : 1;
    while (rolls--) if (now >= omenICD && R() < 2 * pt / 60) { cc = 1; omenICD = now + 1; out.omen++; }
    if (fx.has('insight') && now >= insightCD && R() < .35) { insight = now + 10; insightCD = now + 45; out.ins++; }
    if (fx.has('dragon') && R() < .03) { dragon = now + 15; out.drg++; }
    if (fx.has('bounty') && R() < pt / 60) gain('trinket', 200);
    if (fx.has('manaproc') && R() < .05) gain('trinket', 200);
    const busy = Math.max(g, now - begin); if (now - begin < g) advance(begin + g);
    if (act < 1) advance(now + busy * (1 / act - 1) * (.4 + 1.2 * R()));
  }
  events(); out.left += Math.max(0, mana); out.end = Math.max(0, mana) / st.mana;
}

function run(c) {
  const st = stats(c), n = c.iterations || 500, T = c.length, bw = 5, nb = Math.ceil(T / bw), oh = c.overheal || {};
  const zero = () => ({ rg: 0, rej: 0, wg: 0, bloom: 0, sm: 0, ht: 0, tq: 0 });
  const o = { raw: zero(), casts: {}, src: { spirit: 0, mp5: 0, innervate: 0, potion: 0, rune: 0, trinket: 0 }, spent: 0, left: 0, omen: 0, ins: 0, drg: 0, pots: 0, runes: 0, bw, tl: Array.from({ length: nb }, () => ({ heal: 0 })), mana: new Array(nb + 1).fill(0) };
  let sum = 0, sq = 0, oomN = 0, oomT = 0; const per = [];
  for (let i = 0; i < n; i++) {
    const before = { ...o.raw }; o.oom = Infinity; o.mi = 0;
    fight(c, st, rng((c.seed || 1) * 7919 + i * 104729), o);
    while (o.mi < o.mana.length) o.mana[o.mi++] += o.end;
    let e = 0; for (const f of FAMS) e += (o.raw[f] - before[f]) * (1 - (oh[f] || 0)); e /= T; per.push(e); sum += e; sq += e * e;
    if (o.oom < T) { oomN++; oomT += o.oom; }
  }
  const mean = sum / n, sd = Math.sqrt(Math.max(0, sq / n - mean * mean)); per.sort((a, b) => a - b);
  const fam = {}; let raw = 0; for (const f of FAMS) { fam[f] = { raw: o.raw[f] / n, eff: o.raw[f] / n * (1 - (oh[f] || 0)) }; raw += o.raw[f] / n; }
  const casts = {}; for (const x in o.casts) casts[x] = o.casts[x] / n; const src = {}; for (const x in o.src) src[x] = o.src[x] / n;
  return { hps: mean, rawHps: raw / T, total: mean * T, se: sd / Math.sqrt(n), lo: per[n * .05 | 0], hi: per[Math.min(n - 1, n * .95 | 0)], fam, casts, src, spent: o.spent / n, left: o.left / n, pots: o.pots / n, runes: o.runes / n, omen: o.omen / n, insights: o.ins / n, dragons: o.drg / n,
    oomShare: oomN / n, oomAt: oomN ? oomT / oomN : null, tl: o.tl.map(x => x.heal / n / bw), mana: o.mana.map(x => x / n), stats: { ...st, fx: [...st.fx] } };
}

const api = { run, stats, SPELLS, SETS, RACES, FAMS, regenOf };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const { id, jobs } = e.data; for (let i = 0; i < jobs.length; i++) self.postMessage({ id, i, n: jobs.length, r: run(jobs[i]) }); };
else self.HealSim = api;
