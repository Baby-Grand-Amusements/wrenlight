import { Chain, now } from './mesh.js';
import { clamp, curve, dot, ease, feather, grad, ink, lerp, mix, paint, radial, rgba, rng, shape, clip } from './paint.js';
import { Pose, Puppet } from './puppet.js';

const K = 2.6, fine = { wob: 1.1, edge: .75, pool: .28, gran: .22 }, LINE = 'rgba(58,32,52,.8)';
const cache = {}; export const once = (n, f) => cache[n] ??= f();

// ---------- Linnet ----------
const SKIN = '#f1d2be', SILVER = '#d5dbec';
function linnetHead(mood) {
  return paint(84, 84, 40, 66, g => {
    shape(g, [[-20, -34], [-14, -50], [2, -56], [15, -50], [14, -30], [2, -10], [-12, -8], [-19, -18]], grad(g, -20, -50, 0, -8, '#dfe3ee', '#9ea8cc'));
    shape(g, [[-3, 2], [-2.5, -14], [5, -14], [4.5, 2]], grad(g, 0, -14, 0, 2, '#d9a99c', SKIN));
    shape(g, [[2, -46], [14, -42], [18.6, -33], [18.8, -28], [21.2, -23.6], [18.6, -21.6], [18.4, -17.5], [13.4, -11], [6, -11.4], [-3, -17], [-8, -28], [-6, -40]], grad(g, -6, -40, 18, -12, '#f6ddcb', '#e9bda9'), LINE, .7);
    dot(g, 9.5, -20.2, 5, radial(g, 9.5, -20.2, 5, 'rgba(238,120,110,.55)', 'rgba(238,120,110,0)')); dot(g, 18, -20.5, 2.6, radial(g, 18, -20.5, 2.6, 'rgba(238,120,110,.5)', 'rgba(238,120,110,0)'));
    if (mood === 'shut') { ink(g, [[5.4, -26], [8.6, -24.4], [12, -25.8]], 1.5, '#3a2034'); ink(g, [[15.4, -26], [17, -25], [18.6, -26.2]], 1.2, '#3a2034'); for (const [x, y] of [[5.6, -25.4], [8, -24], [10.4, -24.6]]) ink(g, [[x, y], [x - .8, y + 2]], .6, '#3a2034'); }
    else {
      const f = mood === 'fierce' ? .72 : 1;
      dot(g, 8.8, -26.4, 3.5, '#fffaf2', 3.9 * f); dot(g, 9.5, -26.2, 2.7, grad(g, 0, -30, 0, -22, '#1d2a52', '#4f86a8'), 3.5 * f); dot(g, 9.7, -26.4, 1.2, '#11142c', 1.7 * f); dot(g, 10.5, -27.8, .95, '#fff');
      dot(g, 17, -26.4, 1.9, '#fffaf2', 3.5 * f); dot(g, 17.5, -26.2, 1.5, grad(g, 0, -30, 0, -22, '#1d2a52', '#4f86a8'), 3 * f); dot(g, 17.9, -27.6, .6, '#fff');
      ink(g, [[4.4, -27], [6.6, -30.2 + (1 - f) * 2], [10, -30.6 + (1 - f) * 3], [13, -28.6 + (1 - f) * 3]], 1.9, '#3a2034'); ink(g, [[14.8, -29 + (1 - f) * 3], [17, -30.4 + (1 - f) * 2], [19, -28.6]], 1.4, '#3a2034');
      ink(g, mood === 'fierce' ? [[5, -35], [9, -34], [13, -31.6]] : [[4.6, -34.4], [8.4, -36], [12.4, -34.4]], 1, '#8c8598'); ink(g, mood === 'fierce' ? [[15.6, -31.6], [18, -34]] : [[15.4, -34.8], [18, -35.2]], .8, '#8c8598');
    }
    ink(g, [[14.6, -16.4], [16.4, -15.8], [17.8, -16.6]], 1, '#b3505a'); ink(g, [[20.4, -24.4], [20.8, -23.2], [19.2, -22.2]], .7, '#b97a70');
    // hair
    const lock = (p, a = SILVER, b = '#8f9ac6') => shape(g, p, grad(g, p[0][0], p[0][1], p[Math.floor(p.length / 2)][0], p[Math.floor(p.length / 2)][1], a, b), 'rgba(92,92,140,.55)', .5);
    lock([[-6, -52], [-17, -42], [-20, -28], [-17, -12], [-12, -4], [-11, -16], [-8, -28], [-2, -42]]);
    lock([[2, -56], [-8, -46], [-9, -34], [-5, -22], [-1.6, -17], [-2, -28], [3, -40], [8, -50]]);
    lock([[4, -57], [2, -48], [3, -38], [7, -31.5], [7.6, -40], [12, -50]], '#e6eaf5', '#a3aed3');
    lock([[6, -57], [8, -47], [13, -38], [15.4, -33], [16.6, -42], [14, -52]], '#e6eaf5', '#a3aed3');
    lock([[8, -56], [14, -48], [19, -41], [20.6, -36], [20.6, -46], [15, -54]], '#e6eaf5', '#adb7d8');
    for (let i = 0; i < 9; i++) ink(g, [[-1 + i * 1.6, -56], [-8 + i * 2.4, -47], [-12 + i * 3.1, -36 + (i > 4 ? -4 : 0)]], .5, 'rgba(110,112,160,.5)');
    // a crown of twigs, with one gold feather in it
    ink(g, [[-15, -45], [-4, -53], [8, -54.5], [20, -46]], 1.9, '#4a2b2c'); ink(g, [[-16, -42], [-4, -50.4], [9, -52], [20, -44]], 1.1, '#7a4a35');
    for (const [x, y, a] of [[-11, -48, -2.2], [-3, -53, -1.9], [5, -54.5, -1.4], [13, -52, -1], [18, -48, -.7]]) { ink(g, [[x, y], [x + Math.cos(a) * 5, y + Math.sin(a) * 5], [x + Math.cos(a + .4) * 9, y + Math.sin(a + .4) * 9]], 1.1, '#4a2b2c'); }
    for (const [x, y, c] of [[-8, -51, '#d8433b'], [1, -55, '#d8433b'], [3.4, -53.4, '#e8604a'], [15, -51.5, '#d8433b']]) { dot(g, x, y, 1.7, c); dot(g, x - .5, y - .6, .5, '#fff3'); }
    feather(g, -11, -46, 24, 8, -2.55, '#f6cf6a', '#c97a2b', '#7a4220');
  }, { k: K * 1.25, wet: fine });
}
const linnetParts = () => once('linnet', () => ({
  open: linnetHead('open'), shut: linnetHead('shut'), fierce: linnetHead('fierce'),
  torso: paint(40, 56, 18, 46, g => {
    shape(g, [[-7, 2], [-6.4, -10], [-8.6, -24], [-6, -33], [0, -35.5], [6.4, -33], [8.6, -23], [6.2, -10], [7.4, 2]], grad(g, -8, -30, 8, 0, '#3f6e93', '#1f3560'), LINE, .8);
    shape(g, [[1, -33], [5.6, -31], [7.4, -22], [5, -9], [5.4, 1], [2, 1]], 'rgba(150,205,214,.42)');
    for (let i = 0; i < 4; i++) ink(g, [[2, -26 + i * 6], [6, -23.5 + i * 6]], .8, '#f3d68b'), ink(g, [[6.4, -26 + i * 6], [2.2, -23.5 + i * 6]], .8, '#f3d68b');
    ink(g, [[-7.4, -1], [0, 1], [7.6, -1.4]], 2.8, '#e0a441');
    for (let i = 0; i < 7; i++) shape(g, [[-9 + i * 2.9, -35], [-10.5 + i * 3.2, -30.6], [-8 + i * 3, -28.8], [-6 + i * 2.9, -31]], '#fdf6ea', 'rgba(120,100,130,.6)', .5);
  }, { k: K, wet: fine }),
  skirt: paint(74, 80, 0, 40, g => {
    const hem = []; for (let i = 0; i <= 8; i++) hem.push([66 + (i % 2 ? 6 : 0) - Math.abs(i - 4) * 1.2, -36 + i * 9]);
    g.beginPath(); g.moveTo(0, -36); hem.forEach(h => g.lineTo(...h)); g.lineTo(0, 36); g.closePath(); g.fillStyle = grad(g, 0, 0, 72, 0, '#2a4a78', [.25, '#4f86a6'], [.62, '#b9d0d0'], '#ecdcc6'); g.fill();
    for (let i = 0; i < 13; i++) { const y = -33 + i * 5.5; ink(g, [[2, y], [30, y + Math.sin(i * 2) * 2], [66, y + Math.sin(i * 1.3) * 4]], i % 3 ? 1.1 : 2.6, i % 2 ? 'rgba(36,58,102,.42)' : 'rgba(255,255,255,.38)'); }
    ink(g, hem.map(([x, y]) => [x - 5, y]), 1.6, '#d79a3e'); ink(g, hem.map(([x, y]) => [x - 10, y]), .8, '#d79a3e'); for (let i = 0; i < 8; i++) dot(g, 52 + (i % 2) * 2, -31 + i * 9, 1.5, '#d8433b');
  }, { k: K, wet: fine }),
  leg: paint(24, 56, 9, 5, g => { shape(g, [[-3.6, 0], [-3.4, 18], [-2.4, 34], [2.6, 34], [3.6, 16], [3.8, 0]], grad(g, -4, 0, 4, 0, '#d8dbe8', '#fbf6ef'), LINE, .6); shape(g, [[-3.6, 27], [-3.8, 42], [-3, 46], [5, 47.4], [10.5, 46.4], [8, 42.6], [3.8, 40], [3.8, 27]], grad(g, 0, 27, 0, 47, '#a2402f', '#5b1d2b'), LINE, .8); ink(g, [[-3.6, 28], [0, 29.4], [4, 28]], 1.8, '#f0c87a'); }, { k: K, wet: fine }),
  upper: paint(22, 30, 11, 6, g => { shape(g, [[-4.4, -1], [-6.4, 6], [-5.6, 14], [-2.6, 18], [3, 18], [6, 13], [6.2, 5], [4, -2]], grad(g, -6, 0, 6, 16, '#fffaf0', '#c5cbe0'), LINE, .7); ink(g, [[-2, 2], [-3, 9], [-1.6, 16]], .7, 'rgba(90,90,140,.5)'); ink(g, [[2, 1], [3, 9], [1.6, 16]], .7, 'rgba(90,90,140,.5)'); ink(g, [[-4, 17], [0, 18.6], [4, 17]], 1.8, '#d79a3e'); }, { k: K, wet: fine }),
  fore: paint(18, 30, 9, 4, g => { shape(g, [[-2.4, 0], [-2.4, 9], [-1.8, 15], [-2.8, 18.4], [-1.4, 22], [1.6, 22], [3, 18.4], [2, 14], [2.6, 0]], grad(g, -3, 0, 3, 0, '#eec6b2', SKIN), LINE, .6); }, { k: K, wet: fine }),
  hair: paint(120, 22, 0, 11, g => { g.fillStyle = grad(g, 0, 0, 120, 0, '#d3daec', [.5, '#a9b5da'], '#7483bd'); g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(40, -11, 90, -8, 120, 0); g.bezierCurveTo(90, 8, 40, 11, 0, 8); g.fill(); for (let i = 0; i < 7; i++) ink(g, [[0, -7 + i * 2.3], [50, -8 + i * 2.7], [112, -1.5 + i * .5]], i % 2 ? .9 : 1.5, i % 2 ? 'rgba(92,96,150,.55)' : 'rgba(244,247,255,.6)'); }, { k: 2, wet: fine }),
  quill: paint(168, 46, 30, 26, g => {
    g.fillStyle = grad(g, 8, 0, 130, 0, '#efe9da', [.45, '#b7cfe2'], [.8, '#6f9cc6'], '#2f4f8e');
    curve(g, [[10, -1], [22, -11], [52, -17], [88, -18], [118, -14], [134, -5], [121, -1], [88, 5], [50, 8], [20, 6]], true); g.fill(); g.strokeStyle = 'rgba(40,44,92,.7)'; g.lineWidth = .8; g.stroke();
    for (let i = 0; i < 30; i++) { const x = 14 + i * 3.8; ink(g, [[x, -i * .18], [x + 6, -7 - i * .1], [x + 14, -15 + Math.max(0, i - 22) * 1.1]], .6, 'rgba(60,80,140,.45)'); ink(g, [[x, 0], [x + 5, 3], [x + 11, 6.4 - i * .12]], .5, 'rgba(60,80,140,.4)'); }
    for (const x of [40, 74, 103]) shape(g, [[x, 7], [x + 5, 1], [x + 9, 6]], 'rgba(20,28,64,.65)');
    ink(g, [[-14, 1.4], [30, 0], [90, -4], [133, -5]], t => 3.6 * (1 - t) + .6, '#f6e2b0'); ink(g, [[-14, 2.6], [30, 1.4], [90, -3]], .8, '#9a6a34');
    shape(g, [[-10, -2.4], [-18, -4], [-28, 1.5], [-18, 6], [-10, 5]], grad(g, -28, 0, -10, 0, '#ffd76e', '#b46a1c'), '#5d3010', .7); ink(g, [[-26, 1.4], [-15, 1]], .8, '#5d3010');
    for (let i = 0; i < 5; i++) ink(g, [[-6 + i * 3.4, -3], [-4.6 + i * 3.4, 4]], 2, i % 2 ? '#b1372f' : '#e0584a');
  }, { k: K, wet: fine }),
  smear: paint(256, 64, 0, 32, g => { for (let i = 0; i < 26; i++) { const y = -28 + i * 2.2; ink(g, [[6 + (i * 37) % 40, y], [120, y + Math.sin(i) * 3], [250 - (i * 53) % 90, y * .7]], 3.4, `rgba(255,255,255,${.35 + (i % 3) * .25})`); } }, { k: 1.5, wet: { wob: 6, edge: .2, pool: .4 } }),
}));

