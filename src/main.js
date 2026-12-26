import * as ex from 'excalibur';
import { makeEngine, painter } from './stage.js';
import { REALMS, Backdrop, land } from './realms.js';
import { FRIENDS, Wren, paintCloak } from './heroes.js';
import { KINDS } from './foes.js';
import { Battle } from './battle.js';
import { Flight } from './flight.js';
import { Fx } from './fx.js';
import { BOSS, CANDLES, FEATHERS, HARD, HEROES, NAMES, SKILLS, VERSE } from './data.js';
import { lit, meta, run, save } from './run.js';
import { mute, play, sfx, wake, debugAudio } from './audio.js';
import { lerp, rng } from './paint.js';
import { listen, setKeys, ptr } from './input.js';
import * as UI from './ui.js';

const stage = document.getElementById('stage'), boot = document.getElementById('boot'), sleep = s => new Promise(r => setTimeout(r, s * 1000 / (globalThis.__fast ?? 1)));
const fit = () => { const k = Math.min(innerWidth / 1280, innerHeight / 720); stage.style.transform = `scale(${k}) translate(-50%,-50%)`; }; addEventListener('resize', fit); fit();
const { game, wash } = makeEngine(document.getElementById('game')); listen(stage); for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, true);
const nap = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });

// ---- the ink that closes and opens every scene ----
function bleed(to, s = .7) { const a = wash.bleed, t0 = performance.now(); return new Promise(ok => { const iv = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 1000 / s * (globalThis.__fast ?? 1)); wash.bleed = lerp(a, to, k); if (k >= 1) { clearInterval(iv); ok(); } }, 12); }); }
const GO = async (name, fn) => { fn(game.scenes[name]); if (game.currentSceneName !== name) await game.goToScene(name); };

// ---- art comes and goes with the realm ----
let art = null, artId = -1;
function realm(i) { if (artId === i) return art; if (art) { const T = game.graphicsContext.textureLoader, drop = o => { if (!o || typeof o !== 'object') return; if (o.c instanceof HTMLCanvasElement) { if (T.has(o.c)) T.delete(o.c); o.c.width = 1; } else if (!(o instanceof HTMLElement)) Object.values(o).forEach(drop); }; drop(art); } art = REALMS[i].bake(); artId = i; mood(art); return art; }
function mood(a) { Object.assign(wash, { amb: [...a.amb], grade: [...a.grade], ink: [...a.ink] }); }

const pups = {}; let foes = {};
run.onfeather = () => { pups.linnet.cloak = paintCloak(run.feathers.map(f => FEATHERS[f].c)); };

