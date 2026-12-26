// A small chamber group, written in code: harp, flute, strings, bells, a drum, and a stone room to play in.
import { meta } from './run.js';
let ac, master, room, dry, song = null, timer = null, hum = null;
const N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = s => { const m = /^([a-g])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }, hz = m => 440 * 2 ** ((m - 69) / 12);
const CH = { '': [0, 4, 7], m: [0, 3, 7], sus: [0, 5, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
const chord = s => { const m = /^([A-G])([#b]?)(.*)$/.exec(s); return { root: midi(m[1].toLowerCase() + m[2] + '2'), iv: CH[m[3]] }; };
const mel = s => s.trim().split(/\s+/).filter(x => x !== '|').map(x => { const [n, d] = x.split(':'); return [n === 'r' ? null : midi(n), +d]; });

export function wake() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); build(ac); master.gain.value = meta.mute ? 0 : .8; if (want) play(want, true);
}
function build(c) {
  master = c.createGain(); const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; master.connect(lim); lim.connect(c.destination);
  dry = c.createGain(); dry.connect(master); const conv = c.createConvolver(), L = c.sampleRate * 3.4, b = c.createBuffer(2, L, c.sampleRate); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L, k = .55 - .45 * t; lp += ((Math.random() * 2 - 1) - lp) * k; d[i] = lp * (1 - t) ** 3.2 * (i < 900 ? i / 900 : 1); } } conv.buffer = b; room = c.createGain(); room.gain.value = .62; room.connect(conv); conv.connect(master);
}
const env = (t, a, peak, d, end = .0001) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d); return g; };
const out = (n, bus, wet = .5) => { n.connect(bus); const s = ac.createGain(); s.gain.value = wet; n.connect(s); s.connect(room); };
const osc = (type, f, t, len, to, det = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(t + len); return o; };
const INST = {
  harp(m, t, d, v, bus) { const f = hz(m), g = env(t, .004, v * .3, 1.5 + (72 - m) * .02); osc('triangle', f, t, 2.4, g); const h = env(t, .002, v * .12, .35); osc('sine', f * 2, t, .6, h); const k = env(t, .001, v * .06, .09); osc('sine', f * 5.02, t, .2, k); out(g, bus, .55); out(h, bus, .4); out(k, bus, .3); },
  flute(m, t, d, v, bus) { const f = hz(m), g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .2, t + .07); g.gain.setValueAtTime(v * .18, t + Math.max(.08, d - .06)); g.gain.linearRampToValueAtTime(.0001, t + d + .1); const o = osc('sine', f, t, d + .2, g), o2g = ac.createGain(); o2g.gain.value = .16; o2g.connect(g); osc('triangle', f * 2, t, d + .2, o2g); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .007, t + Math.min(d, .5)); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + .2); out(g, bus, .75); },
  strings(m, t, d, v, bus) { const f = hz(m), g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(2400, f * 4.2); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .062, t + Math.min(.45, d * .4)); g.gain.setValueAtTime(v * .056, t + d * .8); g.gain.linearRampToValueAtTime(.0001, t + d + .35); lp.connect(g); for (const q of [-7, 6]) osc('sawtooth', f, t, d + .4, lp, q); out(g, bus, .7); },
  stab(m, t, d, v, bus) { const f = hz(m), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 7, t); lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + .16); const g = env(t, .008, v * .13, .2); lp.connect(g); for (const q of [-8, 7]) osc('sawtooth', f, t, .34, lp, q); out(g, bus, .35); },
  bell(m, t, d, v, bus) { const f = hz(m); for (const [r, a, l] of [[.5, .5, 3.4], [1, 1, 2.8], [1.19, .55, 2], [1.5, .3, 1.6], [2, .5, 1.4], [2.74, .28, .8], [4.1, .14, .4]]) { const g = env(t, .003, v * .1 * a, l); osc('sine', f * r, t, l + .1, g); out(g, bus, .7); } },
  drum(m, t, d, v, bus) { const g = env(t, .002, v * .62, .34), o = osc('sine', 118, t, .5, g); o.frequency.exponentialRampToValueAtTime(46, t + .16); out(g, bus, .3); noise(t, .05, v * .12, 700, bus, 'lowpass'); },
  tick(m, t, d, v, bus) { noise(t, .045, v * .1, 5200, bus, 'highpass'); },
};
let nb; function noise(t, d, v, f, bus, type = 'bandpass', f2) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const q = ac.createBiquadFilter(); q.type = type; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + d); q.Q.value = .8; const g = env(t, Math.min(.02, d * .2), v, d); s.connect(q); q.connect(g); out(g, bus, .35); s.start(t, Math.random()); s.stop(t + d + .1); }

