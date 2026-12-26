// The three places the long night happens. Each is painted fresh when you arrive.
import { canvas, clamp, curve, dot, feather, grad, ink, lerp, mix, paint, radial, rgba, rng, shape, tree, wet, TAU } from './paint.js';

const W = 2000, OV = 220;
// A strip that repeats sideways with no seam: paint a little extra, then dissolve one end into the other.
function strip(h, fn, o = {}) {
  const k = o.k ?? 1, c = canvas((W + OV) * k, h * k), g = c.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; fn(g); g.setTransform(k, 0, 0, k, 0, 0);
  if (o.fog) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.fog(g); g.fillRect(0, 0, W + OV, h); g.globalCompositeOperation = 'source-over'; }
  wet(c, k, o.wet); const out = canvas(W * k, h * k), q = out.getContext('2d'), a = canvas(OV * k, h * k), b = a.getContext('2d');
  q.drawImage(c, 0, 0); q.clearRect(0, 0, OV * k, h * k);
  const part = (sx, l, r) => { b.globalCompositeOperation = 'copy'; b.drawImage(c, sx * k, 0, OV * k, h * k, 0, 0, OV * k, h * k); b.globalCompositeOperation = 'destination-in'; b.fillStyle = grad(b, 0, 0, OV * k, 0, `rgba(0,0,0,${l})`, `rgba(0,0,0,${r})`); b.fillRect(0, 0, OV * k, h * k); q.globalCompositeOperation = 'lighter'; q.drawImage(a, 0, 0); };
  part(0, 0, 1); part(W, 1, 0); q.globalCompositeOperation = 'source-over'; if (o.blur) { const z = canvas(out.width, out.height), y = z.getContext('2d'); y.filter = `blur(${o.blur}px)`; y.drawImage(out, 0, 0); return { c: z, w: W, h, px: 0, py: 0 }; }
  return { c: out, w: W, h, px: 0, py: 0 };
}
// draw a thing at x, and again one tile over so the ends agree
const wrap = (x, m, fn) => { fn(x); if (x < OV + m) fn(x + W); if (x > W - m) fn(x - W); };
const ridge = (g, r, y, amp, h, fill, n = 9) => { const a = Array.from({ length: n }, () => r.r(-1, 1)); const p = [[-60, h + 40]]; for (let x = -60; x <= W + OV + 60; x += 20) { const u = ((x % W + W) % W) / W * n, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); p.push([x, y - amp * lerp(a[i % n], a[(i + 1) % n], s) - Math.sin(u * TAU / n * 5) * amp * .16]); } p.push([W + OV + 60, h + 40]); g.fillStyle = fill; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); return x => { const u = ((x % W + W) % W) / W * n, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return y - amp * lerp(a[i % n], a[(i + 1) % n], s) - Math.sin(u * TAU / n * 5) * amp * .16; }; };
function clouds(g, r, w, h, n, cols, y0, y1) { for (let i = 0; i < n; i++) { const x = r.r(-100, w + 100), y = r.r(y0, y1), c = r.pick(cols), l = r.r(90, 330); for (let j = 0; j < 14; j++) { const q = r.r(18, 70); g.fillStyle = radial(g, 0, 0, 1, rgba(c, .16), rgba(c, 0)); g.save(); g.translate(x + r.r(-l, l), y + r.r(-14, 14)); g.scale(q * 2.6, q * .62); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); } } }
const stars = (n, h) => g => { const r = rng(9); for (let i = 0; i < n; i++) { const y = r() ** 1.5 * h, q = r.r(.5, 1.5); dot(g, r.r(0, 1600), y, q, `rgba(255,248,222,${r.r(.25, .85)})`); if (i % 23 === 0) for (const a of [0, 1.57]) ink(g, [[r.r(0, 0) + i * 6 % 1600 - Math.cos(a) * 5, y - Math.sin(a) * 5], [i * 6 % 1600, y], [i * 6 % 1600 + Math.cos(a) * 5, y + Math.sin(a) * 5]], 1.3, 'rgba(255,248,222,.9)'); } };
const sky = (seed, stops, fn, after) => { const c = paint(1600, 960, 0, 0, g => { g.fillStyle = grad(g, 0, 0, 0, 960, ...stops); g.fillRect(-20, -20, 1640, 1000); fn(g, rng(seed)); }, { k: 1, wet: { wob: 26, pool: .5, edge: .25, gran: .3, seed }, after }); return c; };
// ground: a painted ribbon that follows the hills, grass and roots and all
const ground = (seed, top, deep, tuft, extra) => { const w = 1024, h = 420; return paint(w, h, 0, 60, g => {
  const r = rng(seed); g.fillStyle = grad(g, 0, 0, 0, 340, top, [.28, mix(top, deep, .75)], deep); g.fillRect(-10, 2, w + 20, 400);
  for (let i = 0; i < 90; i++) { const x = r.r(0, w), y = r.r(18, 300), l = r.r(20, 90); for (const q of [x, x - w]) ink(g, [[q, y], [q + l * .5, y + r.r(-8, 8)], [q + l, y + r.r(-10, 14)]], r.r(1, 5), rgba(i % 3 ? deep : top, .4)); }
  extra?.(g, r, w);
  for (let i = 0; i < 420; i++) { const x = r.r(0, w), l = r.r(10, 44) * (.6 + .4 * Math.sin(x / w * TAU * 3)), b = r.r(-.5, .5), c = r.pick(tuft); for (const q of [x, x - w, x + w]) if (q > -40 && q < w + 40) ink(g, [[q, 9], [q + b * l * .4, 4 - l * .5], [q + b * l, 4 - l]], t => 3 * (1 - t) + .3, c, 9); }
}, { k: 1.25, wet: { wob: 2.4, pool: .5, edge: .6 } }); };

