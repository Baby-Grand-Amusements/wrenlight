// Engine setup shared by the game and the art studio.
import * as ex from 'excalibur';
import { G, MeshRenderer, tick } from './mesh.js';
import { Wash } from './post.js';
export const VW = 1280, VH = 720;
export function makeEngine(host) {
  const canvas = document.createElement('canvas'); host.append(canvas); const dpr = devicePixelRatio || 1, pr = Math.max(1, Math.min(1.75, Math.min(innerWidth / VW, innerHeight / VH) * dpr));
  ex.Logger.getInstance().defaultLevel = ex.LogLevel.Error;
  const game = new ex.Engine({ canvasElement: canvas, resolution: { width: VW, height: VH }, viewport: { width: VW, height: VH }, displayMode: ex.DisplayMode.Fixed, pixelRatio: pr, antialiasing: true, useDrawSorting: false, garbageCollection: false, suppressPlayButton: true, suppressConsoleBootMessage: true, backgroundColor: ex.Color.fromHex('#0b0d1c'), physics: { solver: ex.SolverStrategy.Arcade, gravity: ex.vec(0, 0) }, configurePerformanceCanvas2DFallback: { allow: false }, scrollPreventionMode: ex.ScrollPreventionMode.Canvas, maxFps: 60, scenes: {} });
  const ctx = game.graphicsContext; ctx.register(new MeshRenderer());
  ctx.addPostProcessor(new ex.ShaderPipelinePostProcessor({ passes: new ex.BloomEffect({ graphicsContext: ctx, threshold: .86, intensity: .3, levels: 5 }) }));
  const wash = new Wash(); ctx.addPostProcessor(wash); game.on('preupdate', e => tick((e.elapsed ?? 16) / 1000));
  return { game, wash, canvas };
}
// An actor whose picture is painted by a function each frame, in world space, at a given depth.
export function painter(z, fn) {
  const a = new ex.Actor({ pos: ex.vec(0, 0), z, width: 1, height: 1, collisionType: ex.CollisionType.PreventCollision, anchor: ex.Vector.Zero }), g = new G(); let last = 0;
  a.graphics.forceOnScreen = true; a.on('preupdate', e => { last = Math.min(.05, (e.elapsed ?? 16) / 1000); }); a.graphics.onPostDraw = ctx => { fn(g.begin(ctx), last); last = 0; }; return a;
}
