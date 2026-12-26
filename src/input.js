// Pointer in stage coordinates, and a thin layer over the engine's keyboard.
import * as ex from 'excalibur';
export const ptr = { x: 640, y: 300, down: false, moved: false, touch: false };
let kb = null; export const setKeys = k => { kb = k; };
const MAP = { Space: ex.Keys.Space, Tab: ex.Keys.Tab };
export const keys = { down: k => !!kb?.isHeld(MAP[k] ?? k), hit: k => !!kb?.wasPressed(MAP[k] ?? k) };
export function listen(stage) {
  const at = e => { const r = stage.getBoundingClientRect(); ptr.x = (e.clientX - r.left) / r.width * 1280; ptr.y = (e.clientY - r.top) / r.height * 720; ptr.touch = e.pointerType === 'touch'; };
  addEventListener('pointermove', e => { const x = ptr.x, y = ptr.y; at(e); if (Math.hypot(ptr.x - x, ptr.y - y) > 1) ptr.moved = true; }); addEventListener('pointerdown', e => { at(e); ptr.moved = true; if (!e.target.closest?.('button')) ptr.down = true; }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { ptr.down = false; }); addEventListener('contextmenu', e => e.preventDefault());
}
