'use strict';
{
const VERSION = '0.7';
const $ = id => document.getElementById(id), D = globalThis.DATA, HS = self.HealSim, KEY = 'restosim-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sg = (n, d = 1) => (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(d), mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const TABS = [['gear', 'Character'], ['sets', 'Tier sets'], ['talents', 'Talents'], ['buffs', 'Buffs'], ['rotation', 'Rotation'], ['results', 'Results'], ['values', 'Stat values'], ['wh', 'Vs Wowhead'], ['about', 'About']];
const SLOTS = [['head', 'Head'], ['neck', 'Neck'], ['shoulder', 'Shoulders'], ['back', 'Back'], ['chest', 'Chest'], ['wrist', 'Wrists'], ['weapon', 'Weapon'], ['offhand', 'Off hand'], ['idol', 'Idol'], ['hands', 'Hands'], ['waist', 'Waist'], ['legs', 'Legs'], ['feet', 'Feet'], ['finger1', 'Ring 1'], ['finger2', 'Ring 2'], ['trinket1', 'Trinket 1'], ['trinket2', 'Trinket 2']];
const kind = s => s.replace(/\d$/, ''), ITEM = new Map(D.items.map(i => [i.i, i])), STN = ['healing', 'intellect', 'spirit', 'mana per 5 s', 'crit', 'haste'], SK = ['hp', 'int', 'spi', 'mp5', 'crit', 'haste'];
const FXT = { dragon: '3% chance per cast: +150 Spirit for 15 s', serenity: 'Use: +72 Spirit for 15 s', burst: 'Use: spells cost 150 less for 10 s', wind: 'Use: 63 mana a second for 10 s', mindtap: 'Use: 1,250 mana over 10 s', sigil: 'Use: 400 mana, every 3 min', recomb: 'Use: 228 to 380 mana, every 5 min (Engineering)', synthesis: 'Heal-over-time casts cut Swiftmend\'s cooldown by 1 s', swiftness: 'Swiftmend cooldown −3 s', mushroom: 'Spirit +5%', idolrejuv: 'Regrowth\'s first heal +5% on targets with Rejuvenation' };
const BUFFS = [['mark', 'Gift of the Wild', '+16 all stats'], ['kings', 'Blessing of Kings', '+10% stats'], ['spirit', 'Prayer of Spirit', '+40 Spirit'], ['arcane', 'Arcane Brilliance', '+31 Intellect'], ['wisdom', 'Blessing of Wisdom', '36 mana per 5 s'], ['manaspring', 'Mana Spring Totem', '25 mana per 5 s'], ['critaura', 'Leader of the Pack or Moonkin Aura', '+3% crit']];
const CONS = [['flask', 'Flask of Distilled Wisdom', '+2,000 mana'], ['cleric', "Greater Cleric's Elixir", '+40 healing'], ['mageblood', 'Greater Mageblood Elixir', '20 mana per 5 s'], ['tea', "Sage's Tea", '+44 healing'], ['kreeg', "Kreeg's Stout Beatdown", '+25 Spirit, −5 Intellect'], ['oil', 'Lesser Mana Oil', '+20 healing, 10 mana per 5 s'], ['potion', 'Major Mana Potion', '1,350 to 2,250 mana, every 2 min'], ['rune', 'Demonic or Dark Rune', '900 to 1,500 mana, every 2 min']];
const TT = { genesis: ['Heals over time +2% per point', 1], naturesMajesty: ['Crit chance +2% per point', 1], naturesSplendor: ['Rejuvenation lasts 3 s longer and Regrowth 6 s longer', 1], naturesGrace: ['Crits of direct heals speed up casting by 10% for 3 s (Regrowth crits only here)', 1], heartOfTheWild: ['Intellect +2% per point', 1], naturalist: ['Healing Touch and Wild Growth cast 0.1 s faster per point', 1], reflection: ['17, 33 or 50% of mana regeneration continues while casting', 1], giftOfNature: ['Healing +2% per point (not Tranquility or Bloom)', 1], bloom: ['Rejuvenation and Regrowth heal for 100% of your Spirit when they run out', 1], tranquilSpirit: ['Healing Touch and Tranquility cost 2% less per point', 1], improvedRejuvenation: ['Rejuvenation heals 5% more per point', 1], swiftmend: ['Heals at once for a full Rejuvenation or Regrowth, which stays on the target', 1], naturesSwiftness: ['The next cast-time heal is instant, every 3 min', 1], livingSpirit: ['Spirit +5% per point', 1], improvedTranquility: ['Tranquility cooldown −30% per point', 1], improvedRegrowth: ['Regrowth crit chance +10% per point, ticks included', 1], wildGrowth: ['Unlocks Wild Growth, which heals a party over 7 s', 1] };
const T13 = { starlightWrath: 5, genesis: 5, naturesMajesty: 2, naturesSplendor: 1, naturesFocus: 5, heartOfTheWild: 5, naturalist: 5, reflection: 3, giftOfNature: 5, bloom: 1, improvedRejuvenation: 3, swiftmend: 1, naturesSwiftness: 1, livingSpirit: 3, improvedRegrowth: 5, wildGrowth: 1 };
const T11 = { ...T13, starlightWrath: 3, improvedTranquility: 2 };
const SP = HS.SPELLS, spName = id => SP[id].name + (SP[id].rank ? ` (rank ${SP[id].rank})` : '');
const FN = { rg: 'Regrowth', rej: 'Rejuvenation', wg: 'Wild Growth', bloom: 'Bloom', sm: 'Swiftmend', ht: 'Healing Touch', tq: 'Tranquility' };
const LIST = [{ spell: 'sm', max: 0, every: 25, manaAbove: 0 }, { spell: 'wg3', max: 0, every: 25, manaAbove: 15 }, { spell: 'rg9', max: 4, every: 0, manaAbove: 0 }, { spell: 'rej10', max: 5, every: 0, manaAbove: 0 }];

const mostGear = () => { const m = D.most, one = s => (m[s] || [0])[0], en = {}; for (const s in D.ench) en[s] = D.ench[s][0].i; const g = {};
  for (const [s] of SLOTS) { const k = kind(s), id = /2$/.test(s) ? m[k][1] : one(k); g[s] = [id, en[k] || 0]; } return g; };
const topGear = () => { const g = {}, n = {}; for (const [s, id, e] of D.top) { const two = s === 'finger' || s === 'trinket'; n[s] = (n[s] || 0) + 1; g[two ? s + n[s] : s] = [id, (D.ench[s] || []).some(x => x.i === e) ? e : 0]; } return g; };
const fresh = () => ({ gear: mostGear(), talents: { ...T13 }, buffs: Object.fromEntries(BUFFS.map(b => [b[0], 1])), cons: Object.fromEntries(CONS.map(b => [b[0], 1])), race: 'nightelf', innervates: 'auto', activity: null, iterations: 1000, length: 240, raid: 'hyjal', mode: 'mix', mix: null, list: LIST.map(a => ({ ...a })), tab: 'gear', ref: null, pref: {} });
let S = fresh();
const merge = o => { if (!o || typeof o !== 'object') return; const f = fresh(); for (const k in f) if (o[k] !== undefined) f[k] = o[k]; for (const s in f.gear) if (!f.gear[s] || (f.gear[s][0] && !ITEM.has(f.gear[s][0]))) f.gear[s] = [0, 0]; f.list = (f.list || []).filter(a => SP[a.spell]); S = f; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} self.claude?.hot?.snapshot(() => S); };