// The cloak is the build: every feather you win is painted into it.
export function paintCloak(feathers = []) {
  const r = rng(5), W = 150, H = 92, extra = [...feathers];
  return paint(W, H, 0, H / 2, g => {
    shape(g, [[0, -14], [50, -26], [110, -34], [138, -30], [144, 0], [138, 30], [110, 34], [50, 26], [0, 14]], grad(g, 0, 0, 140, 0, '#6d2430', '#a8432f'));
    for (let row = 8; row >= 0; row--) { const x = 4 + row * 14, half = 13 + row * 2.9, n = 5 + Math.floor(row / 1.6); for (let i = 0; i < n; i++) { const y = lerp(-half, half, n === 1 ? .5 : i / (n - 1)) + r.r(-1, 1), t = row / 8; let c1 = mix('#7a2a32', '#c25a34', t + r.r(-.15, .15)), c2 = mix('#b9503a', '#f2b765', t * .8 + r.r(-.1, .2)); const f = extra.length && (row * 5 + i * 3) % 4 === 1 ? extra[(row * 7 + i) % extra.length] : null; if (f) { c1 = f[0]; c2 = f[1]; } feather(g, x, y, 28 + r.r(-3, 4), 13, y * .012 + r.r(-.08, .08), c1, c2, 'rgba(56,18,30,.62)'); } }
    shape(g, [[0, -15], [8, -17], [13, 0], [8, 17], [0, 15]], '#f4ead6', LINE, .6); for (let i = 0; i < 6; i++) ink(g, [[1, -13 + i * 5], [11, -12 + i * 5]], .7, 'rgba(120,100,130,.6)');
  }, { k: 2.2, wet: fine });
}

