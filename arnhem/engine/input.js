// input.js: keys and touch become the same pedals, so the car reacts the same everywhere.
// Nothing jumps: a pedal goes down and comes up in a fraction of a second, and the steering starts and ends softly.
const KEYS = { ArrowUp: "gas", ArrowDown: "brake", ArrowLeft: "left", ArrowRight: "right", ShiftLeft: "clutch", ShiftRight: "clutch", KeyC: "kick", KeyF: "still", KeyA: "lookLeft", KeyD: "lookRight" };
const TAPS = { KeyE: "gearUp", KeyQ: "gearDown", Enter: "engine", KeyZ: "signalLeft", KeyX: "signalRight", KeyV: "camera", Space: "hand", Digit1: "gear1", Digit2: "gear2", Digit3: "gear3", Digit4: "gear4", Digit5: "gear5", KeyR: "gearR", KeyN: "gearN", Digit0: "gearP", KeyP: "pause", Escape: "pause" };
const TRAVEL = 130; // so many pixels up with the finger lets the clutch come up all the way
const MARGIN = 26; // pixels around a button that still count, so that a thumb does not have to be exact
const toward = (now, to, by) => now < to ? Math.min(to, now + by) : Math.max(to, now - by);

export function createInput(box, tap) {
  const down = {}, fingers = new Map();
  const input = { gas: 0, brake: 0, clutch: 0, steer: 0, look: 0, indicator: null, enabled: false, strict: false }; // strict: in the lesson a foot that lets go of the clutch really lets go
  let turning = 0, press = 0, stop = 0, drag = 0, fast = false;

  const key = on => e => {
    if (!on && KEYS[e.code]) down[KEYS[e.code]] = false; // letting go always counts
    if (!input.enabled || e.ctrlKey || e.metaKey || e.altKey) return;
    // Buttons keep working with Enter for people who use the keyboard
    if (on && ["Enter", "Space"].includes(e.code) && e.target.closest?.(".ar-panel")) return;
    if (KEYS[e.code]) { down[KEYS[e.code]] = on; e.preventDefault(); }
    else if (on && TAPS[e.code]) { e.preventDefault(); if (!e.repeat) tap(TAPS[e.code]); }
  };

  // Touch. Every finger is followed by itself: which button is under it now? Sliding off lets go, sliding to the button
  // next to it presses that one. The listeners are on the window, so the end of a touch is never missed.
  const holds = [...box.querySelectorAll("[data-hold]")];
  const under = (e, group) => {
    let best = null, near = MARGIN;
    for (const el of holds) {
      if (!el.offsetParent || group && el.dataset.group !== group) continue;
      const r = el.getBoundingClientRect(), d = Math.max(r.left - e.clientX, e.clientX - r.right, r.top - e.clientY, e.clientY - r.bottom, 0);
      if (d < near || d === 0 && !best) { best = el; near = d; }
    }
    return best;
  };
  const show = () => { const held = new Set([...fingers.values()].map(f => f.el)); for (const el of holds) el.classList.toggle("down", held.has(el)); };
  const begin = e => {
    if (!input.enabled || e.target.closest?.(".ar-panel, [data-tap], [data-lever], .ar-coach, a")) return;
    const el = under(e);
    if (el) fingers.set(e.pointerId, { el, group: el.dataset.group, from: e.clientY, up: 0 });
    else if (e.target.tagName === "CANVAS") fingers.set(e.pointerId, { look: e.clientX });
    else return;
    e.preventDefault(); show();
  };
  const move = e => {
    const f = fingers.get(e.pointerId); if (!f) return;
    if (e.pointerType === "mouse" && !e.buttons) return end(e);
    if (f.look !== undefined) { drag = Math.max(-1, Math.min(1, (f.look - e.clientX) / box.clientWidth * 3)); return; }
    f.up = f.from - e.clientY;
    if (f.group === "clutch") return; // the foot stays on the clutch, however far the finger goes
    const el = under(e, f.group); if (el !== f.el) { f.el = el; f.from = e.clientY; f.up = 0; show(); }
  };
  const end = e => { const f = fingers.get(e.pointerId); if (!f) return; if (f.look !== undefined) drag = 0; fingers.delete(e.pointerId); show(); };
  // Some browsers forget to say that a finger went away. The list of fingers on the glass never lies.
  const count = e => { if (!e.touches.length && fingers.size) { fingers.clear(); drag = 0; show(); } };

  const clear = () => { for (const k in down) down[k] = false; fingers.clear(); drag = 0; show(); };
  const pressKey = key(true), releaseKey = key(false);
  addEventListener("keydown", pressKey); addEventListener("keyup", releaseKey); addEventListener("blur", clear);
  box.addEventListener("pointerdown", begin); addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
  addEventListener("touchend", count); addEventListener("touchcancel", count);

  input.update = (dt, car) => {
    const held = {}, depth = {}; for (const f of fingers.values()) if (f.el) { const n = f.el.dataset.hold; held[n] = true; depth[n] = 1 - Math.max(0, Math.min(1, f.up / (n === "clutch" ? TRAVEL : f.el.offsetHeight * .9))) * (n === "clutch" ? 1 : .85); } // slide up: the pedal comes up under the foot
    const on = name => !!(down[name] || held[name]);
    // Gas: in about a second from nothing to full, with a soft start. Brake: quicker, the last part is for a real emergency.
    press = toward(press, on("gas") && !on("brake") ? down.gas ? 1 : depth.gas : 0, dt * (on("gas") && press < (down.gas ? 1 : depth.gas) ? 1.15 : 4.5)); input.gas = press * (.4 + .6 * press);
    { const deep = down.brake ? 1 : depth.brake; stop = toward(stop, on("brake") ? deep : 0, dt * (on("brake") && stop <= deep ? stop < .5 ? 2 : 1.1 : 5)); } input.brake = stop * (.45 + .55 * stop);
    // A foot comes up slowly while pulling away. With no gas the engine still stalls, and in a high gear it always does.
    // In the lesson it goes slowest through the biting point, so that you can feel it. A finger that slides up decides by itself. F keeps the foot where it is.
    const c = input.clutch, foot = down.clutch || down.kick; if (down.kick || held.clutch) fast = true; else if (down.clutch) fast = false;
    if (foot) input.clutch = toward(c, 1, dt * 9);
    else if (held.clutch) input.clutch = toward(c, depth.clutch, dt * 9);
    else if (!down.still) input.clutch = toward(c, 0, dt * (input.strict && fast ? 5 : car.gear === "N" ? 6 : Math.abs(car.v) < 2.5 ? !input.strict ? .8 : c > .7 ? 1.6 : c > .42 ? .13 : 1.2 : 2.6));
    // Steering: a damped spring. It never overshoots, and it comes back to the middle faster than it goes out.
    const want = (on("right") ? 1 : 0) - (on("left") ? 1 : 0), k = want ? 6.5 : 10;
    for (let left = Math.min(dt, .1); left > 1e-6; left -= .008) { const h = Math.min(.008, left); turning += (k * k * (want - input.steer) - 2 * k * turning) * h; input.steer = Math.max(-1, Math.min(1, input.steer + turning * h)); }
    if (!want && Math.abs(input.steer) < .002) input.steer = turning = 0;
    input.look = drag || (down.lookRight ? 1 : 0) - (down.lookLeft ? 1 : 0);
  };
  input.clear = clear;
  // After a panel or a crash all pedals are up
  input.reset = () => { clear(); input.gas = input.brake = input.clutch = input.steer = input.look = turning = press = stop = 0; };
  input.dispose = () => {
    removeEventListener("keydown", pressKey); removeEventListener("keyup", releaseKey); removeEventListener("blur", clear); removeEventListener("pointermove", move);
    removeEventListener("pointerup", end); removeEventListener("pointercancel", end); removeEventListener("touchend", count); removeEventListener("touchcancel", count);
  };
  return input;
}
