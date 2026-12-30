// coach.js: what the instructor shows and says. The thinking is in engine/lesson.js.
const KEYS = { clutchDown: "Shift", tryClutch: "Shift", clutchIn: "Shift", biteBack: "Shift", biteHold: "F", tryBrake: "↓", brakeSoft: "↓", brakeHold: "↓", brakeStop: "↓", brakeDown: "↓", slower: "↓", tryGas: "↑", gas: "↑", faster: "↑", start: "Enter", startAuto: "Enter", engineOff: "Enter", handOff: "␣", handOn: "␣", signalLeft: "Z", signalRight: "X", lookLeft: "A", lookBack: "A · D", steerLeft: "←", steerRight: "→", gear1: "1", gear2: "2", gear3: "3", gear4: "4", gearN: "N", gearR: "R", selP: "0", selR: "Q", selN: "N", selD: "E" };
const ARROW = { left: "◀", right: "▶", up: "▲", down: "▼" }, WAY = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] };

export function createCoach(el, { words, lang, sound, keys, adjust, skip }) {
  let lesson = null, old = "", shown = "", waiting = 0, spoken = "", busy = false, next = "", steady = 0, told = -1, praised = -1;
  /* The voice of the device, when it has one for this language. Without it you read. */
  const voice = () => { const all = window.speechSynthesis?.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang())) || []; return all.find(v => v.localService) || all[0]; };
  function talk(text, long) {
    const v = sound.on && voice(); if (!v || !text) return; if (busy && !long) { next = text; return; }
    speechSynthesis.cancel(); next = ""; const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = lang() === "nl" ? 1.02 : .95; busy = !!long; u.onend = u.onerror = () => { busy = false; if (next) { const n = next; next = ""; talk(n); } }; speechSynthesis.speak(u);
  }
  const about = easy => { const w = words(); return easy && w.easySteps[lesson.step] || w.steps[lesson.step]; };
  function draw(easy) {
    const w = words(), [name, why] = about(easy), e = lesson.error && w.errors_[lesson.error.name], calm = lesson.calm(), seat = lesson.step === "seat", key = keys && !calm && KEYS[lesson.hint];
    el.innerHTML = `<div class="ar-coach-top"><b><small>${w.step} ${lesson.index + 1} ${w.of} ${lesson.names.length}</small>${name}${lesson.step === "mirrors" ? " · " + w.mirror[lesson.mirror || "inner"] : ""}</b><button type="button" data-say aria-label="${w.say}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></button><button type="button" data-skip>${w.skip}</button></div>
      ${e ? `<div class="ar-coach-wrong" role="alert"><p><b>${e[0]}</b></p><p><i>${w.why}:</i> ${e[1]}</p><p><i>${w.fix}:</i> ${e[2]}</p></div>` : `<p class="ar-coach-why">${why}</p>`}
      <p class="ar-coach-now" role="status">${key ? `<kbd dir="ltr">${key}</kbd>` : ""}<span>${w.hints[lesson.hint] || ""}${lesson.hint === "driveOn" && lesson.metres() ? ` <span dir="ltr">${lesson.metres()} m</span>` : ""}</span></p>
      ${calm ? `<div class="ar-adjust" dir="ltr">${["left", "right", "up", "down"].map(k => `<button type="button" data-way="${k}"><span aria-hidden="true">${ARROW[k]}</span><small>${w.adjust[seat ? { left: "back", right: "forward" }[k] || k : k]}</small></button>`).join("")}</div>` : ""}`;
    el.parentElement.classList.toggle("ar-calm", calm); el.classList.toggle("good", ["good", "fine", "biteHold"].includes(lesson.hint) && !e);
  }
  const press = e => { const b = e.target.closest("button"); if (!b || e.type === "click" && e.detail) return; e.preventDefault(); if (b.dataset.way) adjust(...WAY[b.dataset.way]); else if ("skip" in b.dataset) skip(); else { busy = false; talk(lesson.error ? words().errors_[lesson.error.name].join(" ") : about(coach.easy)[1] + " " + (words().hints[lesson.hint] || ""), true); } b.blur(); };
  el.addEventListener("pointerdown", press); el.addEventListener("click", press);
  const coach = {
    easy: false,
    start(l) { lesson = l; old = shown = spoken = ""; busy = false; told = praised = -1; el.hidden = false; },
    event(e) { if (e.type === "error") { spoken = "x"; talk(words().errors_[e.name].join(" "), true); } if (e.type === "again") talk(words().back, true); },
    update(dt, easy) {
      coach.easy = easy; if (lesson.finished) return;
      // An instruction that is there for a moment only is not worth showing
      steady = lesson.hint === waiting ? steady + dt : 0; waiting = lesson.hint;
      const now = [lesson.index, lesson.error?.name, lesson.mirror, lang(), lesson.hint === "driveOn" && lesson.metres()].join();
      if (now === old && (lesson.hint === shown || steady < .25)) return;
      old = now; shown = lesson.hint; draw(easy);
      if (told !== lesson.index && shown !== "good") { told = lesson.index; spoken = shown; talk(about(easy).join(". ") + " " + words().hints[shown], true); }
      else if (shown === "good") { if (praised !== lesson.index) { praised = lesson.index; talk(words().hints.good); } } else if (shown !== spoken && shown !== "good" && !lesson.error) { spoken = shown; talk(words().hints[shown]); }
    },
    quiet() { busy = false; next = ""; window.speechSynthesis?.cancel(); },
    stop() { coach.quiet(); el.hidden = true; el.parentElement?.classList.remove("ar-calm"); }
  };
  return coach;
}
