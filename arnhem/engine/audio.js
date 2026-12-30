// audio.js: all sounds are made here, there are no sound files
export function createSound() {
  let ctx = null, out, parts = null, on = true, last = 0;
  const noise = () => { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .92 + (Math.random() * 2 - 1) * .3; d[i] = l; } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); const squash = ctx.createDynamicsCompressor(); squash.connect(ctx.destination); out = gain(on ? .5 : 0, squash);
    const engine = gain(0, out), tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 400; tone.Q.value = .8; tone.connect(engine);
    const waves = [[.5, "sawtooth", .34], [1, "sawtooth", .42], [1.5, "triangle", .2], [2, "square", .1]].map(([k, type, v]) => { const o = ctx.createOscillator(); o.type = type; o.connect(gain(v, tone)); o.start(); return [o, k]; });
    const breath = gain(.1, tone); noise().connect(breath);
    const road = gain(0, out), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 420; low.connect(road); noise().connect(low);
    const rain = gain(0, out), high = ctx.createBiquadFilter(); high.type = "highpass"; high.frequency.value = 900; high.connect(rain); noise().connect(high);
    parts = { engine, tone, waves, breath, road, low, rain };
  }
  const beep = (f, t, v, type = "square", to = f) => { if (!ctx || !on) return; const o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(out); o.start(); o.stop(n + t); };
  return {
    unlock() { try { if (!ctx) build(); ctx.resume(); } catch {} },
    set on(v) { on = v; if (ctx) out.gain.setTargetAtTime(v ? .5 : 0, ctx.currentTime, .03); }, get on() { return on; },
    update(car, running, rain = 0) {
      if (!parts) return; const n = ctx.currentTime, f = Math.max(12, car.rpm / 60 * 2), live = running && (car.on || car.rpm > 120);
      for (const [o, k] of parts.waves) o.frequency.setTargetAtTime(f * k, n, .018);
      parts.engine.gain.setTargetAtTime(live ? .16 + car.load * .2 + car.rpm / 34000 : 0, n, .04); parts.tone.frequency.setTargetAtTime(230 + car.rpm * .2 + car.load * 900, n, .05);
      parts.road.gain.setTargetAtTime(running ? Math.min(.5, Math.abs(car.v) * .024) : 0, n, .1); parts.rain.gain.setTargetAtTime(running ? rain * .5 : 0, n, .3); parts.low.frequency.setTargetAtTime(260 + Math.abs(car.v) * 34, n, .1);
    },
    tick(blink) { if (blink !== last) { last = blink; beep(blink ? 1500 : 1150, .025, .09); } },
    play(name) { ({ hand: () => { for (let i = 0; i < 4; i++) setTimeout(() => beep(1900, .02, .1), i * 45); }, stop: () => beep(70, .35, .25, "triangle", 28), horn: () => { beep(415, .55, .12, "sawtooth"); beep(520, .55, .1, "sawtooth"); }, crash: () => { beep(120, .3, .6, "square", 32); beep(900, .12, .12, "sawtooth", 200); }, shift: () => { beep(170, .06, .3, "triangle", 90); }, grind: () => beep(95, .28, .22, "sawtooth", 70), stall: () => beep(62, .5, .5, "triangle", 24), start: () => { for (let i = 0; i < 4; i++) setTimeout(() => beep(78, .1, .25, "sawtooth", 60), i * 95); }, wrong: () => beep(300, .35, .16, "sine", 170), good: () => { beep(660, .14, .12, "sine"); setTimeout(() => beep(990, .22, .12, "sine"), 110); } })[name]?.(); },
    dispose() { ctx?.close(); ctx = parts = null; }
  };
}
