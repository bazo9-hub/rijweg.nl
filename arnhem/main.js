// main.js: the driving game in Arnhem. Start screen, the ride, messages and the result.
// start.js loads this file when the page #arnhem opens. The 3D part only loads after "Start".
import { createCar } from "./engine/physics.js";
import { createRide } from "./engine/ride.js";
import { createInput } from "./engine/input.js";
import { createSound } from "./engine/audio.js";
import * as roads from "./data/roads.js";
import { SITUATIONS } from "./data/situations.js";
import { TEXT } from "./data/text.js";
import { CREDITS } from "./data/credits.js";

const GEARS = ["1", "3", "5", "2", "4", "R"], IMAGES = new URL("../images/", import.meta.url).href;
const lang = () => document.documentElement.lang === "nl" ? "nl" : "ar"; // the language of the site
const txt = () => TEXT[lang()];
// These functions belong to the site (progress.js, icons.js)
const read = () => window.readStore?.("arnhem") || {}, write = part => window.writeStore?.("arnhem", { ...read(), ...part });
const icon = name => `<span aria-hidden="true">${{ pause: '<svg class="icon" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>' }[name] || ""}</span>`;

let box = null, stage = null, session = null, loading = 0, observer = null;
const asleep = [];
export const current = () => session; // for tests

/* ---------- Start screen ---------- */

export function mount(section) {
  box = section;
  renderIntro();
  document.addEventListener("langchange", onLanguage);
}
export function unmount() {
  document.removeEventListener("langchange", onLanguage);
  stop();
  if (box) box.innerHTML = "";
  box = null;
}
function onLanguage() { renderIntro(); if (session) { labels(); session.panel?.(); } }

const choice = (name, value, options) => `<div class="ar-choice" role="group" aria-label="${txt()[name]}"><span>${txt()[name]}</span>${options.map(o => `<button type="button" data-${name}="${o}" aria-pressed="${o === value}">${txt()[o]}</button>`).join("")}</div>`;
const settings = () => choice("quality", read().quality || "auto", ["auto", "low", "medium", "high"]) + choice("sound", read().sound === false ? "off" : "on", ["on", "off"]);
function listenSettings(el, again) {
  el.querySelectorAll("[data-quality]").forEach(b => b.addEventListener("click", () => { write({ quality: b.dataset.quality }); if (session) session.setQuality(b.dataset.quality); again(); }));
  el.querySelectorAll("[data-sound]").forEach(b => b.addEventListener("click", () => { write({ sound: b.dataset.sound === "on" }); if (session) session.sound.on = b.dataset.sound === "on"; again(); }));
}