const REST = { body: 0, head: 0, sF: .35, eF: -.7, sB: -.3, eB: -.35, lF: .1, lB: -.16, w: -.35, y: 0, x: 0 };
const POSES = {
  idle: REST, ready: { ...REST, body: .08, sF: 1.05, eF: -1.1, w: -1.0, sB: -.55, lF: .32, lB: -.28 },
  wind: { ...REST, body: -.28, head: .16, sF: -2.3, eF: -.5, w: -2.35, sB: .8, lF: .5, lB: -.12, x: -14 }, slash: { ...REST, body: .5, head: -.2, sF: 1.55, eF: -.05, w: .95, sB: -1.1, lF: .62, lB: -.7, x: 26 },
  cast: { ...REST, body: -.12, head: -.16, sF: 2.45, eF: -.35, w: -1.45, sB: -2.0, eB: -.3, lF: .2, lB: -.34, y: -12 }, guard: { ...REST, body: .16, head: .1, sF: 1.25, eF: -1.5, w: -1.75, sB: .7, eB: -1.4 },
  hurt: { ...REST, body: -.42, head: -.3, sF: -.5, eF: -.4, w: .3, sB: -.9, lF: .7, lB: .25, x: -10 }, down: { ...REST, body: -1.42, head: -.3, sF: -.8, eF: -.2, w: .5, sB: -1, lF: .25, lB: .05, y: 46 },
};
export class Linnet extends Puppet {
  kind = 'linnet'; height = 100; pose = new Pose(REST); mood = 'open'; blink = 2; cloak = paintCloak(); trail = []; flying = 0;
  hair = [0, 1, 2, 3, 4].map(i => new Chain(8, 9 + (i % 3) * 1.9, { grav: 70, stiff: .1 - i * .008, wind: 210 + i * 40, drag: .95 })); cape = new Chain(8, 13, { grav: 150, stiff: .13, wind: 150, drag: .93 }); dress = new Chain(5, 12, { grav: 260, stiff: .42, wind: 110, drag: .88 });
  constructor() { super(); this.p = linnetParts(); }
  go(n, m) { this.pose.set(POSES[n]); this.name = n; this.mood = m ?? (n === 'wind' || n === 'slash' || n === 'guard' ? 'fierce' : n === 'hurt' || n === 'down' || n === 'cast' ? 'shut' : 'open'); }
  update(dt) { this.blink -= dt; if (this.blink < -.13) this.blink = 2 + Math.random() * 3; this.pose.step(dt, this.name === 'slash' ? 26 : 13); }
  paint(g, dt) {
    const P = this.p, v = this.pose.v, sc = this.scale, f = this.flying, sp = Math.hypot(this.vx, this.vy), lean = f * clamp(sp / 420) * (1.02 + clamp(this.vy / 600, -.7, .5)), t = this.t, sway = Math.sin(t * 1.9) * .04;
    g.t(v.x, v.y); g.r(v.body + lean + sway);
    // which way loose things want to fall: down at rest, back along the flight when moving
    const down = Math.PI / 2, k = f * clamp(sp / 300), ax = lerp(-this.face * .55, -this.vx / (sp || 1), k), ay = lerp(1, -this.vy / (sp || 1) + .12, k), fall = Math.atan2(ay, ax) + (v.body > 1 || v.body < -1 ? -this.face * .8 : 0);
    const cp = this.cape.step(dt, ...g.pt(-3, -31), fall, sc); g.ribbon(P.capeTex ?? this.cloak, cp, u => 26 + 34 * u ** .8, {});
    for (let i = 0; i < 4; i++) { const h = this.hair[i].step(dt, ...g.pt(-13 + i * 3.2, -56 + i * 6.5), fall - this.face * (.25 - i * .1), sc); g.ribbon(P.hair, h, u => 17 * (1 - u * .5), {}); }
    const leg = (a, x, b) => { g.save(); g.t(x, -2); g.r(-a + Math.sin(t * 2.4 + b) * .1 * (f + .3)); g.spr(P.leg, 0, 0, b ? { tint: [.78, .78, .9, 1] } : {}); g.restore(); };
    const arm = (s, e, x, back, held) => { g.save(); g.t(x, -29); g.r(-s); g.spr(P.upper, 0, 0, back ? { tint: [.8, .8, .92, 1] } : {}); g.t(0, 15.5); g.r(e); held?.(); g.spr(P.fore, 0, 0, back ? { tint: [.86, .8, .88, 1] } : {}); g.restore(); };
    arm(v.sB, v.eB, -4, true); leg(v.lB, -2.6, 2); leg(v.lF, 3, 0);
    const legs = (v.lF + v.lB) / 2, dd = lerp(down - this.face * (legs * .4 - v.body - lean * .85), fall, k * .45); const dr = this.dress.step(dt, ...g.pt(0, -3), dd, sc); g.ribbon(P.skirt, dr, u => 17 + 43 * u ** .72, {});
    g.spr(P.torso);
    g.save(); g.t(1, -33); g.r(v.head - lean * .72 - v.body * .5); g.spr(this.blink < 0 && this.mood === 'open' ? P.shut : P[this.mood]); g.restore();
    const lk = this.hair[4].step(dt, ...g.pt(-7, -46), fall - this.face * .1, sc); g.ribbon(P.hair, lk, u => 8 * (1 - u * .6), {});
    arm(v.sF, v.eF, 4, false, () => { if (this.bare) return; g.save(); g.t(0, 19); g.r(v.sF - v.eF + v.w - Math.PI * 0 ); g.spr(P.quill); this.tip = g.pt(128, -4); this.grip = g.pt(20, 0); g.restore(); });
    if (this.name === 'slash' || this.name === 'wind') { this.trail.push([this.tip, this.grip]); if (this.trail.length > 12) this.trail.shift(); } else if (this.trail.length) this.trail.shift();
    if (this.trail.length > 3 && this.name !== 'wind') { const a = this.trail, vs = [], ix = []; a.forEach(([p, q], i) => { const u = i / (a.length - 1); vs.push(p[0], p[1], u, 0, lerp(p[0], q[0], .8), lerp(p[1], q[1], .8), u, 1); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }); g.mesh(P.smear, vs, ix, { tint: this.trailCol ?? [.8, .92, 1, 1], add: .6, mix: [0, 0, 0, 0] }); }
  }
}

