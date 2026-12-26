// The last wash over every frame: light, colour, paper, and the ink that bleeds in between scenes.
import * as ex from 'excalibur';
import { canvas, rng } from './paint.js';

const FRAG = ex.glsl`
#pragma excalibur premultiply(off)
precision highp float;
uniform sampler2D u_image; uniform sampler2D u_paper; uniform vec2 u_resolution; uniform float u_t;
uniform vec4 u_l0,u_l1,u_l2,u_l3; uniform vec4 u_c0,u_c1,u_c2,u_c3;
uniform vec4 u_amb; uniform vec4 u_grade; uniform vec4 u_ink; uniform float u_bleed; uniform float u_hurt;
in vec2 v_uv; out vec4 fragColor;
vec3 lamp(vec4 l,vec4 c,vec2 p){ float d=length(p-l.xy)/max(l.z,1.); float f=exp(-d*d*2.2); return c.rgb*c.a*f*l.w; }
void main(){
  vec2 asp=vec2(1280.,720.); vec2 p=vec2(v_uv.x,1.-v_uv.y)*asp;
  vec4 pa=texture(u_paper,p/512.), pb=texture(u_paper,p/1400.+.37);
  vec2 uv=v_uv+(pb.gb-.5)*vec2(2.6)/asp;
  vec2 e=vec2(1.7)/asp;
  vec3 c=texture(u_image,uv).rgb;
  vec3 n=(texture(u_image,uv+vec2(e.x,0.)).rgb+texture(u_image,uv-vec2(e.x,0.)).rgb+texture(u_image,uv+vec2(0.,e.y)).rgb+texture(u_image,uv-vec2(0.,e.y)).rgb)*.25;
  vec3 L=vec3(.3,.59,.11); float dl=dot(n-c,L);
  c*=1.-clamp(dl*1.9,-.06,.26);
  vec3 li=lamp(u_l0,u_c0,p)+lamp(u_l1,u_c1,p)+lamp(u_l2,u_c2,p)+lamp(u_l3,u_c3,p);
  c=c*(u_amb.rgb+li)+li*.035;
  float g=dot(c,L); c=mix(vec3(g),c,u_grade.w); c=mix(c,c*u_grade.rgb*1.6,.35);
  c=pow(max(c,vec3(0.)),vec3(1.+(pa.r-.5)*.24+(pb.r-.5)*.22));
  c+=(pa.r-.5)*.014; c=c/(1.+max(c-.82,vec3(0.))*.9);
  vec2 q=v_uv*2.-1.; float v=dot(q*vec2(.82,.92),q*vec2(.82,.92))+(pb.r-.5)*.5; v=smoothstep(.62,1.75,v);
  c=mix(c,c*u_ink.rgb*1.3+u_ink.rgb*.1,v*.82);
  c=mix(c,vec3(.55,.05,.08),u_hurt*smoothstep(.2,1.5,dot(q,q)+(pb.g-.5)*.6)*.7);
  if(u_bleed>0.){ float s=pb.r*.55+pb.g*.25+pa.g*.12+ (length(q)*.16); float th=u_bleed*1.25-.1; float k=smoothstep(th-.0,th-.09,s); float rim=smoothstep(.1,.0,abs(s-th-.02)); c=mix(c*(1.-rim*.55),u_ink.rgb*(.92+pa.r*.16),k); }
  fragColor=vec4(c,1.);
}`;

function paperTexture() { // tiling noise in three channels
  const S = 512, c = canvas(S, S), g = c.getContext('2d'), d = g.createImageData(S, S), r = rng(11), ch = [];
  for (let q = 0; q < 3; q++) { const o = new Float32Array(S * S); let tot = 0; for (const [n, a] of q ? [[4, 1], [8, .6], [16, .35], [40, .16], [96, .1]] : [[5, .5], [24, .35], [90, .5], [230, .7], [512, .55]]) { const L = Float32Array.from({ length: n * n }, r); tot += a; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const fx = x / S * n, fy = y / S * n, i = fx | 0, j = fy | 0; let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const i1 = (i + 1) % n, j1 = (j + 1) % n; o[y * S + x] += a * ((L[j * n + i] * (1 - u) + L[j * n + i1] * u) * (1 - v) + (L[j1 * n + i] * (1 - u) + L[j1 * n + i1] * u) * v); } }
    let lo = 1e9, hi = -1e9; for (const v of o) { lo = Math.min(lo, v); hi = Math.max(hi, v); } ch.push(o.map(v => (v - lo) / (hi - lo))); }
  for (let i = 0; i < S * S; i++) { for (let q = 0; q < 3; q++) d.data[i * 4 + q] = ch[q][i] * 255; d.data[i * 4 + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
}

export class Wash {
  lights = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, r: 1, p: 0, c: [1, 1, 1], a: 0 })); amb = [1, 1, 1]; grade = [1, 1, 1, 1]; ink = [.05, .05, .1]; bleed = 0; hurt = 0; t = 0; loc = {};
  initialize(ctx) { this.pass = new ex.ShaderPass({ graphicsContext: ctx, name: 'wash', fragmentSource: FRAG }); this.paper = ctx.textureLoader.load(paperTexture(), { wrapping: ex.ImageWrapping.Repeat }); }
  onUpdate(ms) { this.t += ms / 1000; }
  process(source, destination) {
    const v4 = a => new Float32Array(a), u = { u_t: this.t, u_amb: v4([...this.amb, 1]), u_grade: v4(this.grade), u_ink: v4([...this.ink, 1]), u_bleed: this.bleed, u_hurt: this.hurt };
    const S = this.pass.getShader(), gl = S._gl; S.use();
    const set = (n, a) => { const l = this.loc[n] ??= gl.getUniformLocation(S.program, n); if (l == null) return; Array.isArray(a) || a.length ? gl.uniform4fv(l, a) : gl.uniform1f(l, a); };
    for (const n in u) set(n, u[n]); this.lights.forEach((l, i) => { set('u_l' + i, [l.x, l.y, l.r, l.p]); set('u_c' + i, [...l.c, l.a]); });
    this.pass.draw({ sources: { u_image: source, u_paper: this.paper }, destination });
  }
}
