// controls.js: the gear lever and the pedals on the screen. They look like the ones in a car and move like them:
// the lever only goes where the gate lets it go, and it only stays in a gear when the gearbox takes it.
const SLOT = { 1: [-1, -1], 2: [-1, 1], 3: [0, -1], 4: [0, 1], 5: [1, -1], R: [1, 1], N: [0, 0] }, ROWS = ["P", "R", "N", "D"];
const AT = { x: 31, y: 35 }; // percent from the middle to a slot

export const pedalHtml = (name, group) => `<div class="ar-pedal ar-${name}${name === "clutch" ? " ar-manual" : ""}" data-hold="${name}" data-group="${group}" role="button"><div class="ar-foot"><i></i></div><span data-t="${name}"></span></div>`;
export const leverHtml = () => `<div class="ar-box"><div class="ar-row"><button type="button" class="ar-engine" data-tap="engine"></button><button type="button" class="ar-hand" data-tap="hand"><svg viewBox="0 0 48 40" aria-hidden="true"><path class="ar-base" d="M6 34h22"/><path class="ar-arm" d="M14 32 40 24"/><circle cx="40" cy="24" r="2.4"/></svg></button></div>
  <div class="ar-lever ar-manual" data-lever="manual" role="group"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M19 15V85M50 15V85M81 15V85M19 50H81"/></svg>${Object.entries(SLOT).map(([g, [x, y]]) => `<button type="button" data-shift="${g}" style="left:${50 + x * AT.x}%;top:${50 + y * AT.y}%">${g === "N" ? "" : g}</button>`).join("")}<div class="ar-knob" data-knob><b></b></div></div>
  <div class="ar-lever ar-selector ar-easy" data-lever="auto" role="group"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M66 12V88"/></svg>${ROWS.map((g, i) => `<button type="button" data-auto="${g}" style="top:${14 + i * 24}%">${g}</button>`).join("")}<div class="ar-knob" data-knob><b></b></div></div></div>`;

export function createLever(stage, { manual, auto }) {
  const box = { manual: stage.querySelector("[data-lever=manual]"), auto: stage.querySelector("[data-lever=auto]") }, knob = { manual: box.manual.querySelector("[data-knob]"), auto: box.auto.querySelector("[data-knob]") };
  let gear = "N", pos = "D", held = null, at = [0, 0], refused = false, shown = "";
  const place = () => {
    const [x, y] = held === "manual" ? at : SLOT[gear], text = [x, y, pos, held, gear].join(); if (text === shown) return; shown = text;
    knob.manual.style.left = 50 + x * AT.x + "%"; knob.manual.style.top = 50 + y * AT.y + "%"; knob.manual.firstChild.textContent = gear; knob.auto.style.top = 14 + ROWS.indexOf(pos) * 24 + "%";
    for (const b of box.manual.querySelectorAll("[data-shift]")) b.setAttribute("aria-pressed", String(b.dataset.shift === gear)); for (const b of box.auto.querySelectorAll("[data-auto]")) { b.setAttribute("aria-pressed", String(b.dataset.auto === pos)); b.classList.toggle("on", b.dataset.auto === pos); }
    knob.manual.classList.toggle("held", held === "manual"); knob.auto.classList.toggle("held", held === "auto");
  };
  // The hand pulls the lever to (x, y), but it has to follow the gate: up or down in a slot, sideways only through neutral
  function pull(x, y) {
    const step = .1, near = (a, b) => Math.abs(b - a) <= step ? b : a + Math.sign(b - a) * step, column = Math.max(-1, Math.min(1, Math.round(x)));
    y = Math.max(-1, Math.min(1, y)); x = Math.max(-1, Math.min(1, x));
    for (let i = 0; i < 40; i++) {
      const inSlot = Math.abs(at[1]) > .15;
      if (inSlot && Math.round(at[0]) !== column) at[1] = near(at[1], 0);
      else if (!inSlot && Math.abs(at[0] - column) > .05) { at[1] = 0; at[0] = near(at[0], Math.abs(y) > .35 ? column : x); if (Math.abs(y) <= .35 && Math.abs(at[0] - x) < .05) break; }
      else { at[0] = column; at[1] = near(at[1], refused ? Math.max(-.45, Math.min(.45, y)) : y); }
      if (Math.abs(at[1]) < .3) { refused = false; if (gear !== "N" && manual("N")) gear = "N"; }
      if (Math.abs(at[1]) > .7 && !refused) { const to = Object.keys(SLOT).find(g => SLOT[g][0] === Math.round(at[0]) && SLOT[g][1] === Math.sign(at[1])); if (to !== gear) { if (manual(to)) gear = to; else { refused = true; at[1] = .45 * Math.sign(at[1]); break; } } }
    }
  }
  let id = null;
  const down = e => { const k = e.target.closest("[data-knob]"); if (!k || id !== null) return; e.preventDefault(); id = e.pointerId; held = k === knob.manual ? "manual" : "auto"; at = [...SLOT[gear]]; refused = false; place(); };
  const move = e => {
    if (e.pointerId !== id) return; const r = box[held].getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    if (held === "manual") pull((x - 50) / AT.x, (y - 50) / AT.y); else { const to = ROWS[Math.max(0, Math.min(3, Math.round((y - 14) / 24)))]; if (to !== pos && to !== refused) { if (auto(to)) { pos = to; refused = false; } else refused = to; } }
    place();
  };
  const up = e => { if (e.pointerId !== id) return; id = held = null; refused = false; place(); };
  stage.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  return { show(g, p) { gear = g; pos = p; place(); }, dispose() { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); } };
}
