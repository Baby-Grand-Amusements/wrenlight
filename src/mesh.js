// One Excalibur renderer that draws every picture in the game as a deformable textured mesh, so
// hair, cloth, ribbons, ground and still pictures share a batch and keep their painted order.
import * as ex from 'excalibur';
import { TAU, clamp, paint, radial } from './paint.js';

const VS = `#version 300 es
in vec2 a_pos; in vec2 a_uv; in vec4 a_col; in vec4 a_mix; in float a_add; uniform mat4 u_matrix;
out vec2 v_uv; out vec4 v_col; out vec4 v_mix; out float v_add;
void main(){ gl_Position=u_matrix*vec4(a_pos,0.,1.); v_uv=a_uv; v_col=a_col; v_mix=a_mix; v_add=a_add; }`;
const FS = `#version 300 es
precision mediump float; in vec2 v_uv; in vec4 v_col; in vec4 v_mix; in float v_add; uniform sampler2D u_tex; out vec4 o;
void main(){ vec4 t=texture(u_tex,v_uv); t.rgb=mix(t.rgb*v_col.rgb,v_mix.rgb*t.a,v_mix.a); t*=v_col.a; o=vec4(t.rgb,t.a*(1.-v_add)); }`;
const F = 13, MAXV = 24000, MAXI = 72000;
export class MeshRenderer {
  type = 'wl.mesh'; priority = 0; nv = 0; ni = 0; tex = null; calls = 0;
  initialize(gl, ctx) {
    this.gl = gl; this.ctx = ctx; this.shader = new ex.Shader({ graphicsContext: ctx, vertexSource: VS, fragmentSource: FS, name: 'wl.mesh' }); this.shader.compile(); this.shader.use(); this.shader.setUniformMatrix('u_matrix', ctx.ortho);
    this.v = new Float32Array(MAXV * F); this.i = new Uint16Array(MAXI);
    this.cmd = []; this.turn = 0; this.uTex = gl.getUniformLocation(this.shader.program, 'u_tex');
    this.sets = [0, 1, 2].map(() => { // three buffers in turn, so an upload never lands on one the GPU is still reading
      const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, this.v.byteLength, gl.STREAM_DRAW);
      let off = 0; for (const [n, s] of [['a_pos', 2], ['a_uv', 2], ['a_col', 4], ['a_mix', 4], ['a_add', 1]]) { const l = gl.getAttribLocation(this.shader.program, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, F * 4, off); off += s * 4; }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.i.byteLength, gl.STREAM_DRAW); gl.bindVertexArray(null); return { vao, vb, ib };
    });
  }
  get hasPendingDraws() { return this.ni > 0; }
  // verts: flat [x,y,u,v,...]; idx: triangle list
  draw(img, verts, idx, c, m, add, repeat) {
    const T = this.ctx.textureLoader, tex = T.load(img, repeat ? { wrapping: { x: ex.ImageWrapping.Repeat, y: ex.ImageWrapping.Clamp } } : undefined), n = verts.length / 4;
    if (this.nv + n > MAXV || this.ni + idx.length > MAXI) this.flush();
    if (tex !== this.tex || !this.cmd.length) { this.tex = tex; this.cmd.push([tex, this.ni]); }
    const t = this.ctx.getTransform().data, o = this.ctx.opacity, v = this.v, base = this.nv; let p = base * F;
    for (let i = 0; i < n; i++) { const x = verts[i * 4], y = verts[i * 4 + 1]; v[p++] = t[0] * x + t[2] * y + t[4]; v[p++] = t[1] * x + t[3] * y + t[5]; v[p++] = verts[i * 4 + 2]; v[p++] = verts[i * 4 + 3]; v[p++] = c[0]; v[p++] = c[1]; v[p++] = c[2]; v[p++] = c[3] * o; v[p++] = m[0]; v[p++] = m[1]; v[p++] = m[2]; v[p++] = m[3]; v[p++] = add; }
    for (let i = 0; i < idx.length; i++) this.i[this.ni++] = idx[i] + base; this.nv += n;
  }
  flush() {
    if (!this.ni) return; const gl = this.gl; this.shader.use(); this.shader.setUniformMatrix('u_matrix', this.ctx.ortho);
    const q = this.sets[this.turn = (this.turn + 1) % 3]; gl.bindVertexArray(q.vao); gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.v, 0, this.nv * F); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, this.i, 0, this.ni);
    gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.uTex, 0);
    this.cmd.forEach(([tex, from], i) => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawElements(gl.TRIANGLES, (this.cmd[i + 1]?.[1] ?? this.ni) - from, gl.UNSIGNED_SHORT, from * 2); });
    gl.bindVertexArray(null); this.calls += this.cmd.length; this.cmd.length = 0; this.nv = this.ni = 0; this.tex = null;
  }
  dispose() {}
}