// ---------- I. The Furze ----------
function furze() {
  const fog = '#86b8ae', far = '#5d93a0', dk = '#141833', gold = '#f3b634';
  const gorse = (g, r, x, y, s, dark, bloom, n = 150) => {
    for (let i = 0; i < n * .8; i++) { const a = r.r(Math.PI, TAU), d = r() ** .6 * s, px = x + Math.cos(a) * d * 1.35, py = y + Math.sin(a) * d * .8; ink(g, [[px, py + 8], [px + r.r(-9, 9), py - 4], [px + r.r(-16, 16), py - r.r(12, 24)]], r.r(1.4, 3.4), r() < .3 ? mix(dark, '#4f8272', .55) : dark, 8); }
    for (let i = 0; i < n * .5; i++) { const a = r.r(Math.PI * 1.02, TAU * .995), d = (.45 + .6 * r() ** .7) * s, px = x + Math.cos(a) * d * 1.35, py = y + Math.sin(a) * d * .85 - 6, q = r.r(2, 4.6) * (s > 60 ? 1 : .7); dot(g, px, py, q, r.pick(bloom), q * .7, r.r(0, 3)); dot(g, px + q * .3, py - q * .5, q * .55, '#fff0a0', q * .4, 1); }
  };
  const hill = (seed, y, amp, c, h, trees, fogA, soft) => strip(h, g => { const r = rng(seed), f = ridge(g, r, y, amp, h, c); trees?.(g, r, f); }, { fog: g => grad(g, 0, y - amp * 2.5, 0, h, rgba(fog, 0), [.4, rgba(fog, fogA * .5)], rgba(fog, fogA)), blur: soft, wet: { wob: 6, pool: .6, edge: .45, gran: .25, thin: .1 } });
  return {
    fog: '#a9d3c4', amb: [.92, .95, 1.03], grade: [.98, 1.03, 1.04, 1.12], ink: [.055, .07, .16], glow: [.75, .95, .85],
    sky: sky(3, ['#11173c', [.28, '#1f4169'], [.55, '#4c8f9c'], [.76, '#93bfae'], '#d8cd9f'], (g, r) => {
      clouds(g, r, 1600, 960, 16, ['#0e1533', '#2a5a7c', '#1b3560'], 40, 330); clouds(g, r, 1600, 960, 22, ['#7db4b3', '#b9d3b8', '#e8dcae'], 380, 760);
    }, stars(300, 480)),
    moon: { x: .7, y: .3, r: 118, img: paint(280, 280, 140, 140, g => { dot(g, 0, 0, 116, radial(g, -24, -24, 170, '#f7eecb', [.5, '#f0dda4'], '#d3a764')); const r = rng(8); g.save(); g.beginPath(); g.arc(0, 0, 115, 0, TAU); g.clip(); for (let i = 0; i < 17; i++) dot(g, r.r(-90, 90), r.r(-90, 90), r.r(8, 34), rgba('#c99a5c', r.r(.1, .26)), r.r(6, 24), r.r(0, 3)); g.restore(); }, { k: 1.4, wet: { wob: 5, pool: .7, edge: 1.1 } }), glow: [1, .93, .66] },
    layers: [
      { pf: .08, y: 330, img: hill(21, 190, 74, '#8dbcbc', 460, null, .7, 1.6) },
      { pf: .16, y: 300, img: hill(22, 260, 66, '#5f9aa3', 560, (g, r, f) => { for (let i = 0; i < 34; i++) { const x = r.r(0, W), h = r.r(70, 180), s = r() * 1e6 | 0; wrap(x, 80, q => tree(g, rng(s), q, f(x) + 8, h, h * .06, '#5a96a0', '#74aeb0', { depth: 3 })); } }, .85, 1.1) },
      { pf: .3, y: 170, img: hill(23, 480, 60, '#2f6478', 720, (g, r, f) => { for (let i = 0; i < 9; i++) { const x = i * W / 9 + r.r(-40, 40), h = r.r(270, 470), s = r() * 1e6 | 0; wrap(x, 520, q => tree(g, rng(s), q, f(x) + 14, h, h * .085, '#2b5f74', '#5a9aa0', { depth: 4, lean: r.r(-.1, .1) * 0 })); } for (let i = 0; i < 30; i++) { const x = r.r(0, W), s = r() * 1e6 | 0; wrap(x, 60, q => gorse(g, rng(s), q, f(x) + 8, 30, '#2a5a6b', ['#c9b765', '#e3cf7c'], 40)); } }, .74, .7) },
      { pf: .52, y: 60, img: hill(24, 700, 50, '#1b3b55', 940, (g, r, f) => { for (let i = 0; i < 4; i++) { const x = i * W / 4 + 90 + r.r(-70, 70), h = r.r(480, 720), s = r() * 1e6 | 0; wrap(x, 920, q => tree(g, rng(s), q, f(x) + 20, h, h * .085, '#17324d', '#4c8a92', { depth: 5 })); } for (let i = 0; i < 22; i++) { const x = r.r(0, W), s = r() * 1e6 | 0; wrap(x, 90, q => gorse(g, rng(s), q, f(x) + 14, r.r(36, 58) * 0 + 48, '#18354c', ['#d9a93c', '#eec65a'], 80)); } }, .5) },
    ],
    ground: ground(5, '#27504f', '#0d1229', ['#1d3f49', '#2c5d57', '#3f7a66', '#15283f'], (g, r, w) => { for (let i = 0; i < 26; i++) { const x = r.r(40, w - 160), y = r.r(30, 170); ink(g, [[x, y], [x + 40, y + r.r(-10, 20)], [x + 90, y + r.r(-12, 26)], [x + 140, y + r.r(0, 40)]], t => 7 * (1 - t) + 1, rgba('#4c7a78', .38)); } for (let i = 0; i < 44; i++) dot(g, r.r(10, w - 10), r.r(4, 26), r.r(1.6, 3.2), r.pick(['#f3b634', '#ffe08a', '#e08a2c'])); }),
    props: {
      tree: [6, 4, 7].map(s => paint(1040, 900, 520, 850, g => tree(g, rng(s * 13 + 4), 0, 0, 760, 76, '#121a35', '#3f7f88', { depth: 6, curl: .7 }), { k: 1.15, wet: { wob: 3, pool: .5, edge: .8 } })),
      bush: [1, 2, 3].map(s => paint(300, 200, 150, 180, g => gorse(g, rng(s), 0, 0, 96, '#152844', [gold, '#ffcf4d', '#e8932b'], 260), { k: 1.6, wet: { wob: 2, pool: .4 } })),
      stone: [1, 2].map(s => paint(150, 260, 75, 236, g => { const r = rng(s * 7); shape(g, [[-46, 8], [-50, -80], [-34, -180], [-4, -214], [30, -190], [46, -90], [50, 8]], grad(g, -50, -100, 50, 0, '#5f8d93', '#1c3150'), 'rgba(12,16,40,.7)', 2); const p = []; for (let a = 0; a < 15; a += .4) p.push([Math.cos(a) * a * 1.9 - 2, -112 + Math.sin(a) * a * 1.9]); ink(g, p, 3.2, '#d9efd8', 90); for (let i = 0; i < 30; i++) ink(g, [[r.r(-40, 40), r.r(-180, 0)], [r.r(-40, 40), r.r(-180, 0)]], .8, 'rgba(15,22,50,.3)'); for (let i = 0; i < 40; i++) dot(g, r.r(-46, 46), r.r(-26, 8), r.r(3, 9), rgba('#3f7a66', .55)); }, { k: 1.6 })),
    },
    fgs: [1, 2].map(s => paint(620, 420, 310, 400, g => { const r = rng(s * 31); for (let i = 0; i < 46; i++) { const x = r.r(-290, 290), h = r.r(60, 330) * (1 - Math.abs(x) / 420); ink(g, [[x, 20], [x + r.r(-30, 30), -h * .5], [x + r.r(-90, 90), -h]], t => 12 * (1 - t) + 1, '#0a0f26', 14); if (i % 3 === 0) for (let j = 0; j < 5; j++) dot(g, x + r.r(-60, 60), -h + r.r(-10, 50), r.r(4, 9), rgba('#8a6420', .9)); } }, { k: .8, wet: { wob: 5 }, after: g => {} })),
    mote: [1, .85, .4],
  };
}

