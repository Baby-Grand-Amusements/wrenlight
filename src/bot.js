// Test pilot. Not part of the game: load /dev/bot.js in the dev build and call __pilot(opts).
const W = globalThis.__wl, { game, run, ptr, meta } = W, S = game.scenes;
globalThis.__errs ??= []; addEventListener('error', e => __errs.push(e.message)); addEventListener('unhandledrejection', e => __errs.push('rej ' + (e.reason?.stack || e.reason)));
let smart = true, fought = [], cur = null;
globalThis.__bot = (b, a) => {
  const SK = W.SKILLS, F = b.foes(), T = b.team(), can = k => b.usable(a, k), list = a.skills, hurt = [...T].sort((p, q) => p.hp / p.max - q.hp / q.max)[0], low = [...F].sort((p, q) => p.hp - q.hp)[0], charge = F.find(f => f.charge), fallen = b.u.find(u => u.side === 'ally' && u.down);
  const go = (k, t) => ({ sk: SK[k], tg: SK[k].tgt === 'foes' ? F : SK[k].tgt === 'self' ? [a] : [t] });
  if (Math.random() > +smart) { const ks = list.filter(k => can(k) && SK[k].tgt !== 'fallen'), k = ks[(Math.random() * ks.length) | 0]; return go(k, SK[k].tgt === 'ally' ? T[(Math.random() * T.length) | 0] : F[(Math.random() * F.length) | 0]); }
  if (a.spirit) { if (hurt.hp / hurt.max < .65) return go('mend', hurt); if (charge && !charge.st.dazzle) return go('dazzle', charge); const dry = T.find(t => t.breath < 2); return dry ? go('hearten', dry) : go('dazzle', F.find(f => !f.st.dazzle) ?? F[0]); }
  if (a.id === 'linnet' && b.chorus >= 1) return go('chorus'); if (fallen && list.includes('rise') && can('rise')) return go('rise', fallen); if (list.includes('physic') && can('physic') && hurt.hp / hurt.max < .45) return go('physic', hurt);
  if (a.hp / a.max < .35 && charge) return go('guard'); const el = list.filter(k => can(k) && SK[k].el); for (const k of el) { const t = F.find(f => f.F.weak === SK[k].el); if (t) return go(k, t); } if (F.length > 2 && list.includes('scatter') && can('scatter')) return go('scatter'); return go(list[0], F.find(f => f.stag) ?? low);
};
let target = null; globalThis.__fly = f => { const L = f.L; let t = f.packs[0]; if (!t) t = f.boss ? { x: f.bossAt + 200, y: 700 } : f.gates[(run.fights) % f.gates.length]; if (!t) return [1, 0]; const d = Math.hypot(t.x - L.x, t.y - L.y) || 1; if (globalThis.__sim && !__sim.done && d > 240 && f.safe < 0) { L.x = t.x - 200; L.y = t.y; f.bits.length = Math.max(0, f.bits.length - 4); run.gain(4); } return [(t.x - L.x) / d, (t.y - L.y) / d]; };
Object.defineProperty(globalThis, '__fast', { configurable: true, get: () => game.currentSceneName === 'battle' && !S.battle.over ? (globalThis.__sim && !__sim.done ? 5 : 1) : 30 });
const ob = S.battle.begin; S.battle.begin = function (o) { cur = { k: o.kinds.join('+'), lv: run.level, f: run.fights, hp: run.party.map(p => Math.round(p.hp / p.max * 100)) }; const e = o.onEnd; o.onEnd = r => { Object.assign(cur, { T: Math.round(S.battle.T), won: r.won, brk: r.log.breaks, tk: Math.round(r.log.taken / S.battle.u.filter(u => u.side === 'ally').reduce((q, u) => q + u.max, 0) * 100), end: S.battle.u.filter(u => u.side === 'ally').map(u => Math.round(Math.max(0, u.hp) / u.max * 100)) }); fought.push(cur); e(r); }; return ob.call(this, o); };
let clock, pumping = false; const mc = new MessageChannel(); let steps = 0;
globalThis.__pump = on => { if (on && !pumping) { clock ??= game.debug.useTestClock(); clock.start?.(); pumping = true; mc.port1.onmessage = () => { if (!pumping) return; globalThis.__timers?.(); drive(); clock.step(globalThis.__sim && !__sim.done ? 40 : 25); steps++; globalThis.__steps = steps; mc.port2.postMessage(0); }; mc.port2.postMessage(0); } else if (!on) pumping = false; };
function drive() { ptr.down = false; }
globalThis.__pilot = async ({ realm, stage = 0, n = 1, wise = true, secs = 40, level } = {}) => { smart = wise; fought = []; const t0 = performance.now(); if (realm != null) W.go(realm, stage); __pump(true); while (performance.now() - t0 < secs * 1000 && fought.filter(f => !f.won || f.k === 'king').length < n) await new Promise(r => setTimeout(r, 200)); if (fought.at(-1)?.won === false || 1) __pump(false); return { fought, errs: [...new Set(__errs)].slice(0, 5), scene: game.currentSceneName, at: [run.realm, run.stage], feathers: run.feathers.length, embers: run.embers, steps, ui: W.UI.root.innerText.slice(0, 160) }; };
globalThis.__perf = (n = 60) => { const g = game, c = clock ??= g.debug.useTestClock(), gl = g.graphicsContext.__gl, px = new Uint8Array(4); c.start?.(); const go = k => { const t = performance.now(); for (let i = 0; i < k; i++) c.step(16); const cpu = performance.now() - t; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [cpu / k, (performance.now() - t) / k].map(v => +v.toFixed(2)); }; go(5); return go(n); };