const QUAD = [0, 1, 2, 1, 3, 2], WHITE = [1, 1, 1, 1], NONE = [0, 0, 0, 0];
let soft, spark;
export const softTex = () => soft ??= paint(128, 128, 64, 64, g => { g.fillStyle = radial(g, 0, 0, 64, 'rgba(255,255,255,1)', [.18, 'rgba(255,255,255,.62)'], [.45, 'rgba(255,255,255,.2)'], [.75, 'rgba(255,255,255,.045)'], 'rgba(255,255,255,0)'); g.fillRect(-64, -64, 128, 128); }, { k: 1, wet: false });
export const sparkTex = () => spark ??= paint(64, 64, 32, 32, g => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? 5 : 30; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }, { k: 2, wet: false });

// The hand that holds the brush: a small matrix stack over the mesh renderer, in world space.
export class G {
  m = [1, 0, 0, 1, 0, 0]; st = []; tint = WHITE; mix = NONE;
  begin(ctx) { this.ctx = ctx; this.m = [1, 0, 0, 1, 0, 0]; this.st.length = 0; this.tint = WHITE; this.mix = NONE; return this; }
  save() { this.st.push([this.m, this.tint, this.mix]); this.m = [...this.m]; return this; }
  restore() { [this.m, this.tint, this.mix] = this.st.pop(); return this; }
  t(x, y) { const m = this.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; return this; }
  r(a) { const [p, q, r, s] = this.m, c = Math.cos(a), n = Math.sin(a), m = this.m; m[0] = p * c + r * n; m[1] = q * c + s * n; m[2] = r * c - p * n; m[3] = s * c - q * n; return this; }
  s(x, y = x) { const m = this.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; return this; }
  pt(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  scaleOf() { return Math.hypot(this.m[0], this.m[1]); }
  // still picture, pivoted on its painted origin
  spr(p, x = 0, y = 0, o = {}) {
    this.save(); this.t(x, y); if (o.r) this.r(o.r); if (o.s || o.sy) this.s(o.s ?? 1, o.sy ?? o.s ?? 1);
    const a = this.pt(-p.px, -p.py), b = this.pt(p.w - p.px, -p.py), c = this.pt(-p.px, p.h - p.py), d = this.pt(p.w - p.px, p.h - p.py);
    this.ctx.draw('wl.mesh', p.c, [a[0], a[1], 0, 0, b[0], b[1], 1, 0, c[0], c[1], 0, 1, d[0], d[1], 1, 1], QUAD, this.ct(o), o.mix ?? this.mix, o.add ?? 0); this.restore();
  }
  ct(o) { const t = this.tint, c = o.tint ?? WHITE, a = o.a ?? 1; return [t[0] * c[0], t[1] * c[1], t[2] * c[2], t[3] * (c[3] ?? 1) * a]; }
  glow(x, y, r, c, a = 1, add = 1) { this.spr(softTex(), x, y, { s: r / 64, tint: c, a, add, mix: NONE }); }
  star(x, y, r, c, a = 1, rot = 0) { this.spr(sparkTex(), x, y, { s: r / 30, r: rot, tint: c, a, add: 1, mix: NONE }); }
  // A picture bent along a line of WORLD points. The picture's x runs along the line.
  ribbon(p, pts, w, o = {}) {
    const n = pts.length, v = [], ix = [], ws = this.scaleOf();
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), h = (typeof w === 'function' ? w(t) : w) * ws / 2 * (o.flip ? -1 : 1), u = o.u0 != null ? o.u0 + t * o.uw : t; v.push(pts[i][0] + dy / l * h, pts[i][1] - dx / l * h, u, 0, pts[i][0] - dy / l * h, pts[i][1] + dx / l * h, u, 1); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
    this.ctx.draw('wl.mesh', p.c, v, ix, this.ct(o), o.mix ?? this.mix, o.add ?? 0, o.repeat);
  }
  mesh(p, v, ix, o = {}) { this.ctx.draw('wl.mesh', p.c, v, ix, this.ct(o), o.mix ?? this.mix, o.add ?? 0, o.repeat); }
}