// ---------- The wren: what is left of the king of all birds ----------
export class Wren extends Puppet {
  kind = 'wren'; bob = 0; shine = 0; col = [1, .82, .42]; pts = []; height = 20;
  tail = [0, 1, 2].map(i => new Chain(7, 5 + i, { grav: 30, stiff: .08, wind: 420, drag: .92 }));
  constructor() {
    super(); this.p = once('wren', () => ({
      body: paint(46, 38, 22, 20, g => { shape(g, [[15, -4], [10, -10], [2, -9], [-7, -4], [-17, -12], [-14, -2], [-8, 5], [2, 8], [10, 3]], grad(g, 0, -10, 0, 8, '#fff6cf', '#f0a13c'), 'rgba(150,72,20,.7)', .7); shape(g, [[14, -6], [20.5, -5], [14.5, -3]], '#8b4a1c'); dot(g, 11, -6, 1.2, '#3b1a12'); dot(g, 11.4, -6.5, .45, '#fff'); ink(g, [[6, -8.6], [10, -8.8], [13, -7.4]], .8, '#fffbe6'); for (let i = 0; i < 4; i++) ink(g, [[-6 + i * 3, 0], [-4 + i * 3, 2.4]], .7, 'rgba(150,72,20,.5)'); }, { k: 3, wet: fine }),
      wing: paint(34, 24, 28, 19, g => { for (let i = 4; i >= 0; i--) feather(g, 0, 0, 25 - i * 2.6, 7, Math.PI + .1 + i * .24, '#ffe9a8', '#e08a30', 'rgba(150,72,20,.6)'); }, { k: 3, wet: fine }),
      wisp: paint(80, 10, 0, 5, g => { g.fillStyle = grad(g, 0, 0, 80, 0, 'rgba(255,225,140,.9)', 'rgba(255,160,60,0)'); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(50, -3, 80, 0); g.quadraticCurveTo(50, 3, 0, 4); g.fill(); }, { k: 2, wet: false }),
    }));
  }
  paint(g, dt) {
    const s = this.shine, fl = Math.sin(this.t * (26 + s * 14)), back = this.face > 0 ? Math.PI : 0; const [x, y] = g.pt(0, 0);
    g.glow(0, 0, 60 + s * 90 + Math.sin(this.t * 6) * 4, this.col, .34 + s * .3); g.glow(0, 0, 20 + s * 14, [1, .9, .66], .55);
    this.tail.forEach((c, i) => g.ribbon(this.p.wisp, c.step(dt, ...g.pt(-13, -6 + i * 3), back + (i - 1) * .3, this.scale), 5, { add: 1 }));
    g.save(); g.r(clamp(this.vy / 900, -.4, .4)); g.spr(this.p.wing, 1, -4, { r: -.3 + fl * .8, tint: [.85, .8, .8, 1] }); g.spr(this.p.body); g.spr(this.p.wing, 2, -3, { r: -.1 + fl * .95 }); g.restore();
    if (s > .1) for (let i = 0; i < 6; i++) { const a = i * 1.047 + this.t * .7, l = 26 + 12 * Math.sin(this.t * 5 + i * 2); g.star(Math.cos(a) * l * (1 + s), Math.sin(a) * l * (1 + s), 5 * s, [1, .9, .6], .8, a + this.t); }
  }
}