// ---- title: the midwinter tree ----
class Title extends ex.Scene {
  begin() {
    this.clear(); const A = realm(0); mood(A); this.bd = new Backdrop(A, { land: x => 650 + 12 * Math.sin(x / 210), seed: 4, midY: 420, fg: [{ x: -40, i: 0, s: 1, dy: 80 }, { x: 1290, i: 1, s: 1, dy: 70 }] }); const L = this.L = pups.linnet; Object.assign(L, { x: 680, y: 520, scale: 1.3, face: -1, flying: .25, vx: -60, vy: 0, alpha: 1, ox: 0, oy: 0, dim: 0 }); L.cloak = paintCloak(); L.go('idle'); L.face = 1; L.vx = 70; this.w = new Wren(); Object.assign(this.w, { x: 760, y: 300 }); this.fx = new Fx(); const { img, pts } = oldTree(); this.T = 0;
    this.add(painter(0, (g, dt) => this.bd.back(g, 2240 + Math.sin(this.T * .05) * 60, 60, dt, 0, 0))); this.camera.pos = ex.vec(640, 360);
    this.add(painter(1, g => { g.glow(1000, 330, 420, [1, .7, .35], .05 * meta.lit.length); g.spr(img, 1010, 676); this.bd.ground(g, 0); g.spr(A.props.bush[0], 960, 690, { s: .8 }); g.spr(A.props.bush[1], 1230, 700); g.spr(A.props.bush[2], 610, 704, { s: .7 }); pts.forEach(([x, y], i) => { const on = lit(CANDLES[i].id), X = 1010 + x, Y = 676 + y - 9; g.spr(wax(), X, Y); if (on) { const f = 1 + .12 * Math.sin(this.T * 9 + i * 3); g.glow(X, Y - 24, 95 * f, [1, .55, .16], .62); g.spr(flame(), X, Y - 17, { s: f, sy: 1.15 * f * f, r: .1 * Math.sin(this.T * 3 + i) }); } }); }));
    this.add(painter(2, (g, dt) => { L.draw(g, dt); this.fx.draw(g); this.w.draw(g, dt); })); this.add(painter(5, g => this.bd.front(g, 0, 60, 0, 0)));
  }
  onPreUpdate(_, ms) { if (!this.L) return; const dt = Math.min(.05, ms / 1000); this.T += dt; this.L.step(dt); this.fx.update(dt); const w = this.w, tx = ptr.moved ? ptr.x : 700 + Math.cos(this.T * .7) * 170, ty = ptr.moved ? ptr.y : 320 + Math.sin(this.T * 1.1) * 110, k = 1 - Math.exp(-dt * 5), ox = w.x; w.x = lerp(w.x, tx, k); w.y = lerp(w.y, ty, k); w.vx = (w.x - ox) / dt; if (Math.abs(w.vx) > 25) w.face = w.vx > 0 ? 1 : -1; w.step(dt); this.L.y = 520 + Math.sin(this.T * .9) * 10; Object.assign(wash.lights[0], { x: w.x, y: w.y, r: 220, p: 1, c: [1, .75, .4], a: .34 }); }
}
import { curve, dot, paint, ink, grad, tree } from './paint.js';
let ot; const oldTree = () => ot ??= (() => { // paint the tree, then find eight good places to stand a candle
  let lines; const img = paint(760, 720, 380, 690, g => { lines = tree(g, rng(+(new URLSearchParams(location.search).get('tree') ?? 21)), 0, 0, 690, 84, '#141b38', '#5a9aa0', { depth: 6, curl: .85, fork: 3 }); }, { k: 1.4, wet: { wob: 2.4, pool: .5, edge: .8 } });
  const all = lines.filter(l => l[3] >= 1 && l[3] <= 4).flatMap(l => l[0].slice(1).map((p, i) => ({ p, up: Math.abs(p[0] - l[0][i][0]) / (Math.hypot(p[0] - l[0][i][0], p[1] - l[0][i][1]) || 1) }))).filter(q => q.up > .55 && Math.abs(q.p[0]) < 235 && q.p[1] > -620 && q.p[1] < -230).map(q => q.p); const pts = [all[0] ?? [0, -400]];
  while (pts.length < 8) { let b = null, d = -1; for (const p of all) { const m = Math.min(...pts.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))); if (m > d) { d = m; b = p; } } pts.push(b ?? [0, -300 - pts.length * 30]); } return { img, pts }; })();
let fl; const flame = () => fl ??= paint(24, 40, 12, 34, g => { curve(g, [[0, 1], [-7, -7], [-5, -17], [1, -31], [6, -16], [7, -7]], true); g.fillStyle = grad(g, 0, -31, 0, 1, '#ff9a2e', '#ffc84e', '#ffe9a0'); g.fill(); dot(g, 0, -6, 3, '#fffbe0', 6); }, { k: 2, wet: false });
let wx; const wax = () => wx ??= paint(20, 44, 10, 26, g => { g.fillStyle = grad(g, -5, 0, 5, 0, '#fff4da', '#cdb49a'); g.fillRect(-5, -14, 10, 24); ink(g, [[0, -13], [1, -20]], 1.6, '#3a2030'); ink(g, [[-9, 11], [0, 14], [9, 11]], 4, '#c98f3c'); }, { k: 2, wet: { wob: 1.2 } });