function renderIntro() {
  if (!box) return;
  const t = txt(), best = read().best;
  box.innerHTML = `
    <div class="ar-intro">
      <h1>${t.title}</h1><p class="ar-sub">${t.sub}</p>
      <button class="btn accent ar-start" type="button" data-start>${t.start}</button>
      ${best ? `<p class="ar-best">${t.best}: <strong dir="ltr">${best} / 1000</strong></p>` : ""}
      ${settings()}
      <div class="ar-cols">
        <div><h2>${t.how}</h2><ol>${t.howList.map(x => `<li>${x}</li>`).join("")}</ol><p>${t.touch}</p></div>
        <div><h2>${t.keys}</h2><dl class="ar-keys">${t.keyList.map(([k, v]) => `<div><dt dir="ltr">${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div>
      </div>
      <p class="ar-note">${t.about}</p><p class="ar-note">${t.device}</p>
      ${credits()}
    </div>`;
  box.querySelector("[data-start]").addEventListener("click", start);
  listenSettings(box, renderIntro);
}
const credits = () => `<details class="ar-credits"><summary>${txt().credits}</summary><ul>${CREDITS.map(c => `<li><strong dir="ltr">${c.name}</strong><br><span dir="ltr">${c.by}</span> · <a href="${c.url}" target="_blank" rel="noopener" dir="ltr">${c.licence}</a>${c.note ? `<br>${c.note[lang()]}` : ""}</li>`).join("")}</ul></details>`;

/* ---------- The stage: picture, dashboard and buttons ---------- */

function makeStage() {
  const el = document.createElement("div");
  el.className = "ar-stage";
  el.innerHTML = `
    <canvas></canvas>
    <div class="ar-top"><div class="ar-goal"><b data-turn></b><span data-situation></span></div><div class="ar-limit" dir="ltr" role="img"><b data-limit></b></div><button type="button" class="ar-round" data-tap="pause">${icon("pause")}</button></div>
    <div class="ar-tip" data-tip role="status"></div>
    <div class="ar-dash" dir="ltr"><div><b data-speed>0</b><small>km/h</small></div><div class="ar-gear"><b data-gear>N</b><small data-t="gear"></small></div><div class="ar-rpm"><i data-rpm></i><small data-t="rpm"></small></div></div>
    <div class="ar-controls" dir="ltr">
      <div class="ar-side">
        <div class="ar-row"><button type="button" class="ar-round ar-signal" data-tap="signalLeft"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 4 12l7 7v-4h9V9h-9z"/></svg></button><button type="button" class="ar-round ar-signal" data-tap="signalRight"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 5 7 7-7 7v-4H4V9h9z"/></svg></button></div>
        <div class="ar-wheel ar-touch" data-wheel><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><path d="M10 50h28M62 50h28M50 62v28"/><circle cx="50" cy="50" r="12"/></svg></div>
        <div class="ar-pedal ar-touch" data-pedal="clutch"><i></i><span data-t="clutch"></span></div>
      </div>
      <div class="ar-side">
        <div class="ar-pedal ar-touch" data-pedal="brake"><i></i><span data-t="brake"></span></div>
        <div class="ar-pedal ar-gas ar-touch" data-pedal="gas"><i></i><span data-t="gas"></span></div>
        <div class="ar-box"><button type="button" class="ar-engine" data-tap="engine" data-t="engine"></button><div class="ar-gate ar-touch">${GEARS.map(g => `<button type="button" data-shift="${g}">${g}</button>`).join("")}<button type="button" data-shift="N" class="ar-n">N</button></div></div>
      </div>
    </div>
    <div class="ar-osm" dir="ltr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · 3DBAG<span data-attribution></span></div>
    <div class="ar-load"><p data-loading></p><div><i></i></div></div>
    <div class="ar-panel" hidden role="dialog" aria-modal="true"></div>`;
  document.activeElement?.blur();
  for (const e of document.body.children) if (!e.inert && e.tagName !== "SCRIPT") { e.inert = true; asleep.push(e); } // the page behind the game
  document.body.append(el);
  document.documentElement.classList.add("ar-open");
  return el;
}
const $ = q => stage.querySelector(q);
function labels() {
  const t = txt();
  stage.dir = lang() === "ar" ? "rtl" : "ltr";
  stage.querySelectorAll("[data-t]").forEach(e => { e.textContent = t[e.dataset.t]; e.lang = lang(); });
  for (const [q, name] of [['[data-tap="pause"]', "pause"], ['[data-tap="signalLeft"]', "left"], ['[data-tap="signalRight"]', "right"]]) $(q).setAttribute("aria-label", t[name]);
  $("[data-wheel]").setAttribute("aria-label", t.steer);
  $("[data-loading]").textContent = t.loading;
}

/* ---------- The ride ---------- */

async function start() {
  if (stage) return;
  const mine = ++loading, sound = createSound();
  sound.on = read().sound !== false; sound.unlock(); // phones only allow sound after a tap
  stage = makeStage(); labels();
  const canvas = $("canvas"), bar = $(".ar-load i");
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) throw Object.assign(new Error("no WebGL"), { noGl: true });
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    const { createView, guessQuality } = await import("./view/view.js");
    const wish = read().quality || "auto";
    const view = await createView({ canvas, roads, quality: wish === "auto" ? guessQuality() : wish, progress: s => { bar.style.width = s * 100 + "%"; } });
    if (mine !== loading) { view.dispose(); return; }
    session = makeSession(view, sound, wish);
    await session.begin();
    if (mine !== loading) return;
    $(".ar-load").hidden = true;
    session.run();
  } catch (error) {
    if (mine !== loading) return;
    console.error(error);
    const load = $(".ar-load");
    load.innerHTML = `<p>${error.noGl ? txt().noGl : txt().failed}</p>${error.noGl ? "" : `<button class="btn accent" type="button" data-again>${txt().retry}</button>`}<button class="btn ghost" type="button" data-exit>${txt().exit}</button>`;
    load.querySelector("[data-again]")?.addEventListener("click", () => { stop(); start(); });
    load.querySelector("[data-exit]").addEventListener("click", stop);
    sound.dispose();
  }
}

function stop() {
  loading++;
  session?.dispose(); session = null;
  stage?.remove(); stage = null;
  for (const e of asleep.splice(0)) e.inert = false;
  document.documentElement.classList.remove("ar-open");
  renderIntro();
}

function makeSession(view, sound, wish) {
  const startPlace = () => ({ x: roads.ROUTE.start.at[0], y: roads.ROUTE.start.at[1], heading: roads.ROUTE.start.heading * Math.PI / 180 });
  const input = createInput(stage, tap), s = { step: physics, view, sound, input, car: null, ride: null, state: "load", panel: null, driver: null, fps: 0, setQuality };
  let raf = 0, before = 0, tip = "", tipUntil = 0, turned = false, count = 0, since = 0, slow = 0, automatic = wish === "auto", ratio = 1, passed = null;

  s.begin = async () => { fresh(); await view.addOthers(s.ride); };
  function fresh() { s.car = createCar(startPlace()); s.ride = createRide(roads, SITUATIONS, view.surfaceAt, view.obstacles); input.indicator = null; input.clear(); passed = null; }
  s.run = () => { s.state = "drive"; input.enabled = true; before = performance.now(); raf = requestAnimationFrame(frame); };

  function setQuality(name) { automatic = name === "auto"; if (name !== "auto") view.setLevel(name); }

  function tap(name) {
    if (name === "pause") return s.state === "drive" ? pause() : s.state === "pause" ? resume() : 0;
    if (s.state !== "drive") return;
    if (name === "engine") { sound.unlock(); if (!s.car.on && input.clutch < .7 && s.car.gear !== "N") say("clutch"); s.car.start(input); }
    if (name === "gearUp" || name === "gearDown") s.car.shiftBy(name === "gearUp" ? 1 : -1, input);
    if (name === "signalLeft" || name === "signalRight") { const side = name === "signalLeft" ? "left" : "right"; input.indicator = input.indicator === side ? null : side; turned = false; }
  }
  // On a phone a second finger gives no "click" while the first one holds the clutch, so the buttons react to pointerdown.
  // A click without a pointer comes from the keyboard or a screen reader.
  const onTap = e => { const b = e.target.closest("[data-tap], [data-shift]"); if (!b || e.type === "click" && e.detail) return; if (b.dataset.tap) tap(b.dataset.tap); if (b.dataset.shift && s.state === "drive") s.car.shift(b.dataset.shift, input); if (b.dataset.tap || b.dataset.shift) b.blur(); };
  stage.addEventListener("click", onTap); stage.addEventListener("pointerdown", onTap);
  const noMenu = e => e.preventDefault(); stage.addEventListener("contextmenu", noMenu);

  function say(name, seconds = 2.5) { tip = name; tipUntil = performance.now() + seconds * 1000; }
  function advice() {
    const { car } = s;
    if (performance.now() < tipUntil) return tip === "good" ? `${txt().good}: ${passed.name[lang()]}` : txt().tip[tip];
    if (!car.on) return s.ride.stats.stalls ? txt().tip.stalled : txt().tip.engine;
    const g = Number(car.gear);
    if (!g && car.gear !== "R") return txt().tip.first;
    if (g === 1 && car.v < .4 && input.brake < .1) return txt().tip.bite;
    if (g && g < 5 && car.rpm > 3600) return txt().tip.up;
    if (g > 1 && car.rpm < 950 && input.clutch < .3) return txt().tip.down;
    return "";
  }

  function physics(dt) {
    const { car, ride } = s;
    if (s.driver) s.driver(dt); else input.update(dt, car);
    car.update(dt, input);
    for (const e of car.events.splice(0)) {
      if (e === "stall") { ride.stalled(); say("stalled", 4); sound.play("stall"); }
      else if (e === "noStart") say("clutch");
      else if (e === "grind") { say("clutch"); sound.play("grind"); }
      else sound.play(e);
    }
    // The indicator goes off by itself after the bend
    if (input.indicator && !s.driver) { const side = input.indicator === "left" ? 1 : -1; if (car.steer * -side > .2 && car.v > .5) turned = true; else if (turned && Math.abs(car.steer) < .06) { input.indicator = null; turned = false; } }
    ride.update(dt, car, input);
    let back = false, wrong = null;
    for (const e of ride.events.splice(0)) {
      if (e.type === "mistake" && e.kind !== "stall") wrong ||= e;
      if (e.type === "back") back = true;
      if (e.type === "passed" && e.clean) { passed = e.situation; say("good"); sound.play("good"); }
      if (e.type === "finish") return result();
    }
    if (back) { car.put(ride.safePlace()); input.indicator = null; }
    if (wrong) mistake(wrong);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const real = Math.max(0, now - before) / 1000, dt = Math.min(.05, real); before = now;
    if (s.state !== "drive") return;
    physics(dt);
    if (s.state !== "load") { view.draw(dt, s.car, input, s.ride); hud(now); }
    sound.update(s.car, s.state === "drive");
    count++; since += real;
    if (since >= 1) { s.fps = count / since; measure(); count = since = 0; }
  }
  // Too few pictures per second for some time: draw less. Never back up, so the picture does not keep changing.
  function measure() {
    const enough = matchMedia("(pointer: coarse)").matches ? 27 : 45;
    slow = s.fps < enough ? slow + 1 : 0;
    if (!automatic || slow < 3) return;
    slow = 0;
    if (view.level !== "low") view.setLevel(view.level === "high" ? "medium" : "low");
    else if (ratio > .6) { ratio -= .2; view.renderer.setPixelRatio(ratio); view.resize(); }
  }

  const old = {}, set = (q, value, how = (e, v) => { e.textContent = v; }) => { if (old[q] !== value) { old[q] = value; how($(q), value); } };
  function hud(now) {
    const { car, ride } = s, t = txt(), turn = ride.turn, sit = ride.current?.data;
    set("[data-speed]", Math.round(car.kmh)); set("[data-gear]", car.gear);
    set("[data-rpm]", Math.round(Math.min(1, car.rpm / 6500) * 50) * 2, (e, v) => { e.style.setProperty("--rpm", v + "%"); });
    set("[data-limit]", ride.limit); $(".ar-limit").setAttribute("aria-label", `${t.limit} ${ride.limit} km/h`);
    set("[data-turn]", turn && turn.metres < 90 ? `${t.turn[turn.turn]} · ${Math.max(0, Math.round(turn.metres / 5) * 5)} ${t.metres}` : `${t.situation} ${Math.min(10, ride.done + 1)} ${t.of} 10`);
    set("[data-situation]", sit ? sit.location[lang()] : "");
    set("[data-tip]", advice(), (e, v) => { e.textContent = v; e.classList.toggle("show", !!v); e.classList.toggle("good", tip === "good" && performance.now() < tipUntil); });
    set("[data-attribution]", view.environment.attribution());
    set("[data-tap=engine]", car.on, (e, v) => { e.hidden = v; });
    const blink = !!input.indicator && now % 760 < 400; sound.tick(blink);
    for (const side of ["left", "right"]) set(`[data-tap=signal${side === "left" ? "Left" : "Right"}]`, `${blink && input.indicator === side}${input.indicator === side}`, (e, v) => { e.classList.toggle("on", v.startsWith("true")); e.setAttribute("aria-pressed", String(v.endsWith("true"))); });
    for (const p of ["gas", "brake", "clutch"]) set(`[data-pedal=${p}] i`, Math.round(input[p] * 20) / 20, (e, v) => { e.style.transform = `scaleY(${v})`; });
    set("[data-wheel] svg", Math.round(car.steer * 60), (e, v) => { e.style.transform = `rotate(${v * 3}deg)`; });
    for (const g of [...GEARS, "N"]) set(`[data-shift="${g}"]`, car.gear === g, (e, v) => { e.classList.toggle("on", v); });
  }

  /* ---------- Panels ---------- */
  function open(state, html, actions) {
    s.state = state; input.enabled = state === "pause"; input.clear(); sound.update(s.car, false);
    const p = $(".ar-panel");
    s.panel = () => { p.hidden = false; p.innerHTML = `<div class="ar-card">${html()}</div>`; for (const [name, f] of Object.entries(actions)) p.querySelector(`[data-${name}]`)?.addEventListener("click", f); listenSettings(p, () => s.panel()); };
    s.panel(); p.querySelector(".btn.accent")?.focus({ preventScroll: true }); p.scrollTop = 0;
  }
  function resume() { s.panel = null; $(".ar-panel").hidden = true; s.state = "drive"; input.enabled = true; input.clear(); before = performance.now(); }
  async function again() { s.panel = null; $(".ar-panel").hidden = true; s.state = "load"; fresh(); await view.swapRide(s.ride); if (session === s) { s.state = "drive"; resume(); } }
  const button = (name, label, look = "ghost") => `<button type="button" class="btn ${look}" data-${name}>${label}</button>`;

  function pause() { open("pause", () => `<h2>${txt().pause}</h2>${settings()}<div class="ar-actions">${button("resume", txt().resume, "accent")}${button("restart", txt().restart)}${button("exit", txt().exit)}</div>`, { resume, restart: again, exit: stop }); }

  function mistake(e) {
    sound.play("wrong");
    open("mistake", () => {
      const t = txt(), l = lang(), sit = e.situation, own = sit && (["giveWay", "light"].includes(e.kind) || e.kind === "speed" && sit.type === "speed-zone");
      const rule = own ? { code: sit.rule.code, text: sit.rule[l], fix: sit.correct[l], why: sit.explain[l] } : t.general[e.kind], said = t.mistake[e.kind];
      return `<h2 class="ar-wrong">${t.wrong}</h2>${sit ? `<p class="ar-where">${sit.name[l]} · ${sit.location[l]}</p>` : ""}
        <p class="ar-what">${typeof said === "function" ? said(e.value) : said}</p>
        <dl><dt>${t.rule}</dt><dd>${rule.text}<small dir="ltr">${rule.code}</small></dd><dt>${t.correct}</dt><dd>${rule.fix}</dd>${rule.why ? `<dt>${t.why}</dt><dd>${rule.why}</dd>` : ""}</dl>
        ${own && !sit.real ? `<p class="ar-note">${t.practice}</p>` : ""}<div class="ar-actions">${button("resume", t.resume, "accent")}</div>`;
    }, { resume });
  }

  function result() {
    const { ride } = s, score = ride.score, best = read().best || 0, record = score > best, st = ride.stats;
    if (record) write({ best: score }); // only on this device, see start.js
    window.renderGames?.();
    open("result", () => {
      const t = txt(), l = lang(), time = `${Math.floor(st.time / 60)}:${String(Math.floor(st.time % 60)).padStart(2, "0")}`;
      return `<h2>${t.result}</h2><p class="ar-score"><b dir="ltr">${score}</b> / 1000 ${t.points}</p><p class="ar-grade">${t.grade[score >= 850 ? 2 : score >= 550 ? 1 : 0]}${record ? ` · ${t.record}` : ""}</p>
        <dl class="ar-facts"><div><dt>${t.mistakes}</dt><dd>${st.mistakes}</dd></div><div><dt>${t.time}</dt><dd dir="ltr">${time}</dd></div><div><dt>${t.stalls}</dt><dd>${st.stalls}</dd></div><div><dt>${t.topSpeed}</dt><dd dir="ltr">${Math.round(st.top)} km/h</dd></div><div><dt>${t.hard}</dt><dd>${st.hard}</dd></div><div><dt>${t.best}</dt><dd>${Math.max(best, score)}</dd></div></dl>
        <h3>${t.summary}</h3><ol class="ar-list">${ride.list.map(x => `<li class="${x.faults.length ? "bad" : "ok"}"><span>${x.data.name[l]}${x.faults.length ? `<small>${x.faults.map(f => typeof t.mistake[f.kind] === "function" ? t.mistake[f.kind](f.value) : t.mistake[f.kind]).join(" ")}</small>` : ""}</span><b>${Math.max(0, x.score)}</b></li>`).join("")}</ol>
        <p class="ar-note">${t.device}</p><div class="ar-actions">${button("replay", t.replay, "accent")}${button("back", t.back)}</div>`;
    }, { replay: again, back: () => { stop(); location.hash = "games"; } });
  }

  const hide = () => { if (document.hidden && s.state === "drive") pause(); };
  document.addEventListener("visibilitychange", hide);
  observer = new ResizeObserver(() => { view.resize(); if (s.state !== "load" && s.car) view.draw(0, s.car, input, s.ride); }); observer.observe(stage);
  s.dispose = () => { cancelAnimationFrame(raf); observer.disconnect(); document.removeEventListener("visibilitychange", hide); input.dispose(); sound.dispose(); view.dispose(); };
  return s;
}