// ---------- from the setup to a simulation job ----------
const prof = () => D.prof[S.raid], lenKey = t => t < 120 ? '1-2' : t < 180 ? '2-3' : t < 240 ? '3-4' : t < 300 ? '4-5' : '5+';
const innAt = t => S.innervates === 'auto' ? Math.round(D.innByLen[lenKey(t)]) : +S.innervates;
function job(over = {}) {
  const s = { ...S, ...over }, g = { hp: 0, int: 0, spi: 0, mp5: 0, crit: 0, haste: 0, ...(over.add || {}) }, fx = [], sets = {}; let hastePct = 0;
  const two = ITEM.get(s.gear.weapon[0])?.h;
  for (const [sl] of SLOTS) { if (sl === 'offhand' && two) continue; const [id, en] = s.gear[sl] || [0, 0], it = ITEM.get(id); if (!it) continue;
    it.t.forEach((v, i) => g[SK[i]] += v); if (it.f) fx.push(it.f); if (it.e) sets[it.e] = (sets[it.e] || 0) + 1;
    const e = (D.ench[kind(sl)] || []).find(x => x.i === en); if (e) { e.t.forEach((v, i) => g[SK[i]] += v); if (e.f) fx.push(e.f); if (e.h) hastePct++; } }
  for (const k of over.noSets || []) delete sets[k];
  const p = prof(), cons = { ...s.cons, food: s.cons.tea ? 'tea' : '' };
  return { length: s.length, iterations: s.iterations, seed: 1, talents: s.talents, race: s.race, gear: g, fx: fx.filter(f => !(over.noFx || []).includes(f)), sets, hastePct, buffs: s.buffs, cons, innervates: innAt(s.length), activity: (s.activity || p.act * 100) / 100, targets: s.raid === 'barrow' ? 10 : 20, wgTargets: 5, overheal: p.oh,
    rotation: s.mode === 'mix' ? { mode: 'mix', mix: Object.entries(s.mix || p.mix).filter(m => m[1] > 0) } : { mode: 'list', list: s.list.map(a => ({ ...a })) } };
}
// ---------- worker pool ----------
let pool = null, seq = 0;
function startPool() { if (pool) return; pool = []; try { const n = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)); for (let i = 0; i < n; i++) { const w = new Worker('sim.js'); w.busy = null; w.onmessage = e => { const b = w.busy; w.busy = null; b.ok(e.data.r); pump(); }; w.onerror = () => { pool = []; const b = w.busy; if (b) b.ok(HS.run(b.job)); while (queue.length) { const q = queue.shift(); q.ok(HS.run(q.job)); } }; pool.push(w); } } catch (e) { pool = []; } }
const queue = [];
function pump() { for (const w of pool) if (!w.busy && queue.length) { w.busy = queue.shift(); w.postMessage({ id: ++seq, jobs: [w.busy.job] }); } }
const simulate = jb => new Promise(ok => { startPool(); if (!pool.length) return setTimeout(() => ok(HS.run(jb)), 0); queue.push({ job: jb, ok }); pump(); });
const many = async (jobs, tick) => { let n = 0; return Promise.all(jobs.map(j => simulate(j).then(r => { tick && tick(++n, jobs.length); return r; }))); };
// ---------- icons: open fantasy glyphs, or the player's own game icons ----------
const IC = globalThis.ICONS, WI = D.wi; let REAL = {}; const WEB = globalThis.WEB; // WEB is set only on the public website: icons come from Wowhead's image server there
const real = n => n ? REAL[n] || (WEB ? WEB.icons + n + '.jpg' : '') : '', pic = (u, g) => `<img src="${u}" alt="" data-g="${g}">`;
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.dataset.g) i.outerHTML = glyph(i.dataset.g); }, true);
const TW = {}; for (const t of D.trees) for (const x of t.t) TW[x.k] = x.w;
const SCH = [['#a4d65e', '#1f4a1c'], ['#8fc4ff', '#14306b'], ['#d9a8ff', '#3a1a66'], ['#ffd070', '#5e3a08'], ['#8ff0d8', '#0f4a46'], ['#ffb08a', '#5e200f'], ['#e4e0d4', '#3c3a36']];
const ibox = (inner, l, d) => `<span class="ic" aria-hidden="true" style="--l:${l};--d:${d}">${inner}</span>`;
const glyph = g => `<svg viewBox="0 0 512 512">${/^</.test(IC.P[g]) ? IC.P[g] : `<path d="${IC.P[g]}"/>`}</svg>`;
const icon = k => { const s = IC.S[k] || IC.S.set, r = real(WI[k] || TW[k]); return ibox(r ? pic(r, s[0]) : glyph(s[0]), s[1], s[2]); };
const itIcon = (it, slot) => { const s = it ? it.s : kind(slot), G = IC.GL[s === 'weapon' ? 'w' + (it?.w || 4) : s] || IC.GL.w4, h = it ? it.i * 2654435761 >>> 0 : 0, c = it ? SCH[(h >>> 8) % SCH.length] : ['#8d806d', '#1c1712']; const g = G[h % G.length], u = real(it?.k); return ibox(u ? pic(u, g) : glyph(g), c[0], c[1]); };
// Mouseover: on the website an item is a link that Wowhead's own tooltip script reads; without that script the page shows its own stats
const HOV = matchMedia('(hover:hover)').matches, WHQ = { mark: 'spell=21850', kings: 'spell=25898', spirit: 'spell=27681', arcane: 'spell=23028', wisdom: 'spell=25894', manaspring: 'spell=10497', flask: 'item=13511', cleric: 'item=250333', mageblood: 'item=250341', tea: 'item=249870', kreeg: 'item=18284', oil: 'item=20747', potion: 'item=13444', rune: 'item=12662' };
const whLink = (html, q, more = '') => !(WEB && HOV) || !q ? html : html.replace(/^<button/, `<a role="button" target="_blank" rel="noopener" href="https://www.wowhead.com/forever/${q}" data-wowhead="${q}&amp;domain=forever${more}"`).replace(/<\/button>$/, '</a>');
const wornPcs = i => { if (!i.e) return ''; const L = SLOTS.map(([s]) => ITEM.get(S.gear[s][0])).filter(x => x?.e === i.e).map(x => x.i); if (!L.includes(i.i)) L.push(i.i); return '&amp;pcs=' + L.join(':'); };
const spIcon = id => icon(id.replace(/\d+$/, ''));
// ---------- ranks, simulated beforehand for every item seen in the logs ----------
const RAID = /Hyjal Summit|Barrow Deeps|Onyxia|Molten Core|Blackwing Lair|Ahn'Qiraj|Naxxramas|Zul'Gurub/;
const preOf = (id, t = S.length) => D.pre[Math.min(5, Math.max(1, Math.round(t / 60)))][id];
const listOf = (k, noRaid) => D.items.filter(i => i.s === k && preOf(i.i) != null && !(noRaid && RAID.test(i.z || ''))).sort((a, b) => preOf(b.i) - preOf(a.i));
const rankOf = it => { const i = listOf(it.s).indexOf(it); return i < 0 ? 0 : i + 1; };
const tier = r => !r ? 'fil' : r === 1 ? 'bis' : r <= 3 ? 'top' : r <= 6 ? 'good' : 'fil';
const rankTxt = r => !r ? '–' : r === 1 ? 'BiS' : r;
const bestGear = nr => { const g = mostGear(), b = D.best[Math.min(5, Math.max(1, Math.round(S.length / 60)))][nr ? 1 : 0]; for (const s in b) g[s] = [b[s], g[s][1]]; return g; };
// ---------- set bonuses ----------
const BON = { hp: v => `+${v} healing power`, spi: v => `+${v} Spirit`, mp5: v => `${v} mana per 5 s`, crit: v => `+${v / 14}% crit`, smcd: v => `Swiftmend cooldown −${v} s`, bounty: () => 'casts can restore 200 mana, about once a minute', manaproc: () => '5% chance per cast to restore 200 mana' };
const bonTxt = b => Object.entries(b).map(([k, v]) => BON[k](v)).join(', ');
const setCount = g => { const c = {}, two = ITEM.get(g.weapon[0])?.h; for (const [s] of SLOTS) { if (s === 'offhand' && two) continue; const e = ITEM.get(g[s]?.[0])?.e; if (e) c[e] = (c[e] || 0) + 1; } return c; };
// what a change of gear does to set bonuses: [{id, from, to, won: [pieces], lost: [pieces]}]
const setDiff = (a, b) => { const A = setCount(a), B = setCount(b), o = []; for (const id of new Set([...Object.keys(A), ...Object.keys(B)])) { const x = A[id] || 0, y = B[id] || 0; if (x === y) continue; const n = Object.keys(HS.SETS[id].b).map(Number); o.push({ id, from: x, to: y, won: n.filter(z => x < z && y >= z), lost: n.filter(z => x >= z && y < z) }); } return o; };

// ---------- main run ----------
let last = null, curve = [], runNo = 0, stale, cap = 0;
async function go() {
  const me = ++runNo; $('run').disabled = true; $('run').textContent = 'Simulating…';
  const r = await simulate(job()); if (me !== runNo) return; last = r; drawTop(); drawResults(); $('run').disabled = false; $('run').textContent = 'Simulate';
  const tops = await many([topGear(), bestGear()].map(x => job({ iterations: 500, gear: { ...mostGear(), ...x } }))); if (me !== runNo) return; cap = Math.max(...tops.map(x => x.hps)); drawRing();
  const L = [60, 90, 120, 180, 240, 300, 360, 480], c = await many(L.map(t => job({ length: t, iterations: 200 }))); if (me !== runNo) return; curve = L.map((t, i) => [t / 60, c[i].hps]); drawDots();
}
const changed = () => { save(); drawStats(); clearTimeout(stale); stale = setTimeout(go, 350); };

