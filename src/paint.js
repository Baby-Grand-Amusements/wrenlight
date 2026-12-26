// The paint box. Everything you see is drawn here as flat shapes, then run once through a
// "wet" shader that adds what real watercolour does: wandering edges, pigment pooling at the
// rim, uneven density, and grain where colour settles into the paper.

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (lo, hi) => lo + (hi - lo) * f();
  f.i = (lo, hi) => Math.floor(f.r(lo, hi + 1));
  f.pick = a => a[Math.floor(f() * a.length)];
  f.shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}

export const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
export const ease = t => t * t * (3 - 2 * t), out3 = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const rgba = (h, a = 1) => { const c = Array.isArray(h) ? h : hex(h); return `rgba(${c.map(v => Math.round(v)).join(',')},${a})`; };
export const mix = (a, b, t) => { a = Array.isArray(a) ? a : hex(a); b = Array.isArray(b) ? b : hex(b); return '#' + a.map((v, i) => Math.round(clamp(lerp(v, b[i], t), 0, 255)).toString(16).padStart(2, '0')).join(''); };
export const col = (h, a = 1) => [...hex(h).map(v => v / 255), a];

// ---- the wet shader ----
const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; uv.y=1.-uv.y; gl_Position=vec4(p,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D t; uniform vec2 res; uniform float k,seed,wob,edge,gran,pool,thin;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s/.9375; }
void main(){
  vec2 px=uv*res/k, s=px+seed*37.7;
  vec2 w=vec2(fbm(s*.03),fbm(s*.03+40.))-.5; w+=(vec2(n(s*.22),n(s*.22+9.))-.5)*.35;
  vec2 q=uv+w*wob*k/res;
  vec4 c=texture(t,q); if(c.a<.004){ o=vec4(0); return; }
  vec4 av=vec4(0); float tot=0.;
  for(int i=0;i<14;i++){ float a=float(i)*2.399,r=sqrt((float(i)+.5)/14.)*4.2*k; vec4 e=texture(t,q+vec2(cos(a),sin(a))*r/res); av+=e; tot+=1.; }
  av/=tot;
  vec3 rgb=c.rgb/c.a; vec3 L=vec3(.3,.59,.11);
  float rim=clamp((c.a-av.a)*2.2,0.,1.);
  float inner=clamp((dot(av.rgb/max(av.a,.01),L)-dot(rgb,L))*2.6,0.,1.);
  float d=fbm(s*.016+w*1.5)*.65+fbm(s*.07)*.35;
  float bloom=smoothstep(.035,.0,abs(fbm(s*.011+5.)-.52))*smoothstep(.3,.7,n(s*.02));
  float paper=n(s*.9)*.55+n(s*2.1)*.45;
  float dens=1.+(d-.5)*pool*2.4+rim*edge+inner*edge*.8+bloom*pool*.35+(paper-.5)*gran;
  rgb=pow(max(rgb,vec3(.004)),vec3(max(dens,.25)));
  float a=c.a*mix(1.,clamp(.35+d*1.15,0.,1.),thin);
  o=vec4(rgb*a,a);
}`;
let W = null;
function wetGL() {
  if (W) return W;
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = {}; for (const n of ['res', 'k', 'seed', 'wob', 'edge', 'gran', 'pool', 'thin']) u[n] = gl.getUniformLocation(p, n);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  return W = { cv, gl, u };
}
let seedN = 1;
export function wet(src, k = 1, o = {}) {
  const { cv, gl, u } = wetGL(), w = src.width, h = src.height;
  cv.width = w; cv.height = h; gl.viewport(0, 0, w, h);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.uniform2f(u.res, w, h); gl.uniform1f(u.k, k); gl.uniform1f(u.seed, o.seed ?? (seedN = (seedN * 7 + 3) % 97));
  gl.uniform1f(u.wob, o.wob ?? 5); gl.uniform1f(u.edge, o.edge ?? .9); gl.uniform1f(u.gran, o.gran ?? .35); gl.uniform1f(u.pool, o.pool ?? .55); gl.uniform1f(u.thin, o.thin ?? 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const c = src.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.globalAlpha = 1; c.filter = 'none'; c.drawImage(cv, 0, 0); c.restore();
  return src;
}

// Paint a piece. (px,py) is where the origin sits inside the w×h piece; k is pixels per unit.
export function paint(w, h, px, py, fn, o = {}) {
  const k = o.k ?? 2, c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, px * k, py * k); g.lineCap = g.lineJoin = 'round';
  fn(g); if (o.wet !== false) wet(c, k, o.wet || {});
  if (o.after) { g.setTransform(k, 0, 0, k, px * k, py * k); o.after(g); }
  return { c, w, h, px, py };
}

// ---- strokes ----
// Smooth curve through points ([x,y] pairs). closed joins the ends.
export function curve(g, pts, closed) {
  const n = pts.length, P = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (closed) g.closePath();
}
export function shape(g, pts, fill, line, lw = 1) { curve(g, pts, true); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
export const grad = (g, x0, y0, x1, y1, ...stops) => { const r = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => Array.isArray(s) ? r.addColorStop(s[0], s[1]) : r.addColorStop(i / (stops.length - 1), s)); return r; };
export const radial = (g, x, y, r, ...stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach((s, i) => Array.isArray(s) ? q.addColorStop(s[0], s[1]) : q.addColorStop(i / (stops.length - 1), s)); return q; };
export function sample(pts, m) { // evenly-ish spaced points on the smooth curve
  const o = [], n = pts.length;
  for (let j = 0; j <= m; j++) { const t = j / m * (n - 1), i = Math.min(n - 2, Math.floor(t)), f = t - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)];
    o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3))); }
  return o;
}
// A pen line that swells and tapers. w can be a number or t => width.
export function ink(g, pts, w = 1.5, color = '#1b1a2b', m = pts.length * 6) {
  const p = sample(pts, m), f = typeof w === 'function' ? w : t => w * Math.sin(Math.PI * clamp(t * .92 + .06)) ** .6, L = [], R = [];
  for (let i = 0; i <= m; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(m, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = f(i / m) / 2; L.push([p[i][0] - dy / l * h, p[i][1] + dx / l * h]); R.push([p[i][0] + dy / l * h, p[i][1] - dx / l * h]); }
  g.fillStyle = color; g.beginPath(); L.concat(R.reverse()).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill();
}
export function dot(g, x, y, r, fill, ry = r, rot = 0) { g.beginPath(); g.ellipse(x, y, r, ry, rot, 0, TAU); g.fillStyle = fill; g.fill(); }
export function clip(g, pts, fn) { g.save(); curve(g, pts, true); g.clip(); fn(); g.restore(); }
export function feather(g, x, y, len, wid, ang, c1, c2, line) {
  g.save(); g.translate(x, y); g.rotate(ang);
  shape(g, [[0, 0], [len * .3, -wid * .5], [len * .75, -wid * .42], [len, 0], [len * .72, wid * .45], [len * .28, wid * .42]], grad(g, 0, 0, len, 0, c1, c2));
  if (line) { ink(g, [[-len * .06, 0], [len * .5, -wid * .04], [len * .95, 0]], wid * .09, line); g.strokeStyle = line; g.lineWidth = wid * .035; g.globalAlpha *= .5; for (let i = 1; i < 7; i++) { const u = i / 7.5 * len; g.beginPath(); g.moveTo(u, 0); g.lineTo(u + len * .1, -wid * .36); g.moveTo(u, 0); g.lineTo(u + len * .1, wid * .36); g.stroke(); } }
  g.restore();
}

// A Rackham sort of tree: heavy roots, wandering limbs, fingers that curl.
export function tree(g, r, x, y, h, w, dark, light, o = {}) {
  const lines = [];
  const limb = (x, y, a, len, w, d) => {
    const pts = [[x, y]], n = 5; let aa = a, bend = r.r(-.28, .28) * (d ? 1.25 : .55);
    for (let i = 0; i < n; i++) { aa += bend + r.r(-.16, .16); if (d < 4) aa = lerp(aa, -Math.PI / 2 + (aa + Math.PI / 2) * .96, .25); x += Math.cos(aa) * len / n; y += Math.sin(aa) * len / n; pts.push([x, y]); }
    const w1 = w * (d > 3 ? .1 : .5); lines.push([pts, w, w1, d]);
    if (d >= (o.depth ?? 5) || w < .9) { if (r() < (o.curl ?? .55)) { const c = [[x, y]], s = r() < .5 ? -1 : 1; let rr = len * .22, q = aa; for (let i = 0; i < 9; i++) { q += s * .62; x += Math.cos(q) * rr; y += Math.sin(q) * rr; rr *= .84; c.push([x, y]); } lines.push([c, w1 * 1.2, .4, d]); } return; }
    const k = o.fork && d < 4 ? (d === 0 ? o.fork + 1 : o.fork) : d === 0 ? r.i(2, 3) : d > 2 ? r.i(1, 2) + 1 : 2;
    for (let i = 0; i < k; i++) { const at = i === 0 ? pts[n] : pts[d === 0 ? r.i(3, n) : r.i(2, n)]; limb(at[0], at[1], aa + (i - (k - 1) / 2) * r.r(.45, .95) + r.r(-.2, .2) + (o.lean ?? 0) * .2, len * r.r(.6, .84), w1 * r.r(.8, 1.15), d + 1); }
  };
  limb(x, y, -Math.PI / 2 + (o.lean ?? 0), h * .42, w, 0);
  for (let i = -3; i <= 3; i++) lines.push([[[x + i * w * .1, y - h * .1], [x + i * w * .22, y - h * .02], [x + i * w * .5, y + h * .015], [x + i * w * .85, y + h * .05]], w * .42, .6, 0]);
  for (const [p, a, b] of lines) { ink(g, p, t => lerp(a, b, t), dark, 26); dot(g, ...p[0], a * .5, dark); dot(g, ...p.at(-1), b * .5, dark); }
  for (const [p, a, b, d] of lines) if (a > (o.lit ?? 7)) { ink(g, p.map(([x, y]) => [x + a * .26, y - a * .06]), t => lerp(a, b, t) * .3, rgba(light, .38), 22); ink(g, p.map(([x, y]) => [x + a * .33, y - a * .06]), t => lerp(a, b, t) * .1, rgba(light, .75), 22); if (d < 2) for (let i = 0; i < 6; i++) { const s = r.r(-.36, .2); ink(g, p.map(([x, y], j) => [x + a * s + Math.sin(j * 2 + i) * a * .05, y]), t => a * .03 * Math.sin(t * 9 + i) ** 2 + .1, rgba(light, .5), 30); } }
  return lines;
}
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
