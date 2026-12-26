// The fight, in turns. Nothing moves until you choose. Hit a foe's weakness to knock out its nerve;
// when the nerve is gone it staggers, loses its turn and takes half again as much from everything.
import * as ex from 'excalibur';
import { painter, VW, VH } from './stage.js';
import { Backdrop, hexF } from './realms.js';
import { FRIENDS, Wren } from './heroes.js';
import { KINDS } from './foes.js';
import { Fx } from './fx.js';
import { clamp, ease, lerp, out3, back } from './paint.js';
import { DUEL, FEATHERS, FOES, HARD, HEROES, NAMES, SKILLS, VERSE, WREN } from './data.js';
import { lit, meta, run, save } from './run.js';
import { play, sfx, shineHum } from './audio.js';
import * as UI from './ui.js';
import { keys } from './input.js';

const EL = { ember: [1, .55, .2, 1], frost: [.6, .88, 1, 1], song: [1, .85, .5, 1], dawn: [1, .8, .7, 1], dark: [.5, .35, .8, 1] }, SPOTS = { ally: [[[390, 400]], [[424, 372], [252, 462]], [[440, 356], [128, 396], [272, 450]]], foe: [[[950, 392]], [[890, 330], [1090, 440]], [[892, 262], [1150, 258], [1016, 466]], [[868, 256], [1080, 232], [960, 470], [1180, 440]]] };
const HOP = { linnet: 1.32, tom: 1.2, heron: 1.14 };