// ---------- shared mummers' costume pieces ----------
export function strawCone(g, r, w, h, c = ['#f0cf7c', '#c78f3a', '#7d4e22'], o = {}) {
  shape(g, [[-w / 2, 0], [-w * .3, -h * .45], [-w * .07, -h * .92], [w * .07, -h * .92], [w * .3, -h * .45], [w / 2, 0], [0, h * .07]], grad(g, -w / 2, 0, w / 2, 0, c[1], [.4, c[0]], c[2]));
  for (let i = 0; i < 64; i++) { const u = r.r(-1, 1); ink(g, [[u * w * .04, -h * .93], [u * w * .27 + r.r(-2, 2), -h * .46], [u * w * .5 + r.r(-3, 3), r.r(2, h * .12)]], r.r(.8, 2.6), rgba(r.pick(c), .85), 12); }
  for (const [y, k] of o.bands ?? [[.2, .8], [.5, .56], [.76, .28]]) { ink(g, [[-w * k * .53, -h * y], [0, -h * y + h * .045], [w * k * .53, -h * y]], h * .045, c[2], 14); for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 * 2 - 1; ink(g, [[u * w * k * .5 - 2, -h * y - 3 + (1 - u * u) * h * .02], [u * w * k * .5 + 2, -h * y + 5 + (1 - u * u) * h * .02]], 1.6, c[0], 5); } }
  for (let i = 0; i < 12; i++) ink(g, [[0, -h * .9], [r.r(-6, 6), -h * 1.0], [r.r(-22, 22), -h * r.r(1.02, 1.16)]], 1.8, r.pick(c), 9);
  dot(g, 0, -h * .92, w * .075, c[2], w * .045);
}
const ribbonTex = (c1, c2) => once('rb' + c1 + c2, () => paint(100, 14, 0, 7, g => { g.fillStyle = grad(g, 0, 0, 100, 0, c1, c2); g.beginPath(); g.moveTo(0, -6); g.lineTo(100, -6); g.lineTo(92, 0); g.lineTo(100, 6); g.lineTo(0, 6); g.fill(); ink(g, [[0, -4], [96, -4]], .8, 'rgba(255,255,255,.4)'); ink(g, [[0, 4.4], [96, 4.4]], 1, 'rgba(20,10,30,.35)'); }, { k: 2, wet: fine }));
export { ribbonTex, fine, LINE };
export const eyeGlow = (g, x, y, r, c, a = 1) => { g.glow(x, y, r * 3.4, c, .55 * a); g.glow(x, y, r * 1.2, [1, 1, .9], .95 * a); };