export const smooth = (p, k = 2) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < k; j++) { const f = j / k; o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3))); } } o.push(p.at(-1)); return o; };

// A rope that hangs, streams and swings. Lives in world space so it trails behind whatever moves.
let clock = 0; export const tick = dt => { clock += dt; };
export const now = () => clock;
export class Chain {
  constructor(n, len, o = {}) { this.n = n; this.len = len; this.o = { grav: 260, drag: .965, stiff: .12, wind: 60, ...o }; this.p = null; this.ph = Math.random() * 20; }
  // anchor in world, dir = preferred angle it leaves the anchor, sc = current draw scale
  // Slow frames are cut into 60ths of a second, so cloth moves the same on any machine.
  step(dt, x, y, dir, sc = 1) {
    const n = clamp(Math.ceil(dt * 60 - .2), 1, 4), a = this.p?.[0], far = !a || Math.hypot(a[0] - x, a[1] - y) > 260, x0 = far ? x : a[0], y0 = far ? y : a[1];
    for (let i = 1; i <= n; i++) this.move(dt / n, x0 + (x - x0) * i / n, y0 + (y - y0) * i / n, dir, sc);
    return smooth(this.p, 2);
  }
  move(dt, x, y, dir, sc) {
    const L = this.len * sc, o = this.o;
    if (!this.p || Math.hypot(this.p[0][0] - x, this.p[0][1] - y) > 260) { this.p = []; this.q = []; for (let i = 0; i < this.n; i++) { const a = dir; this.p.push([x + Math.cos(a) * L * i, y + Math.sin(a) * L * i]); this.q.push([...this.p[i]]); } }
    const p = this.p, q = this.q, d = clamp(dt, .004, .033), f = d * 60; p[0][0] = x; p[0][1] = y;
    for (let i = 1; i < this.n; i++) {
      const t = i / (this.n - 1), dr = o.drag ** f; let vx = (p[i][0] - q[i][0]) * dr, vy = (p[i][1] - q[i][1]) * dr; const sp = Math.hypot(vx, vy); if (sp > 26 * sc) { vx *= 26 * sc / sp; vy *= 26 * sc / sp; } q[i][0] = p[i][0]; q[i][1] = p[i][1];
      const w = Math.sin(clock * 1.7 + this.ph + i * .55) + .5 * Math.sin(clock * 3.1 + this.ph * 2 + i * .9);
      p[i][0] += vx + (Math.cos(dir + Math.PI / 2) * w * o.wind + (o.blow ?? 0)) * sc * d * d; p[i][1] += vy + (o.grav + Math.sin(dir + Math.PI / 2) * w * o.wind) * sc * d * d;
      const s = o.stiff * (1 - t * .8) * f, tx = p[i - 1][0] + Math.cos(dir) * L, ty = p[i - 1][1] + Math.sin(dir) * L; p[i][0] += (tx - p[i][0]) * s; p[i][1] += (ty - p[i][1]) * s;
    }
    for (let k = 0; k < 4; k++) for (let i = 1; i < this.n; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || .01, e = (l - L) / l; if (i === 1) { b[0] -= dx * e; b[1] -= dy * e; } else { a[0] += dx * e * .5; a[1] += dy * e * .5; b[0] -= dx * e * .5; b[1] -= dy * e * .5; } }
  }
}