// ---------- II. The Drowned Bells ----------
function bells() {
  const fog = '#c79bb8';
  const spire = (g, r, x, y, h, c, lite, o = {}) => { const w = h * r.r(.17, .24), l = r.r(-.09, .09); g.save(); g.translate(x, y); g.rotate(l);
    shape(g, [[-w / 2, 30], [-w / 2, -h * .3], [-w / 2, -h * .56], [w / 2, -h * .56], [w / 2, -h * .3], [w / 2, 30]].flatMap((p, i, a) => [p, p]), c); g.fillStyle = c; g.beginPath(); g.moveTo(-w * .62, -h * .55); g.quadraticCurveTo(-w * .12, -h * .66, 0, -h); g.quadraticCurveTo(w * .12, -h * .66, w * .62, -h * .55); g.fill(); ink(g, [[0, -h * .98], [0, -h * 1.09]], w * .05, c); ink(g, [[-w * .1, -h * 1.05], [w * .1, -h * 1.05]], w * .05, c);
    const win = (cx, cy, ww, hh) => { g.beginPath(); g.moveTo(cx - ww, cy); g.lineTo(cx - ww, cy - hh); g.quadraticCurveTo(cx - ww, cy - hh * 1.6, cx, cy - hh * 1.9); g.quadraticCurveTo(cx + ww, cy - hh * 1.6, cx + ww, cy - hh); g.lineTo(cx + ww, cy); g.closePath(); }; g.fillStyle = lite; win(0, -h * .38, w * .2, h * .06); g.fill(); if (o.fine) { win(-w * .2, -h * .16, w * .1, h * .05); g.fill(); win(w * .2, -h * .16, w * .1, h * .05); g.fill(); for (let i = 0; i < 26; i++) { const yy = -r.r(0, h * .54); ink(g, [[r.r(-w * .48, 0), yy], [r.r(0, w * .48), yy + 2]], 1.6, rgba(lite, .3), 6); } } shape(g, [[-w * .1, -h * .36], [-w * .06, -h * .41], [0, -h * .425], [w * .06, -h * .41], [w * .1, -h * .36]], c); g.restore(); };
  const arch = (g, r, x, y, s, c) => { g.save(); g.translate(x, y); g.strokeStyle = c; g.lineWidth = s * .13; g.beginPath(); g.moveTo(-s * .5, 40); g.lineTo(-s * .5, -s * .7); g.quadraticCurveTo(-s * .46, -s * 1.15, 0, -s * 1.35); g.quadraticCurveTo(s * .46, -s * 1.15, s * .5, -s * .7); g.lineTo(s * .5, r() < .4 ? -s * .2 : 40); g.stroke(); g.restore(); };
  const weed = (g, r, x, y, h, c) => { const p = [[x, y]]; let q = x; const b = r.r(-1, 1); for (let i = 1; i <= 6; i++) { q += Math.sin(i * 1.1 + b * 3) * h * .05 + b * h * .02; p.push([q, y - h * i / 6]); } ink(g, p, t => (1 - t) * h * .035 + 1, c, 30); for (let i = 1; i < 12; i++) { const j = Math.min(5, Math.floor(i / 2)), a = p[j], z = i % 2 ? 1 : -1; feather(g, lerp(a[0], p[j + 1][0], (i % 2) / 2), lerp(a[1], p[j + 1][1], (i % 2) / 2), h * .11, h * .035, -PI2 + z * .8, c, c); } };
  const hill = (seed, y, amp, c, h, fn, fa, soft) => strip(h, g => { const r = rng(seed), f = ridge(g, r, y, amp, h, c); fn?.(g, r, f); }, { fog: g => grad(g, 0, y - amp * 3.5, 0, h, rgba(fog, 0), [.45, rgba(fog, fa * .55)], rgba(fog, fa)), blur: soft, wet: { wob: 5, pool: .65, edge: .5, gran: .25, thin: .12 } });
  return {
    fog: '#eabfce', amb: [1, .95, 1.0], grade: [1.04, .97, 1.05, 1.1], ink: [.12, .05, .17], glow: [1, .75, .85],
    sky: sky(5, ['#1f1746', [.26, '#4a3578'], [.52, '#a15f94'], [.74, '#e59d97'], '#f6d3a4'], (g, r) => { clouds(g, r, 1600, 960, 18, ['#2a1c58', '#6a4a92', '#3a2a6e'], 30, 320); clouds(g, r, 1600, 960, 26, ['#f0b0a4', '#e8c4b0', '#c987ac'], 340, 760); for (let i = 0; i < 40; i++) ink(g, [[r.r(0, 1600), r.r(120, 700)], [r.r(0, 1600), r.r(120, 700)]], 1.2, 'rgba(255,230,220,.12)'); }, stars(200, 380)),
    moon: { x: .3, y: .34, r: 104, glow: [1, .72, .66], img: paint(280, 280, 140, 140, g => { dot(g, 0, 0, 116, radial(g, -20, -24, 170, '#fbe6d4', [.5, '#f3bfa9'], '#c9789a')); const r = rng(3); g.save(); g.beginPath(); g.arc(0, 0, 115, 0, TAU); g.clip(); for (let i = 0; i < 16; i++) ink(g, [[-120, -100 + i * 14], [0, -104 + i * 14 + r.r(-6, 6)], [120, -98 + i * 14]], 3, 'rgba(150,80,120,.2)'); g.restore(); }, { k: 1.4, wet: { wob: 5, pool: .7, edge: 1.1 } }),
      over: (g, x, y, T) => { for (let i = 0; i < 7; i++) { const u = ((T * (.012 + i * .0016) + i * .27) % 1.3) - .15, s = .5 + (i % 3) * .28; g.spr(shoal(), x - 420 + u * 1400, y - 70 + i * 37 + Math.sin(T * .5 + i) * 12, { s, a: .34, r: Math.sin(T + i) * .06 }); } } },
    layers: [
      { pf: .08, y: 340, img: hill(31, 200, 50, '#c587a8', 460, (g, r, f) => { for (let i = 0; i < 12; i++) { const x = i * W / 12 + r.r(-40, 40), s = r() * 1e6 | 0, h = r.r(70, 150); wrap(x, 60, q => spire(g, rng(s), q, f(x) + 14, h, '#c587a8', '#e8b8bc')); } }, .7, 1.4) },
      { pf: .17, y: 260, img: hill(32, 300, 54, '#8f5f98', 560, (g, r, f) => { for (let i = 0; i < 9; i++) { const x = i * W / 9 + r.r(-60, 60), s = r() * 1e6 | 0, h = r.r(150, 290); wrap(x, 90, q => i % 3 === 1 ? arch(g, rng(s), q, f(x) + 10, h * .5, '#8f5f98') : spire(g, rng(s), q, f(x) + 20, h, '#8f5f98', '#eab6a8')); } }, .82, .9) },
      { pf: .31, y: 150, img: hill(33, 500, 50, '#5a3f80', 740, (g, r, f) => { for (let i = 0; i < 6; i++) { const x = i * W / 6 + r.r(-70, 70), s = r() * 1e6 | 0, h = r.r(330, 500); wrap(x, 140, q => i % 3 === 2 ? arch(g, rng(s), q, f(x) + 14, h * .5, '#5a3f80') : spire(g, rng(s), q, f(x) + 24, h, '#5a3f80', '#f2b98e', { fine: 1 })); } for (let i = 0; i < 26; i++) { const x = r.r(0, W), s = r() * 1e6 | 0, h = r.r(60, 170); wrap(x, 60, q => weed(g, rng(s), q, f(x) + 10, h, '#4a3a78')); } }, .7, .6) },
      { pf: .54, y: 50, img: hill(34, 720, 46, '#33285c', 960, (g, r, f) => { for (let i = 0; i < 3; i++) { const x = i * W / 3 + 210 + r.r(-90, 90), s = r() * 1e6 | 0, h = r.r(560, 700); wrap(x, 240, q => i === 1 ? arch(g, rng(s), q, f(x) + 20, h * .62, '#33285c') : spire(g, rng(s), q, f(x) + 34, h, '#33285c', '#f7c37c', { fine: 1 })); } for (let i = 0; i < 30; i++) { const x = r.r(0, W), s = r() * 1e6 | 0, h = r.r(90, 260); wrap(x, 80, q => weed(g, rng(s), q, f(x) + 14, h, '#2a2558')); } }, .48) },
    ],
    ground: ground(6, '#4f4486', '#15102c', ['#3a3a70', '#4f6a90', '#2f5a72', '#6a4a84'], (g, r, w) => { for (let i = 0; i < 40; i++) { const x = r.r(20, w - 60), y = r.r(16, 120); shape(g, [[x, y], [x + 14, y - 9], [x + 32, y - 6], [x + 38, y + 6], [x + 16, y + 12]], rgba('#8a6fae', .5), 'rgba(20,14,44,.4)', 1); } for (let i = 0; i < 30; i++) { const x = r.r(14, w - 14), y = r.r(2, 22); for (let j = 0; j < 5; j++) dot(g, x + Math.cos(j * 1.26) * 4, y + Math.sin(j * 1.26) * 3, 3, ['#f2a0a8', '#f8d0b8', '#c98fd0'][i % 3]); dot(g, x, y, 1.6, '#fff0c0'); } }),
    props: {
      tree: [1, 2, 3].map(s => paint(420, 900, 210, 860, g => { const r = rng(s * 5); spire(g, r, 0, 0, 760, '#2a2352', '#f9c878', { fine: 1 }); for (let i = 0; i < 9; i++) weed(g, r, r.r(-130, 130), 10, r.r(90, 280), i % 2 ? '#3f5a80' : '#2f3f70'); }, { k: 1.1, wet: { wob: 3, pool: .55, edge: .9 } })),
      bush: [1, 2, 3].map(s => paint(300, 260, 150, 236, g => { const r = rng(s * 3); for (let i = 0; i < 13; i++) weed(g, r, r.r(-110, 110), 6, r.r(70, 220), r.pick(['#3f6a88', '#5a4a90', '#8a5a94', '#2f4a72'])); for (let i = 0; i < 9; i++) { const x = r.r(-110, 110), h = r.r(12, 40); for (let j = -3; j <= 3; j++) ink(g, [[x, 4], [x + j * 5, -h * .6], [x + j * 9, -h]], 3.4, r.pick(['#f08a8a', '#e8a0b0', '#d870a0']), 8); } }, { k: 1.5, wet: { wob: 2, pool: .4 } })),
      stone: [1, 2].map(s => paint(190, 330, 95, 300, g => { const r = rng(s * 7); g.strokeStyle = '#6a5a94'; g.lineWidth = 17; g.beginPath(); g.moveTo(-66, 10); g.lineTo(-66, -170); g.quadraticCurveTo(-60, -240, 0, -270); g.quadraticCurveTo(60, -240, 66, -170); g.lineTo(66, s === 1 ? 10 : -60); g.stroke(); ink(g, [[0, -262], [0, -190]], 4, '#2a1c40'); shape(g, [[-34, -120], [-26, -150], [-20, -180], [0, -194], [20, -180], [26, -150], [34, -120], [0, -112]], grad(g, -34, 0, 34, 0, '#4f8a88', [.4, '#e8c088'], '#5a3a60'), 'rgba(30,14,44,.8)', 1.8); dot(g, 0, -108, 8, '#3a2444'); for (let i = 0; i < 6; i++) weed(g, r, r.r(-80, 80), 14, r.r(50, 150), '#3f6a88'); }, { k: 1.6 })),
    },
    fgs: [1, 2].map(s => paint(620, 460, 310, 440, g => { const r = rng(s * 17); for (let i = 0; i < 15; i++) weed(g, r, r.r(-260, 260), 30, r.r(150, 400), '#150f34'); }, { k: .8, wet: { wob: 5 } })),
    mote: [1, .8, .86],
  };
}
let sh; const shoal = () => sh ??= paint(120, 50, 60, 25, g => { const r = rng(5); for (let i = 0; i < 9; i++) { const x = r.r(-44, 44), y = r.r(-16, 16); g.fillStyle = '#3a2058'; g.beginPath(); g.ellipse(x, y, 7, 2.6, 0, 0, TAU); g.moveTo(x - 6, y); g.lineTo(x - 12, y - 4); g.lineTo(x - 12, y + 4); g.fill(); } }, { k: 2, wet: { wob: 1 } });
const PI2 = Math.PI / 2;