// ---------- Tom Straw, who changed sides ----------
export class Tom extends Puppet {
  kind = 'tom'; height = 112; bob = 4; act = 'idle'; pose = new Pose({ body: 0, sF: .5, eF: -.8, sB: -.2, eB: -.6, x: 0, y: 0, tilt: 0, sq: 1 });
  rib = [['#c0392f', '#7a1f2c'], ['#3f78a0', '#23406e'], ['#e0b04a', '#a8642a'], ['#c0392f', '#7a1f2c'], ['#e9dfc8', '#a99a9a']].map((c, i) => ({ c: new Chain(6, 9, { grav: 220, stiff: .16, wind: 200 }), t: ribbonTex(...c), i }));
  constructor() {
    super(); this.p = once('tom', () => { const r = rng(4); return {
      mask: paint(110, 150, 55, 132, g => { strawCone(g, r, 78, 108, ['#e0bf74', '#b98440', '#784a26']); dot(g, 3, -34, 6.4, '#2a1420', 8); dot(g, 23, -34, 5, '#2a1420', 7.4); ink(g, [[2, -18], [12, -13], [24, -18]], 2.4, '#5b2f1c'); for (let i = 0; i < 5; i++) ink(g, [[4 + i * 4.4, -18.5 + Math.abs(i - 2) * -.4], [4.6 + i * 4.4, -13]], 1, '#5b2f1c'); dot(g, -4, -23, 5, 'rgba(217,84,60,.4)'); dot(g, 30, -23, 4, 'rgba(217,84,60,.4)'); feather(g, -22, -48, 34, 11, -2.2, '#d8433b', '#7a1f2c', '#4a1420'); }, { k: K, wet: fine }),
      coat: paint(90, 92, 45, 14, g => { shape(g, [[-19, -6], [-30, 24], [-36, 58], [-14, 66], [0, 60], [16, 66], [36, 57], [29, 22], [19, -6], [0, -10]], grad(g, -34, 0, 34, 40, '#40658c', '#22315a'), LINE, 1); for (const [x, y, c, a] of [[-19, 30, '#b9503a', .2], [14, 42, '#d9a441', -.15], [-6, 48, '#7f9b6a', .1], [20, 14, '#8a5a86', .3]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(-7, -7, 14, 14); for (let i = 0; i < 4; i++) { ink(g, [[-8, -6 + i * 4], [-5, -6 + i * 4]], .9, '#f6ead0'); ink(g, [[5, -6 + i * 4], [8, -6 + i * 4]], .9, '#f6ead0'); } g.restore(); } ink(g, [[0, -8], [2, 28], [0, 60]], 1.6, 'rgba(16,20,48,.7)'); for (let i = 0; i < 4; i++) dot(g, -4, 4 + i * 13, 2.2, '#f0c560'); for (let i = 0; i < 26; i++) { const x = r.r(-34, 34); ink(g, [[x, 54], [x + r.r(-4, 4), 64], [x + r.r(-9, 9), r.r(68, 78)]], 2.2, r.pick(['#e8c270', '#b98538', '#8a5626'])); } }, { k: K, wet: fine }),
      drum: paint(66, 60, 33, 30, g => { shape(g, [[-26, -13], [-27, 15], [0, 23], [27, 15], [26, -13]], grad(g, -26, 0, 26, 0, '#a43a30', [.4, '#d65a3f'], '#6a1f2a'), LINE, 1); for (let i = 0; i < 6; i++) ink(g, [[-26 + i * 9, -10], [-21.5 + i * 9, 18], [-17 + i * 9, -9]], 1.4, '#f6e3b4'); dot(g, 0, -13, 26, grad(g, -26, 0, 26, 0, '#e2cda6', '#fff4d9'), 8); g.strokeStyle = '#c98f3c'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, -13, 26, 8, 0, 0, 7); g.stroke(); dot(g, 5, -13, 7, 'rgba(160,90,50,.3)', 2.4); }, { k: K, wet: fine }),
      arm: paint(26, 34, 13, 5, g => { shape(g, [[-6, -2], [-8, 12], [-6, 25], [6, 25], [8, 12], [6, -2]], grad(g, -8, 0, 8, 0, '#3a5c86', '#27386a'), LINE, .8); ink(g, [[-6, 23], [0, 25], [6, 23]], 3, '#d9a441'); }, { k: K, wet: fine }),
      hand: paint(28, 34, 14, 4, g => { for (let i = 0; i < 22; i++) { const u = r.r(-1, 1); ink(g, [[u * 5, -2], [u * 6, 9], [u * 8 + r.r(-2, 2), r.r(18, 25)]], 2.2, r.pick(['#f1d488', '#d09a45', '#8a5626'])); } ink(g, [[-6, 4], [0, 6], [6, 4]], 2.6, '#8a3a2c'); }, { k: K, wet: fine }),
      club: paint(40, 116, 20, 14, g => { ink(g, [[0, -8], [1, 30], [0, 92]], 6.5, '#6b4128'); for (let i = 0; i < 4; i++) ink(g, [[-5, 10 + i * 9], [5, 13 + i * 9]], 2.4, '#c0392f'); shape(g, [[-9, 66], [-13, 84], [-8, 97], [8, 97], [13, 84], [9, 66]], grad(g, -12, 0, 12, 0, '#8a5a36', '#4a2b24'), LINE, 1); for (const [x, y] of [[-11, 76], [11, 74], [-9, 90], [10, 89], [0, 98]]) ink(g, [[x, y], [x * 1.55, y + (x ? 0 : 9)]], 4, '#d9cdb0'); }, { k: K, wet: fine }),
      leg: paint(26, 30, 13, 4, g => { shape(g, [[-5, -2], [-5, 14], [-7, 22], [11, 22], [6, 14], [5, -2]], grad(g, 0, 0, 0, 22, '#8a5626', '#3a2028'), LINE, .9); }, { k: K, wet: fine }),
    }; });
  }
  go(n) { this.act = n; const b = { body: 0, sF: .5, eF: -.8, sB: -.2, eB: -.6, x: 0, y: 0, tilt: 0, sq: 1 }; this.pose.set({ ...b, ...({ ready: { sF: 1, eF: -1.2 }, wind: { body: -.35, sF: 3.0, eF: -.3, x: -18, sq: 1.06 }, slash: { body: .55, sF: .5, eF: -.1, x: 34, y: 4, sq: .92 }, cast: { sF: 1.0, eF: -1.7, sB: 1.0, eB: -1.7, y: -6 }, guard: { body: .1, sF: 1.3, eF: -1.4, sB: 1.2, eB: -1.4, sq: .95 }, hurt: { body: -.35, tilt: -.25, x: -10 }, down: { body: -1.5, y: 44, tilt: -.2 } }[n]) }); }
  update(dt) { this.pose.step(dt, this.act === 'slash' ? 24 : 12); }
  paint(g, dt) {
    const P = this.p, v = this.pose.v, t = this.t, dr = this.act === 'cast' ? Math.abs(Math.sin(t * 11)) : 0, lean = this.flying ? clamp(Math.hypot(this.vx, this.vy) / 900) * .5 : 0; g.t(v.x, v.y); g.r(v.body + lean + Math.sin(t * 1.9) * .03); g.s(2 - v.sq, v.sq);
    g.spr(P.leg, -12, 38, { r: .1 + Math.sin(t * 2) * .08, tint: [.8, .8, .9, 1] }); g.spr(P.leg, 12, 39, { r: -.05 - Math.sin(t * 2) * .08 });
    const arm = (x, s, e, back, club) => { g.save(); g.t(x, -8); g.r(-s); if (back) g.tint = [g.tint[0] * .8, g.tint[1] * .8, g.tint[2] * .9, g.tint[3]]; g.spr(P.arm); g.t(0, 22); g.r(e); if (club) g.spr(P.club, 0, 14, { r: 1.5 * 0 }); g.spr(P.hand); g.restore(); };
    arm(-19, v.sB + dr * .5, v.eB, true); g.spr(P.coat, 0, -10); g.spr(P.drum, 11, 26, { s: 1 + dr * .06 });
    g.save(); g.t(0, -4); g.r(v.tilt + Math.sin(t * 1.9 + 1) * .035 - v.body * .3); this.rib.forEach(b => { const back = Math.PI / 2 + this.face * (.5 - lean); g.ribbon(b.t, b.c.step(dt, ...g.pt(-16 + b.i * 3, -96 + b.i * 13), back, this.scale), 7); }); g.spr(P.mask); eyeGlow(g, 3, -34, 3 * (this.act === 'down' ? .2 : 1), [1, .72, .3]); eyeGlow(g, 23, -34, 2.6 * (this.act === 'down' ? .2 : 1), [1, .72, .3]); g.restore();
    arm(17, v.sF - dr * .5, v.eF, false, this.act !== 'cast');
  }
}