// Many whole nights in a row with the picture switched off. The game restarts itself while __bot is set. Poll __sim.
globalThis.__sim = null; 
globalThis.__sweep = async (n, ...tiers) => { globalThis.__out = {}; for (const t of tiers) { await globalThis.__nights(n, t); __out[t] = __sim.runs; } __out.done = 1; };
globalThis.__nights = async (n, wise = true, lit = []) => {
  const sim = globalThis.__sim = { done: false, runs: [] }; for (const s of Object.values(S)) { s.od ??= s.draw; s.draw = () => {}; } smart = wise; meta.lit = lit; meta.seen.intro = 1; fought = []; if (game.currentSceneName === 'title') document.querySelector('.title .b')?.click();
  const iv = setInterval(() => document.querySelector('.verse')?.closest('.veil,.wrap,div')?.parentElement?.querySelector('.whole')?.click(), 60); __pump(true); let from = 0;
  while (sim.runs.length < n) { await new Promise(r => setTimeout(r, 40)); const i = fought.findIndex((f, i) => i >= from && (!f.won || f.k === 'king')); if (i < 0) continue; const R = fought.slice(from, i + 1), L = R.at(-1); from = i + 1; if (R[0].f !== 0) continue; sim.runs.push([L.won ? 'WON' : 'fell', L.k, 'L' + L.lv, R.length + ' fights', (R.reduce((a, f) => a + f.T, 0) / 60).toFixed(1) + 'min', R.map(f => f.k.slice(0, 4) + ':' + Math.round(f.end.reduce((a, b) => a + b, 0) / f.end.length) + '-' + f.tk + (f.f > 12 ? '@' + f.T : '')).join(' ')].join(', ')); }
  clearInterval(iv); __pump(false); for (const s of Object.values(S)) s.draw = s.od; sim.done = true;
};
// Watching by eye: real-time stepping, and shortcuts to a given fight.
globalThis.zz = ms => new Promise(r => setTimeout(r, ms));
globalThis.__watch = () => { delete globalThis.__bot; delete globalThis.__fly; delete globalThis.__fast; const c = clock ??= game.debug.useTestClock(); c.start?.(); document.getElementById('boot').style.display = 'none'; setInterval(() => { for (let i = 0; i < 2; i++) c.step(8); }, 16); };
globalThis.__skip = async () => { for (let i = 0; i < 40; i++) { document.querySelector('.talk .whole, .verse .whole')?.click(); await zz(90); } };
globalThis.__winit = async () => { const B = S.battle; for (let i = 0; i < 200 && !document.querySelector('.menu'); i++) { document.querySelector('.ask .b')?.click(); document.querySelector('.talk .whole')?.click(); await zz(100); } [...document.querySelectorAll('.menu .b')].at(-1).click(); await zz(300); for (const f of B.foes()) B.fall(f); };
globalThis.__boss = async r => { W.go(r, 2); await zz(1500); document.querySelector('.verse .whole')?.click(); await zz(3000); const F = S.flight; F.busy = false; F.L.x = 1800; globalThis.__fly = () => [1, 0]; for (let i = 0; i < 300 && game.currentSceneName !== 'battle'; i++) await zz(30); delete globalThis.__fly; await zz(2500); };

// Browsers slow timers right down in hidden tabs. While whole nights are being played, run them off the pump instead.
const own = f => f.bind(globalThis), real = { t: own(setTimeout), i: own(setInterval), ct: own(clearTimeout), ci: own(clearInterval) }, due = new Map(); let id = 1e9;
const later = (f, ms = 0, every) => { due.set(++id, { f, at: performance.now() + ms, every: every ? Math.max(1, ms) : 0 }); return id; };
globalThis.__timers = () => { const t = performance.now(); for (const [k, d] of due) if (d.at <= t) { d.every ? d.at = t + d.every : due.delete(k); d.f(); } };
const on = () => globalThis.__sim && !__sim.done;
globalThis.setTimeout = (f, ms, ...a) => on() ? later(() => f(...a), ms) : real.t(f, ms, ...a); globalThis.setInterval = (f, ms, ...a) => on() ? later(() => f(...a), ms, true) : real.i(f, ms, ...a);
globalThis.clearTimeout = k => { due.delete(k); real.ct(k); }; globalThis.clearInterval = k => { due.delete(k); real.ci(k); };