export class Battle extends ex.Scene {
  begin(o) { // o: { kinds, art, land, seed, wash, edge, hero, onEnd }
    this.clear(); this.o = o; this.T = 0; this.scale = 1; this.jobs = []; this.fx = new Fx(); this.over = false; this.state = 'intro'; this.now = 0; this.active = null; this.aim = null; this.hurry = 1; this.chorus = run.rhyme(7) ? 1 : 0; this.v = 0; this.last = null; this.saved = false; this.duels = [...DUEL].sort(() => Math.random() - .5); this.zoom = 1.06; this.zt = 1; this.focus = [640, 360]; this.log = { breaks: 0, dealt: 0, taken: 0 };
    const A = this.art = o.art; this.bd = new Backdrop(A, { land: x => 640 + 14 * Math.sin(x / 170 + (o.seed % 9)), seed: o.seed, midY: 360, fg: [{ x: -60, i: 0, s: 1, dy: 60 }, { x: 1210, i: 1, s: 1, dy: 64 }] }); this.bx = (o.seed % 7) * 300;
    this.u = []; run.party.forEach((p, i) => { const [x, y] = SPOTS.ally[run.party.length - 1][i], pup = o.pups[p.id]; Object.assign(pup, { x: x - 420, y, scale: HOP[p.id], face: 1, flying: 0, vx: 0, vy: 0, alpha: 1, ox: 0, oy: 0, dim: 0, flash: 0, frozen: 0 }); pup.go(p.hp > 0 ? 'ready' : 'down'); this.u.push({ id: p.id, side: 'ally', pup, hp: Math.max(0, p.hp), max: p.max, atk: run.atk(p.id), spd: HEROES[p.id].spd * (1 + .08 * run.has('swift')), next: .1 + Math.random() * .2 + i * .12, skills: HEROES[p.id].skills, breath: Math.min(5, 2 + (lit('breath') ? 1 : 0) + (run.rhyme(5) ? 2 : 0)), st: {}, home: [x, y], rec: p, down: p.hp <= 0 }); });
    const grow = HARD.hp * (1 + HARD.hpGrow * run.fights), bite = HARD.atk * (1 + HARD.atkGrow * run.fights) * HARD.realm[run.realm] * (run.fights ? 1 : HARD.first); this.growth = [grow, bite]; o.kinds.forEach((k, i) => this.spawn(k, SPOTS.foe[Math.min(3, o.kinds.length - 1)][i], i, true));
    if (run.has('lark')) { const l = this.u[0]; if (!l.down) { l.next = -1; l.breath = Math.min(5, l.breath + 2); } } if (run.has('nightjar')) for (const f of this.foes()) f.next += this.lap(f);
    if (o.edge === 'first') for (const f of this.foes()) { f.next += this.lap(f) * .6; f.nerve = Math.max(1, f.nerve - 1); } if (o.edge === 'ambush') for (const f of this.foes()) f.next *= .1;
    this.wren = new Wren(); Object.assign(this.wren, { x: 560, y: 262, scale: 1 }); this.bird = { id: 'wren', side: 'ally', spirit: true, pup: this.wren, spd: WREN.spd * (1 + .08 * run.has('swift')), next: .42, skills: WREN.skills, st: {}, home: [520, 176] }; this.wrenTo = null; this.glow = false;
    this.add(painter(0, (g, dt) => { this.bd.back(g, this.bx, 0, dt, 0, 0); }));
    this.add(painter(1, g => { const P = A.props; g.spr(P.tree[1], 90, 668, { s: .86 }); g.spr(P.tree[2], 1190, 672, { s: .92 }); g.spr(P.stone[0], 640, 660, { s: .8 }); this.bd.ground(g, 0); g.spr(P.bush[0], 40, 676); g.spr(P.bush[1], 520, 682, { s: .7 }); g.spr(P.bush[2], 1010, 680, { s: .9 }); }));
    this.add(painter(2, (g, dt) => { for (const a of [...this.u].sort((a, b) => a.home[1] - b.home[1] + (a.front ? 900 : 0) - (b.front ? 900 : 0))) { if (a.gone) continue; g.spr(shade(), a.pup.x + a.pup.ox, 654, { s: a.pup.scale * (a.boss ? 2.4 : 1.1), sy: .5, a: .34 * a.pup.alpha, tint: [0, 0, .08, 1] }); a.pup.draw(g, dt * this.scale); if (a.st.guard || a.st.taunt) { const c = a.st.taunt ? [1, .75, .35] : [.65, .85, 1]; g.glow(a.pup.x, a.pup.y, 120, c, .16 + .05 * Math.sin(this.T * 4)); } if (this.aim === a || (this.aim === 'all' && a.side === this.aimSide && !a.down)) { const y = a.pup.y - a.pup.height * a.pup.scale * (a.boss ? .72 : .85) - 18 + Math.sin(this.T * 5) * 5; g.spr(cursor(), a.pup.x, y, { r: .1 * Math.sin(this.T * 2.5) }); g.glow(a.pup.x, a.pup.y, 130, [1, .8, .4], .15); } } }));
    this.add(painter(3, (g, dt) => { this.fx.draw(g); this.wren.draw(g, dt); }));
    this.add(painter(5, g => this.bd.front(g, 0, 0, 0, 0)));
    this.hud(); play(o.boss ? 'boss' : 'battle'); this.intro();
  }
  spawn(kind, [x, y], i = 0, first) { const F = FOES[kind], pup = new KINDS[kind](), s = F.boss ? 1.12 : kind === 'knight' ? 1.12 : 1.18; Object.assign(pup, { x: first ? x + 460 : x, y: F.boss ? y + 6 : y, scale: s, alpha: first ? 1 : 0 }); const hp = Math.round(F.hp * (F.boss ? HARD.boss[run.realm] : this.growth[0])); const n = { id: kind, side: 'foe', pup, hp, max: hp, atk: F.atk * this.growth[1], spd: F.spd, next: this.now + (first ? .5 + Math.random() * .3 + i * .16 : .7), nerve: F.nerve, st: {}, home: [x, F.boss ? y + 6 : y], F, boss: !!F.boss, turn: F.boss ? 0 : (Math.random() * F.skills.length) | 0, charge: null, stag: 0 }; this.u.push(n); if (!first) this.tween(.6, k => { pup.alpha = k; }); return n; }
  team() { return this.u.filter(a => a.side === 'ally' && !a.down); } foes() { return this.u.filter(a => a.side === 'foe' && !a.down); }
  // ---- time ----
  wait(s) { return new Promise(ok => this.jobs.push({ t: 0, d: s, f: null, ok })); }
  tween(s, f) { return new Promise(ok => this.jobs.push({ t: 0, d: s, f, ok })); }
  at(x, y) { const z = this.camera.zoom; return [(x - this.camera.pos.x) * z + 640, (y - this.camera.pos.y) * z + 360]; }
  say(a, t, c, dy = 0) { const [x, y] = this.at(a.pup.x + a.pup.ox, a.pup.y - a.pup.height * a.pup.scale * .5 + dy); UI.float(x + (Math.random() - .5) * 26, y, t, c); }
  async intro() {
    const o = this.o; await Promise.all(this.u.map((a, i) => this.tween(.9 + i * .08, k => { a.pup.x = lerp(a.home[0] + (a.side === 'ally' ? -420 : 460), a.home[0], out3(k)); })));
    if (o.lines) await UI.say(o.lines); UI.banner(o.edge === 'first' ? 'Dazzled! You move first.' : o.edge === 'ambush' ? 'Caught from behind!' : o.boss ? NAMES[o.kinds[0]] : 'The hunt turns', o.edge === 'ambush' ? 'bad' : ''); await this.wait(.7);
    if (!meta.seen.turns) { meta.seen.turns = 1; save(); await UI.ask('Taking turns', ['The row at the top shows who goes next. Take all the time you like.', 'Each foe has a weakness. Hit it to knock out its <b>nerve</b>, the small diamonds.', 'With no nerve left it <b>staggers</b>: it loses a turn and takes much more damage.', 'Basic hits give breath. Skills spend it. The wren gets a turn too.'], [['Let them come', '']]); }
    this.loop();
  }
  onPreUpdate(_, ms) {
    if (!this.u) return; const rdt = Math.min(.05, ms / 1000); this.hurry = lerp(this.hurry, keys.down('ShiftLeft') || keys.down('ShiftRight') ? 2.4 : 1, 1 - Math.exp(-rdt * 12)); const dt = rdt * this.scale * this.hurry * (globalThis.__fast ?? 1); this.T += dt; const w = this.o.wash;
    this.jobs = this.jobs.filter(j => { j.t += dt; const k = Math.min(1, j.t / j.d); j.f?.(k); if (k >= 1) { j.ok(); return false; } return true; });
    for (const a of this.u) { a.pup.step(dt); a.pup.dim = lerp(a.pup.dim, a.stag ? .5 : this.state === 'choose' && this.active !== a && this.aim !== a && this.aim !== 'all' ? .35 : 0, 1 - Math.exp(-rdt * 7)); if (a.side === 'foe') { a.pup.wind = lerp(a.pup.wind, a.charge && !a.down ? 1 : 0, 1 - Math.exp(-rdt * 6)); if (!a.boss && !a.down) a.pup.spin = lerp(a.pup.spin, a.stag ? -.28 + Math.sin(this.T * 2.4) * .07 : 0, 1 - Math.exp(-rdt * 6)); } a.pup.frozen = a.st.cold ? 1 : 0; }
    this.fx.update(dt); this.flyWren(rdt);
    this.zoom = lerp(this.zoom, this.zt, 1 - Math.exp(-rdt * 5)); const c = this.camera; c.zoom = Math.max(1, this.zoom); const m = 640 - 640 / c.zoom, n = 360 - 360 / c.zoom; this.fc ??= [640, 360]; this.fc[0] = lerp(this.fc[0], this.focus[0], 1 - Math.exp(-rdt * 5)); this.fc[1] = lerp(this.fc[1], this.focus[1], 1 - Math.exp(-rdt * 5)); c.pos = ex.vec(clamp(this.fc[0], 640 - m, 640 + m), clamp(this.fc[1], 360 - n, 360 + n));
    const [lx, ly] = this.at(this.wren.x, this.wren.y); Object.assign(w.lights[0], { x: lx, y: ly, r: 170 + this.wren.shine * 130, p: 1, c: [1, .75, .4], a: .1 + this.wren.shine * .4 }); w.hurt = lerp(w.hurt, 0, 1 - Math.exp(-rdt * 3)); this.draw2d();
  }
  // The wren hangs about whoever is busy, and goes where it is sent.
  flyWren(rdt) {
    const w = this.wren, over = a => [a.pup.x + (a.side === 'ally' ? 66 : -84) * (a.boss ? 1.9 : 1), a.pup.y - (a.boss ? 60 : 66)], b = this.aim && this.aim !== 'all' ? this.aim : this.active && !this.active.spirit && this.active.side === 'ally' ? this.active : null;
    const [bx, by] = this.wrenTo ?? (b ? over(b) : this.bird.home), tx = bx + Math.sin(this.T * 1.3) * 16, ty = by + Math.sin(this.T * 2.1) * 11, ox = w.x, oy = w.y, k = 1 - Math.exp(-rdt * 5.5); w.x = lerp(w.x, tx, k); w.y = lerp(w.y, ty, k); if (rdt > 0) { w.vx = (w.x - ox) / rdt; w.vy = (w.y - oy) / rdt; } if (Math.abs(w.vx) > 60) w.face = w.vx > 0 ? 1 : -1; w.step(rdt); w.shine = lerp(w.shine, this.glow ? 1 : this.active === this.bird ? .4 : 0, 1 - Math.exp(-rdt * 10));
  }
  // ---- whose turn ----
  lap(a) { return 1 / (a.spd * (a.angry ? 1.12 : 1)); }
  line() { return [...this.u.filter(a => !a.down), this.bird]; }
  ahead(n) { const q = this.line().map(a => ({ a, t: a.next, i: 0 })), out = []; while (out.length < n && q.length) { q.sort((x, y) => (y.i === 0 && y.a === this.active) - (x.i === 0 && x.a === this.active) || x.t - y.t); const f = q[0]; out.push([f.a, f.i++]); f.t += this.lap(f.a); } return out; }
  async loop() { while (!this.over) { if (await this.settle()) return; const a = this.line().sort((p, q) => p.next - q.next)[0]; this.now = a.next; await this.turn(a); } }
  async turn(a) {
    this.active = a; a.st.cold = 0; a.sk = null;
    if (a.st.burn > 0) { a.st.burn--; this.fx.burst('glow', a.pup.x, a.pup.y, 16, EL.ember, { v: 80, up: 110, w: 70, h: 70, s: .7, life: .8, add: 1 }); this.damage(a, a.st.burnD, { quiet: true }); sfx('ember'); await this.wait(.4); if (a.down) { this.active = null; return; } }
    if (a.stag) { a.stag = 0; a.nerve = a.F.nerve; }
    a.side === 'ally' ? await this.choose(a) : await this.think(a); if (a.sk) await this.act(a);
    a.next += this.lap(a) * (a.sk?.quick ?? 1); this.active = null; await this.wait(.08);
  }
  // ---- choosing ----
  async think(f) {
    const pool = f.F.skills; let sk = f.charge; f.charge = null; await this.wait(.22);
    if (!sk) {
      let k = pool[f.turn++ % pool.length]; if (f.angry && f.turn % 3 === 0) k = 'wildfire'; sk = SKILLS[k]; if (sk.summon && this.foes().length >= 3) sk = SKILLS[pool[0]]; if (sk.tgt === 'ally' && !this.foes().some(a => a.hp < a.max * .8)) sk = SKILLS[pool[0]];
      if (sk.big) { f.charge = sk; sfx('dark'); UI.banner(`${sk.n} is coming`, 'bad'); this.fx.ring(f.pup.x, f.pup.y, f.boss ? 3 : 2, EL.dark, .9); this.fx.burst('glow', f.pup.x, f.pup.y, 20, EL.dark, { v: 160, life: 1, s: .8, add: 1 }); await this.wait(.75); return; }
    }
    const T = this.team(); f.tg = sk.tgt === 'foe' ? [T.find(a => a.st.taunt) ?? T[(Math.random() * T.length) | 0]] : sk.tgt === 'foes' ? T : sk.tgt === 'ally' ? [this.foes().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]] : [f]; f.sk = sk;
  }
  async choose(a) {
    this.state = 'choose'; a.st.guard = 0; a.st.taunt = 0; this.zt = 1.015; a.pup.go?.('ready'); sfx('light');
    const { sk, tg } = globalThis.__bot ? globalThis.__bot(this, a) : await this.menu(a); if (a.breath != null) a.breath = clamp(a.breath - Math.max(0, sk.cost), 0, 5); this.aim = null; this.zt = 1; this.focus = [640, 360];
    if (sk.chorus) this.chorus = 0; a.sk = sk; a.tg = tg; this.state = 'act';
  }
  usable(a, k) { const s = SKILLS[k]; return !(s.cost > a.breath) && !(s.tgt === 'fallen' && !this.u.some(b => b.side === 'ally' && b.down)); }
  note(a, sk, t) { // what the menu says about aiming this at them
    if (!t?.F) return sk.heal && t ? ` ${Math.ceil(t.hp)} of ${t.max} health.` : sk.give && t ? ` Has ${t.breath} breath.` : ''; if (t.stag) return sk.pow ? ' <span class="good">Staggered. Hit it now!</span>' : ''; const n = (sk.pow ? this.weak(sk, t) + (sk.nerve ?? 0) : 0) + (sk.dazzle && run.has('owl') ? 1 : 0);
    return (n >= t.nerve ? ' <span class="good">This staggers it!</span>' : n ? ' <span class="good">Knocks out nerve.</span>' : '') + (sk.anim === 'melee' && t.F.thorns ? ' <span class="no">Thorns will hurt you.</span>' : '');
  }
  weak(sk, t) { return t.F && (sk.el === t.F.weak || sk.el === 'dawn') ? 1 : 0; }
  menu(a) {
    return new Promise(ok => {
      const m = UI.$('div', 'menu'), about = UI.$('div', 'about'); UI.root.append(m, about); let un = UI.setScope(m); const quit = () => { un(); m.remove(); about.remove(); }; m.onback = () => {};
      const list = [...(a.id === 'linnet' && this.chorus >= 1 ? ['chorus'] : []), ...a.skills.filter(k => k !== 'rise' || this.u.some(b => b.side === 'ally' && b.down))];
      const show = k => { const s = SKILLS[k], f = this.foes(); about.innerHTML = `<b>${s.n}</b> ${s.d}${s.tgt === 'foes' && f.some(t => !t.stag && this.weak(s, t) + (s.nerve ?? 0) >= t.nerve) ? ' <span class="good">Someone will stagger!</span>' : ''}`; };
      const back = () => { this.aim = null; m.style.display = ''; un(); un = UI.setScope(m); UI.focus(m.querySelector('.on') ?? m.firstChild); };
      const pick = k => { const s = SKILLS[k]; if (!this.usable(a, k)) { sfx('nope'); return; } sfx('ok'); const F = this.foes(), T = this.team();
        if (s.tgt === 'self') { quit(); return ok({ sk: s, tg: [a] }); } if (s.tgt === 'foes') { quit(); return ok({ sk: s, tg: F }); }
        const pool = s.tgt === 'foe' ? F : s.tgt === 'ally' ? T : this.u.filter(b => b.side === 'ally' && b.down); let i = s.tgt === 'ally' ? pool.indexOf([...pool].sort((p, q) => p.hp / p.max - q.hp / q.max)[0]) : Math.max(0, pool.findIndex(t => s.pow && this.weak(s, t))); if (!pool.length) { sfx('nope'); return; } if (pool.length === 1) { quit(); return ok({ sk: s, tg: pool }); }
        m.style.display = 'none'; const aimer = UI.$('div', 'veil'); aimer.style.cssText = 'background:none;opacity:1;cursor:pointer'; UI.root.append(aimer); un(); const un2 = UI.setScope(aimer); const set = j => { i = (j + pool.length) % pool.length; this.aim = pool[i]; const t = pool[i]; about.innerHTML = `<b>${s.n}</b> on ${NAMES[t.id]}${t.F && s.pow ? `, weak to ${t.F.weak}` : ''}.${this.note(a, s, t)}`; };
        const near = e => { const [q, r] = [ptr.x, ptr.y]; let b = -1, d = 170; pool.forEach((t, j) => { const [tx, ty] = this.at(t.pup.x, t.pup.y), l = Math.hypot(tx - q, ty - r) - (t.boss ? 90 : 0); if (l < d) { d = l; b = j; } }); return b; };
        const done = () => { un2(); aimer.remove(); removeEventListener('keydown', key, true); }, take = () => { done(); quit(); sfx('ok'); ok({ sk: s, tg: [pool[i]] }); }; const key = e => { if (['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD', 'Tab'].includes(e.code)) { set(i + 1); sfx('move'); } else if (['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(e.code)) { set(i - 1); sfx('move'); } else if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) take(); else if (e.code === 'Escape' || e.code === 'Backspace') { done(); un = () => {}; back(); } else return; e.preventDefault(); e.stopImmediatePropagation(); };
        addEventListener('keydown', key, true); aimer.onmousemove = e => { const j = near(e); if (j >= 0 && j !== i) { set(j); sfx('move'); } }; aimer.onclick = e => { const j = near(e); if (j >= 0) { set(j); take(); } }; aimer.oncontextmenu = e => { e.preventDefault(); done(); un = () => {}; back(); }; set(i); };
      list.forEach((k, i) => { const s = SKILLS[k], b = UI.button(`<span>${s.n}</span><em>${'<i></i>'.repeat(Math.max(0, s.cost))}</em>`, () => pick(k), s.chorus ? 'hotb' : ''); if (!this.usable(a, k)) b.style.opacity = .45; b.style.animationDelay = i * .04 + 's'; b.onfocusin2 = () => { show(k); this.aim = s.tgt === 'foes' ? 'all' : null; this.aimSide = 'foe'; }; m.append(b); }); UI.focus(m.firstChild);
    });
  }
  // ---- acting ----
  async act(a) {
    const sk = a.sk; let tg = a.tg.filter(t => sk.tgt === 'fallen' ? t.down : !t.down); const pool = a.side === 'ally' ? this.foes() : this.team();
    if (sk.tgt === 'foe') { const g = a.side === 'foe' && pool.find(t => t.st.taunt); if (g) tg = [g]; if (!tg.length) tg = [pool[0]]; } if (sk.tgt === 'foes') tg = pool; if (sk.tgt === 'ally' && !tg.length) tg = [a];
    if (a.side === 'ally' && !a.spirit) { this.v = this.last && this.last !== a.id ? Math.min(4, this.v + 1) : 0; this.last = a.id; } if (a.side === 'foe' || sk.chorus || sk.cost > 0) UI.banner(sk.n, a.side === 'foe' ? 'bad' : '');
    a.front = true; await this['do_' + sk.anim](a, tg.filter(Boolean), sk); a.front = false; if (a.st.readyUsed) a.st.ready = a.st.readyUsed = 0; if (a.side === 'foe' && sk.pow) a.st.dazzle = 0;
    if (!a.down && a.side === 'ally' && !a.spirit) { if (sk.cost < 0) a.breath = clamp(a.breath - sk.cost + (sk !== SKILLS.guard && run.has('kingfisher') ? 1 : 0), 0, 5); a.pup.go(sk.guard || sk.taunt ? 'guard' : 'idle'); }
  }
  async do_melee(a, [t], sk) {
    if (!t) return; const p = a.pup, d = a.side === 'ally' ? 1 : -1, reach = (a.boss ? 200 : 120) + (t.boss ? 60 : 0), dx = t.pup.x - d * reach - p.x, dy = t.pup.y - p.y; this.zt = 1.09; this.focus = [t.pup.x - d * 60, t.pup.y]; if (d > 0) p.go('wind'); await this.wait(.12);
    await this.tween(.2, k => { p.ox = dx * ease(k); p.oy = dy * ease(k); }); if (d > 0) p.go('slash'); p.strike = 1; sfx('swing'); await this.wait(.09); this.fx.slash(t.pup.x - d * 10, t.pup.y - 6, (d > 0 ? .5 : -2.6) + (Math.random() - .5) * .6, t.boss ? 1.4 : 1, d > 0 ? [.85, .94, 1, 1] : [1, .7, .6, 1]); this.hit(a, t, sk); await this.wait(.26); this.zt = 1; this.focus = [640, 360]; await this.tween(.26, k => { p.ox = dx * (1 - ease(k)); p.oy = dy * (1 - ease(k)); });
  }
  async throwAt(a, tg, sk, c, k, snd) { const p = a.pup; if (a.side === 'ally') p.go('cast'); sfx(snd); for (let i = 0; i < 14; i++) this.fx.burst('glow', p.x, p.y - 40, 1, c, { v: 120, s: .6, life: .6, add: 1 }); await this.wait(.16); const d = a.side === 'ally' ? 1 : -1; for (const t of tg) this.fx.bolt(p.x + d * 60, p.y - 50, t.pup.x, t.pup.y, c, .36, k); await this.wait(.36); for (const t of tg) { this.fx.ring(t.pup.x, t.pup.y, 1.5, c); this.fx.blot(t.pup.x, t.pup.y, 1.3, [c[0], c[1], c[2], .7]); this.fx.burst(k, t.pup.x, t.pup.y, 18, c, { v: 300, s: .8, life: .8, add: 1 }); this.hit(a, t, sk); } await this.wait(.34); }
  do_ember(a, tg, sk) { return this.throwAt(a, tg, sk, EL.ember, 'glow', 'ember'); }
  do_frost(a, tg, sk) { return this.throwAt(a, tg, sk, EL.frost, 'star', 'frost'); }
  do_dark(a, tg, sk) { a.pup.strike = .7; return this.throwAt(a, tg, sk, EL.dark, 'glow', 'dark'); }
  async do_rain(a, tg, sk) { if (a.side === 'ally') a.pup.go('cast'); a.pup.strike = .6; sfx('ember'); for (let i = 0; i < 16; i++) { const t = tg[i % tg.length]; if (!t) break; setTimeout(() => this.fx.add({ k: 'glow', x: t.pup.x + (Math.random() - .5) * 170 - 90, y: 60 - Math.random() * 120, vx: 260, vy: 900, s: 1.1, s1: .4, life: .5, c: EL.ember, add: 1 }), i * 28); } await this.wait(.52); for (const t of tg) { this.fx.blot(t.pup.x, t.pup.y, 1.4, [1, .5, .2, .7]); this.fx.burst('glow', t.pup.x, t.pup.y, 16, EL.ember, { v: 280, s: .8, life: .8, add: 1 }); this.hit(a, t, sk); } await this.wait(.4); }
  async do_light(a, [t], sk) {
    if (!t) return; this.wrenTo = [t.pup.x + (t.side === 'ally' ? 20 : -30), t.pup.y - (t.boss ? 70 : 74)]; await this.wait(.38); this.glow = true; shineHum(true); sfx(sk.heal ? 'heal' : 'light'); const c = sk.heal ? [.6, 1, .6, 1] : sk.give ? [.6, .88, 1, 1] : [1, .85, .5, 1]; this.fx.ring(t.pup.x, t.pup.y, 1.7, c); this.fx.burst(sk.heal ? 'petal' : 'star', t.pup.x, t.pup.y, 20, c, { v: 170, up: 70, life: 1.1, w: 60, h: 80, add: sk.heal ? 0 : 1 });
    if (sk.heal) this.mend(t, Math.round(t.max * sk.heal * run.wick * (1 + .5 * run.has('dove')))); if (sk.give) { t.breath = Math.min(5, t.breath + sk.give); this.say(t, `+${sk.give} breath`, 'small brk'); } if (sk.dazzle) { t.st.dazzle = 1; this.say(t, 'Dazzled', 'small weak'); if (run.has('owl')) this.shake(a, t, 1); }
    await this.wait(.5); this.glow = false; shineHum(false); this.wrenTo = null;
  }
  mend(t, h) { t.hp = Math.min(t.max, t.hp + h); this.say(t, '+' + h, 'heal'); }
  async do_drum(a, tg, sk) { a.pup.go('cast'); sfx('drum'); for (let i = 0; i < 3; i++) { this.fx.ring(a.pup.x, a.pup.y + 20, 2.4 + i, EL.song, .7); await this.wait(.13); } for (const t of tg) { this.fx.ring(t.pup.x, t.pup.y, 1.4, EL.song); this.hit(a, t, sk); } await this.wait(.4); }
  async do_ring(a, tg, sk) { sfx('toll'); a.pup.strike = .8; for (let i = 0; i < 3; i++) { this.fx.ring(a.pup.x, a.pup.y, 3 + i * 1.6, [.6, .95, 1, 1], .9); await this.wait(.13); } this.camera.shake(9, 9, 320); for (const t of tg) this.hit(a, t, sk); await this.wait(.4); }
  async do_heal(a, tg, sk) { if (a.side === 'ally') a.pup.go('cast'); sfx('heal'); await this.wait(.3); for (const t of tg) { if (sk.revive && t.down) { t.down = false; t.hp = Math.round(t.max * sk.revive); t.next = this.now + this.lap(t) * .5; t.pup.go('idle'); this.say(t, 'Rise up!', 'heal'); } else this.mend(t, Math.round(t.max * sk.heal)); this.fx.burst('petal', t.pup.x, t.pup.y, 22, [[1, .85, .9, 1], [.8, 1, .8, 1]], { v: 120, up: 110, life: 1.4, w: 60, h: 80 }); this.fx.ring(t.pup.x, t.pup.y, 1.6, [.6, 1, .6, 1]); } await this.wait(.4); }
  async do_buff(a, tg, sk) { sfx('buff'); if (sk.guard) { a.st.guard = 1; if (run.has('heron')) a.st.ready = 1; } if (sk.taunt) { a.st.taunt = 1; a.st.guard = 1; } this.fx.ring(a.pup.x, a.pup.y, 1.8, sk.taunt ? EL.song : [.7, .9, 1, 1]); if (sk.summon) { a.pup.strike = .6; sfx('dark'); for (const k of sk.summon) { if (this.foes().length >= 4) break; const spot = [[1180, 250], [1185, 486], [776, 230]].find(s => !this.foes().some(f => Math.hypot(f.home[0] - s[0], f.home[1] - s[1]) < 90)); if (!spot) break; const n = this.spawn(k, spot, 0); this.plate(n); this.fx.blot(...spot, 1.6, [.2, .12, .3, .9]); this.fx.burst('straw', ...spot, 20, [.95, .8, .5, 1], { v: 200, life: .9 }); } } await this.wait(sk.guard && !sk.taunt ? .16 : .4); }
  async do_chorus(a, tg, sk) {
    sfx('chorus'); a.pup.go('cast'); this.zt = 1.06; const w = this.o.wash, amb = [...w.amb]; this.tween(.4, k => { w.amb = amb.map(v => v * lerp(1, 1.35, k)); }); for (let i = 0; i < 74; i++) { const y = 80 + Math.random() * 480; this.fx.add({ k: 'bird', x: -80 - Math.random() * 760, y, vx: 1250 + Math.random() * 500, vy: (Math.random() - .5) * 90, s: .7 + Math.random() * 1.1, life: 1.6, c: [[1, .85, .5, 1], [1, .7, .6, 1], [1, .97, .85, 1]][i % 3], add: .6, drag: 1, r: 0 }); } await this.wait(.85); this.camera.shake(12, 8, 400); for (const t of tg) { this.fx.ring(t.pup.x, t.pup.y, 2.2, EL.dawn); this.fx.burst('feather', t.pup.x, t.pup.y, 18, [[1, .8, .5, 1], [1, 1, .95, 1]], { v: 380, life: 1.3 }); this.hit(a, t, sk); } for (const t of this.team()) this.mend(t, Math.round(t.max * sk.heal)); await this.wait(.6); this.tween(.5, k => { w.amb = amb.map(v => v * lerp(1.35, 1, k)); }); this.zt = 1;
  }
  async do_duel(a, tg, sk) {
    a.pup.strike = .3; const [q, r, w] = this.duels.pop() ?? DUEL[0]; const won = globalThis.__bot ? Math.random() < .7 : await UI.duel(q, r, w);
    if (won) { sfx('break'); UI.banner('Well rhymed!'); this.fx.burst('star', a.pup.x, a.pup.y, 30, [.7, 1, .85, 1], { v: 380, life: 1, add: 1 }); this.damage(a, Math.round(a.max * .09), {}); this.shake(this.u[0], a, 2); this.gainChorus(.3); await this.wait(.5); } else { UI.banner('She\u2019s in!', 'bad'); await this.do_dark(a, tg, sk); }
  }
  gainChorus(v) { const b = this.chorus; this.chorus = Math.min(1, this.chorus + v * (1 + .5 * run.has('thrush'))); if (b < 1 && this.chorus >= 1) { UI.toast('The dawn chorus is ready. Linnet can call it.'); sfx('feather'); } }
  hit(a, t, sk) {
    if (!t || t.down) return; const weak = this.weak(sk, t), al = a.side === 'ally'; let d = a.atk * sk.pow * (.93 + Math.random() * .14); if (weak && sk.el !== 'dawn') d *= run.has('peacock') ? 2 : 1.5; if (t.stag) d *= 1.5;
    if (al) { if (run.has('goldeneye') && sk.el === 'frost') d *= 1.2; if (run.has('firecrest') && t.st.burn > 0) d *= 1.35; if (t.hp < t.max / 3) d *= 1 + .5 * run.has('crow'); if (run.has('goose')) d *= 1 + .12 * this.v; if (a.st.ready) { d *= 1.7; a.st.readyUsed = 1; } } else { if (t.st.guard) d *= .5; if (a.st.dazzle) d *= .5; if (run.rhyme(1)) d *= .88; }
    if (al && sk.anim === 'melee' && t.F.thorns) this.damage(a, Math.max(2, Math.round(t.atk * t.F.thorns)), { quiet: true });
    if (sk.steal && t.breath > 0) { t.breath--; this.say(t, 'Breath snuffed', 'small bad', -26); } if (sk.dim && !this.bird.dimmed) { this.bird.dimmed = 1; this.bird.next += this.lap(this.bird) * sk.dim; this.wait(1).then(() => { this.bird.dimmed = 0; }); UI.toast('The wren gutters. Its turn is put off.'); } if (sk.thief && run.embers) { const n = Math.min(sk.thief, run.embers); run.embers -= n; this.say(t, `\u2212${n} embers`, 'small bad', -26); }
    if (sk.el === 'ember' && (al ? run.has('robin') : sk.burn)) { t.st.burn = al ? 3 : 2; t.st.burnD = Math.max(2, Math.round(a.atk * (al ? .45 : .25))); }
    this.damage(t, Math.round(d), { weak, by: a }); sfx(weak ? 'weak' : sk.heavy || a.boss ? 'heavy' : 'hit'); this.camera.shake(sk.heavy ? 9 : 4, 4, 170); if (al) this.gainChorus(weak ? .085 : .05);
    if (t.down) { if (al && run.has('raven')) this.mend(a, Math.round(a.max * .2)); return; }
    if (sk.slow && !t.st.cold) { t.st.cold = 1; t.next += this.lap(t) * sk.slow * (run.has('goldeneye') ? 2 : 1) * (t.boss ? .6 : 1); } if (al) this.shake(a, t, weak + (sk.nerve ?? 0));
    if (al && run.has('cuckoo') && !a.again && Math.random() < .2) { a.again = true; this.wait(.16).then(() => { if (!t.down) { this.say(t, 'Cuckoo!', 'small weak', -44); this.hit(a, t, sk); } a.again = false; }); }
  }
  shake(a, t, n) { // knock out some nerve, and stagger them when it is gone
    if (!n || !t.F || t.stag || t.down) return; t.nerve = Math.max(0, t.nerve - n); if (t.nerve) return;
    t.stag = 1; t.charge = null; t.next += this.lap(t); this.log.breaks++; this.say(t, 'Staggered!', 'brk', -48); sfx('break'); this.fx.burst('star', t.pup.x, t.pup.y, 24, [.7, .9, 1, 1], { v: 420, life: .8, add: 1 }); this.fx.ring(t.pup.x, t.pup.y, 2, [.7, .9, 1, 1]); this.scale = .3; this.wait(.085).then(() => { this.scale = 1; });
    this.gainChorus(.14); if (run.has('wax')) for (const f of this.team()) f.breath = Math.min(5, f.breath + 1); if (run.has('shrike')) this.damage(t, Math.round((a.atk ?? this.u[0].atk) * .9 * run.has('shrike')), {});
  }
  damage(t, d, o) {
    if (t.down) return; t.hp -= d; t.pup.hurt(o.quiet ? .3 : 1); if (t.pup.go && t.side === 'ally' && !o.quiet) { t.pup.go(t.st.guard ? 'guard' : 'hurt'); setTimeout(() => !t.down && this.active !== t && t.pup.go(t.st.guard ? 'guard' : 'idle'), 420); } this.say(t, d, o.weak ? 'weak' : o.quiet ? 'small' : t.side === 'ally' ? 'bad' : ''); if (t.side === 'ally') { this.o.wash.hurt = Math.min(.8, this.o.wash.hurt + d / t.max * 1.4); this.log.taken += d; } else this.log.dealt += d; if (t.side === 'foe') this.fx.burst(t.id === 'ruffcrow' ? 'feather' : 'straw', t.pup.x, t.pup.y, o.quiet ? 3 : 9, t.id === 'ruffcrow' ? [.3, .3, .5, 1] : [[.95, .8, .5, 1], [.7, .5, .3, 1]], { v: 240, grav: 340, life: .9 });
    if (t.hp <= 0) { if (t.side === 'ally' && run.has('nightingale') && !this.saved) { this.saved = true; t.hp = 1; this.say(t, 'Nightingale', 'heal', -40); sfx('light'); return; } this.fall(t); } else if (t.id === 'king' && !t.angry && t.hp < t.max * .5) this.ignite(t);
  }
  async ignite(k) { k.angry = true; k.pup.burn = 1; k.charge = null; sfx('ember'); this.camera.shake(14, 10, 700); this.fx.burst('glow', k.pup.x, k.pup.y, 60, EL.ember, { v: 420, life: 1.4, s: 1.2, add: 1 }); this.pendingLines = VERSE.burn; }
  fall(t) {
    t.hp = 0; t.down = true; t.charge = null; t.stag = 0; t.st = {}; t.pup.spin = 0; if (t.side === 'ally') { t.pup.go('down'); sfx('fall'); return; } const p = t.pup, n = t.boss ? 90 : 34; sfx(t.boss ? 'toll' : 'dark'); run.kills++; this.fx.burst('straw', p.x, p.y, n, [[.95, .8, .5, 1], [.75, .3, .25, 1], [.6, .45, .3, 1]], { v: t.boss ? 460 : 300, up: 80, grav: 160, life: 1.6, w: 70, h: 90 }); this.fx.burst('glow', p.x, p.y, n / 3, [1, .85, .5, 1], { v: 160, up: 120, life: 1.6, add: 1, s: .7 }); this.fx.blot(p.x, p.y, t.boss ? 3.2 : 1.7, [.2, .1, .28, .8], 1.1); if (t.id === 'king') { p.go('sit'); p.eyes = .5; p.burn = 0; } else this.tween(t.boss ? 1.6 : .7, k => { p.alpha = 1 - k; p.eyes = 1 - k; p.oy = -30 * k; }).then(() => { t.gone = true; });
    if (t.boss) for (const f of this.foes()) this.fall(f);
  }
  async settle() { // is it over? true if so
    if (this.over) return true; if (!this.foes().length) { await this.finish(true); return true; }
    if (!this.team().length) { if (!run.cinder && !run.rise) { await this.finish(false); return true; } run.cinder ? run.cinder-- : run.rise--; UI.banner('The wick is still warm'); sfx('chorus'); this.u.filter(a => a.side === 'ally').forEach((a, i) => { a.down = false; a.hp = Math.round(a.max * .6); a.next = this.now + i * .05; a.pup.go('ready'); this.fx.burst('glow', a.pup.x, a.pup.y, 30, EL.ember, { v: 200, up: 160, life: 1.3, add: 1 }); }); await this.wait(1.1); }
    if (this.pendingLines) { const l = this.pendingLines; this.pendingLines = null; if (!globalThis.__bot) await UI.say(l); } return false;
  }
  async finish(won) {
    this.over = true; shineHum(false); this.state = 'done'; for (const a of this.u) if (a.side === 'ally') { a.rec.hp = Math.max(won ? Math.round(a.max * .2) : 0, Math.round(a.hp)); if (won) { if (run.rhyme(2)) a.rec.hp = Math.min(a.max, Math.round(a.rec.hp + a.max * .1)); if (!a.down) a.pup.go('idle'); } }
    if (won) { play(null); sfx('win'); } else sfx('fall'); await this.wait(won ? 1.5 : 1.3); this.hudEl.remove(); this.o.onEnd({ won, pay: this.o.kinds.reduce((s, k) => s + FOES[k].pay, 0), log: this.log });
  }
  // ---- the painted instruments ----
  hud() { UI.root.querySelectorAll('.battle').forEach(e => e.remove()); const h = this.hudEl = UI.$('div', 'battle', '<div class="plates"></div><div class="order" aria-label="Turn order"></div><div class="party"></div><div class="gauge">Dawn chorus<div><i></i></div></div>'); UI.root.prepend(h); this.bird.img = UI.portrait(this.wren); this.u.forEach(a => this.plate(a)); }
  plate(a) {
    a.img = UI.portrait(a.pup); const al = a.side === 'ally', p = a.pl = al ? UI.$('div', 'mug', `<img alt="" src="${a.img}"><div><span class="nm">${NAMES[a.id]}</span><div class="hp"><u></u><i></i></div><b></b><div class="pips">${'<i></i>'.repeat(5)}</div></div>`) : UI.$('div', `plate foe ${a.boss ? 'boss' : ''}`, `<span class="nm">${NAMES[a.id]}</span><div class="hp"><u></u><i></i></div><div class="nerve">${'<i></i>'.repeat(a.F.nerve)}</div><em class="${a.F.weak}">weak to ${a.F.weak}</em><strong></strong>`);
    this.hudEl.querySelector(al ? '.party' : '.plates').append(p); a.q = { hpi: p.querySelector('.hp i'), hpu: p.querySelector('.hp u'), num: p.querySelector('b'), say: p.querySelector('strong'), pips: [...p.querySelectorAll('.pips i')], nerve: [...p.querySelectorAll('.nerve i')] };
  }
  draw2d() {
    const set = (e, k, v) => { if (e && e['_' + k] !== v) { e['_' + k] = v; k === 'text' ? e.textContent = v : e.style[k] = v; } }, show = this.state !== 'intro' && !this.over, g = this.hudEl; if (!g) return; g.classList.toggle('up', show);
    for (const a of this.u) {
      if (!a.pl) continue; const p = a.pup, w = (clamp(a.hp / a.max) * 100).toFixed(1) + '%'; set(a.q.hpi, 'width', w); set(a.q.hpu, 'width', w); a.pl.classList.toggle('me', this.active === a); a.pl.classList.toggle('aim', this.aim === a);
      if (a.side === 'ally') { set(a.q.num, 'text', `${Math.ceil(a.hp)} / ${a.max}`); a.q.pips.forEach((q, i) => q.classList.toggle('f', i < a.breath)); a.pl.classList.toggle('down', a.down); continue; }
      set(a.pl, 'display', a.down ? 'none' : ''); if (a.down) continue; const [x, y] = this.at(p.x, p.y + p.height * p.scale * .5 + 6); a.pl.style.transform = a.boss ? 'translate(960px,24px)' : `translate(${x.toFixed(1)}px,${Math.min(y, 520).toFixed(1)}px)`; a.q.nerve.forEach((q, i) => q.classList.toggle('f', i < a.nerve && !a.stag));
      set(a.q.say, 'text', a.stag ? 'Staggered' : a.charge ? `${a.charge.n} next!` : a.st.dazzle ? 'Dazzled' : ''); a.pl.classList.toggle('warn', !!a.charge);
    }
    const q = show ? this.ahead(9) : [], key = q.map(([a, i]) => a.id + (this.u.indexOf(a)) + (i === 0 ? (a.stag ? 's' : a.charge ? 'c' : '') : '')).join(); if (key !== this.okey) { this.okey = key; g.querySelector('.order').innerHTML = q.map(([a, i], n) => `<span class="${a.side}${n ? '' : ' now'}${i === 0 && a.charge ? ' warn' : ''}${i === 0 && a.stag ? ' stag' : ''}"><img alt="${NAMES[a.id]}" src="${a.img}"></span>`).join(''); }
    set(g.querySelector('.gauge i'), 'width', (this.chorus * 100).toFixed(0) + '%'); g.querySelector('.gauge').classList.toggle('full', this.chorus >= 1);
  }
}
import { feather, ink, paint, radial } from './paint.js';
// the quill that points at whoever you are aiming for
let cu; const cursor = () => cu ??= paint(40, 84, 20, 78, g => { feather(g, 0, 0, 74, 24, -Math.PI / 2, '#ffd25a', '#f0752a', '#3a1626'); ink(g, [[0, 2], [0, -70]], 2.6, '#3a1626'); ink(g, [[0, 0], [0, -66]], 1.2, '#fff4d0'); }, { k: 2, wet: { wob: 1.5, pool: .4, edge: 1 } });
let sh; const shade = () => sh ??= paint(160, 40, 80, 20, g => { g.save(); g.scale(1, .24); g.fillStyle = radial(g, 0, 0, 78, 'rgba(255,255,255,1)', [.5, 'rgba(255,255,255,.5)'], 'rgba(255,255,255,0)'); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill(); g.restore(); }, { k: 1, wet: false });