// ---------- Doctor Heron, qualified in most places ----------
export class Heron extends Puppet {
  kind = 'heron'; height = 128; bob = 5; act = 'idle'; pose = new Pose({ body: 0, neck: 0, head: 0, wF: .25, wB: .1, x: 0, y: 0 });
  tails = [0, 1].map(() => new Chain(6, 12, { grav: 240, stiff: .2, wind: 160 })); plume = new Chain(6, 8, { grav: 60, stiff: .1, wind: 260 }); scarf = new Chain(8, 9, { grav: 160, stiff: .1, wind: 240 });
  constructor() {
    super(); this.p = once('heron', () => ({
      body: paint(74, 96, 36, 42, g => { shape(g, [[-12, -34], [-20, -10], [-22, 18], [-12, 40], [6, 44], [20, 28], [21, 0], [12, -26], [2, -36]], grad(g, -22, 0, 22, 10, '#4c3c70', '#2a2550'), LINE, 1); shape(g, [[4, -32], [16, -14], [19, 8], [12, 30], [4, 20], [2, -6]], grad(g, 0, -30, 14, 24, '#f2e4cf', '#c6a99a')); for (let i = 0; i < 4; i++) dot(g, 9 + i, -14 + i * 11, 2, '#c98f3c'); ink(g, [[3, -32], [2, -4], [5, 24], [10, 38]], 2, '#8a6ba2'); ink(g, [[6, 2], [13, 5], [18, 0]], 1.2, '#e8bd5a'); }, { k: K, wet: fine }),
      neck: paint(36, 74, 18, 66, g => { shape(g, [[-9, 4], [-9, -18], [-3, -36], [-5, -56], [6, -58], [9, -38], [3, -20], [8, 4]], grad(g, -8, 0, 8, 0, '#93a9c4', '#e6edf2'), LINE, .8); for (let i = 0; i < 8; i++) ink(g, [[-4 + (i % 3) * 3, -6 - i * 6], [-2 + (i % 3) * 3, -12 - i * 6]], 1.2, 'rgba(50,60,100,.55)'); }, { k: K, wet: fine }),
      head: paint(128, 84, 34, 58, g => { shape(g, [[-14, -4], [-10, -14], [4, -17], [16, -11], [20, -4], [10, 5], [-6, 6]], grad(g, 0, -16, 0, 6, '#eef2f4', '#9db0c8'), LINE, .9); shape(g, [[14, -10], [50, -5], [84, 3], [50, 4], [16, 3]], grad(g, 14, 0, 84, 0, '#eeb552', '#a35a2a'), LINE, .9); ink(g, [[15, -2], [50, 0], [80, 3]], 1, '#6a3420'); shape(g, [[-14, -8], [2, -14], [12, -11], [0, -8], [-24, -4]], '#2a2550'); g.lineWidth = 2.2; g.strokeStyle = '#d9a441'; g.beginPath(); g.arc(8, -6, 6.2, 0, 7); g.stroke(); dot(g, 8, -6, 5, 'rgba(255,240,190,.5)'); dot(g, 8.6, -6, 2.2, '#2a1420'); ink(g, [[8, 0], [2, 14], [-8, 20]], 1, '#d9a441');
        shape(g, [[-24, -14], [-8, -19], [18, -17], [24, -12], [4, -10]], '#1f1b3e', LINE, 1); shape(g, [[-13, -17], [-16, -50], [2, -54], [18, -48], [14, -16], [0, -13]], grad(g, -16, 0, 18, 0, '#2a2550', [.5, '#4b4080'], '#1a1638'), LINE, 1); ink(g, [[-14, -20], [0, -17], [14.6, -19.4]], 5, '#a83d3a'); g.save(); g.translate(12, -30); g.rotate(.2); g.fillStyle = '#f2e4cf'; g.fillRect(-6, -8, 11, 14); ink(g, [[-4, -4], [3, -4]], 1, '#8a4a3a'); ink(g, [[-4, 0], [3, 0]], 1, '#8a4a3a'); g.restore(); }, { k: K, wet: fine }),
      wing: paint(44, 84, 20, 8, g => { for (let i = 5; i >= 0; i--) feather(g, -4 + i * 2.6, 12 + i * 3, 58 - i * 6, 13, 1.75 - i * .1, '#7f93b8', '#39406f', 'rgba(24,22,56,.7)'); shape(g, [[-11, -4], [-13, 18], [-7, 32], [9, 30], [13, 12], [8, -5]], grad(g, -12, 0, 12, 0, '#4c3c70', '#33295c'), LINE, 1); ink(g, [[-8, 29], [1, 32], [9, 28]], 4, '#f2e4cf'); }, { k: K, wet: fine }),
      leg: paint(30, 60, 12, 4, g => { ink(g, [[0, -2], [1, 24], [0, 48]], 3.6, '#c98a4a'); for (const a of [-.5, .1, .7]) ink(g, [[0, 47], [Math.sin(a) * 12 + 2, 53]], 2.6, '#a35a2a'); dot(g, .6, 24, 3, '#a35a2a'); }, { k: K, wet: fine }),
      tail: paint(90, 26, 0, 13, g => { g.fillStyle = grad(g, 0, 0, 90, 0, '#3a2f62', '#1f1b3e'); g.beginPath(); g.moveTo(0, -12); g.lineTo(80, -11); g.lineTo(90, 0); g.lineTo(80, 11); g.lineTo(0, 12); g.fill(); ink(g, [[0, 9], [80, 8]], 1.4, '#a88ac4'); }, { k: 2, wet: fine }),
      bag: paint(50, 46, 25, 14, g => { g.strokeStyle = '#4a2424'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 9, Math.PI, 0); g.stroke(); shape(g, [[-20, 3], [-19, 25], [0, 28], [19, 25], [20, 3], [0, -1]], grad(g, 0, 0, 0, 28, '#a4512f', '#5a2428'), LINE, 1); g.fillStyle = '#f6e6c4'; g.fillRect(-3, 8, 6, 14); g.fillRect(-7, 12, 14, 6); ink(g, [[-19, 6], [0, 8], [19, 6]], 2.4, '#e0b04a'); }, { k: K, wet: fine }),
    }));
  }
  go(n) { this.act = n; const b = { body: 0, neck: 0, head: 0, wF: .25, wB: .1, x: 0, y: 0 }; this.pose.set({ ...b, ...({ ready: { neck: .1, wF: .7 }, wind: { body: -.2, neck: -.5, head: .3, x: -14, wF: -.4 }, slash: { body: .4, neck: .6, head: .25, x: 44, wF: -.9, wB: -.8 }, cast: { wF: 2.3, wB: 2.0, head: -.35, y: -8 }, guard: { wF: 1.3, neck: -.2, head: .3 }, hurt: { body: -.3, neck: -.4, head: -.3, x: -8 }, down: { body: -1.45, y: 48, neck: -.3, wF: -.4 } }[n]) }); }
  update(dt) { this.pose.step(dt, this.act === 'slash' ? 24 : 12); }
  paint(g, dt) {
    const P = this.p, v = this.pose.v, t = this.t, sp = Math.hypot(this.vx, this.vy), lean = this.flying ? clamp(sp / 800) * .7 : 0, d = Math.PI / 2 + this.face * (.35 + lean); g.t(v.x, v.y); g.r(v.body + lean + Math.sin(t * 1.9) * .03);
    g.spr(P.leg, -5, 40, { r: .1 + lean * .4 + Math.sin(t * 1.7) * .06, tint: [.75, .75, .9, 1] }); g.spr(P.leg, 5, 42, { r: -.04 + lean * .5 - Math.sin(t * 1.7) * .06 });
    this.tails.forEach((c, i) => g.ribbon(P.tail, c.step(dt, ...g.pt(-12 + i * 5, 24 + i * 6), d, this.scale), 22, { tint: i ? [1, 1, 1, 1] : [.8, .8, .9, 1] }));
    g.save(); g.t(-6, -22); g.r(-v.wB); g.spr(P.wing, 0, 0, { tint: [.75, .75, .88, 1] }); g.restore();
    g.save(); g.t(4, -28); g.r(v.neck - lean * .5 + Math.sin(t * 1.4) * .04); g.spr(P.neck); g.t(1, -56); g.r(v.head - v.neck * .6 - lean * .4 + Math.sin(t * 1.4 + 1) * .05); g.ribbon(P.tail, this.plume.step(dt, ...g.pt(-14, -6), Math.PI / 2 + this.face * 1.1, this.scale), u => 6 * (1 - u * .8)); g.spr(P.head); if (this.act !== 'down') g.glow(9, -7, 9, [1, .9, .6], .4); g.restore();
    g.spr(P.body); g.ribbon(ribbonTex('#c0483f', '#7a1f2c'), this.scarf.step(dt, ...g.pt(2, -30), d + this.face * .3, this.scale), 10); if (this.act !== 'cast' && this.act !== 'slash') g.spr(P.bag, 24, 26 + v.wF * -4, { r: Math.sin(t * 1.9) * .08 });
    g.save(); g.t(2, -22); g.r(-v.wF + (this.act === 'cast' ? Math.sin(t * 8) * .12 : 0)); g.spr(P.wing); g.restore();
  }
}

export const FRIENDS = { linnet: Linnet, tom: Tom, heron: Heron };