const WREN = 'd5:3 a4:1 d5:1 e5:1 | f5:4 e5:2 | d5:3 c5:1 d5:2 | a4:6 | f5:3 e5:1 f5:1 g5:1 | a5:4 f5:2 | e5:3 d5:1 c#5:2 | d5:6 | a5:3 g5:1 f5:2 | g5:3 f5:1 e5:2 | f5:3 e5:1 d5:2 | e5:4 a4:2 | bb4:3 c5:1 d5:2 | c5:3 a4:3 | g4:2 a4:2 c#5:2 | d5:6';
const SONGS = {
  title: { bpm: 74, per: 6, ch: 'Dm F Bb Dm F Dm A Dm Dm C Dm A Gm F A Dm', mel: WREN, lead: 'flute', arr: ['arp', 'pad'], rest: 1, v: .8 },
  furze: { bpm: 92, per: 6, ch: 'Dm F Bb Dm F Dm A Dm Dm C Dm A Gm F A Dm', mel: WREN, lead: 'harp', arr: ['arp', 'pad', 'low'], rest: 1, v: .8 },
  bells: { bpm: 68, per: 8, ch: 'Bm GM7 D A Em7 G F#m F# Bm GM7 D A G Em7 F# Bm', mel: 'f#5:4 d5:2 e5:2 | d5:6 b4:2 | a4:4 d5:2 f#5:2 | e5:8 | g5:4 f#5:2 e5:2 | d5:4 b4:4 | c#5:4 a4:2 c#5:2 | a#4:8 | f#5:3 g5:1 f#5:2 d5:2 | b5:4 a5:2 f#5:2 | a5:6 f#5:2 | e5:8 | d5:3 e5:1 d5:2 b4:2 | g4:4 b4:4 | a#4:4 c#5:4 | b4:8', lead: 'bell', arr: ['arp', 'pad'], rest: 1, v: .8 },
  court: { bpm: 112, per: 6, ch: 'Em F Em Dm Em F G Em Am G F Em Dm F Dm Em', mel: 'e5:2 f5:1 e5:2 d5:1 | c5:3 a4:3 | b4:2 d5:1 e5:2 g5:1 | f5:3 d5:3 | e5:2 f5:1 g5:2 e5:1 | a5:3 f5:3 | g5:2 f5:1 d5:2 b4:1 | e5:6 | c5:2 d5:1 e5:2 a5:1 | b5:3 g5:3 | a5:2 g5:1 f5:2 c5:1 | e5:3 b4:3 | d5:2 e5:1 f5:2 d5:1 | c5:2 d5:1 c5:2 a4:1 | f4:2 a4:1 d5:2 f5:1 | e5:6', lead: 'flute', arr: ['arp', 'pad', 'walk'], v: .75 },
  battle: { bpm: 168, per: 6, ch: 'Dm Dm Bb C Dm Dm Gm A Dm F C Dm Bb Gm A A', mel: 'd5:3 a4:1 d5:1 e5:1 | f5:4 e5:2 | d5:3 c5:1 bb4:2 | c5:3 e5:3 | f5:3 e5:1 f5:1 g5:1 | a5:4 f5:2 | bb5:3 a5:1 g5:2 | a5:6 | d6:3 c6:1 a5:2 | c6:3 a5:3 | g5:3 f5:1 e5:2 | f5:2 e5:2 d5:2 | d5:3 f5:1 bb5:2 | a5:2 g5:2 f5:2 | e5:3 f5:1 g5:2 | e5:3 c#5:3', lead: 'flute', arr: ['stab', 'pad', 'drum', 'low'], v: .8 },
  boss: { bpm: 176, per: 6, ch: 'Dm Eb Dm Eb Dm Gm Eb A Gm Dm Eb Bb Gm Eb A A', mel: 'd5:2 eb5:1 d5:2 a4:1 | bb4:3 g4:3 | d5:2 f5:1 a5:2 d5:1 | g5:3 eb5:3 | f5:2 e5:1 d5:3 | bb5:2 a5:1 g5:3 | g5:2 f5:1 eb5:3 | c#5:3 e5:3 | d6:2 bb5:1 g5:3 | a5:2 f5:1 d5:3 | bb5:2 g5:1 eb5:3 | d5:2 f5:1 bb5:3 | g5:2 a5:1 bb5:3 | g5:2 f5:1 eb5:3 | e5:2 c#5:1 a4:3 | a5:6', lead: 'strings8', arr: ['stab', 'pad', 'drum', 'low', 'toll'], v: .85 },
  dawn: { bpm: 80, per: 6, ch: 'D A Bm D G D A D D A Bm F#m G D A D', mel: 'd5:3 a4:1 d5:1 e5:1 | f#5:4 e5:2 | d5:3 c#5:1 d5:2 | a4:6 | g5:3 f#5:1 g5:1 b5:1 | a5:4 f#5:2 | e5:3 d5:1 c#5:2 | d5:6 | a5:3 g5:1 f#5:2 | e5:3 f#5:1 g5:2 | f#5:3 e5:1 d5:2 | c#5:4 a4:2 | b4:3 d5:1 g5:2 | f#5:3 d5:3 | e5:2 g5:2 c#5:2 | d5:6', lead: 'flute', arr: ['arp', 'pad', 'low', 'bells'], v: .9 },
};
let want = null;
export function play(name, force) {
  want = name; if (!ac || (song?.name === name && !force)) return;
  if (song) { const s = song; s.bus.gain.cancelScheduledValues(ac.currentTime); s.bus.gain.setValueAtTime(s.bus.gain.value, ac.currentTime); s.bus.gain.linearRampToValueAtTime(.0001, ac.currentTime + 1.4); setTimeout(() => s.bus.disconnect(), 5000); song = null; }
  if (!name) return; const S = SONGS[name], bus = ac.createGain(); bus.gain.value = S.v; bus.connect(dry);
  song = { name, S, bus, ch: S.ch.split(' ').map(chord), m: mel(S.mel), bar: 0, t: ac.currentTime + .15, e: 30 / S.bpm, loop: 0 }; clearInterval(timer); timer = setInterval(pump, 90); pump();
}
function pump() { if (!song) return; if (document.hidden) { song.t = Math.max(song.t, ac.currentTime + .1); return; } if (song.t < ac.currentTime - .5) song.t = ac.currentTime + .1; while (song && song.t < ac.currentTime + .5) bar(song); }
function bar(s) { // lay down one bar
  const { S, bus, e, t } = s, P = S.per, n = s.ch.length, i = s.bar % n, c = s.ch[i], up = c.root + 12, iv = c.iv, q = Math.floor(s.bar / n), J = () => (Math.random() - .5) * .012, V = (k, m, at, d, v) => INST[k](m, Math.max(ac.currentTime, t + at * e + J()), d * e, v, bus);
  const quiet = S.rest && q % 3 === 2;
  if (S.arr.includes('arp')) { const L = P === 8 ? [0, 1, 2, 3, 4, 3, 2, 1] : [0, 1, 2, 3, 2, 1]; L.forEach((k, j) => V('harp', up + iv[k % iv.length] + 12 * Math.floor(k / iv.length) + (k === 0 ? -12 : 0), j, 1, j ? .42 : .66)); }
  if (S.arr.includes('pad')) for (const k of iv.slice(0, 3)) V('strings', up + k + (k > 4 ? 0 : 12), 0, P, .7);
  if (S.arr.includes('low')) { V('strings', c.root, 0, P, 1.1); }
  if (S.arr.includes('walk')) { V('drum', 0, 0, 1, .5); V('tick', 0, 2, 1, .7); V('drum', 0, 3, 1, .3); V('tick', 0, 5, 1, .7); V('strings', c.root, 0, 3, 1); V('strings', c.root + 7, 3, 3, .9); }
  if (S.arr.includes('stab')) for (let j = 0; j < P; j++) V('stab', c.root + 12 + (j % 3 === 0 ? 0 : iv[(j % 3)]), j, 1, j % 3 === 0 ? 1 : .55);
  if (S.arr.includes('drum')) { V('drum', 0, 0, 1, .95); V('drum', 0, 3, 1, .6); if (i % 4 === 3) { V('drum', 0, 4, 1, .5); V('drum', 0, 5, 1, .7); } for (const j of [1, 2, 4, 5]) V('tick', 0, j, 1, .6); }
  if (S.arr.includes('toll') && i % 4 === 0) V('bell', c.root + 12, 0, P, .9);
  if (S.arr.includes('bells') && i % 2 === 0) V('bell', up + 24 + iv[i % 3], 0, P, .4);
  if (s.ev == null) { s.ev = 0; } let left = P, at = 0; while (left > 0) { const [m, d] = s.m[s.ev % s.m.length]; if (m && !quiet) { const lead = q % 3 === 1 && S.lead === 'harp' ? 'flute' : S.lead; if (lead === 'strings8') { V('strings', m, at, d, 1.5); V('flute', m, at, d, .5); } else V(lead, m, at, d, lead === 'bell' ? .8 : 1); } at += d; left -= d; s.ev++; }
  s.t += P * e; s.bar++;
}
const PENT = [74, 77, 79, 81, 84, 86, 89, 91]; let step = 0, lastPick = 0;
export function sfx(name, v = 1) {
  if (!ac || meta.mute) return; const t = ac.currentTime + .005, b = dry, I = INST;
  ({
    pick() { step = t - lastPick < .8 ? Math.min(7, step + 1) : 0; lastPick = t; I.harp(PENT[step], t, 1, .5, b); }, move() { I.harp(74, t, 1, .22, b); }, ok() { I.harp(74, t, 1, .5, b); I.harp(81, t + .06, 1, .5, b); }, back() { I.harp(69, t, 1, .4, b); }, page() { noise(t, .32, .09, 900, b, 'bandpass', 3200); },
    swing() { noise(t, .22, .22, 500, b, 'bandpass', 3600); }, hit() { I.drum(0, t, 1, .75, b); noise(t, .12, .3, 1800, b, 'bandpass', 500); }, heavy() { I.drum(0, t, 1, 1.2, b); noise(t, .3, .38, 900, b, 'lowpass', 160); }, weak() { I.drum(0, t, 1, .8, b); I.bell(81, t, 1, .5, b); noise(t, .16, .3, 2600, b); },
    ember() { noise(t, .5, .2, 400, b, 'bandpass', 2400); I.harp(62, t, 1, .5, b); I.harp(69, t + .05, 1, .5, b); }, frost() { [86, 91, 98].forEach((m, i) => I.bell(m, t + i * .05, 1, .28, b)); noise(t, .35, .08, 6000, b, 'highpass'); }, drum() { [0, .14, .28, .36].forEach((d, i) => I.drum(0, t + d, 1, .7 + i * .12, b)); }, heal() { [69, 74, 77, 81, 86].forEach((m, i) => I.harp(m, t + i * .07, 1, .5, b)); }, dark() { I.strings(38, t, .9, 3, b); I.strings(39, t, .9, 2.4, b); noise(t, .8, .16, 300, b, 'lowpass'); },
    break() { [93, 88, 81].forEach((m, i) => I.bell(m, t + i * .045, 1, .5, b)); noise(t, .4, .3, 4200, b, 'highpass'); I.drum(0, t, 1, 1, b); }, toll() { I.bell(38, t, 1, 2.2, b); I.bell(45, t, 1, 1, b); I.drum(0, t, 1, .8, b); }, buff() { I.harp(62, t, 1, .5, b); I.harp(69, t + .08, 1, .5, b); }, fall() { [62, 58, 55, 50].forEach((m, i) => I.strings(m, t + i * .22, .5, 2, b)); }, win() { [74, 77, 81, 86, 89].forEach((m, i) => I.harp(m, t + i * .11, 1, .7, b)); I.bell(74, t + .55, 1, .6, b); }, feather() { [74, 81, 86, 93].forEach((m, i) => I.bell(m, t + i * .09, 1, .3, b)); noise(t, .6, .05, 1200, b, 'bandpass', 5000); }, chorus() { for (let i = 0; i < 22; i++) { const m = 86 + [0, 2, 3, 7, 9, 12, 14][i % 7]; I.flute(m + (i % 3) * 5, t + i * .055, .07, .55, b); } [62, 69, 74, 78, 81].forEach(m => I.strings(m, t, 1.8, 1.8, b)); }, caw() { noise(t, .16, .22, 1300, b, 'bandpass', 700); }, light() { [81, 86, 90].forEach((m, i) => I.harp(m, t + i * .05, 1, .45, b)); }, gate() { [62, 69, 74, 78].forEach((m, i) => I.bell(m, t + i * .12, 1, .4, b)); }, dash() { noise(t, .26, .1, 700, b, 'bandpass', 2600); }, nope() { I.harp(50, t, 1, .5, b); I.harp(51, t, 1, .4, b); },
  })[name]?.();
}
export function shineHum(on) { if (!ac) return; if (!hum) { hum = ac.createGain(); hum.gain.value = 0; for (const [m, d] of [[74, 0], [81, 4], [86, -5]]) { const g = ac.createGain(); g.gain.value = .3; g.connect(hum); const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = hz(m); o.detune.value = d; o.connect(g); o.start(); } out(hum, dry, .8); } hum.gain.setTargetAtTime(on && !meta.mute ? .05 : 0, ac.currentTime, .12); }
export function mute(m) { meta.mute = m; if (ac) master.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .05); }
export const debugAudio = () => ({ state: ac?.state, song: song?.name, bar: song?.bar });
