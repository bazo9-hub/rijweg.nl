// input.js: keys and touch become the same pedals, so the car reacts the same everywhere
const KEYS = { ArrowUp: "gas", ArrowDown: "brake", ArrowLeft: "left", ArrowRight: "right", ShiftLeft: "clutch", ShiftRight: "clutch", KeyC: "clutch", KeyA: "lookLeft", KeyD: "lookRight" };
const TAPS = { KeyE: "gearUp", KeyQ: "gearDown", Enter: "engine", KeyZ: "signalLeft", KeyX: "signalRight", KeyP: "pause", Escape: "pause" };
const toward = (now, to, by) => now < to ? Math.min(to, now + by) : Math.max(to, now - by);

export function createInput(box, tap) {
  const down = {}, touch = { gas: null, brake: null, clutch: null, steer: null, look: 0 };
  const input = { gas: 0, brake: 0, clutch: 0, steer: 0, look: 0, indicator: null, enabled: false };
  const key = on => e => {
    if (!input.enabled || e.ctrlKey || e.metaKey || e.altKey) return;
    // Buttons keep working with Enter for people who use the keyboard
    if (on && e.code === "Enter" && e.target.closest?.(".ar-panel")) return;
    if (KEYS[e.code]) { down[KEYS[e.code]] = on; e.preventDefault(); }
    else if (on && TAPS[e.code]) { e.preventDefault(); if (!e.repeat) tap(TAPS[e.code]); }
  };
  const press = key(true), release = key(false), clear = () => { for (const k in down) down[k] = false; touch.gas = touch.brake = touch.clutch = touch.steer = null; touch.look = 0; };
  addEventListener("keydown", press); addEventListener("keyup", release); addEventListener("blur", clear);

  // Pedals: how low the finger is decides how far the pedal goes down
  const hold = (el, move, end) => {
    let id = null, from = null;
    el.addEventListener("pointerdown", e => { if (id !== null) return; id = e.pointerId; from = e; try { el.setPointerCapture(id); } catch {} e.preventDefault(); move(e, from, el.getBoundingClientRect()); });
    el.addEventListener("pointermove", e => { if (e.pointerId === id) move(e, from, el.getBoundingClientRect()); });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(n, e => { if (e.pointerId === id) { id = null; end(); } });
  };
  for (const name of ["gas", "brake", "clutch"]) { const el = box.querySelector(`[data-pedal="${name}"]`); hold(el, (e, f, r) => { touch[name] = Math.max(.12, Math.min(1, (e.clientY - r.top) / r.height * 1.25)); }, () => { touch[name] = null; }); }
  hold(box.querySelector("[data-wheel]"), (e, f, r) => { const a = Math.max(-1, Math.min(1, (e.clientX - f.clientX) / (r.width * .62))); touch.steer = Math.sign(a) * Math.abs(a) ** 1.35; }, () => { touch.steer = null; });
  hold(box.querySelector("canvas"), (e, f, r) => { touch.look = Math.max(-1, Math.min(1, (f.clientX - e.clientX) / r.width * 3)); }, () => { touch.look = 0; });

  input.update = (dt, car) => {
    const want = (name) => touch[name] ?? (down[name] ? 1 : 0);
    input.gas = toward(input.gas, want("gas"), dt * (touch.gas === null ? 2.2 : 9));
    input.brake = toward(input.brake, want("brake"), dt * (touch.brake === null ? 2.6 : 9));
    // A foot comes up slowly while pulling away. With no gas the engine still stalls, and in a high gear it always does.
    const up = car.gear === "N" ? 6 : Math.abs(car.v) < 2.5 ? .8 : 2.6, clutch = want("clutch");
    input.clutch = toward(input.clutch, clutch, dt * (clutch > input.clutch ? 9 : touch.clutch === null ? up : 3));
    const steer = touch.steer ?? ((down.right ? 1 : 0) - (down.left ? 1 : 0));
    input.steer = toward(input.steer, steer, dt * (touch.steer !== null ? 9 : steer ? 1.9 : 3.4));
    input.look = touch.look || (down.lookRight ? 1 : 0) - (down.lookLeft ? 1 : 0);
  };
  input.clear = clear;
  input.dispose = () => { removeEventListener("keydown", press); removeEventListener("keyup", release); removeEventListener("blur", clear); };
  return input;
}
