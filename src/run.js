// The state of one night, and the little that lasts from one night to the next.
import { rng } from './paint.js';
import { CANDLES, FEATHERS, GATES, HEROES, STRANGERS } from './data.js';

const KEY = 'wrenlight.1';
export const meta = { embers: 0, lit: [], nights: 0, dawns: 0, best: 0, mute: false, seen: {}, ends: [] };
try { Object.assign(meta, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(meta)); } catch {} };
export const lit = id => meta.lit.includes(id);

export const run = {
  start(seed = (Math.random() * 1e9) | 0) {
    this.seed = seed; this.r = rng(seed); this.realm = 0; this.stage = 0; this.fights = 0; this.level = 1; this.embers = 0; this.feathers = []; this.party = []; this.wick = lit('wick') ? 1.5 : 1; this.hpUp = 1; this.gift = null; this.cinder = 0; this.rise = lit('rise') ? 1 : 0; this.met = []; this.on = true; this.kills = 0; this.t0 = Date.now();
    this.join('linnet'); if (lit('friend')) this.add(this.offer(1)[0]); if (lit('magpies')) { this.add('magpie'); this.add('magpie'); }
    meta.nights++; save();
  },
  has(id) { return this.feathers.filter(f => f === id).length; },
  rhyme(n) { return this.has('magpie') >= n; },
  maxHp(id) { return Math.round(HEROES[id].hp * (1 + .075 * (this.level - 1)) * (lit('warm') ? 1.1 : 1) * (1 + .12 * this.has('goldfinch')) * this.hpUp); },
  atk(id) { return HEROES[id].atk * (1 + .065 * (this.level - 1)) * (1 + .1 * this.has('hawk')) * (id === 'linnet' && this.rhyme(3) ? 1.3 : 1) * (id === 'tom' && this.rhyme(4) ? 1.3 : 1); },
  join(id) { if (this.party.some(p => p.id === id)) return; const m = this.maxHp(id); this.party.push({ id, hp: m, max: m }); },
  refit(fn) { const f = this.party.map(p => p.hp / p.max); fn(); this.party.forEach((p, i) => { p.max = this.maxHp(p.id); p.hp = Math.round(p.max * f[i]); }); },
  heal(k) { for (const p of this.party) p.hp = Math.min(p.max, Math.round(p.hp + p.max * k)); },
  hurt(k) { for (const p of this.party) p.hp = Math.max(1, Math.round(p.hp - p.max * k)); },
  add(id) { if (!id) return; this.refit(() => this.feathers.push(id)); if (id === 'phoenix') this.cinder++; this.onfeather?.(); },
  gain(n) { this.embers += this.rhyme(6) ? n * 2 : n; },
  offer(n, minR = 1) {
    const pool = Object.entries(FEATHERS).filter(([id, f]) => this.has(id) < f.max && f.r >= minR), out = [];
    while (out.length < n && pool.length) { const w = pool.map(([id, f]) => (f.r === 1 ? 10 : f.r === 2 ? 5 : 2) * (id === 'magpie' ? 1.7 : 1)); let k = this.r() * w.reduce((a, b) => a + b, 0), i = 0; while ((k -= w[i]) > 0) i++; out.push(pool.splice(Math.min(i, pool.length - 1), 1)[0][0]); }
    return out;
  },
  gates() { const k = Object.keys(GATES), a = this.r.shuffle(k).slice(0, 2), low = this.party.reduce((s, p) => s + p.hp / p.max, 0) / this.party.length < .5; if (low && !a.includes('hearth')) a[0] = 'hearth'; return a; },
  stranger() { const o = STRANGERS.filter(s => !this.met.includes(s.n)), s = this.r.pick(o.length ? o : STRANGERS); this.met.push(s.n); return s; },
  end(won) { this.on = false; const got = this.embers + (won ? 60 : 0); meta.embers += got; meta.best = Math.max(meta.best, this.realm * 3 + this.stage + (won ? 1 : 0)); if (won) meta.dawns++; save(); return got; },
};
export const candle = id => CANDLES.find(c => c.id === id);
