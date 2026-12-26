// Paper-doll puppets. Each one is a handful of painted pieces hung on joints, plus ropes for
// anything that should flow. Nothing here is a frame-by-frame drawing.
import { clamp, lerp } from './paint.js';
import { now } from './mesh.js';

export class Puppet {
  x = 0; y = 0; scale = 1; face = 1; vx = 0; vy = 0; t = Math.random() * 9;
  flash = 0; flashCol = [1, 1, 1]; alpha = 1; hit = 0; wind = 0; strike = 0; gone = 0; dim = 0; frozen = 0; bob = 6; height = 120; ox = 0; oy = 0; spin = 0;
  hurt(p = 1) { this.hit = p; this.flash = 1; }
  step(dt) {
    this.t += dt; const k = (v, r) => v * Math.exp(-dt * r);
    this.flash = k(this.flash, 9); this.hit = k(this.hit, 5); this.strike = k(this.strike, 4.5); this.update?.(dt);
  }
  draw(g, dt) {
    if (this.alpha <= 0) return;
    const sh = this.hit * 7 * Math.sin(now() * 70);
    g.save(); g.t(this.x + this.ox + sh - this.hit * 14 * this.face, this.y + this.oy + Math.sin(this.t * 1.9) * this.bob); if (this.spin) g.r(this.spin); g.s(this.scale * this.face, this.scale);
    g.tint = [lerp(1, .62, this.dim), lerp(1, .66, this.dim), lerp(1, .82, this.dim), this.alpha];
    g.mix = this.flash > .02 ? [...this.flashCol, clamp(this.flash) * .85] : this.frozen > 0 ? [.62, .85, 1, .38 * clamp(this.frozen)] : [0, 0, 0, 0];
    this.paint(g, dt); g.restore();
  }
}
// eased pose blending: every number in the target pose is chased with its own critically damped spring
export class Pose {
  constructor(p) { this.v = { ...p }; this.to = { ...p }; this.sp = {}; for (const k in p) this.sp[k] = 0; }
  set(p) { Object.assign(this.to, p); }
  step(dt, k = 14) { const c = Math.ceil(Math.min(dt, .066) * 60 - .2) || 1, d = Math.min(dt, .066) / c; for (let i = 0; i < c; i++) for (const n in this.v) { const a = (this.to[n] - this.v[n]) * k * k - this.sp[n] * 2 * k * .72; this.sp[n] += a * d; this.v[n] += this.sp[n] * d; } }
}