async function title(first) {
  UI.root.innerHTML = ''; UI.flightHud(false); UI.hint(''); if (!first) await bleed(1, .5); await GO('title', s => s.begin()); play('title'); boot.classList.add('gone'); bleed(0, 1.4);
  await new Promise(go => {
    const t = UI.$('div', 'title', `<h1>Wrenlight</h1><p><i>The wren, the wren, the king of all birds,<br>St Stephen\u2019s Day was caught in the furze.</i></p>`), col = UI.$('div', 'col'); t.append(col); UI.root.append(t); const corner = UI.$('div', 'corner', `${meta.embers} embers saved${meta.nights ? `<br>${meta.nights} ${meta.nights === 1 ? 'night' : 'nights'}, ${meta.dawns} ${meta.dawns === 1 ? 'dawn' : 'dawns'}` : ''}`); UI.root.append(corner); let un = UI.setScope(t); const leave = () => { un(); t.remove(); corner.remove(); };
    const again = UI.button('<span>Go out into the night</span>', () => { sfx('ok'); leave(); go(); }); col.append(again, UI.button('<span>Light a candle</span>', async () => { sfx('ok'); await candles(); corner.firstChild.textContent = `${meta.embers} embers saved`; }), UI.button('<span>How to play</span>', () => UI.help()), UI.button(`<span>Sound: ${meta.mute ? 'off' : 'on'}</span>`, b => { mute(!meta.mute); b.innerHTML = `<span>Sound: ${meta.mute ? 'off' : 'on'}</span>`; })); UI.focus(again); if (globalThis.__bot) setTimeout(() => { leave(); go(); }, 100);
  });
  night();
}
const candles = () => new Promise(ok => { const done = () => { close(); ok(); }, { s, close } = UI.sheet('ask candles', { back: () => done() }); const draw = i => { s.innerHTML = `<h2>The midwinter tree</h2><p>Every candle stays lit, whatever happens out there. You have ${meta.embers} embers.</p>`; const g = UI.$('div', 'grid'); s.append(g); CANDLES.forEach((c, j) => { const on = lit(c.id), b = UI.button(`<span>${c.n}</span><em>${on ? 'lit' : c.cost}</em><small>${c.d}</small>`, () => { if (on || meta.embers < c.cost) return sfx('nope'); meta.embers -= c.cost; meta.lit.push(c.id); save(); sfx('feather'); draw(j); }, on ? 'lit' : ''); if (!on && meta.embers < c.cost) b.style.opacity = .55; g.append(b); }); const b = UI.button('<span>Back outside</span>', done, 'quiet'); s.append(b); UI.focus(i == null ? g.firstChild : g.children[i]); }; draw(); });