// ---------- III. The Straw Court ----------
function court() {
  const fog = '#e8a050';
  const giant = (g, r, x, y, h, c, lite) => { const w = h * .3; g.save(); g.translate(x, y); g.rotate(r.r(-.04, .04)); for (let i = 0; i < 40; i++) { const u = r.r(-1, 1); ink(g, [[u * w * .1, -h * .86], [u * w * .36, -h * .5], [u * w * .7, 20]], h * .02, i % 5 ? c : mix(c, lite, .34), 10); } ink(g, [[-w * 1.25, -h * .74 + r.r(-20, 20)], [0, -h * .62], [w * 1.25, -h * .74 + r.r(-20, 20)]], h * .04, c); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ink(g, [[s * w * 1.15, -h * .74], [s * w * (1.35 + i * .05), -h * (.82 - i * .045)]], h * .012, c, 6); shape(g, [[-w * .2, -h * .84], [0, -h * 1.14], [w * .2, -h * .84], [0, -h * .8]], c); for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI; ink(g, [[Math.cos(a) * w * .16, -h * .95 + Math.sin(a) * w * .1], [Math.cos(a) * w * .5, -h * .95 + Math.sin(a) * w * .5]], h * .012, c, 6); } dot(g, -w * .06, -h * .9, h * .012, lite); dot(g, w * .06, -h * .9, h * .012, lite); g.restore(); };
  const pole = (g, r, x, y, h, c, cols) => { ink(g, [[x, y + 20], [x + r.r(-6, 6), y - h * .5], [x + r.r(-10, 10), y - h]], h * .025, c); const n = r.i(3, 5); for (let i = 0; i < n; i++) { const b = r.r(.4, 1) * h * .5, z = y - h * (.98 - i * .045), k = r.pick(cols); ink(g, [[x, z], [x - b * .3, z + r.r(-12, 8)], [x - b * .7, z + r.r(4, 26)], [x - b, z + r.r(-6, 30)]], t => h * .035 * (1 - t * .5), k, 20); } };
  const stook = (g, r, x, y, s, C) => { for (let i = 0; i < 60; i++) { const u = r.r(-1, 1); ink(g, [[x + u * s * .5, y + 8], [x + u * s * .12, y - s * .6], [x + u * s * .55 + r.r(-5, 5), y - s * r.r(.95, 1.25)]], s * .035, r.pick(C), 9); } ink(g, [[x - s * .17, y - s * .58], [x, y - s * .54], [x + s * .17, y - s * .58]], s * .07, '#a8322c'); };
  const hill = (seed, y, amp, c, h, fn, fa, soft) => strip(h, g => { const r = rng(seed), f = ridge(g, r, y, amp, h, c); fn?.(g, r, f); }, { fog: g => grad(g, 0, y - amp * 3.5, 0, h, rgba(fog, 0), [.45, rgba(fog, fa * .5)], rgba(fog, fa)), blur: soft, wet: { wob: 5, pool: .65, edge: .5, gran: .3, thin: .12 } });
  return {
    fog: '#ffc880', amb: [1.02, .95, .92], grade: [1.08, .98, .88, 1.12], ink: [.16, .04, .06], glow: [1, .7, .35], moteFall: 0,
    sky: sky(7, ['#2a0c26', [.24, '#6a1c34'], [.48, '#b8402e'], [.72, '#ee8c3a'], '#fbd27a'], (g, r) => { clouds(g, r, 1600, 960, 20, ['#3a1030', '#8a2434', '#5a1830'], 20, 340); clouds(g, r, 1600, 960, 26, ['#f6b050', '#ffd888', '#e0702e'], 330, 780); }, g => { const r = rng(4); for (let i = 0; i < 70; i++) { const x = r.r(0, 1600), y = r.r(90, 460), s = r.r(3, 8); ink(g, [[x - s, y - s * .4], [x, y], [x + s, y - s * .5]], 1.6, 'rgba(36,8,28,.6)', 8); } }),
    moon: { x: .62, y: .33, r: 112, glow: [1, .52, .2], img: paint(420, 420, 210, 210, g => { const r = rng(6); for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, l = r.r(126, 200); ink(g, [[Math.cos(a) * 100, Math.sin(a) * 100], [Math.cos(a + .06) * l * .8, Math.sin(a + .06) * l * .8], [Math.cos(a + r.r(-.05, .16)) * l, Math.sin(a + r.r(-.05, .16)) * l]], t => 9 * (1 - t) + .6, r.pick(['#ffe49a', '#ffc04a', '#f6863a']), 12); } dot(g, 0, 0, 116, '#fff0b8'); dot(g, 0, 0, 108, radial(g, 0, 0, 110, '#1a0618', [.8, '#2c0a20'], '#7a1c2a')); for (let i = 0; i < 20; i++) dot(g, r.r(-70, 70), r.r(-70, 70), r.r(8, 26), 'rgba(90,20,40,.2)'); }, { k: 1.3, wet: { wob: 4, pool: .5, edge: .7 } }) },
    layers: [
      { pf: .08, y: 270, img: hill(41, 270, 46, '#e08a48', 530, (g, r, f) => { for (let i = 0; i < 8; i++) { const x = i * W / 8 + r.r(-40, 40), s = r() * 1e6 | 0, h = r.r(110, 190); wrap(x, 90, q => giant(g, rng(s), q, f(x) + 10, h, '#d97c40', '#ffd890')); } }, .7, 1.4) },
      { pf: .17, y: 110, img: hill(42, 450, 50, '#b8502e', 710, (g, r, f) => { for (let i = 0; i < 5; i++) { const x = i * W / 5 + r.r(-80, 80), s = r() * 1e6 | 0, h = r.r(240, 340); wrap(x, 150, q => giant(g, rng(s), q, f(x) + 14, h, '#a8452c', '#ffc870')); } for (let i = 0; i < 14; i++) { const x = r.r(0, W), s = r() * 1e6 | 0, h = r.r(110, 210); wrap(x, 120, q => pole(g, rng(s), q, f(x), h, '#a8452c', ['#c85a34', '#e88a48'])); } }, .8, .9) },
      { pf: .31, y: 110, img: hill(43, 540, 44, '#7a2a2c', 780, (g, r, f) => { for (let i = 0; i < 2; i++) { const x = i * W / 2 + 320 + r.r(-80, 80), s = r() * 1e6 | 0, h = r.r(330, 410); wrap(x, 260, q => giant(g, rng(s), q, f(x) + 20, h, '#6e2430', '#f8a850')); } for (let i = 0; i < 5; i++) { const x = r.r(0, W), s = r() * 1e6 | 0, h = r.r(230, 340); wrap(x, 200, q => pole(g, rng(s), q, f(x), h, '#6e2430', ['#a83430', '#d9702e', '#8a2434'])); } for (let i = 0; i < 24; i++) { const x = r.r(0, W), s = r() * 1e6 | 0; wrap(x, 50, q => stook(g, rng(s), q, f(x) + 6, 44, ['#8a3428', '#c8682e', '#e89a48'])); } }, .62, .6) },
      { pf: .54, y: 50, img: hill(44, 720, 40, '#481628', 960, (g, r, f) => { for (let i = 0; i < 1; i++) { const x = 1350, s = 77; wrap(x, 380, q => giant(g, rng(s), q, f(x) + 30, 570, '#431426', '#e8803a')); } for (let i = 0; i < 3; i++) { const x = 200 + i * 640, s = r() * 1e6 | 0, h = r.r(380, 520); wrap(x, 300, q => pole(g, rng(s), q, f(x), h, '#3a1024', ['#9a2430', '#c8502c', '#6e1a34'])); } for (let i = 0; i < 26; i++) { const x = r.r(0, W), s = r() * 1e6 | 0; wrap(x, 80, q => stook(g, rng(s), q, f(x) + 8, 76, ['#5a1c28', '#9a4028', '#d98238'])); } }, .42) },
    ],
    ground: ground(8, '#a85a2c', '#220a1c', ['#d99a3c', '#f0bc58', '#a85a2c', '#7a3426'], (g, r, w) => { for (let i = 0; i < 300; i++) { const x = r.r(6, w - 16), y = r.r(6, 60); ink(g, [[x, y], [x + r.r(-12, 12), y - r.r(6, 20)]], 2, r.pick(['#f0bc58', '#c87a34', '#ffdc8a']), 5); } for (let i = 0; i < 16; i++) { const x = r.r(10, w - 10), y = r.r(4, 20); for (let j = 0; j < 4; j++) dot(g, x + Math.cos(j * 1.57) * 4, y + Math.sin(j * 1.57) * 3, 4, '#c8322c'); dot(g, x, y, 2, '#2a0a1c'); } }),
    props: {
      tree: [1, 2, 3].map(s => paint(780, 900, 390, 860, g => s === 2 ? pole(g, rng(9), 60, 0, 760, '#3a1024', ['#c8322c', '#e8a03c', '#8a1c34', '#f2dcb0']) : giant(g, rng(s * 5), 0, 0, 700, '#4a1828', '#f0a048'), { k: 1.1, wet: { wob: 3, pool: .5, edge: .9 } })),
      bush: [1, 2, 3].map(s => paint(280, 220, 140, 200, g => { const r = rng(s * 4); for (const [x, q] of [[-66, 90], [50, 110], [-6, 140]]) stook(g, r, x, 6, q, ['#7a3a24', '#b87434', '#d9a24c', '#e8bc68']); for (let i = 0; i < 12; i++) { const x = r.r(-110, 110), h = r.r(30, 80); ink(g, [[x, 6], [x + 3, -h]], 1.8, '#7a5a2c', 6); for (let j = 0; j < 4; j++) dot(g, x + 3 + Math.cos(j * 1.57) * 5, -h + Math.sin(j * 1.57) * 4, 5.4, '#d8362e'); dot(g, x + 3, -h, 2.6, '#2a0a1c'); } }, { k: 1.6, wet: { wob: 2, pool: .4 } })),
      stone: [1, 2].map(s => paint(200, 330, 100, 300, g => { const r = rng(s * 9); ink(g, [[0, 10], [0, -210]], 11, '#4a1c26'); g.strokeStyle = '#c87a34'; g.lineWidth = 7; g.beginPath(); g.arc(0, -210, 56, 0, TAU); g.stroke(); for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; ink(g, [[Math.cos(a) * 52, -210 + Math.sin(a) * 52], [Math.cos(a + .2) * r.r(60, 82), -210 + Math.sin(a + .2) * r.r(60, 82)]], 3.4, r.pick(['#f3c564', '#d08a3a', '#8a4426']), 6); } for (let i = 0; i < 4; i++) ink(g, [[Math.cos(i * .785) * 52, -210 + Math.sin(i * .785) * 52], [0, -210], [-Math.cos(i * .785) * 52, -210 - Math.sin(i * .785) * 52]], 3, '#d08a3a'); for (const [x, c] of [[-10, '#c8322c'], [6, '#f2dcb0'], [18, '#c8322c']]) ink(g, [[x, -156], [x - 10, -110], [x + 6, -60]], 8, c); }, { k: 1.6 })),
    },
    fgs: [1, 2].map(s => paint(620, 460, 310, 440, g => { const r = rng(s * 23); for (let i = 0; i < 80; i++) { const x = r.r(-290, 290), h = r.r(120, 380) * (1 - Math.abs(x) / 480), b = r.r(-60, 60); ink(g, [[x, 30], [x + b * .3, -h * .6], [x + b, -h]], 5, '#1e0818', 12); if (i % 2) for (let j = 0; j < 7; j++) dot(g, x + b * (1 - j * .03) + (j % 2 ? 4 : -4), -h + j * 8, 4.6, '#1e0818', 7); } }, { k: .8, wet: { wob: 4 } })),
    mote: [1, .55, .2],
  };
}

