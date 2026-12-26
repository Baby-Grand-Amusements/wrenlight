// Loose bits: petals, straw, sparks, rings of ink, flocks of light.
import { paint, feather, ink, grad, radial, rng, clamp, lerp, TAU, dot } from './paint.js';
import { once } from './heroes.js';
const art = () => once('fx', () => ({
  feather: paint(34, 14, 2, 7, g => feather(g, 0, 0, 30, 9, 0, '#ffffff', '#d8d8e4', 'rgba(60,40,70,.6)'), { k: 2, wet: false }),
  straw: paint(30, 6, 15, 3, g => ink(g, [[-13, 1], [0, -1], [13, 1]], 2.6, '#ffffff'), { k: 2, wet: false }),
  petal: paint(14, 10, 7, 5, g => dot(g, 0, 0, 6, grad(g, -6, 0, 6, 0, '#fff', '#ddd'), 3.6), { k: 2, wet: false }),
  ring: paint(200, 200, 100, 100, g => { g.lineWidth = 9; g.strokeStyle = '#fff'; for (let i = 0; i < 5; i++) { g.globalAlpha = .3; g.beginPath(); g.ellipse(0, 0, 82 + i * 3, 84 - i * 2, i, 0, TAU); g.stroke(); } }, { k: 1, wet: { wob: 10, pool: .9, thin: .5 } }),
  blot: paint(160, 160, 80, 80, g => { const r = rng(4); for (let i = 0; i < 30; i++) { const a = r.r(0, 7), d = r.r(0, 46); dot(g, Math.cos(a) * d, Math.sin(a) * d, r.r(8, 28), '#fff'); } for (let i = 0; i < 18; i++) { const a = r.r(0, 7), d = r.r(54, 76); dot(g, Math.cos(a) * d, Math.sin(a) * d, r.r(1, 4), '#fff'); } }, { k: 1, wet: { wob: 12, pool: .8, thin: .4 } }),
  slash: paint(220, 60, 110, 30, g => { for (let i = 0; i < 16; i++) ink(g, [[-104 + (i * 13) % 34, 12 - i * 1.2], [0, -14 + i * 1.6], [104 - (i * 29) % 60, 12 - i * 1.1]], 3.6, `rgba(255,255,255,${.4 + (i % 3) * .3})`); }, { k: 1.4, wet: { wob: 4, edge: .3, pool: .4 } }),
  bird: paint(40, 24, 20, 12, g => { ink(g, [[-16, -4], [-7, -6], [0, 2], [7, -6], [16, -4]], 5, '#fff', 20); dot(g, 0, 1, 5, '#fff', 3); }, { k: 2, wet: false }),
}));
export class Fx {
  p = []; t = 0;
  add(o) { this.p.push({ x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, s: 1, s1: null, a: 1, life: 1, t: 0, grav: 0, drag: 1, c: [1, 1, 1, 1], ...o }); if (this.p.length > 700) this.p.splice(0, this.p.length - 700); }
  burst(k, x, y, n, c, o = {}) { const cs = Array.isArray(c[0]) ? c : [c]; for (let i = 0; i < n; i++) { const a = (o.dir ?? 0) + (Math.random() - .5) * (o.arc ?? TAU), v = (o.v ?? 220) * (.3 + Math.random() * .9); this.add({ k, x: x + (Math.random() - .5) * (o.w ?? 20), y: y + (Math.random() - .5) * (o.h ?? 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 0), r: Math.random() * 7, vr: (Math.random() - .5) * 9, s: (o.s ?? 1) * (.6 + Math.random() * .8), life: (o.life ?? 1) * (.6 + Math.random() * .7), grav: o.grav ?? 0, drag: o.drag ?? .94, c: cs[i % cs.length], add: o.add ?? 0 }); } }
  ring(x, y, s, c, life = .7) { this.add({ k: 'ring', x, y, s: s * .2, s1: s, c, life, r: Math.random() * 7, add: .5 }); }
  blot(x, y, s, c, life = .8) { this.add({ k: 'blot', x, y, s: s * .4, s1: s, c, life, r: Math.random() * 7 }); }
  slash(x, y, r, s, c) { this.add({ k: 'slash', x, y, r, s: s * .7, s1: s * 1.25, c, life: .32, add: .6 }); }
  bolt(x0, y0, x1, y1, c, dur, k = 'glow') { const o = { k: 'none', x: x0, y: y0, life: dur, c, fly: (o, u) => { const e = u * u * (3 - 2 * u); o.x = lerp(x0, x1, e); o.y = lerp(y0, y1, e) - Math.sin(u * Math.PI) * 90; for (let i = 0; i < 2; i++) this.add({ k, x: o.x + (Math.random() - .5) * 12, y: o.y + (Math.random() - .5) * 12, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, s: .5 + Math.random() * .7, s1: .05, life: .45, c, add: 1, r: Math.random() * 7 }); } }; this.add(o); }
  update(dt) { this.t += dt; for (const o of this.p) { o.t += dt; const d = o.drag ** (dt * 60); o.vx *= d; o.vy = o.vy * d + o.grav * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; o.fly?.(o, clamp(o.t / o.life)); } this.p = this.p.filter(o => o.t < o.life); }
  draw(g) { const A = art(); for (const o of this.p) { if (o.k === 'none') continue; const u = o.t / o.life, a = o.a * (o.s1 != null ? (1 - u) ** 1.2 : Math.min(1, (1 - u) * 2.2)), s = o.s1 != null ? lerp(o.s, o.s1, 1 - (1 - u) ** 3) : o.s; if (o.k === 'glow') { g.glow(o.x, o.y, 26 * s, o.c, a * .8); g.glow(o.x, o.y, 8 * s, [1, 1, .9], a); } else if (o.k === 'star') g.star(o.x, o.y, 11 * s, o.c, a, o.r); else g.spr(A[o.k], o.x, o.y, { r: o.r, s, sy: o.k === 'petal' ? s * Math.abs(Math.cos(o.t * 6 + o.r)) : s, tint: o.c, a, add: o.add ?? 0 }); } }
}