// ---- one night ----
async function night() {
  run.start(globalThis.__seed); run.onfeather(); await bleed(1, .8);
  if (!meta.seen.intro) { for (const v of VERSE.intro) await UI.verse(v); meta.seen.intro = 1; save(); }
  enter(null);
}
async function enter(gate) {
  await bleed(1, .6); UI.hint(''); const R = REALMS[run.realm], fresh = run.stage === 0; UI.flightHud(false); await nap(); realm(run.realm); mood(art);
  if (fresh) await UI.verse(VERSE.realms[run.realm], { title: R.name, sub: R.sub, cls: 'place', hold: globalThis.__bot ? .1 : 6.5 });
  await GO('flight', s => s.begin({ art, seed: (run.r() * 1e6) | 0, realm: run.realm, stage: run.stage, pups, wash, gate, gates: run.gates(), on: { fight, gate: next, lamps, boss, pause } })); play(R.id); await bleed(0, .9); const F = game.scenes.flight; F.busy = false;
  if (run.realm === 1 && fresh && !run.party.some(p => p.id === 'heron')) await joins('heron');
  if (run.stage === 2) { run.heal(lit('hearth') ? 1 : .5); UI.flightHud(true); UI.toast('A last hearth. Everyone warms their hands.'); sfx('heal'); }
  if (gate === 'feather') await gift(1); if (gate === 'hearth') { run.heal(lit('hearth') ? 1 : .6); sfx('heal'); UI.flightHud(true); UI.toast('The fire was still warm. Everyone mends.'); } if (gate === 'stranger') await stranger();
  if (!meta.seen.fly) { F.tip = 'Fly with <kbd>WASD</kbd>. The wren follows your mouse. Hold the button to shine.'; setTimeout(() => { F.tip = 'Shine on the old stone to wake it. Shine on foes to dazzle them.'; }, 9000); setTimeout(() => { F.tip = ''; meta.seen.fly = 1; save(); }, 19000); }
}
async function freeze(fn) { const F = game.scenes.flight; F.busy = true; await fn(); F.busy = false; UI.flightHud(true); }
const gift = (min = 1, t) => freeze(async () => { const ids = run.offer(lit('four') ? 4 : 3, min); if (!ids.length) return; const id = globalThis.__bot ? ids[0] : await UI.pickFeather(ids, t); if (id) { run.add(id); sfx('feather'); } });
const lamps = async () => { await sleep(.7); await gift(1, 'The old lights leave you something'); };
async function joins(id) { await freeze(async () => { run.join(id); const F = game.scenes.flight, m = pups[id], L = F.L; Object.assign(m, { x: L.x + 420, y: L.y - 60, scale: .8, face: -1, flying: 1, alpha: 1, dim: 0, ox: 0, oy: 0, flash: 0, frozen: 0, vx: 0, vy: 0 }); m.go('idle'); F.mates.push(m); F.path = Array.from({ length: 60 }, () => [L.x, L.y, L.face]); await sleep(.7); if (!globalThis.__bot) await UI.say(VERSE[id]); UI.banner(`${NAMES[id]} joins you`); sfx('win'); }); }
async function stranger() { await freeze(async () => { const s = run.stranger(); const i = globalThis.__bot ? 2 : await UI.ask(s.n, s.v.map(l => `<i>${l}</i>`), s.o.map(([n, d, e]) => [n, d, e.pay > run.embers])), e = s.o[i][2]; if (e.pay) run.embers -= e.pay; if (e.heal) { run.heal(e.heal); sfx('heal'); } if (e.hurt) { run.hurt(e.hurt); sfx('hit'); } if (e.embers) run.gain(e.embers); if (e.wick) run.wick *= e.wick; if (e.hpUp) run.refit(() => { run.hpUp *= 1 + e.hpUp; }); if (e.give) { run.add(e.give); sfx('feather'); } if (e.feather) { await sleep(.4); const ids = run.offer(e.feather === 3 ? 2 : lit('four') ? 4 : 3, e.feather), id = ids.length && await UI.pickFeather(ids); if (id) run.add(id); } }); }
async function pause() { const F = game.scenes.flight; F.busy = true; const v = await UI.pause(); if (v === 'quit') { run.end(false); return title(); } F.busy = false; }
async function battle(o) { UI.hint(''); sfx('caw'); await bleed(1, .42); UI.flightHud(false); return new Promise(async ok => { await GO('battle', s => s.begin({ art, wash, pups, seed: (run.r() * 1e6) | 0, ...o, onEnd: ok })); bleed(0, .6); }); }
async function fight(p, edge) {
  const F = game.scenes.flight, res = await battle({ kinds: p.kinds, edge }); if (!res.won) return lose(); run.fights++; run.refit(() => { run.level++; }); run.gain(res.pay * (p.elite ? 2 : 1)); await reward(res, p.elite);
  await bleed(1, .4); Object.assign(pups.linnet, { scale: .92, flying: 1, x: F.L.x }); await back(F); if (run.fights === 1 && !run.party.some(q => q.id === 'tom')) await joins('tom');
}
async function reward(res, fine) { UI.banner(`Level ${run.level}`); UI.toast(`${run.rhyme(6) ? res.pay * 2 : res.pay} embers${res.log.breaks ? `, ${res.log.breaks} staggered` : ''}`); await sleep(1.5); const ids = run.offer(lit('four') ? 4 : 3, fine ? 2 : 1); if (ids.length) { const id = globalThis.__bot ? ids[(Math.random() * ids.length) | 0] : await UI.pickFeather(ids, fine ? 'A finer feather' : undefined); if (id) { run.add(id); sfx('feather'); } } }
async function back(F) { const at = F.at0 ?? [F.path[0][0], F.path[0][1]]; await game.goToScene('flight'); Object.assign(pups.linnet, { x: at[0], y: at[1], scale: .92, vx: 0, vy: 0, flying: 1, face: 1, alpha: 1, ox: 0, oy: 0, dim: 0, flash: 0 }); pups.linnet.go('idle'); F.mates.forEach((m, i) => { Object.assign(m, { x: at[0] - 90 - i * 60, y: at[1], scale: .8, flying: 1, face: 1, ox: 0, oy: 0, dim: 0, flash: 0, alpha: 1 }); m.go('idle'); }); F.packs = F.packs.filter(p => Math.hypot(p.x - at[0], p.y - at[1]) > 100); play(REALMS[run.realm].id); await bleed(0, .6); F.done(null); }
async function next(k) { await sleep(.35); run.stage++; enter(k); }
async function boss() {
  const id = BOSS[run.realm]; const res = await battle({ kinds: [id], boss: true, lines: globalThis.__bot ? null : VERSE[id === 'mare' ? 'mare' : id] }); if (!res.won) return lose();
  run.fights++; run.refit(() => { run.level += 2; }); run.gain(res.pay); if (id === 'king') return dawn(); await UI.say(globalThis.__bot ? [] : VERSE.after[id]); await reward(res, true); run.heal(.5); run.realm++; run.stage = 0; enter(null);
}
async function lose() { const got = run.end(false); play('title'); await bleed(1, 1.2); UI.flightHud(false); await UI.verse(VERSE.fall[(Math.random() * VERSE.fall.length) | 0], { title: 'The night goes round', sub: `${REALMS[run.realm].name}, level ${run.level}. ${got} embers for the tree.` }); title(true); }
async function dawn() {
  if (!globalThis.__bot) await UI.say(VERSE.plea); const c = globalThis.__bot ? 0 : await UI.ask('The cage is open', ['The wren is waiting. So is the sun.'], [['Let the morning have him', 'Open the cage and stand aside'], ['Sew your last feather to his sleeve', 'Give the old year wings']]); const won = run.end(true), end = c ? 'spare' : 'dawn'; if (!meta.ends.includes(end)) meta.ends.push(end); save(); play('dawn'); const B = game.scenes.battle, flock = n => { for (let i = 0; i < n; i++) B.fx.add({ k: 'bird', x: B.wren.x + Math.random() * 60, y: B.wren.y + (Math.random() - .5) * 60, vx: 120 + Math.random() * 330, vy: -60 - Math.random() * 190, s: .5 + Math.random() * .8, life: 4 + Math.random() * 3, c: [[1, .86, .45, 1], [.95, .45, .3, 1], [1, .97, .88, 1], [.35, .3, .5, 1]][i % 4], fly: (o, u) => { o.vy += Math.sin(o.t * 5 + i) * 5; o.r = -.25 + Math.sin(o.t * 5 + i) * .25; } }); }, K = B.u.find(a => a.id === 'king').pup; K.caged = 0;
  const a0 = [...wash.amb], g0 = [...wash.grade], i0 = [...wash.ink]; sfx('chorus'); for (const a of B.u) if (a.side === 'ally') a.pup.go('cast'); flock(26); for (let i = 0; i < 90; i++) B.fx.add({ k: c ? 'feather' : 'straw', x: K.x + (Math.random() - .5) * 200, y: K.y + (Math.random() - .5) * 260, vx: (Math.random() - .5) * 260, vy: -80 - Math.random() * 300, vr: 4, r: Math.random() * 7, s: 1 + Math.random(), life: 2 + Math.random() * 3, grav: -30, drag: .985, c: [[1, .85, .45, 1], [1, .6, .3, 1]][i % 2] }); const t0 = performance.now(); await new Promise(ok => { const iv = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 5200), ease = k * k * (3 - 2 * k); B.bd.dawn = ease; if (Math.random() < .25 && k < .92) flock(1); wash.amb = a0.map((v, i) => lerp(v, [.98, .96, .93][i], k)); wash.grade = g0.map((v, i) => lerp(v, [1, 1, .97, 1.02][i], k)); wash.ink = i0.map((v, i) => lerp(v, [.98, .86, .62][i], k)); if (c) { K.y -= 4.6 * k; K.eyes = .35; } else { K.burn = k; K.alpha = 1 - Math.max(0, k - .5) * 2; } if (k >= 1) { clearInterval(iv); ok(); } }, 16); });
  await sleep(1.6); await UI.verse(VERSE[end], { title: 'Morning', sub: `Night ${meta.nights}. ${won} embers for the tree.`, cls: 'morning', gap: 1.1 }); await bleed(1, 1.4); title(true);
}

// ---- begin ----
(async () => {
 
  await document.fonts.load('italic 30px FellBig').catch(() => {}); await document.fonts.load('20px Fell').catch(() => {}); await nap(); UI.furnish(); for (const k in FRIENDS) { pups[k] = new FRIENDS[k](); await nap(); }
  const cast = {}; for (const k in FRIENDS) cast[k] = UI.portrait(pups[k]); for (const k of BOSS) { cast[k] = UI.portrait(new KINDS[k]()); await nap(); } UI.setCast(cast);
  game.addScene('title', new Title()); game.addScene('flight', new Flight()); game.addScene('battle', new Battle()); setKeys(game.input.keyboard); wash.bleed = 1; realm(0); game.scenes.title.begin(); await game.start('title'); title(true);
})();
if (DEV) Object.assign(globalThis, { __wl: { HARD, HEROES, SKILLS, game, wash, run, meta, UI, pups, debugAudio, enter, boss, ptr, go: (r, s) => { run.start(5); run.join('tom'); if (r) run.join('heron'); run.realm = r; run.stage = s; run.fights = r * 5 + s * 2; run.refit(() => { run.level = 1 + run.fights + r; }); UI.root.innerHTML = ''; UI.setScope(null); enter(null); } } });