function drawTop() {
  const r = last; $('hps').textContent = fmt(r.hps);
  $('kv').innerHTML = [['Before overhealing', fmt(r.rawHps)], ['Total healing', fmt(r.total)], ['Mana left at the end', fmt(r.left)], ['First out of mana', r.oomShare > .5 ? mmss(r.oomAt) : 'Not in most fights']].map(([a, b]) => `<div><span class="dim">${a}</span><b>${b}</b></div>`).join('');
  const f = S.ref; $('clrRef').hidden = !f;
  if (f) { const d = (r.hps / f.hps - 1) * 100, e = 196 * Math.hypot(r.se, f.se) / f.hps, same = f.length === S.length && f.raid === S.raid; $('cmp').innerHTML = `<b class="${d >= 0 ? 'up' : 'dn'}">${sg(d)}%</b> ±${e.toFixed(1)} vs ${fmt(f.hps)}${same ? '' : ' <span class="dim">(other fight length or raid)</span>'}`; } else $('cmp').innerHTML = '';
}
const svgText = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="14" fill="#b5a891" ${o}>${t}</text>`;
function drawDots() {
  const el = $('dots'), w = el.clientWidth, h = el.clientHeight; if (!w) return; const l = 44, b = 34, t = 12, rr = 12, X = m => l + (Math.min(m, 8.7) - .8) / 7.9 * (w - l - rr), Y = v => h - b - Math.min(v, 2100) / 2100 * (h - b - t);
  const ri = S.raid === 'hyjal' ? 0 : 1; let s = '';
  for (const v of [0, 500, 1000, 1500, 2000]) s += `<line x1="${l}" x2="${w - rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#3b3021"/>` + svgText(l - 8, Y(v) + 5, fmt(v), 'text-anchor="end"');
  for (let m = 1; m <= 8; m++) s += svgText(X(m), h - 12, m + (m === 8 ? ' min' : ''), 'text-anchor="middle"');
  for (const [r, m, v] of D.bench) if (r !== ri) s += `<circle cx="${X(m)}" cy="${Y(v)}" r="3" fill="#54473a"/>`;
  for (const [r, m, v] of D.bench) if (r === ri) s += `<circle cx="${X(m)}" cy="${Y(v)}" r="4.5" fill="#c3b69e" fill-opacity=".85"/>`;
  if (curve.length) s += `<path d="M${curve.map(p => X(p[0]) + ' ' + Y(p[1])).join('L')}" fill="none" stroke="#ffb01f" stroke-width="3"/>`;
  if (last) { const x = X(S.length / 60), y = Y(last.hps); s += `<circle cx="${x}" cy="${y}" r="9" fill="#ffb01f" stroke="#1d1814" stroke-width="3"/>`; }
  s += `<g font-weight="600"><circle cx="${l + 12}" cy="${h - b - 34}" r="4.5" fill="#c3b69e"/>${svgText(l + 24, h - b - 29, ri ? 'Top logged kills, Barrow Deeps' : 'Top logged kills, Hyjal Summit', 'style="fill:#c3b69e"')}<line x1="${l + 4}" x2="${l + 20}" y1="${h - b - 14}" y2="${h - b - 14}" stroke="#ffb01f" stroke-width="3"/>${svgText(l + 24, h - b - 9, 'Your druid, simulated', 'style="fill:#ffb01f"')}</g>`;
  el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.innerHTML = s;
}
// ---------- character ----------
const itemLine = it => it.t.map((v, i) => v ? `${v} ${STN[i]}` : '').filter(Boolean).join(', ') + (it.f ? (it.t.some(Boolean) ? '. ' : '') + FXT[it.f] : '');
const weights = () => S_w || { hp: 1, int: 1.5, spi: 1.9, mp5: 2.5, crit: 1, haste: 1 }; let S_w = null, picking = null, simmed = {};
const score = it => it.t.reduce((a, v, i) => a + v * (weights()[SK[i]] || 0), 0);
let undo = null, own = null, pick = 'head', sel = 0, pq = '', pall = false, noRaid = false, byWh = false; const LEFT = ['head', 'neck', 'shoulder', 'back', 'chest', 'wrist', 'hands'], RIGHT = ['waist', 'legs', 'feet', 'finger1', 'finger2', 'trinket1', 'trinket2'], BOT = ['weapon', 'offhand', 'idol'];
const slName = s => SLOTS.find(x => x[0] === s)[1], twoH = () => ITEM.get(S.gear.weapon[0])?.h;
function drawSlots() {
  const one = s => { const off = s === 'offhand' && twoH(), it = off ? null : ITEM.get((S.gear[s] || [0])[0]), r = it ? rankOf(it) : 0, t = tier(r);
    return whLink(`<button class="sl${it ? '' : ' emp'}${s === pick ? ' on' : ''}" id="s-${s}" data-s="${s}" style="--e:${it ? `var(--${it.q >= 4 ? 'top' : it.q === 3 ? 'good' : it.q === 2 ? 'green' : 'line'})` : 'var(--line)'};--g:${it && r && r <= 6 ? `color-mix(in srgb,var(--${t}) 45%,#0000)` : '#0000'};--c:var(--${t})" ${it ? `data-ti="${it.i}" data-te="${S.gear[s][1] || 0}"` : ''} data-tt="${esc(it ? it.n : slName(s))}|${esc(it ? slName(s) : off ? 'Your weapon takes both hands' : 'Empty')}" aria-label="${slName(s)}: ${esc(it ? it.n : 'empty')}">${itIcon(it, s)}${it && r ? `<span class="tg">${rankTxt(r)}</span>` : ''}</button>`, it && `item=${it.i}`, it ? (S.gear[s][1] ? '&amp;ench=' + S.gear[s][1] : '') + wornPcs(it) : ''); };
  $('dl').innerHTML = LEFT.map(one).join(''); $('dr').innerHTML = RIGHT.map(one).join(''); $('db').innerHTML = BOT.map(one).join('');
}
function drawPick() {
  const k = kind(pick), cur = S.gear[pick][0], other = /\d$/.test(pick) ? S.gear[k + (pick.endsWith('1') ? 2 : 1)][0] : 0, res = simmed[pick] || {}, base = preOf(cur) ?? null;
  const ranked = listOf(k, noRaid), pos = new Map(ranked.map((x, i) => [x.i, i + 1])), q = pq.toLowerCase(), extra = pall ? D.items.filter(i => i.s === k && preOf(i.i) == null && !(noRaid && RAID.test(i.z || ''))).sort((a, b) => score(b) - score(a)) : [];
  let A = [...ranked, ...extra].filter(i => i.n.toLowerCase().includes(q)); if (Object.keys(res).length) A = A.map((x, i) => [x, i]).sort((a, b) => (res[b[0].i]?.[0] ?? (b[0].i === cur ? 0 : -99)) - (res[a[0].i]?.[0] ?? (a[0].i === cur ? 0 : -99)) || a[1] - b[1]).map(x => x[0]);
  own = Object.keys(res).length ? new Map(A.filter(x => res[x.i] || x.i === cur).map((x, i) => [x.i, i + 1])) : null; if (own && !q) for (const x of A) pos.set(x.i, own.get(x.i) || 0);
  const wk = i => i.wr ? i.wr[0] + (i.h ? 50 : 0) : 999; if (byWh) A.sort((a, b) => wk(a) - wk(b)); $('oS').setAttribute('aria-pressed', !byWh); $('oW').setAttribute('aria-pressed', byWh);
  $('lH').innerHTML = `${slName(pick)} <span class="dim">best first</span>`; $('pQ').value = pq; $('pA').checked = pall; $('pR').checked = noRaid;
  $('rows').innerHTML = A.slice(0, 80).map(i => { const r = pos.get(i.i) || 0, d = res[i.i], v = i.i === cur ? '<span class="up">Worn</span>' : i.i === other ? '<span class="dim">Other slot</span>' : d ? `<b class="${d[0] >= 0 ? 'up' : 'dn'}">${sg(d[0])}%</b><small>±${d[1].toFixed(1)}</small>` : base != null && r ? `<span class="${preOf(i.i) >= base ? 'up' : 'dn'}">${sg(preOf(i.i) - base)}%</span>` : '';
    const ds = i.i === cur || i.i === other ? [] : setDiff(S.gear, { ...S.gear, [pick]: [i.i, 0] }), chip = [...ds.flatMap(x => x.won.map(n => `<small class="up">+${n}-piece bonus</small>`)), ...ds.flatMap(x => x.lost.map(n => `<small class="dn">−${n}-piece bonus</small>`))].join('');
    return whLink(`<button class="rw${i.i === sel ? ' on' : ''}" data-i="${i.i}" data-ti="${i.i}" style="--e:var(--${i.q >= 4 ? 'top' : i.q === 3 ? 'good' : 'line'})"><span class="rk" style="color:var(--${tier(r)})">${rankTxt(r)}</span><span class="rk" style="color:var(--${i.wr ? tier(i.wr[1] === 'BiS' ? 1 : i.wr[0]) : 'faint'})">${i.wr ? (i.wr[1] === 'BiS' ? 'BiS' : i.wr[0]) : '–'}</span>${itIcon(i)}<span><span class="n q${i.q}">${esc(i.n)}</span><small>${esc(i.z || 'No source listed yet')}</small></span><span class="v">${v}${chip}</span></button>`, `item=${i.i}`, wornPcs(i)); }).join('') || `<p class="dim" style="padding:10px">Nothing matches. Clear the search or tick “Also items neither list has”.</p>`;
  $('lN').textContent = Object.keys(res).length ? 'Ranked with your own setup. ± is the margin of error.' : 'Ranked by simulation, one slot at a time in the most-worn gear (5 Feralheart pieces), for a Hyjal fight of about this length. Differences under 0.3% are too close to call. Simulate the list to use your own gear and set bonuses. Wowhead ranks one-handed and two-handed weapons separately.';
  const E = D.ench[k]; $('enW').hidden = !(E && ITEM.get(cur)) || (pick === 'offhand' && twoH()); if (E) $('en').innerHTML = '<option value="0">No enchant</option>' + E.map(e => `<option value="${e.i}" ${e.i === S.gear[pick][1] ? 'selected' : ''}>${esc(e.f ? 'Insight: doubles Spirit for 10 s' : e.n)}</option>`).join('');
  drawPanel(other);
}
// put an item on; the previous one can be put back from the panel
function equip(id, en) {
  const old = S.gear[pick], res = simmed[pick]; if (old[0] === id) return; undo = { s: pick, id: old[0], en: old[1], to: id }; S.gear[pick] = [id, en ?? (old[1] || (id && D.ench[kind(pick)]?.[0].i) || 0)];
  simmed = {}; if (res && id && old[0]) { const b = res[id]; if (b) { const q = v => ((1 + v / 100) / (1 + b[0] / 100) - 1) * 100; simmed[pick] = Object.fromEntries([...Object.entries(res).filter(([k]) => +k !== id).map(([k, v]) => [k, [q(v[0]), v[1]]]), [old[0], [q(0), b[1]]]]); } }
  drawSlots(); drawPick(); changed();
}
function drawPanel(other) {
  const p = $('pan'), i = ITEM.get(sel); p.hidden = !i; $('char').classList.toggle('p', !!i); if (!i) return; const now = ITEM.get(S.gear[pick][0]), worn = now === i, back = worn && undo && undo.s === pick && undo.to === i.i, cur = back ? ITEM.get(undo.id) : now, gA = back ? { ...S.gear, [pick]: [undo.id, 0] } : S.gear, gB = back ? S.gear : { ...S.gear, [pick]: [i.i, 0] }, r = own && !pq ? own.get(i.i) || 0 : rankOf(i), SN = ['Healing power', 'Intellect', 'Spirit', 'Mana per 5 s', 'Crit rating', 'Haste rating'];
  const KN = { weapon: { 8: 'Staff', 4: 'Mace', 2: 'Dagger', 3: 'Fist weapon' }[i.w], offhand: 'Off hand', idol: 'Idol', finger: 'Ring', trinket: 'Trinket' }[i.s] || slName(i.s), d = simmed[pick]?.[i.i];
  const row = (a, b, c = '') => `<div class="l"><span>${a}</span><b class="${c}">${b}</b></div>`; let h = `<button class="x" id="pX" aria-label="Close">×</button><div class="h" style="--e:var(--${i.q >= 4 ? 'top' : i.q === 3 ? 'good' : 'line'})">${whLink(`<button class="pi" data-ti="${i.i}" aria-label="${esc(i.n)}">${itIcon(i)}</button>`, `item=${i.i}`, wornPcs(i))}<div><b class="q${i.q}" style="font-size:18px;line-height:1.2;display:block">${esc(i.n)}</b><span class="dim">${KN}, item level ${i.l}</span></div></div>`;
  h += `<div class="l"><span style="color:var(--${tier(r)});font-weight:700">${r === 1 ? 'Best in slot' : r ? 'Rank ' + r : 'Not ranked'}${own && !pq && r ? ' in your setup' : ''}</span>${i.wr ? `<span class="dim">Wowhead: ${i.wr[1]}, ${i.wr[0]} of ${D.items.filter(x => x.s === i.s && x.wr && !!x.h === !!i.h).length}</span>` : '<span class="dim">Not in Wowhead\'s list</span>'}${d ? `<b class="${d[0] >= 0 ? 'up' : 'dn'}">${sg(d[0])}% ±${d[1].toFixed(1)}</b>` : ''}</div>`;
  const cmp = (back || !worn) && cur && !(pick === 'offhand' && twoH());
  h += `<h3>${cmp ? (back ? 'Replaced' : 'Would replace') : 'Stats'}</h3>` + (cmp ? `<span class="q${cur.q}">${esc(cur.n)}</span>` : '') + '<div>' + i.t.map((v, x) => { const df = cmp ? v - cur.t[x] : v; return df ? row(SN[x], cmp ? (df > 0 ? '+' : '−') + Math.abs(df) : v, cmp ? (df > 0 ? 'up' : 'dn') : '') : ''; }).join('') + '</div>';
  if (i.x) h += `<p class="dim">${esc(i.x)}.</p>`; if (i.f && FXT[i.f]) h += `<p class="up">${FXT[i.f]}</p>`; if (cmp && cur.f && FXT[cur.f]) h += `<p class="dn">Lost: ${FXT[cur.f]}</p>`;
  const line = (id, n, c, pre) => `<p class="${c}">${pre}${n} pieces: ${bonTxt(HS.SETS[id].b[n])}</p>`; let st = '';
  if (worn && !back) { if (i.e) { const n = setCount(S.gear)[i.e]; st = row(esc(HS.SETS[i.e].name), `${n} worn`) + Object.keys(HS.SETS[i.e].b).map(z => line(i.e, z, n >= z ? 'up' : 'faint', '')).join(''); } }
  else for (const x of setDiff(gA, gB)) st += row(esc(HS.SETS[x.id].name), `${x.from} → ${x.to}`) + x.won.map(n => line(x.id, n, 'up', 'Gained, ')).join('') + x.lost.map(n => line(x.id, n, 'dn', 'Lost, ')).join('') + (x.won.length || x.lost.length ? '' : '<p class="dim">No bonus changes.</p>');
  if (st) h += `<h3>Set</h3><div>${st}</div>`;
  h += `<h3>Where to get it</h3><p>${esc(i.z || 'The item database lists no source yet.')}</p>${WEB ? `<a href="https://www.wowhead.com/forever/item=${i.i}" target="_blank" rel="noopener">See it on Wowhead</a>` : ''}<p class="dim">${i.u ? `Worn in ${i.u} of ${D.bench.length} logged kills.` : i.wr ? 'No logged druid wore it yet.' : 'No logged druid wore it. It may not be obtainable yet.'}</p>`;
  h += `<div class="a">${worn ? (back ? `<button class="rb" id="pBack">${cur ? 'Put the old one back' : 'Undo'}</button>` : '') + (back && cur ? '' : '<button class="rb" id="pOff">Take off</button>') : `<button class="rb" id="pOn" ${i.i === other ? 'disabled' : ''}>Equip</button>`}</div>`; p.innerHTML = h;
  $('pX').onclick = () => { const b = document.querySelector(`#rows [data-i="${sel}"]`), id = sel; sel = 0; drawPick(); document.querySelector(`#rows [data-i="${id}"]`)?.focus(); };
  if ($('pOff')) $('pOff').onclick = () => { equip(0); drawPick(); }; if ($('pOn')) $('pOn').onclick = () => equip(i.i); if ($('pBack')) $('pBack').onclick = () => { const u = undo; equip(u.id, u.en); undo = null; sel = u.id; drawPick(); };
}
async function simPick() {
  const s = pick, b = $('pSim'), cur = S.gear[s][0], ids = [...$('rows').querySelectorAll('[data-i]')].map(x => +x.dataset.i).filter(i => i !== cur && !(/\d$/.test(s) && i === S.gear[kind(s) + (s.endsWith('1') ? 2 : 1)][0])).slice(0, 20), was = JSON.stringify(job()); if (!ids.length) return; b.disabled = true;
  const it = Math.max(1500, S.iterations), en = S.gear[s][1], jobs = [job({ iterations: it }), ...ids.map(i => job({ iterations: it, gear: { ...S.gear, [s]: [i, en] } }))], r = await many(jobs, (n, m) => b.textContent = `${n} of ${m}`);
  if (was === JSON.stringify(job())) simmed[s] = Object.fromEntries(ids.map((id, i) => [id, [(r[i + 1].hps / r[0].hps - 1) * 100, 196 * Math.hypot(r[i + 1].se, r[0].se) / r[0].hps]])); b.disabled = false; b.textContent = 'Simulate this list'; drawPick();
}
function drawRing() {
  if (!last || !cap) return; const v = Math.min(1, last.hps / cap), n = 40; let s = ''; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * Math.PI, x = Math.sin(a), y = -Math.cos(a); s += `<line x1="${50 + x * 37}" y1="${50 + y * 37}" x2="${50 + x * 46}" y2="${50 + y * 46}" stroke="${i / n < v ? `hsl(${28 + 20 * i / n} 100% ${52 + 8 * i / n}%)` : '#3b3021'}" stroke-width="4"/>`; }
  $('ring').innerHTML = s + `<text x="50" y="59" text-anchor="middle" font-size="25" font-family="Marcellus,Georgia,serif" fill="#ffd13d">${Math.round(last.hps / cap * 100)}%</text>`; $('ring').setAttribute('aria-label', Math.round(last.hps / cap * 100) + '% of the best gear in this sim');
}
function drawStats() {
  const s = HS.stats(job()), spi = s.spi, share = [0, .17, .33, .5][S.talents.reflection || 0], rg = HS.regenOf(spi);
  $('stats').innerHTML = [['Healing power', fmt(s.hp)], ['Spirit', fmt(spi)], ['Intellect', fmt(s.int)], ['Mana', fmt(s.mana)], ['Crit chance', s.crit.toFixed(1) + '%'], ['Haste', s.haste.toFixed(1) + '%'], ['Mana/5 s casting', fmt((rg * share + (s.mp5 + s.tick5) / 5) * 5)], ['Mana/5 s resting', fmt((rg + (s.mp5 + s.tick5) / 5) * 5)]].map(([a, b]) => `<div><span class="dim">${a}</span><b>${b}</b></div>`).join('');
  $('lenTxt').textContent = mmss(S.length); $('actTxt').textContent = Math.round(S.activity || prof().act * 100) + '%'; $('activity').value = S.activity || prof().act * 100;
}
// ---------- talents ----------
let selT = null; const tr = k => D.trees.find(t => t.t.some(x => x.k === k)), td = k => tr(k).t.find(x => x.k === k), pts = (t, T = S.talents) => t.t.reduce((a, x) => a + (T[x.k] || 0), 0);
const okTal = T => D.trees.every(t => t.t.every(x => { if (!T[x.k]) return true; const below = t.t.filter(y => y.r < x.r).reduce((a, y) => a + (T[y.k] || 0), 0); if (below < 5 * x.r) return false; if (x.p) { const q = t.t.find(y => y.r === x.p[0] && y.c === x.p[1]); if ((T[q.k] || 0) < q.m) return false; } return true; })) && D.trees.reduce((a, t) => a + pts(t, T), 0) <= 51;
function addT(k, d) { const v = (S.talents[k] || 0) + d; selT = k; if (v >= 0 && v <= td(k).m) { const T = { ...S.talents, [k]: v }; if (okTal(T)) { S.talents = T; changed(); } } drawTrees(); }
const BG = ['linear-gradient(#1c1b3a,#0b0a14)', 'linear-gradient(#3a1c10,#120a06)', 'linear-gradient(#16301a,#080f08)'];
function drawTrees() {
  const foc = document.activeElement?.id; $('talSum').textContent = D.trees.map(t => pts(t)).join('/') + `, ${51 - D.trees.reduce((a, t) => a + pts(t), 0)} left`;
  $('trees').innerHTML = D.trees.map((t, ti) => { const v = k => S.talents[k] || 0; let ln = ''; for (const x of t.t) if (x.p) { const q = t.t.find(y => y.r === x.p[0] && y.c === x.p[1]), on = v(q.k) >= q.m, X = c => c * 70 + 35, Y = r => r * 72 + 24, y2 = Y(x.r) - 27, col = on ? '#ffd13d' : '#6a6a6a'; ln += x.c === q.c ? `<path d="M${X(q.c)} ${Y(q.r) + 24}V${y2 - 5}" stroke="${col}"/><path d="M${X(x.c) - 7} ${y2 - 8}h14l-7 9z" fill="${col}" stroke="none"/>` : `<path d="M${X(q.c)} ${Y(q.r)}H${X(x.c)}${x.r === q.r ? '' : `V${y2 - 5}`}" stroke="${col}"/>${x.r === q.r ? '' : `<path d="M${X(x.c) - 7} ${y2 - 8}h14l-7 9z" fill="${col}" stroke="none"/>`}`; }
    return `<div class="tr" style="--b:${WEB ? `linear-gradient(#0006,#0006),url(${WEB.trees[ti]}) center/cover,` : ''}${BG[ti]}"><h3>${t.name}<span class="dim">${pts(t)}</span></h3><div class="gr"><svg viewBox="0 0 280 504" fill="none" stroke-width="4" aria-hidden="true">${ln}</svg>${t.t.map(x => { const n = v(x.k), can = n < x.m && okTal({ ...S.talents, [x.k]: n + 1 }), i = TT[x.k]; return `<button class="tl ${n === x.m ? 'full' : n || can ? 'can' : 'no'}" id="tal-${x.k}" data-k="${x.k}" style="left:${x.c * 70 + 11}px;top:${x.r * 72}px" data-tt="${esc(x.n)}|Rank ${n} of ${x.m}|${esc(i ? i[0] + '.' : 'No effect on healing in this sim.')}" aria-label="${esc(x.n)}, ${n} of ${x.m}">${icon(x.k)}<b>${n}/${x.m}</b></button>`; }).join('')}</div></div>`; }).join('');
  if (selT) { const x = td(selT), i = TT[selT]; $('talTxt').innerHTML = `<b class="gold">${esc(x.n)}</b> ${S.talents[selT] || 0}/${x.m}<br>${i ? esc(i[0]) + '.' : 'No effect on healing in this sim.'}`; }
  if (/^tal-/.test(foc || '')) $(foc)?.focus({ preventScroll: true });
}
// ---------- buffs, rotation, results, values ----------
const RACE = [['nightelf', 'Night Elf', 'Elune\'s Light, used every 3 min'], ['tauren', 'Tauren', '−5 Intellect, +2 Spirit'], ['highorder', 'High Order Skyborne', '+4 Intellect, −3 Spirit. Read Leyline gives mana'], ['windshaper', 'Windshaper Skyborne', '−1 Intellect, +3 Spirit. Read Leyline gives mana']];
const tile = (k, a, n, d, on) => whLink(`<button class="bf${on ? '' : ' off'}" id="${k}-${a}" data-k="${k}" data-a="${a}" aria-pressed="${!!on}" data-tt="${esc(n)}|${esc(d)}">${icon(a)}<span>${esc(n)}</span></button>`, WHQ[a]);
const checks = (id, L, k) => $(id).innerHTML = L.map(([a, n, d]) => tile(k, a, n, d, S[k][a])).join('');
const drawRace = () => $('race').innerHTML = RACE.map(([a, n, d]) => tile('race', a, n, d, S.race === a)).join('');
function drawRot() {
  for (const b of $('mode').children) b.setAttribute('aria-pressed', b.dataset.m === S.mode); const opts = v => Object.keys(SP).map(i => `<option value="${i}" ${i === v ? 'selected' : ''}>${spName(i)}, ${SP[i].cost} mana</option>`).join('');
  if (S.mode === 'mix') { const m = S.mix || prof().mix, sum = Object.values(m).reduce((a, b) => a + +b, 0); $('rot').innerHTML = `<p>Casts spells in the same proportions as the logged druids in this raid, and waits when mana runs out. Clearcasting goes to Wild Growth when it is ready.</p><div class="hd" style="margin:10px 0"><span class="dim">Share of casts, in percent. Total ${sum.toFixed(1)}; it doesn't need to be 100.</span><button class="lk" id="mixR">Back to the logged mix</button></div><div class="mx">${Object.keys(SP).filter(i => i in m || !/rej9|rg8|rg5/.test(i)).map(i => `<label>${spIcon(i)}<span>${spName(i)}</span><input id="mx-${i}" data-mx="${i}" type="number" min="0" max="100" step="0.5" value="${m[i] || 0}"></label>`).join('')}</div>`; }
  else $('rot').innerHTML = `<p>Each time you can cast, the first line that is possible is used. If none is, the druid waits.</p><div class="apl" style="margin-top:14px">${S.list.map((a, i) => `<div class="act">${spIcon(a.spell)}<label class="f">${i + 1}. Spell<select id="l${i}-spell" data-l="${i}" data-p="spell">${opts(a.spell)}</select></label><label class="f">Keep on at most<input id="l${i}-max" data-l="${i}" data-p="max" type="number" min="0" max="20" value="${a.max || 0}" ${/^(rej|rg)/.test(a.spell) ? '' : 'disabled'}></label><label class="f">Every … seconds<input id="l${i}-every" data-l="${i}" data-p="every" type="number" min="0" max="300" value="${a.every || 0}"></label><label class="f">Mana above, %<input id="l${i}-manaAbove" data-l="${i}" data-p="manaAbove" type="number" min="0" max="100" value="${a.manaAbove || 0}"></label><span class="mv"><button data-mv="${i},-1" aria-label="Move up">↑</button><button data-mv="${i},1" aria-label="Move down">↓</button><button data-mv="${i},0" aria-label="Remove">✕</button></span></div>`).join('')}</div><p class="dim" style="margin:12px 0">0 means no limit.</p><div style="display:flex;gap:14px"><button class="rb" id="lAdd">Add a line</button><button class="lk" id="lReset">Back to the starting list</button></div>`;
}
const bar = (n, v, max, txt, v2, k) => `<div class="br">${icon(k)}<span>${n}</span><span><em style="width:${Math.max(0, v / max * 100)}%"></em>${v2 == null ? '' : `<em style="width:${v2 / max * 100}%"></em>`}</span><span>${txt}</span></div>`;
function drawResults() {
  const r = last; if (!r) return; const tot = HS.FAMS.reduce((a, f) => a + r.fam[f].eff, 0), ls = D.share[S.raid], mx = Math.max(...HS.FAMS.map(f => Math.max(r.fam[f].eff / tot, ls[f])));
  $('fam').innerHTML = HS.FAMS.filter(f => r.fam[f].eff > 0 || ls[f] > .005).map(f => bar(FN[f], r.fam[f].eff / tot, mx, `${(r.fam[f].eff / tot * 100).toFixed(1)}% · ${fmt(r.fam[f].eff / S.length)}`, ls[f], f)).join('');
  const N = { spirit: 'Spirit', mp5: 'Mana per 5 s', innervate: 'Innervate', potion: 'Potions', rune: 'Runes', trinket: 'Procs, trinkets' }, src = Object.entries(r.src).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]), m = Math.max(r.stats.mana, ...src.map(x => x[1]));
  $('manaTxt').textContent = `${fmt(r.spent)} mana spent, with ${r.pots.toFixed(1)} potions and ${r.runes.toFixed(1)} runes on average.`; $('src').innerHTML = bar('Starting mana', r.stats.mana, m, fmt(r.stats.mana), null, 'mageblood') + src.map(([k, v]) => bar(N[k], v, m, fmt(v), null, { spirit: 'spirit', mp5: 'mp5', innervate: 'innervate', potion: 'potion', rune: 'rune', trinket: 'procs' }[k])).join('');
  $('casts').innerHTML = '<thead><tr><th>Spell</th><th>Casts</th><th>Per minute</th></tr></thead><tbody>' + Object.entries(r.casts).sort((a, b) => b[1] - a[1]).map(([i, n]) => `<tr><td style="--z:28px"><span style="display:flex;gap:10px;align-items:center">${spIcon(i)}${spName(i)}</span></td><td>${n.toFixed(1)}</td><td>${(n / S.length * 60).toFixed(1)}</td></tr>`).join('') + '</tbody>'; drawMana();
}
function drawMana() { const el = $('mana'), w = el.clientWidth, h = el.clientHeight; if (!w || !last) return; const l = 48, b = 30, X = i => l + i / (last.mana.length - 1) * (w - l - 14), Y = v => 10 + (1 - v) * (h - b - 10); let s = '';
  for (const v of [0, .5, 1]) s += `<line x1="${l}" x2="${w - 14}" y1="${Y(v)}" y2="${Y(v)}" stroke="#3b3021"/>` + svgText(l - 8, Y(v) + 5, v * 100 + '%', 'text-anchor="end"');
  for (let m = 0; m * 60 <= S.length; m++) s += svgText(X(m * 12), h - 8, m ? m + ' min' : 'Pull', `text-anchor="${m * 60 === S.length ? 'end' : 'middle'}"`); const p = last.mana.map((v, i) => X(i) + ' ' + Y(Math.min(1, v))).join('L');
  el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.innerHTML = s + `<path d="M${p}L${X(last.mana.length - 1)} ${Y(0)}L${l} ${Y(0)}Z" fill="#5fa8ff" fill-opacity=".18"/><path d="M${p}" fill="none" stroke="#5fa8ff" stroke-width="3"/>`; }
const ST = [['hp', 'Healing power', 20, 80], ['spi', 'Spirit', 20, 80], ['int', 'Intellect', 20, 80], ['mp5', 'Mana per 5 s', 5, 20], ['crit', 'Crit rating (1%)', 14, 56], ['haste', 'Haste rating (1%)', 10, 40]];
function drawW(R) { const L = [1, 2, 3, 4, 5]; $('wt').innerHTML = `<thead><tr><th>Added to your gear</th>${L.map(m => `<th>${m} min</th>`).join('')}</tr></thead><tbody>${ST.map((s, i) => `<tr style="--z:28px"><td><span style="display:flex;gap:10px;align-items:center">${icon(s[0] === 'spi' ? 'livingSpirit' : s[0])}+${s[2]} ${s[1].toLowerCase()}</span></td>${L.map((m, j) => { if (!R) return '<td class="dim">–</td>'; const best = Math.max(...R.map(x => x[j])); return `<td${R[i][j] === best ? ' style="color:var(--gold);font-weight:700"' : ''}>${sg(R[i][j], 2)}%</td>`; }).join('')}</tr>`).join('')}</tbody>`; }
async function runW() { const b = $('runW'), L = [60, 120, 180, 240, 300], it = Math.max(2000, S.iterations), J = []; b.disabled = true;
  for (const t of L) { J.push(job({ length: t, iterations: it })); for (const s of ST) J.push(job({ length: t, iterations: it, add: { [s[0]]: s[3] } })); }
  const r = await many(J, (n, m) => b.textContent = `${n} of ${m}`), k = ST.length + 1, R = ST.map((s, i) => L.map((_, j) => (r[j * k + i + 1].hps / r[j * k].hps - 1) * 100 * s[2] / s[3])); drawW(R);
  const e = 196 * r[0].se * Math.SQRT2 / r[0].hps / 4, near = L.reduce((a, t, j) => Math.abs(t - S.length) < Math.abs(L[a] - S.length) ? j : a, 0), per = i => R[i][near] / ST[i][2]; S_w = Object.fromEntries(ST.map((s, i) => [s[0], Math.max(0, per(i) / per(0))]));
  $('wNote').textContent = `Margin of error about ±${e.toFixed(2)} points. Calculated with four times the amount shown, then scaled down. At ${near + 1} min, one Spirit is worth ${S_w.spi.toFixed(1)} healing power and one Intellect ${S_w.int.toFixed(1)}. Items outside the logs are now sorted by these values.`; b.disabled = false; b.textContent = 'Calculate stat values'; }
async function runV() { const b = $('runV'), it = Math.max(2500, S.iterations), rows = []; b.disabled = true; const base = job();
  for (const s of ['trinket1', 'trinket2', 'idol']) { const i = ITEM.get(S.gear[s][0]); if (i) rows.push([i.n, itemLine(i), { gear: { ...S.gear, [s]: [0, 0] } }, itIcon(i)]); }
  if (base.fx.includes('insight')) rows.push(['Insight weapon enchant', 'Doubles Spirit for 10 s, about once every 50 s', { noFx: ['insight'] }, icon('insight')]);
  for (const id in base.sets) { const B = HS.SETS[id], n = base.sets[id], a = Object.keys(B.b).filter(x => n >= +x); if (a.length) rows.push([`${B.name}, ${n} pieces`, a.map(x => `${x}: ${bonTxt(B.b[x])}`).join('. '), { noSets: [id] }, icon('set')]); }
  for (const [k, n, d] of CONS) if (S.cons[k]) rows.push([n, d, { cons: { ...S.cons, [k]: 0 } }, icon(k)]); for (const [k, n, d] of BUFFS) if (S.buffs[k]) rows.push([n, d, { buffs: { ...S.buffs, [k]: 0 } }, icon(k)]);
  const J = [job({ iterations: it }), job({ iterations: it, add: { hp: 80 } }), ...rows.map(r => job({ iterations: it, ...r[2] }))], r = await many(J, (n, m) => b.textContent = `${n} of ${m}`), hp = (r[1].hps / r[0].hps - 1) / 80, out = rows.map((x, i) => [x[0], x[1], (1 - r[i + 2].hps / r[0].hps) * 100, x[3]]).sort((a, c) => c[2] - a[2]), e = 196 * r[0].se * Math.SQRT2 / r[0].hps;
  $('vNote').textContent = `Healing you would lose without it, at ${mmss(S.length)}. Margin of error about ±${e.toFixed(1)} points.`; $('vt').innerHTML = `<thead><tr><th>What</th><th>Worth</th><th>Same as healing power</th></tr></thead><tbody>${out.map(x => `<tr><td><div class="nm">${x[3]}<span><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span></div></td><td>${Math.abs(x[2]) < e ? '<span class="dim">Too small to tell</span>' : sg(x[2]) + '%'}</td><td>${Math.abs(x[2]) < e ? '' : fmt(x[2] / 100 / hp)}</td></tr>`).join('')}</tbody>`; b.disabled = false; b.textContent = 'Calculate each piece'; }

// ---------- tier sets: tick bonuses, then find the best gear that has them ----------
const TIER = [
  { id: 185, t: 'Tier 0', from: 'Dungeon drops', b: { 2: '+8 to all resistances', 3: '+18 healing and spell damage, +30 attack power', 4: 'When hit, 5% chance to move 10% faster for 8 s', 5: 'Casts can restore 200 mana, about once a minute', 6: '8 mana per 5 s' } },
  { id: 1667, t: 'Tier 0.5', from: 'Upgrade quests and vendor', b: { 2: '+8 to all resistances', 3: '8 mana per 5 s', 4: 'Casts can restore 200 mana, about once a minute', 5: 'When hit, 5% chance to move 10% faster for 8 s', 6: '+23 healing and spell damage' } },
  { id: 2112, t: 'Tier 1', from: 'Hyjal Summit, The Barrow Deeps and Onyxia. Four pieces also have a weaker crafted version', b: { 2: '+10 Spirit', 3: 'Rebirth reaches 15 yards further and costs half the mana', 4: '+26 healing', 5: 'Swiftmend cooldown −3 s' } }];
const ARM = ['head', 'shoulder', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet'];
let tsNR = false, tsRes = null, tsMsg = '', tsBusy = false;
const need = () => { const o = {}; for (const x of TIER) { const v = (S.pref[x.id] || []).filter(n => x.b[n]); if (v.length) o[x.id] = Math.max(...v); } return o; };
const pieces = (id, s) => D.items.filter(i => i.e === id && i.s === s && i.t[0] > 0).sort((a, b) => score(b) - score(a)); // the healing pieces of a set in one slot
const okPc = i => !(tsNR && RAID.test(i.z || ''));
const setName = id => HS.SETS[id].name;
// can the ticked sets share the eight armour slots?
const fits = N => { const ids = Object.keys(N), go = (k, left) => { if (Object.values(left).every(v => v <= 0)) return true; if (k === 8) return false; if (go(k + 1, left)) return true; for (const id of ids) if (left[id] > 0 && pieces(+id, ARM[k]).some(okPc) && go(k + 1, { ...left, [id]: left[id] - 1 })) return true; return false; }; return go(0, { ...N }); };
const fitsRaid = N => { const o = tsNR; tsNR = false; const v = fits(N); tsNR = o; return v; };
function drawSets() {
  if (S.tab !== 'sets') return; const N = need(), cnt = setCount(S.gear), foc = document.activeElement?.id;
  $('tsCards').innerHTML = TIER.map(x => { const have = cnt[x.id] || 0, w = N[x.id] || 0, pk = S.pref[x.id] || [];
    return `<div class="card ts"><div class="hd"><h2>${esc(setName(x.id))}</h2><span class="dim">${x.t}</span></div><div class="pcs">${ARM.map(s => { const L = pieces(x.id, s), on = L.find(i => i.i === S.gear[s][0]), i = on || L[0]; return i ? whLink(`<button class="pi${on ? '' : ' off'}" data-ti="${i.i}" data-go="${s}" aria-label="${esc(i.n)}${on ? ', worn' : ''}" style="--e:var(--${on ? 'gold' : 'line'})">${itIcon(i)}</button>`, `item=${i.i}`, wornPcs(i)) : ''; }).join('')}</div><p class="dim">${have} worn now. ${x.from}.</p><div class="bl">${Object.entries(x.b).map(([n, d]) => { const m = !!HS.SETS[x.id].b[n], tick = pk.includes(+n), inc = !tick && w > +n; return `<label class="k${have >= +n ? ' act' : ''}"><input type="checkbox" id="ts-${x.id}-${n}" data-id="${x.id}" data-n="${n}" ${tick ? 'checked' : ''}><b>${n}</b><span>${esc(d)}${inc ? '<small>Included with your choice</small>' : m ? '' : '<small>Doesn\'t change healing in the sim</small>'}</span></label>`; }).join('')}</div></div>`; }).join('');
  const ks = Object.keys(N), sum = ks.reduce((a, k) => a + N[k], 0), ok = ks.length && fits(N);
  $('tsNeed').innerHTML = !ks.length ? 'Tick the bonuses you want. Smaller bonuses of the same set come with them.' : `You prefer ${ks.map(k => `<b class="gold">${N[k]} pieces of ${esc(setName(k))}</b>`).join(' and ')}: ${sum} of 8 armor slots.${ok ? '' : ` <span class="dn">${tsNR && fitsRaid(N) ? 'That needs raid items.' : 'These don\'t fit together. Untick one.'}</span>`}`;
  $('tsGo').disabled = !ok || tsBusy; if (!tsBusy) $('tsGo').textContent = 'Find the best gear'; $('tsNR').checked = tsNR; $('tsMsg').textContent = tsMsg;
  const R = tsRes; $('tsOut').hidden = !R; if (R) { const pc = (a, b) => (a / b - 1) * 100, d = pc(R.hps, R.free), y = pc(R.hps, R.now), c = setCount(R.g), er = 196 * R.se * Math.SQRT2 / R.hps;
    $('tsOut').innerHTML = `<div class="hd"><h2>Best gear with ${Object.entries(R.N).map(([k, n]) => `${n} pieces of ${esc(setName(k))}`).join(' and ')}</h2><button class="rb" id="tsWear">Wear this gear</button></div><div class="kv"><div><span class="dim">Healing at ${mmss(R.len)}</span><b>${fmt(R.hps)} HPS</b></div><div><span class="dim">Against the best gear without a preference</span><b class="${d < -er ? 'dn' : d > er ? 'up' : ''}">${Math.abs(d) < er ? 'About the same' : sg(d) + '%'}</b></div><div><span class="dim">Against what you wear now</span><b class="${y < -er ? 'dn' : y > er ? 'up' : ''}">${Math.abs(y) < er ? 'About the same' : sg(y) + '%'}</b></div></div><p class="dim">Set pieces: ${Object.entries(c).map(([k, n]) => `${n} ${esc(setName(k))}`).join(', ')}. Margin of error about ±${er.toFixed(1)}%.${R.nr ? ' Without raid items.' : ''}</p><div class="tg2">${SLOTS.map(([s, n]) => { const i = ITEM.get(R.g[s][0]); if (!i || (s === 'offhand' && ITEM.get(R.g.weapon[0])?.h)) return ''; const pcs = i.e && R.N[i.e], w = S.gear[s][0] === i.i; return whLink(`<button class="wr" data-go="${s}" data-gi="${i.i}" data-ti="${i.i}" style="--e:var(--${i.q >= 4 ? 'top' : i.q === 3 ? 'good' : 'line'})">${itIcon(i)}<span><span class="n q${i.q}">${esc(i.n)}</span><small>${n}, item level ${i.l}${pcs ? ' · <span class="gold">set piece</span>' : ''}${w ? ' · <span class="up">worn</span>' : ''}</small></span></button>`, `item=${i.i}`, `&amp;pcs=${SLOTS.map(([z]) => ITEM.get(R.g[z][0])).filter(q => q?.e && q.e === i.e).map(q => q.i).join(':')}`); }).join('')}</div>`;
    $('tsWear').onclick = () => { S.gear = Object.fromEntries(Object.entries(R.g).map(([s, v]) => [s, [...v]])); sel = 0; simmed = {}; drawSlots(); drawPick(); changed(); drawSets(); }; }
  if (/^ts-/.test(foc || '')) $(foc)?.focus({ preventScroll: true });
}
async function findSets() {
  const N = need(), nr = tsNR, ids = Object.keys(N).map(Number), len = S.length, stamp = () => JSON.stringify([job({ gear: S.gear }), S.pref, tsNR]), st = stamp(), stop = () => { if (stamp() !== st) { tsMsg = 'You changed something, so the search stopped. Start it again.'; throw 0; } };
  tsBusy = true; tsMsg = ''; tsRes = null; drawSets(); const B = $('tsGo'), say = x => B.textContent = x, sg1 = n => /Signet of Resolve/.test(n) ? 'sig' : n;
  const free = bestGear(nr); for (const s in free) free[s] = [free[s][0], S.gear[s]?.[1] || free[s][1]]; const put = (g, s, id) => ({ ...g, [s]: [id, g[s][1]] }), ev = async (L, it, tag) => { stop(); const x = await many(L.map(g => job({ gear: g, iterations: it })), (a, b) => say(`${tag} ${a} of ${b}`)); stop(); return x; }, enough = g => { const c = setCount(g); return ids.every(i => (c[i] || 0) >= N[i]); };
  try {
    // 1: what each set piece costs in its slot
    const Q = []; for (const s of ARM) for (const id of ids) for (const i of pieces(id, s).filter(okPc).slice(0, 2)) Q.push([s, id, i.i]);
    const r = await ev([free, ...Q.map(([s, , i]) => put(free, s, i))], 1000, 'Pieces'), base = r[0].hps, loss = {}; Q.forEach(([s, id, i], k) => { const l = base - r[k + 1].hps, o = (loss[s] ??= {}); if (!o[id] || l < o[id][0]) o[id] = [l, i]; });
    // 2: the cheapest ways to spread the pieces over the slots
    const best = []; (function go(k, left, tot, g) { if (best.length >= 12 && tot > best[11][0]) return; if (k === 8) { if (enough(g)) { best.push([tot, g]); best.sort((a, b) => a[0] - b[0]); best.length = Math.min(12, best.length); } return; } go(k + 1, left, tot, g); for (const id of ids) { const x = loss[ARM[k]]?.[id]; if (x && left[id] > 0) go(k + 1, { ...left, [id]: left[id] - 1 }, tot + x[0], put(g, ARM[k], x[1])); } })(0, { ...N }, 0, free);
    if (!best.length) { tsMsg = 'No gear in the list has these bonuses together.'; throw 0; }
    const r2 = await ev(best.map(x => x[1]), 2000, 'Combinations'); let g = best[r2.reduce((a, x, i) => x.hps > r2[a].hps ? i : a, 0)][1];
    // 3: refit the other slots around the bonuses
    for (const s of ['weapon', 'offhand', 'idol', 'trinket1', 'trinket2', 'finger1', 'finger2', 'neck', 'back', ...ARM]) { if (s === 'offhand' && ITEM.get(g.weapon[0])?.h) continue; const k = kind(s), o = /\d$/.test(s) ? ITEM.get(g[k + (s.endsWith('1') ? 2 : 1)][0]) : null;
      const C = [...listOf(k, nr).filter(i => !/^Rank 14/.test(i.z || '')).slice(0, 5), ...ids.flatMap(id => pieces(id, k).filter(okPc).slice(0, 2))].filter((i, n, L) => L.indexOf(i) === n && i.i !== g[s][0] && !(o && sg1(o.n) === sg1(i.n))).map(i => put(g, s, i.i)).filter(enough); if (!C.length) continue;
      const x = await ev([g, ...C], 1000, `Checking ${slName(s).toLowerCase()},`); let m = 0; x.forEach((q, i) => { if (q.hps > x[m].hps * (m ? 1 : 1.0005)) m = i; }); if (m) g = C[m - 1]; }
    const f = await ev([g, free, S.gear], 5000, 'Final check'); tsRes = { g, N, nr, len, hps: f[0].hps, se: f[0].se, free: f[1].hps, now: f[2].hps };
  } catch (e) { if (e !== 0) { tsMsg = 'The search failed. Try again.'; console.error(e); } }
  tsBusy = false; drawSets(); if (tsRes && S.tab === 'sets') $('tsOut').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
$('tsCards').onchange = e => { const { id, n } = e.target.dataset; if (!id) return; const L = new Set(S.pref[id] || []); e.target.checked ? L.add(+n) : L.delete(+n); S.pref = { ...S.pref, [id]: [...L] }; tsRes = null; tsMsg = ''; save(); drawSets(); };
$('tsNR').onchange = e => { tsNR = e.target.checked; tsRes = null; tsMsg = ''; drawSets(); }; $('tsGo').onclick = findSets;
$('t-sets').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; pick = b.dataset.go; sel = +b.dataset.ti; pq = ''; noRaid = false; pall = pall || preOf(sel) == null; drawSlots(); drawPick(); show('gear'); scrollTo(0, 0); });
// ---------- side by side with Wowhead's ranking ----------
const WS = [['head', 'Head'], ['neck', 'Neck'], ['shoulder', 'Shoulders'], ['back', 'Back'], ['chest', 'Chest'], ['wrist', 'Wrists'], ['hands', 'Hands'], ['waist', 'Waist'], ['legs', 'Legs'], ['feet', 'Feet'], ['finger', 'Rings'], ['trinket', 'Trinkets'], ['weapon1', 'One-handers'], ['offhand', 'Off hands'], ['weapon2', 'Two-handers'], ['idol', 'Idols']];
let wsl = 'head', wall = false; const whMin = () => Math.min(5, Math.max(1, Math.round(S.length / 60)));
const whLists = k => { const s = k.replace(/\d$/, ''), ok = i => i.s === s && (s !== 'weapon' || !!i.h === (k === 'weapon2')); return [D.items.filter(i => ok(i) && i.wr).sort((a, b) => a.wr[0] - b.wr[0]), listOf(s).filter(ok)]; };
const agree = k => { const [w] = whLists(k); let c = 0, n = 0; for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) { n++; const d = preOf(w[i].i) - preOf(w[j].i); c += d > 0 ? 1 : d ? 0 : .5; } return [c, n]; };
function whSlot(k, name) {
  const [W, L] = whLists(k), best = preOf(L[0].i), at = new Map(L.map((x, i) => [x.i, i])), wa = new Map(W.map((x, i) => [x.i, i])), H = 54, n = Math.max(W.length, L.length), own = L.filter(x => x.wr), op = new Map(own.map((x, i) => [x.i, i]));
  const row = (i, rk, c, sub, side) => whLink(`<button class="wr" data-w="${i.i}" data-ti="${i.i}" style="--e:var(--${i.q >= 4 ? 'top' : i.q === 3 ? 'good' : 'line'})"><span class="rk" style="color:var(--${c})">${rk}</span>${itIcon(i)}<span><span class="n q${i.q}">${esc(i.n)}</span><small>${sub}</small></span></button>`, `item=${i.i}`, wornPcs(i));
  const line = W.map((x, i) => { const j = at.get(x.i); if (j == null) return ''; const d = i - op.get(x.i), c = d > 1 ? '#52db66' : d < -1 ? '#f26b5c' : '#8d806d', y = i * H + 25, z = j * H + 25; return `<path data-l="${x.i}" d="M0 ${y}C50 ${y} 50 ${z} 100 ${z}" stroke="${c}"/>`; }).join('');
  return `<div class="wb" data-k="${k}"><h3>${name}</h3><div class="wg"><span class="wh">Wowhead</span><span></span><span class="wh">Simulation, ${whMin()} min</span><div>${W.map((x, i) => row(x, x.wr[1] === 'BiS' ? 'BiS' : i + 1, tier(x.wr[1] === 'BiS' ? 1 : i + 1), x.wr[1] === 'BiS' ? `Ranked ${i + 1}` : x.wr[1])).join('')}</div><svg viewBox="0 0 100 ${n * H}" preserveAspectRatio="none" style="height:${n * H}px" aria-hidden="true">${line}</svg><div>${L.map((x, i) => { const v = preOf(x.i) - best; return row(x, i ? i + 1 : 'BiS', tier(i + 1), (i ? `${sg(v)}%` : 'Best') + (x.wr ? '' : ' · not on Wowhead') + (x.x ? ' · *' : '')); }).join('')}</div></div>${L.some(x => x.x) ? `<p class="dim wn">* ${L.filter(x => x.x).map(x => `<b>${esc(x.n)}:</b> ${esc(x.x)}.`).join(' ')}</p>` : ''}</div>`;
}
function drawWh() {
  if (S.tab !== 'wh') return; const m = whMin(); let c = 0, n = 0;
  $('wNav').innerHTML = WS.map(([k, nm]) => { const a = agree(k), [W] = whLists(k); c += a[0]; n += a[1]; const p = Math.round(a[0] / a[1] * 100); return `<button data-k="${k}" id="wn-${k}" aria-pressed="${!wall && k === wsl}" aria-label="${nm}, ${p}% the same order">${itIcon(W[0])}<span>${nm}</span><small>${p}%</small></button>`; }).join('');
  $('wMin').innerHTML = [1, 2, 3, 4, 5].map(x => `<button data-m="${x}" id="wm-${x}" aria-pressed="${x === m}">${x} min</button>`).join('');
  $('wSum').innerHTML = `At ${m} minute${m > 1 ? 's' : ''} the simulation puts <b class="gold">${Math.round(c / n * 100)}%</b> of item pairs in the same order as Wowhead.${S.length > 330 ? ' Longer fights use the 5 minute ranks.' : ''}`; $('wAll').checked = wall;
  $('wList').innerHTML = WS.filter(x => wall || x[0] === wsl).map(x => whSlot(...x)).join('');
}
const whHi = id => { for (const e of $('wList').querySelectorAll('.hi')) e.classList.remove('hi'); $('wList').classList.toggle('sel', !!id); if (id) for (const e of $('wList').querySelectorAll(`[data-w="${id}"],[data-l="${id}"]`)) e.classList.add('hi'); };
$('wNav').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { wsl = b.dataset.k; wall = false; drawWh(); $(b.id).focus({ preventScroll: true }); } };
$('wMin').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { S.length = b.dataset.m * 60; $('length').value = S.length; simmed = {}; drawSlots(); drawPick(); changed(); drawWh(); $(b.id).focus({ preventScroll: true }); } };
$('wAll').onchange = e => { wall = e.target.checked; drawWh(); };
$('wList').onpointerover = e => { if (e.pointerType === 'mouse') whHi(e.target.closest('[data-w]')?.dataset.w); }; $('wList').onpointerleave = () => whHi(); $('wList').addEventListener('focusin', e => whHi(e.target.dataset.w));
$('wList').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; const i = ITEM.get(+b.dataset.w); pick = /finger|trinket/.test(i.s) ? i.s + (S.gear[i.s + '2'][0] === i.i ? 2 : 1) : i.s; sel = i.i; pq = ''; noRaid = false; drawSlots(); drawPick(); show('gear'); scrollTo(0, 0); document.querySelector(`#rows [data-i="${i.i}"]`)?.scrollIntoView({ block: 'nearest' }); };
// ---------- wiring ----------
function show(t) { if (!TABS.some(x => x[0] === t)) t = 'gear'; S.tab = t; for (const [k] of TABS) { $('t-' + k).hidden = k !== t; $('tab-' + k).setAttribute('aria-selected', k === t); } save(); if (t === 'results') drawMana(); if (t === 'wh') drawWh(); if (t === 'sets') drawSets(); }
function all() { for (const k of ['length', 'raid', 'innervates', 'iterations']) $(k).value = S[k]; drawSlots(); drawPick(); drawStats(); drawTrees(); drawRace(); checks('buffs', BUFFS, 'buffs'); checks('cons', CONS, 'cons'); drawRot(); drawW(null); show(S.tab); }
$('tabs').innerHTML = TABS.map(([k, n]) => `<button role="tab" id="tab-${k}" data-t="${k}">${n}</button>`).join('');
$('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) show(b.dataset.t); }; $('run').onclick = go;
$('length').oninput = e => { S.length = +e.target.value; simmed = {}; drawSlots(); drawPick(); changed(); drawWh(); }; $('raid').onchange = e => { S.raid = e.target.value; simmed = {}; drawRot(); drawPick(); changed(); };
$('innervates').onchange = e => { S.innervates = e.target.value; changed(); }; $('iterations').onchange = e => { S.iterations = +e.target.value; changed(); };
$('activity').oninput = e => { S.activity = +e.target.value; changed(); }; $('actReset').onclick = () => { S.activity = null; changed(); };
$('setRef').onclick = () => { if (last) { S.ref = { hps: last.hps, se: last.se, length: S.length, raid: S.raid }; save(); drawTop(); } }; $('clrRef').onclick = () => { S.ref = null; save(); drawTop(); };
const setGear = g => { S.gear = g; sel = 0; simmed = {}; drawSlots(); drawPick(); changed(); }; $('gMost').onclick = () => setGear(mostGear()); $('gTop').onclick = () => setGear({ ...mostGear(), ...topGear() }); $('gBest').onclick = () => setGear(bestGear(noRaid));
$('trees').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { addT(b.dataset.k, 1); $('tal-' + selT).focus(); tip($('tal-' + selT)); } }; $('trees').oncontextmenu = e => { const b = e.target.closest('[data-k]'); if (b) { e.preventDefault(); addT(b.dataset.k, -1); tip($('tal-' + selT)); } };
$('talM').onclick = () => selT && addT(selT, -1); $('talP').onclick = () => selT && addT(selT, 1); const setT = T => { S.talents = { ...T }; drawTrees(); changed(); }; $('t13').onclick = () => setT(T13); $('t11').onclick = () => setT(T11); $('t0').onclick = () => setT({});
for (const id of ['buffs', 'cons', 'race']) $(id).onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const { k, a } = b.dataset; if (k === 'race') S.race = a; else S[k][a] = S[k][a] ? 0 : 1; simmed = {}; k === 'race' ? drawRace() : checks(k, k === 'buffs' ? BUFFS : CONS, k); $(b.id).focus(); changed(); };
$('mode').onclick = e => { const m = e.target.dataset.m; if (m) { S.mode = m; drawRot(); changed(); } };
$('rot').onclick = e => { const d = e.target.dataset, id = e.target.id; if (id === 'mixR') S.mix = null; else if (id === 'lAdd') S.list.push({ spell: 'rej10', max: 5, every: 0, manaAbove: 0 }); else if (id === 'lReset') S.list = LIST.map(a => ({ ...a })); else if (d.mv) { const [i, v] = d.mv.split(',').map(Number); if (!v) S.list.splice(i, 1); else if (S.list[i + v]) [S.list[i], S.list[i + v]] = [S.list[i + v], S.list[i]]; } else return; drawRot(); changed(); };
$('rot').onchange = e => { const d = e.target.dataset; if (d.mx) { S.mix = { ...(S.mix || prof().mix), [d.mx]: Math.max(0, +e.target.value || 0) }; } else if (d.l) S.list[d.l][d.p] = d.p === 'spell' ? e.target.value : Math.max(0, +e.target.value || 0); drawRot(); changed(); };
$('doll').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; pick = b.dataset.s; pq = ''; sel = 0; if (pick === 'offhand' && twoH()) pick = 'weapon'; drawSlots(); drawPick(); $('rows').scrollTop = 0; $('s-' + pick).focus({ preventScroll: true }); if (innerWidth <= 720) $('lst').scrollIntoView({ block: 'start' }); };
$('rows').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const id = +b.dataset.i, top = $('rows').scrollTop, oth = /\d$/.test(pick) ? S.gear[kind(pick) + (pick.endsWith('1') ? 2 : 1)][0] : 0; sel = id; if (id !== S.gear[pick][0] && id !== oth) equip(id); else { undo = null; drawPick(); } $('rows').scrollTop = top; document.querySelector(`#rows [data-i="${id}"]`)?.focus({ preventScroll: true }); if (innerWidth <= 720) $('pan').scrollIntoView({ block: 'nearest' }); };
$('pQ').oninput = e => { pq = e.target.value; drawPick(); }; $('pA').onchange = e => { pall = e.target.checked; drawPick(); }; $('pR').onchange = e => { noRaid = e.target.checked; drawPick(); }; $('pSim').onclick = simPick; $('oS').onclick = () => { byWh = false; drawPick(); }; $('oW').onclick = () => { byWh = true; drawPick(); };
$('en').onchange = e => { S.gear[pick] = [S.gear[pick][0], +e.target.value]; simmed = {}; drawPick(); changed(); };
// ---------- tooltips ----------
document.addEventListener('click', e => { TTE.hidden = true; const a = e.target.closest?.('a[role=button]'); if (!a) return; if (e.ctrlKey || e.metaKey || e.shiftKey) e.stopPropagation(); else e.preventDefault(); }, true);
document.addEventListener('keydown', e => { if (e.key === ' ' && e.target.matches?.('a[role=button]')) { e.preventDefault(); e.target.click(); } });
const TTE = $('tt'); function itemTip(i, en) {
  const L = ['healing power', 'Intellect', 'Spirit', 'mana per 5 s', 'crit rating', 'haste rating'], ln = (x, c = '') => `<i class="${c}">${esc(x)}</i>`, K = { finger: 'Ring', weapon: i.h ? 'Two-hand' : 'One-hand', offhand: 'Off hand', idol: 'Idol', trinket: 'Trinket' }[i.s] || slName(i.s), e = en && (D.ench[i.s] || []).find(x => x.i === en); let h = `<b class="q${i.q}">${esc(i.n)}</b>` + ln(`Item level ${i.l}`, 'gold') + ln(K);
  if (i.sta) h += ln(`+${i.sta} Stamina`); i.t.forEach((v, x) => { if (v) h += ln(`+${v} ${L[x]}`, x === 1 || x === 2 ? '' : 'up'); }); if (e) h += ln(e.f ? 'Enchant: Insight, doubles Spirit for 10 s' : 'Enchant: ' + e.n, 'up'); if (i.f && FXT[i.f]) h += ln(FXT[i.f], 'up'); if (i.x) h += ln(i.x + '.', 'dim');
  if (i.e) { const n = setCount(S.gear)[i.e] || 0; h += `<i class="gold" style="margin-top:8px">${esc(HS.SETS[i.e].name)}, ${n} worn</i>` + Object.entries(HS.SETS[i.e].b).map(([z, b]) => ln(`(${z}) ${bonTxt(b)}`, n >= z ? 'up' : 'faint')).join(''); } return h + (i.z ? `<i class="dim" style="margin-top:8px">${esc(i.z)}</i>` : '');
}
function tip(b) { const it = ITEM.get(+b?.dataset.ti); if (!b || !(it || b.dataset.tt) || (b.dataset.wowhead && self.$WowheadPower)) { TTE.hidden = true; return; } if (it) TTE.innerHTML = itemTip(it, +b.dataset.te); else { const [n, ...r] = b.dataset.tt.split('|'); TTE.innerHTML = `<b>${esc(n)}</b>` + r.map(x => `<i class="${/^Rank/.test(x) ? 'dim' : 'gold'}">${esc(x)}</i>`).join(''); } TTE.hidden = false; const q = b.getBoundingClientRect(), w = TTE.offsetWidth, h = TTE.offsetHeight; TTE.style.left = Math.max(6, Math.min(innerWidth - w - 6, q.right + 10 + w > innerWidth ? q.left - w - 10 : q.right + 10)) + 'px'; TTE.style.top = Math.max(6, Math.min(innerHeight - h - 6, q.top - 6)) + 'px'; }
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') tip(e.target.closest?.('[data-tt],[data-ti]')); }); document.addEventListener('focusin', e => { if (e.target.matches('[data-tt]:focus-visible,[data-ti]:focus-visible')) tip(e.target); }); document.addEventListener('focusout', () => TTE.hidden = true); addEventListener('scroll', () => TTE.hidden = true, true); document.addEventListener('keydown', e => { if (e.key === 'Escape') TTE.hidden = true; });
// ---------- the player's own game icons: read here, kept in this browser only ----------
const db = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open('restosim-icons', 1); o.onupgradeneeded = () => o.result.createObjectStore('i'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('i', mode), r = f(t.objectStore('i')); t.oncomplete = () => { o.result.close(); ok(r.result); }; t.onerror = () => no(t.error); }; });
function blp(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf); if (v.getUint32(0, true) !== 0x32504c42) throw Error('format'); const enc = u[8], ad = u[9], ae = u[10], w = v.getUint32(12, true), h = v.getUint32(16, true), o = v.getUint32(20, true), out = new Uint8ClampedArray(w * h * 4); if (!w || !h || w > 1024 || h > 1024) throw Error('size');
  if (enc === 1) for (let i = 0; i < w * h; i++) { const p = 148 + u[o + i] * 4; out.set([u[p + 2], u[p + 1], u[p], 255], i * 4); }
  else if (enc === 3) for (let i = 0; i < w * h; i++) out.set([u[o + i * 4 + 2], u[o + i * 4 + 1], u[o + i * 4], 255], i * 4);
  else if (enc === 2) { const one = ad <= 1 && ae === 0, bs = one ? 8 : 16, c5 = c => [(c >> 11) * 255 / 31, (c >> 5 & 63) * 255 / 63, (c & 31) * 255 / 31]; let p = o;
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4, p += bs) { const q = p + bs - 8, a = v.getUint16(q, true), b = v.getUint16(q + 2, true), A = c5(a), B = c5(b), m = (s, t, d) => A.map((z, i) => (z * s + B[i] * t) / d), C = [A, B, ...(a > b || !one ? [m(2, 1, 3), m(1, 2, 3)] : [m(1, 1, 2), [0, 0, 0]])], bits = v.getUint32(q + 4, true);
      for (let i = 0; i < 16; i++) { const X = x + i % 4, Y = y + (i >> 2); if (X < w && Y < h) { const c = C[bits >>> i * 2 & 3], z = (Y * w + X) * 4; out[z] = c[0]; out[z + 1] = c[1]; out[z + 2] = c[2]; out[z + 3] = 255; } } } }
  else throw Error('format'); return new ImageData(out, w, h);
}
const redraw = () => { appIcons(); drawSlots(); drawPick(); drawTrees(); drawRace(); checks('buffs', BUFFS, 'buffs'); checks('cons', CONS, 'cons'); drawRot(); drawResults(); drawWh(); drawSets(); $('icX').hidden = !Object.keys(REAL).length; };
$('icB').onclick = () => $('icF').click();
$('icF').onchange = async e => {
  const want = new Set([...D.items.map(i => i.k), ...Object.values(WI), ...Object.values(TW)].filter(Boolean)), F = [...e.target.files].map(f => [f.name.toLowerCase().replace(/\.(blp|png)$/, ''), f]).filter(([n, f]) => want.has(n) && /\.(blp|png)$/i.test(f.name)); e.target.value = ''; const M = $('icM');
  if (!F.length) { M.textContent = 'No matching icons in that folder. Choose the folder named ICONS, inside BlizzardInterfaceArt and then Interface.'; return; }
  const c = document.createElement('canvas'), x = c.getContext('2d'), R = {}; let bad = 0, n = 0; c.width = c.height = 64;
  for (const [k, f] of F) { try { let im; if (/\.png$/i.test(f.name)) im = await createImageBitmap(f); else { const d = blp(await f.arrayBuffer()); im = await createImageBitmap(d); } x.clearRect(0, 0, 64, 64); x.drawImage(im, 0, 0, 64, 64); R[k] = c.toDataURL('image/webp', .9); } catch (er) { bad++; } if (++n % 40 === 0) { M.textContent = `${n} of ${F.length}`; await new Promise(r => setTimeout(r)); } }
  const got = Object.keys(R).length; if (!got) { M.textContent = "These icon files are in a format this page can't read. The free icons stay in place."; return; } REAL = R; redraw(); let kept = true; try { await db('readwrite', s => s.put(R, 'all')); } catch (er) { kept = false; }
  M.textContent = `${got} of the ${want.size} icons this page uses were loaded${bad ? `, ${bad} couldn't be read` : ''}. The rest keep the free icon.${kept ? '' : ' This browser didn\'t let the page remember them, so choose the folder again next time.'}`;
};
$('icX').onclick = async () => { REAL = {}; redraw(); try { await db('readwrite', s => s.delete('all')); } catch (e) {} $('icM').textContent = 'Back to the free icons.'; };
const appIcons = () => { $('app').innerHTML = icon('app'); $('specI').innerHTML = icon('ht'); }; appIcons(); $('em').innerHTML = glyph(IC.S.emblem[0]).replace(/<\/?svg[^>]*>/g, '');
if (!WEB) db('readonly', s => s.get('all')).then(r => { if (r) { REAL = r; redraw(); } }).catch(() => {});
$('runW').onclick = runW; $('runV').onclick = runV;
$('copy').onclick = async () => { const { ref, tab, ...o } = S, c = btoa(JSON.stringify(o)); $('code').value = c; try { await navigator.clipboard.writeText(c); $('codeMsg').textContent = 'Copied.'; } catch (e) { $('code').select(); $('codeMsg').textContent = 'Select the code and copy it.'; } };
$('load').onclick = () => { try { const t = S.tab; merge(JSON.parse(atob($('code').value.trim()))); S.tab = t; simmed = {}; all(); changed(); $('codeMsg').textContent = 'Setup loaded.'; } catch (e) { $('codeMsg').textContent = "That code can't be read. Check that you copied all of it."; } };
const li = (id, L) => $(id).innerHTML = L.map(x => `<li>${esc(x)}</li>`).join('');
li('acc', D.notes.acc); li('lim', D.notes.lim); li('log', D.notes.log);
const roA = new ResizeObserver(() => { drawDots(); drawMana(); }); roA.observe($('dots')); roA.observe($('mana'));
const start = d => { let o = d; if (!o || !o.gear) try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) { o = null; } merge(o); all(); go(); };
self.claude?.hot?.ready ? self.claude.hot.ready(start) : start(self.claude?.hot?.data || {});
}