export const REALMS = [
  { id: 'furze', name: 'The Furze', sub: 'where the thorns keep what they catch', bake: furze },
  { id: 'bells', name: 'The Drowned Bells', sub: 'where a whole parish went under, still singing', bake: bells },
  { id: 'court', name: 'The Straw Court', sub: 'where the old year sits and will not get up', bake: court },
];
// The shape of the land: smooth hills from a seed.
export function land(seed, base = 1090, amp = 74) { const r = rng(seed), a = Array.from({ length: 40 }, () => r.r(-1, 1)); return x => { const u = x / 420 + 4, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return base - amp * lerp(a[(i % 40 + 40) % 40], a[((i + 1) % 40 + 40) % 40], s) - 16 * Math.sin(x / 130 + seed); }; }

// Draws a baked realm around a camera. Same code for flight and battle.
let mo; const morning = () => mo ??= {
  sky: paint(1280, 760, 0, 0, g => { g.fillStyle = grad(g, 0, 0, 0, 760, '#6fb0cf', [.28, '#a8cdc4'], [.5, '#f0cf96'], [.7, '#f0a272'], '#d9746a'); g.fillRect(0, 0, 1280, 760); const r = rng(12); for (let i = 0; i < 26; i++) { const x = r.r(-60, 1300), y = r.r(40, 420), w = r.r(120, 340); ink(g, [[x - w, y + r.r(-10, 10)], [x, y - r.r(4, 22)], [x + w, y + r.r(-10, 10)]], r.r(10, 34), r.pick(['rgba(255,240,214,.34)', 'rgba(250,200,168,.36)', 'rgba(248,176,150,.3)'])); } }, { k: .75, wet: { wob: 16, pool: 1, thin: 0, edge: .4 } }),
  sun: paint(460, 460, 230, 230, g => { const r = rng(5); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = i % 2 ? r.r(150, 175) : r.r(185, 222); ink(g, [[Math.cos(a) * 96, Math.sin(a) * 96], [Math.cos(a + .05) * l * .8, Math.sin(a + .05) * l * .8], [Math.cos(a) * l, Math.sin(a) * l]], t => 9 * (1 - t) + .6, r.pick(['#fff0b0', '#ffd56e', '#f8a94e']), 12); } dot(g, 0, 0, 114, radial(g, -20, -26, 160, '#fffbe4', [.6, '#ffe9a6'], '#f6b95c')); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(0, 0, 100 - i * 17, i, i + 4.2); g.strokeStyle = 'rgba(232,140,60,.28)'; g.lineWidth = 3; g.stroke(); } }, { k: 1.3, wet: { wob: 4, pool: .6, edge: .9 } }),
};
export class Backdrop {
  constructor(art, o = {}) { this.a = art; this.t = 0; this.h = o.land; const r = rng(o.seed ?? 1); this.mist = Array.from({ length: 16 }, () => ({ x: r.r(0, 2600), y: r.r(300, 720), s: r.r(150, 380), v: r.r(5, 18), z: r.i(0, 3), a: r.r(.12, .3) })); this.motes = Array.from({ length: 46 }, () => ({ x: r.r(0, 1400), y: r.r(0, 800), z: r.r(.4, 1.5), p: r.r(0, 9), v: r.r(6, 22) })); this.fg = o.fg ?? []; this.midY = o.midY ?? 560; }
  // l,t = camera's top-left in world units
  back(g, l, t, dt, X = l, Y = t) {
    this.t += dt; const a = this.a, T = this.t, dy = t + 360 - this.midY;
    g.save(); g.t(X, Y); g.spr(a.sky, -((l * .02) % 320 + 320) % 320 * 1, -120 - dy * .05, { s: 1.0 });
    const m = a.moon; if (m) { const mx = m.x * 1280 - l * .012 % 200, my = m.y * 720 - dy * .05; g.glow(mx, my, m.r * 5.2, m.glow, .2 + .02 * Math.sin(T * .7)); g.glow(mx, my, m.r * 2.1, m.glow, .26); g.spr(m.img, mx, my, { s: m.r / 116 }); m.over?.(g, mx, my, T); if (this.dawn > 0) { // morning, at last
      const k = this.dawn, A = morning(); g.spr(A.sky, 0, 0, { a: Math.min(1, k * 1.15) }); g.glow(mx, my, m.r * 5, [1, .8, .45], k * .22); g.spr(A.sun, mx, my, { s: (.7 + .42 * k) * (1 + .012 * Math.sin(T * 1.4)), r: T * .02, a: Math.min(1, k * 1.4) }); g.glow(mx, my, m.r * 1.6, [1, .9, .6], k * .16); } }
    a.layers.forEach((L, i) => {
      const x0 = -(((l * L.pf + (L.v ?? 0) * T) % W) + W) % W, y = L.y - dy * L.pf; for (let x = x0; x < 1280; x += W) g.spr(L.img, x, y + (L.sway ? Math.sin(T * .5 + i) * L.sway : 0), L.o ?? {});
      for (const q of this.mist) if (q.z === i) { const x = ((q.x + q.v * T - l * L.pf) % 2600 + 2600) % 2600 - 660; g.spr(softM(), x, q.y - dy * L.pf + i * 40, { s: q.s / 32, sy: q.s / 120, tint: hexF(a.fog), a: q.a }); }
    });
    g.restore();
  }
  ground(g, l) { // follow the hills with the painted ground
    const p = this.a.ground, v = [], ix = [], S = 32; let n = 0; for (let x = Math.floor(l / S) * S - S; x <= l + 1280 + S * 2; x += S, n++) { const y = this.h(x), u = x / p.w; v.push(x, y - p.py, u, 0, x, y - p.py + p.h, u, 1); if (n) ix.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2); } g.mesh(p, v, ix, { repeat: true });
  }
  front(g, l, t, X = l, Y = t) {
    const a = this.a, T = this.t, c = a.mote; g.save(); g.t(X, Y);
    for (const m of this.motes) { const x = ((m.x + Math.sin(T * .4 + m.p) * 40 + m.v * T - l * m.z) % 1400 + 1400) % 1400 - 60, y = ((m.y - m.v * T * (a.moteFall ? -1.4 : .6) - t * m.z + Math.cos(T * .6 + m.p) * 16) % 800 + 800) % 800 - 40; g.glow(x, y, 5 + m.z * 5, c, .28 + .3 * Math.sin(T * 1.6 + m.p * 3)); g.glow(x, y, 1.6 + m.z * 1.4, [1, 1, .9], .7); }
    for (const f of this.fg) { const x = (f.x - l) * 1.45 - l * 0, yy = 740 - (t + 360 - this.midY) * .35; if (x > -500 && x < 1780) g.spr(a.fgs[f.i % a.fgs.length], x, yy + f.dy, { s: f.s, sy: 1.1, r: Math.sin(T * .6 + f.x) * .012 }); }
    g.restore();
  }
}
let sm; const softM = () => sm ??= paint(64, 64, 32, 32, g => { g.fillStyle = radial(g, 0, 0, 32, 'rgba(255,255,255,.9)', [.5, 'rgba(255,255,255,.35)'], 'rgba(255,255,255,0)'); g.fillRect(-32, -32, 64, 64); }, { k: 2, wet: false });
const hc = {}; export const hexF = h => hc[h] ??= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).concat(1);
