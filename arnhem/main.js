// main.js: the driving game in Arnhem. Start screen, the ride, messages and the result.
// start.js loads this file when the page #arnhem opens. The 3D part only loads after "Start".
import { createCar } from "./engine/physics.js";
import { createRide } from "./engine/ride.js";
import { createTraffic } from "./engine/traffic.js";
import { createInput } from "./engine/input.js";
import { createAuto } from "./engine/auto.js";
import { createSound } from "./engine/audio.js";
import { PLACES } from "./data/places.js";
import { TEXT } from "./data/text.js";
import { CREDITS } from "./data/credits.js";
import { LES } from "./data/les-text.js";
import { createWatch } from "./engine/lesson.js";
import { createLever, leverHtml, pedalHtml } from "./view/controls.js";
import { createCoach } from "./view/coach.js";

const IMAGES = new URL("../images/", import.meta.url).href;
const lang = () => currentLang(); // the language of the site
// English, Ukrainian and Kurdish: put the translations next to the Dutch and Arabic texts of the game (lang/texts.js)
const translate = (texts = { TEXT, LES, CREDITS }) => { if (LANG_TEXTS[lang()]) for (const [name, data] of Object.entries(texts)) addTexts(data, name, lang()); };
const txt = () => TEXT[lang()];
// These functions belong to the site (progress.js, icons.js)
const read = () => window.readStore?.("arnhem") || {}, write = part => window.writeStore?.("arnhem", { ...read(), ...part });
const icon = name => `<span aria-hidden="true">${{ pause: '<svg class="icon" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>', camera: '<svg class="icon" viewBox="0 0 24 24"><path d="M3 8h11v9H3zM14 11l6-3v9l-6-3z"/></svg>' }[name] || ""}</span>`;

// A phone or tablet: big buttons on the glass, and only in landscape
const HANDS = matchMedia("(pointer: coarse)").matches;
const mode = () => read().mode || (HANDS ? "easy" : "manual");
const place = () => PLACES[read().place] ? read().place : "arnhem";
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
const settings = () => (session?.lesson ? "" : choice("mode", mode(), ["easy", "manual"]) + `<p class="ar-note ar-mode">${txt().modeNote[mode()]}</p>`) + choice("clock", read().clock || "cycle", ["cycle", "day", "evening", "night"]) + choice("weather", read().weather || "change", ["change", "sun", "clouds", "rain"]) + choice("quality", read().quality || "auto", ["auto", "low", "medium", "high"]) + choice("sound", read().sound === false ? "off" : "on", ["on", "off"]);
function listenSettings(el, again) {
  el.querySelectorAll("button[data-place]").forEach(b => b.addEventListener("click", () => { write({ place: b.dataset.place }); again(); }));
  el.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => { write({ mode: b.dataset.mode }); session?.setMode(b.dataset.mode); again(); }));
  el.querySelectorAll("[data-quality]").forEach(b => b.addEventListener("click", () => { write({ quality: b.dataset.quality }); if (session) session.setQuality(b.dataset.quality); again(); }));
  for (const name of ["clock", "weather"]) el.querySelectorAll(`button[data-${name}]`).forEach(b => b.addEventListener("click", () => { write({ [name]: b.dataset[name] }); session?.view.air.set({ [name === "clock" ? "time" : name]: b.dataset[name] }); session?.redraw(); again(); }));
  el.querySelectorAll("[data-sound]").forEach(b => b.addEventListener("click", () => { write({ sound: b.dataset.sound === "on" }); if (session) session.sound.on = b.dataset.sound === "on"; again(); }));
}

function renderIntro() {
  if (!box) return;
  translate();
  const t = txt(), best = read()[PLACES[place()].best];
  box.innerHTML = `
    <div class="ar-intro">
      <h1>${t.title}</h1><p class="ar-sub">${t.sub[place()]}</p>
      ${choice("place", place(), Object.keys(PLACES))}
      <button class="btn accent ar-start" type="button" data-start>${t.start}</button>
      ${best ? `<p class="ar-best">${t.best}: <strong dir="ltr">${best} / 1000</strong></p>` : ""}
      ${settings()}
      <div class="ar-cols">
        <div><h2>${t.how}</h2><ol>${t.howList[mode()].map(x => `<li>${x}</li>`).join("")}</ol><p>${t.touch}</p></div>
        <div><h2>${t.keys}</h2><dl class="ar-keys">${t.keyList[mode()].map(([k, v]) => `<div><dt dir="ltr">${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div>
      </div>
      <p class="ar-note">${t.about[place()]}</p><p class="ar-note">${t.device}</p>
      ${credits()}
    </div>`;
  box.querySelector("[data-start]").addEventListener("click", start);
  listenSettings(box, renderIntro);
}
const credits = () => `<details class="ar-credits"><summary>${txt().credits}</summary><ul>${CREDITS.map(c => `<li><strong dir="ltr">${c.name}</strong><br><span dir="ltr">${c.by}</span> · <a href="${c.url}" target="_blank" rel="noopener" dir="ltr">${c.licence}</a>${c.items ? `<br><span dir="ltr">${c.items}</span>` : ""}${c.note ? `<br>${c.note[lang()]}` : ""}</li>`).join("")}</ul></details>`;

/* ---------- The stage: picture, dashboard and buttons ---------- */

function makeStage() {
  const el = document.createElement("div"), feet = pedalHtml("brake", "feet") + pedalHtml("gas", "feet");
  el.className = `ar-stage${HANDS ? " ar-hands" : ""}`;
  el.innerHTML = `
    <canvas></canvas>
    <div class="ar-top"><div class="ar-goal"><b data-turn></b><span data-situation></span></div><div class="ar-limit" dir="ltr" role="img"><b data-limit></b></div><button type="button" class="ar-round" data-tap="camera">${icon("camera")}</button><button type="button" class="ar-round" data-tap="pause">${icon("pause")}</button></div>
    <div class="ar-tip" data-tip role="status"></div>
    <div class="ar-dash" dir="ltr"><div><b data-speed>0</b><small>km/h</small></div><div class="ar-gear"><b data-gear>N</b><small data-t="gear"></small></div><div class="ar-rpm"><i data-rpm></i><small data-t="rpm"></small></div></div>
    <div class="ar-controls" dir="ltr">
      <div class="ar-side ar-left">
        <div class="ar-row"><button type="button" class="ar-round ar-signal" data-tap="signalLeft"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 4 12l7 7v-4h9V9h-9z"/></svg></button><button type="button" class="ar-round ar-signal" data-tap="signalRight"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 5 7 7-7 7v-4H4V9h9z"/></svg></button></div>
        <div class="ar-row"><div class="ar-steer ar-touch" data-hold="left" data-group="steer" role="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5"/></svg></div><div class="ar-steer ar-touch" data-hold="right" data-group="steer" role="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 4.5 16 12l-7.5 7.5"/></svg></div>${pedalHtml("clutch", "clutch")}${HANDS ? "" : feet}
        </div>
      </div>
      <div class="ar-side ar-right">
        ${leverHtml()}
        ${HANDS ? feet : ""}
      </div>
    </div>
    <div class="ar-osm" dir="ltr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · 3DBAG<span data-attribution></span></div>
    <div class="ar-coach" hidden></div>
    <div class="ar-teach" hidden></div>
    <div class="ar-load"><p data-loading></p><div><i></i></div></div>
    <div class="ar-panel" hidden role="dialog" aria-modal="true"></div>
    <div class="ar-rotate" role="alert"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="21" y="8" width="22" height="40" rx="4" class="ar-upright"/><rect x="12" y="24" width="40" height="22" rx="4"/><path d="M50 8a18 18 0 0 1 8 12m0-7v7h-7"/></svg><p lang="nl" dir="ltr">${TEXT.nl.rotate}</p><p ${langAttr(wordLang())}>${TEXT[wordLang()].rotate}</p></div>`;
  // No scrolling and no zooming while driving
  const still = e => { if (!e.target.closest?.(".ar-panel")) e.preventDefault(); };
  for (const n of ["touchmove", "gesturestart", "dblclick"]) el.addEventListener(n, still, { passive: false });
  document.activeElement?.blur();
  for (const e of document.body.children) if (!e.inert && e.tagName !== "SCRIPT") { e.inert = true; asleep.push(e); } // the page behind the game
  document.body.append(el);
  document.documentElement.classList.add("ar-open");
  return el;
}
const $ = q => stage.querySelector(q);
function labels() {
  const t = txt();
  stage.dir = LANGUAGES[lang()].dir;
  stage.querySelectorAll("[data-t]").forEach(e => { e.textContent = t[e.dataset.t]; e.lang = lang(); });
  for (const [q, name] of [['[data-tap="pause"]', "pause"], ['[data-tap="camera"]', "camera"], ['[data-tap="signalLeft"]', "left"], ['[data-tap="signalRight"]', "right"], ['[data-hold="left"]', "steerLeft"], ['[data-hold="right"]', "steerRight"]]) $(q).setAttribute("aria-label", t[name]);
  const l = LES[lang()]; $('[data-tap="hand"]').setAttribute("aria-label", l.hand); $('[data-lever="manual"]').setAttribute("aria-label", l.lever); $('[data-lever="auto"]').setAttribute("aria-label", l.selector);
  $("[data-loading]").textContent = t.loading;
}

// Whole screen and landscape. Android allows this after a tap. An iPhone does not: there the message to turn the phone helps.
async function wide() { try { await document.documentElement.requestFullscreen?.({ navigationUI: "hide" }); await screen.orientation?.lock?.("landscape"); } catch {} }
function normal() { try { screen.orientation?.unlock?.(); } catch {} if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
const upright = () => HANDS && innerHeight > innerWidth;

/* ---------- The ride ---------- */

async function start() {
  if (stage) return;
  if (HANDS) wide();
  const mine = ++loading, sound = createSound();
  sound.on = read().sound !== false; sound.unlock(); // phones only allow sound after a tap
  stage = makeStage(); labels();
  const canvas = $("canvas"), bar = $(".ar-load i");
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) throw Object.assign(new Error("no WebGL"), { noGl: true });
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    delete window.__THREE__; // the 3D car of the home page has its own three.js inside. They do not touch each other, so no warning is needed.
    const where = PLACES[place()], [{ createView, guessQuality }, { roads, situations, createLesson }] = await Promise.all([import("./view/view.js"), where.load()]);
    if (mine !== loading) return;
    translate({ situations });
    $(".ar-osm").hidden = !where.real; // the made-up district shows no map data
    const wish = read().quality || "auto";
    const view = await createView({ canvas, roads, environment: where.environment, quality: wish === "auto" ? guessQuality() : wish, time: read().clock, weather: read().weather, progress: s => { bar.style.width = s * 100 + "%"; } });
    if (mine !== loading) { view.dispose(); return; }
    session = makeSession(view, sound, wish, { ...where, roads, situations, createLesson });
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
  loading++; if (HANDS) normal();
  session?.dispose(); session = null;
  stage?.remove(); stage = null;
  for (const e of asleep.splice(0)) e.inert = false;
  document.documentElement.classList.remove("ar-open");
  renderIntro();
}

function makeSession(view, sound, wish, { roads, situations, best: record, createLesson }) {
  const startPlace = () => ({ x: roads.ROUTE.start.at[0], y: roads.ROUTE.start.at[1], heading: roads.ROUTE.start.heading * Math.PI / 180 });
  const input = createInput(stage, tap), s = { step: physics, view, sound, input, car: null, ride: null, state: "load", panel: null, driver: null, fps: 0, modes: new Set(), setQuality, setMode };
  let raf = 0, before = 0, tip = "", tipUntil = 0, turned = false, count = 0, since = 0, slow = 0, automatic = wish === "auto", passed = null, auto = null, easy = false, teaching = 0, watch = null, setup = null;
  const lever = createLever(stage, { manual: g => { const ok = s.state === "drive" && s.car.shift(g, input); return ok; }, auto: to => s.state === "drive" && auto.choose(to, input) });
  const coach = createLesson ? createCoach($(".ar-coach"), { words: () => LES[lang()], lang, sound, keys: !HANDS, adjust, skip: () => { s.lesson.skip(); fitSeat(); } }) : null;

  s.begin = async () => { fresh(); await view.addOthers(s.ride); };
  function fresh() { s.car = createCar(startPlace()); auto = createAuto(s.car, !createLesson); watch = createWatch(s.car, input); s.modes.clear(); useMode(); s.ride = createRide(roads, situations, view.surfaceAt, view.obstacles); input.indicator = null; input.reset(); passed = null; tipUntil = 0;
    stage.classList.toggle("ar-lesson", !!createLesson); input.strict = !!createLesson;
    if (createLesson) { setup = { seat: [-4, -3], mirrors: { inner: [3, -3], left: [-3, 3], right: [2, -4] } }; s.car.hand = 1; s.lesson = createLesson({ manual: !easy, car: s.car, input, ride: s.ride, auto, setup }); s.setup = setup; fitSeat(); coach.start(s.lesson); }
    const many = roads.CALM ? [roads.CALM.cars, roads.CALM.cyclists, roads.CALM.walkers] : { low: [5, 2, 1], medium: HANDS ? [7, 3, 2] : [9, 4, 3], high: [11, 5, 3] }[view.level]; s.traffic = createTraffic(roads.CALM ? { ...roads.TRAFFIC, ways: Object.fromEntries(roads.CALM.ways.map(n => [n, roads.TRAFFIC.ways[n]])) } : roads.TRAFFIC, s.ride, { cars: many[0], cyclists: many[1], walkers: many[2], seed: 1 + Math.floor(Math.random() * 1e6) }); s.ride.others = s.traffic.list; }
  s.redraw = () => { if (s.ride && s.state !== "load") view.draw(0, s.car, input, s.ride); };
  s.run = () => { drive(); raf = requestAnimationFrame(frame); };

  // The seat and the mirrors of the lesson really move what you see
  function fitSeat() { view.seat(...setup.seat); for (const [n, [x, y]] of Object.entries(setup.mirrors)) view.aim(n, x, y); }
  function adjust(x, y) {
    if (s.state !== "drive" || !s.lesson?.calm()) return; const at = s.lesson.step === "seat" ? setup.seat : setup.mirrors[s.lesson.mirror || "inner"], clamp = v => Math.max(-4, Math.min(4, v));
    at[0] = clamp(at[0] + x); at[1] = clamp(at[1] + y); fitSeat();
  }
  const arrows = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.code]; if (!d || s.state !== "drive" || !s.lesson?.calm()) return; e.preventDefault(); e.stopPropagation(); adjust(...d); };
  addEventListener("keydown", arrows, true);

  function setQuality(name) { automatic = name === "auto"; if (name !== "auto") view.setLevel(name); }
  // Easy or manual. The same car, rules and points: Easy mode only works the clutch and the gears.
  function useMode() {
    easy = mode() === "easy"; s.car.easy = easy; stage.classList.toggle("ar-is-easy", easy);
    if (!easy && Math.abs(s.car.v) < 1) s.car.gear = "N";
  }
  function setMode() { useMode(); }

  // Starts or goes on. The first time in a mode, the controls are shown for a few seconds.
  function drive() {
    s.panel = null; $(".ar-panel").hidden = true; input.reset(); if (!easy && Math.abs(s.car.v) < 1) s.car.gear = "N"; /* your foot left the clutch */ before = performance.now(); since = count = 0;
    if (read().taught?.[mode()]) { s.state = "drive"; input.enabled = true; return; }
    const t = txt(), list = t.teach[mode()][HANDS ? "touch" : "keys"], el = $(".ar-teach");
    view.draw(0, s.car, input, s.ride); hud(before);
    s.state = "teach"; teaching = 4 + list.length * 1.3; input.enabled = false; el.style.setProperty("--time", teaching + "s"); stage.classList.add("ar-teaching");
    el.innerHTML = `<div><h2>${t.teach.title}</h2><ul>${list.map(([k, v]) => `<li><b dir="ltr">${k}</b><span>${v}</span></li>`).join("")}</ul><button type="button" class="btn accent">${t.teach.go}</button><i></i></div>`;
    el.hidden = false; el.querySelector("button").addEventListener("click", taught); el.querySelector("button").focus({ preventScroll: true });
  }
  function taught() {
    if (s.state !== "teach") return;
    write({ taught: { ...read().taught, [mode()]: 1 } }); $(".ar-teach").hidden = true; stage.classList.remove("ar-teaching"); document.activeElement?.blur(); sound.unlock(); drive();
  }

  function tap(name) {
    if (name === "pause") return s.state === "drive" ? pause() : s.state === "pause" ? resume() : 0;
    if (s.state !== "drive") return;
    if (name === "camera") { view.outside = !view.outside; stage.classList.toggle("ar-outside", view.outside); write({ outside: view.outside }); return; }
    if (name === "hand") { s.car.hand = s.car.hand > .5 ? 0 : 1; sound.play("hand"); return; }
    if (name === "engine" && s.lesson && s.car.on) { s.car.stop(); return; }
    if (name === "engine" && easy) { sound.unlock(); auto.start(input); return; }
    if (name === "engine") { sound.unlock(); if (!s.car.on && input.clutch < .7 && s.car.gear !== "N") say("clutch"); s.car.start(input); }
    if (easy) { const to = { gearUp: "D", gearDown: "R", gearR: "R", gearN: "N", gearP: "P", gear4: "D" }[name]; if (to) { auto.choose(to, input); return; } }
    if (!easy && /^gear[1-5RN]$/.test(name)) { s.car.shift(name.slice(4), input); return; }
    if (name === "gearUp" || name === "gearDown") s.car.shiftBy(name === "gearUp" ? 1 : -1, input);
    if (name === "signalLeft" || name === "signalRight") { const side = name === "signalLeft" ? "left" : "right"; input.indicator = input.indicator === side ? null : side; turned = false; }
  }
  // On a phone a second finger gives no "click" while the first one holds the clutch, so the buttons react to pointerdown.
  // A click without a pointer comes from the keyboard or a screen reader.
  const onTap = e => { const b = e.target.closest("[data-tap], [data-shift], [data-auto]"); if (!b || e.type === "click" && e.detail) return; if (b.dataset.tap) tap(b.dataset.tap); if (b.dataset.shift && s.state === "drive") s.car.shift(b.dataset.shift, input); if (b.dataset.auto && s.state === "drive") auto.choose(b.dataset.auto, input); if (!b.closest(".ar-panel")) b.blur(); };
  stage.addEventListener("click", onTap); stage.addEventListener("pointerdown", onTap);
  const noMenu = e => e.preventDefault(); stage.addEventListener("contextmenu", noMenu);

  function say(name, seconds = 2.5) { tip = name; tipUntil = performance.now() + seconds * 1000; }
  function advice() {
    const { car } = s; if (s.lesson) return ""; // the instructor talks
    if (car.hand > .5 && (car.on || easy)) return LES[lang()].hints.handOff;
    if (performance.now() < tipUntil) return tip.startsWith("stall") && tip !== "stalled" ? LES[lang()].errors_[tip][1].split(". ")[0].replace(/\.?$/, ".") : tip === "good" ? `${txt().good}: ${passed.name[lang()]}` : txt().tip[tip];
    if (!car.on) return s.ride.stats.stalls ? txt().tip.stalled : txt().tip.engine;
    if (easy) return "PN".includes(auto.pos) ? LES[lang()].hints[auto.pos === "P" && input.brake < .25 ? "brakeDown" : "selD"] : auto.back ? txt().tip.reverse : car.v < .3 && s.ride.progress < 4 ? txt().tip.go : "";
    const g = Number(car.gear);
    if (!g && car.gear !== "R") return txt().tip.first;
    if (g === 1 && car.v < .4 && input.brake < .1) return txt().tip.bite;
    if (g && g < 5 && car.rpm > 3600) return txt().tip.up;
    if (g > 1 && car.rpm < 950 && input.clutch < .3) return txt().tip.down;
    return "";
  }

  function physics(dt) {
    const { car, ride } = s;
    s.modes.add(easy ? "easy" : "manual"); if (easy) auto.update(dt);
    if (s.driver) s.driver(dt); else input.update(dt, car);
    car.grip = 1 - .32 * view.air.wet; car.update(dt, input); watch.update(dt);
    for (const e of car.events.splice(0)) {
      s.lesson?.event(e);
      if (e === "stall") { ride.stalled(); say(watch.stall(), 5); sound.play("stall"); }
      else if (e === "locked") { sound.play("grind"); if (!s.lesson && auto.why === "moving") say("stopFirst"); }
      else if (e === "noStart") say("clutch");
      else if (e === "grind") { say("clutch"); sound.play("grind"); }
      else sound.play(e);
    }
    // The indicator goes off by itself after the bend
    if (input.indicator && !s.driver) { const side = input.indicator === "left" ? 1 : -1; if (car.yaw * side > .2) turned = true; else if (turned && Math.abs(car.yaw) < .06) { input.indicator = null; turned = false; } }
    ride.update(dt, car, input); s.traffic.update(dt, car);
    for (const e of s.traffic.events.splice(0)) sound.play(e.type);
    if (s.lesson) return teach(dt);
    let back = false, wrong = null;
    for (const e of ride.events.splice(0)) {
      if (e.type === "mistake" && e.kind !== "stall") wrong ||= e;
      if (e.type === "back") back = true;
      if (e.type === "passed" && e.clean) { passed = e.situation; say("good"); sound.play("good"); }
      if (e.type === "finish") return result();
    }
    if (back) { const p = ride.safePlace(); if (wrong?.kind === "crash") view.bump(.4 + wrong.value / 40); car.put(p); s.traffic.clear(p); auto.reset(); input.indicator = null; }
    if (wrong) mistake(wrong);
  }
  // In the lesson nothing stops for a panel: the instructor explains while you sit in the car
  function teach(dt) {
    const { car, ride, lesson } = s, place = p => { car.put(p); ride.move(ride.track.find(p.x, p.y).s); s.traffic.clear(p); input.indicator = null; };
    for (const e of ride.events.splice(0)) { if (e.type === "mistake") lesson.mistake(e.kind); if (e.type === "back") { view.bump(.4); place(ride.safePlace()); } }
    lesson.update(dt);
    for (const e of lesson.events.splice(0)) { if (e.type === "put") place(e.at); if (e.type === "good") sound.play("good"); if (e.type === "error") sound.play("wrong"); if (e.type === "finish") { coach.stop(); return lessonDone(); } coach.event(e); }
    coach.update(dt, easy);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const real = Math.max(0, now - before) / 1000, dt = Math.min(.05, real); before = now;
    if (upright()) { if (s.state === "drive") { input.clear(); sound.update(s.car, false); } since = count = 0; return; } // paused until the phone is turned
    if (s.state === "teach") { teaching -= real; if (teaching <= 0) taught(); return; }
    if (s.state !== "drive") return;
    physics(dt);
    if (s.state !== "load") { view.draw(dt, s.car, input, s.ride); hud(now); }
    sound.update(s.car, s.state === "drive", view.air.rain);
    count++; since += real;
    if (since >= 1) { s.fps = count / since; measure(); count = since = 0; }
  }
  // Too slow for two seconds: a few pixels less, in small steps and never below a sharp picture. Costs nothing to change.
  function measure() {
    slow = s.fps < (HANDS ? 29 : 55) ? slow + 1 : 0;
    if (automatic && slow >= 2 && view.fewer()) slow = 1;
  }

  const old = {}, set = (q, value, how = (e, v) => { e.textContent = v; }) => { if (old[q] !== value) { old[q] = value; how($(q), value); } };
  function hud(now) {
    s.car.shown = easy ? auto.pos : null; // what the dashboard of the car says
    const { car, ride } = s, t = txt(), turn = ride.turn, sit = ride.current?.data;
    set("[data-speed]", Math.round(car.kmh)); set("[data-gear]", easy ? auto.pos : car.gear); lever.show(car.gear, auto.pos);
    set("[data-rpm]", Math.round(Math.min(1, car.rpm / 6500) * 50) * 2, (e, v) => { e.style.setProperty("--rpm", v + "%"); });
    set("[data-limit]", ride.limit); $(".ar-limit").setAttribute("aria-label", `${t.limit} ${ride.limit} km/h`);
    set("[data-turn]", s.lesson ? `${t.les} · ${t[mode()]}` : turn && turn.metres < 90 ? `${t.turn[turn.turn]}${turn.exit ? ` (${t.exit[turn.exit]})` : ""} · ${Math.max(0, Math.round(turn.metres / 5) * 5)} ${t.metres}` : `${t.situation} ${Math.min(10, ride.done + 1)} ${t.of} 10`);
    set("[data-situation]", sit ? sit.location[lang()] : "");
    set("[data-tip]", advice(), (e, v) => { e.textContent = v; e.classList.toggle("show", !!v); e.classList.toggle("good", tip === "good" && performance.now() < tipUntil); });
    set("[data-attribution]", view.environment.attribution());
    set("[data-tap=engine]", `${car.on}${lang()}`, e => { e.hidden = car.on && !s.lesson; e.textContent = car.on ? LES[lang()].stop : t.engine; e.classList.toggle("on", car.on); });
    set("[data-tap=hand]", car.hand > .5, (e, v) => { e.classList.toggle("on", v); e.setAttribute("aria-pressed", String(v)); });
    const blink = !!input.indicator && now % 760 < 400; sound.tick(blink);
    for (const side of ["left", "right"]) set(`[data-tap=signal${side === "left" ? "Left" : "Right"}]`, `${blink && input.indicator === side}${input.indicator === side}`, (e, v) => { e.classList.toggle("on", v.startsWith("true")); e.setAttribute("aria-pressed", String(v.endsWith("true"))); });
    for (const p of ["gas", "brake", "clutch"]) set(`[data-hold=${p}]`, Math.round(input[p] * 40) / 40, (e, v) => { e.style.setProperty("--press", v); });
  }

  /* ---------- Panels ---------- */
  function open(state, html, actions) {
    coach?.quiet(); s.state = state; input.enabled = state === "pause"; input.reset(); sound.update(s.car, false);
    const p = $(".ar-panel");
    s.panel = () => { p.hidden = false; p.innerHTML = `<div class="ar-card">${html()}</div>`; for (const [name, f] of Object.entries(actions)) p.querySelector(`[data-${name}]`)?.addEventListener("click", f); listenSettings(p, () => s.panel()); };
    s.panel(); p.querySelector(".btn.accent")?.focus({ preventScroll: true }); p.scrollTop = 0;
  }
  function resume() { if (HANDS && !document.fullscreenElement) wide(); drive(); }
  async function again() { s.panel = null; $(".ar-panel").hidden = true; s.state = "load"; fresh(); await view.swapRide(s.ride); if (session === s) resume(); }
  const button = (name, label, look = "ghost") => `<button type="button" class="btn ${look}" data-${name}>${label}</button>`;

  function pause() { open("pause", () => `<h2>${txt().pause}</h2>${settings()}<div class="ar-actions">${button("resume", txt().resume, "accent")}${button("restart", txt().restart)}${button("exit", txt().exit)}</div>`, { resume, restart: again, exit: stop }); }

  function mistake(e) {
    sound.play(e.kind === "crash" ? "crash" : "wrong");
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
    const { ride } = s, score = ride.score, best = read()[record] || 0, better = score > best, st = ride.stats;
    if (better) write({ [record]: score }); // only on this device, see start.js
    window.renderGames?.();
    open("result", () => {
      const t = txt(), l = lang(), time = `${Math.floor(st.time / 60)}:${String(Math.floor(st.time % 60)).padStart(2, "0")}`;
      return `<h2>${t.result}</h2><p class="ar-score"><b dir="ltr">${score}</b> / 1000 ${t.points}</p><p class="ar-grade">${t.grade[score >= 850 ? 2 : score >= 550 ? 1 : 0]}${better ? ` · ${t.record}` : ""}</p>
        <p class="ar-used">${t.mode}: <strong>${[...s.modes].map(m => t[m]).join(" + ")}</strong></p>
        <dl class="ar-facts"><div><dt>${t.mistakes}</dt><dd>${st.mistakes}</dd></div><div><dt>${t.time}</dt><dd dir="ltr">${time}</dd></div><div><dt>${t.stalls}</dt><dd>${st.stalls}</dd></div><div><dt>${t.topSpeed}</dt><dd dir="ltr">${Math.round(st.top)} km/h</dd></div><div><dt>${t.hard}</dt><dd>${st.hard}</dd></div><div><dt>${t.best}</dt><dd>${Math.max(best, score)}</dd></div></dl>
        <h3>${t.summary}</h3><ol class="ar-list">${ride.list.map(x => `<li class="${x.faults.length ? "bad" : "ok"}"><span>${x.data.name[l]}${x.faults.length ? `<small>${x.faults.map(f => typeof t.mistake[f.kind] === "function" ? t.mistake[f.kind](f.value) : t.mistake[f.kind]).join(" ")}</small>` : ""}</span><b>${Math.max(0, x.score)}</b></li>`).join("")}</ol>
        <p class="ar-note">${t.device}</p><div class="ar-actions">${button("replay", t.replay, "accent")}${button("back", t.back)}</div>`;
    }, { replay: again, back: () => { stop(); location.hash = "games"; } });
  }

  function lessonDone() {
    const { lesson, ride } = s, which = mode(), all = lesson.results.every(r => r.done); if (all) write({ lesson: { ...read().lesson, [which]: 1 } });
    sound.play("good");
    open("result", () => {
      const t = txt(), l = LES[lang()], name = x => (which === "easy" && l.easySteps[x] || l.steps[x])[0], say = r => !r.done ? l.skipped : r.errors.length ? [...new Set(r.errors)].map(e => l.errors_[e][0]).join(" ") : "";
      return `<h2>${l.result} · ${t[which]}</h2><p class="ar-grade">${l.end[all ? "good" : "part"]}</p>
        <dl class="ar-facts"><div><dt>${t.mistakes}</dt><dd>${lesson.results.reduce((n, r) => n + r.errors.length, 0)}</dd></div><div><dt>${t.stalls}</dt><dd>${ride.stats.stalls}</dd></div><div><dt>${t.time}</dt><dd dir="ltr">${Math.floor(ride.stats.time / 60)}:${String(Math.floor(ride.stats.time % 60)).padStart(2, "0")}</dd></div></dl>
        <ol class="ar-list">${lesson.results.map((r, i) => `<li class="${say(r) ? "bad" : "ok"}"><span>${name(lesson.names[i])}${say(r) ? `<small>${say(r)}</small>` : ""}</span><b aria-hidden="true">${r.done ? "✓" : "–"}</b></li>`).join("")}</ol>
        ${which === "easy" ? `<p class="ar-note">${l.hold}</p>` : ""}<div class="ar-actions">${button("replay", l.again, "accent")}${button("back", l.free)}</div>`;
    }, { replay: again, back: stop });
  }

  if (read().outside) { view.outside = true; stage.classList.add("ar-outside"); }
  const hide = () => { if (document.hidden && s.state === "drive") pause(); };
  document.addEventListener("visibilitychange", hide);
  observer = new ResizeObserver(() => { view.resize(); if (s.state !== "load" && s.car && !upright()) view.draw(0, s.car, input, s.ride); }); observer.observe(stage);
  s.dispose = () => { cancelAnimationFrame(raf); observer.disconnect(); document.removeEventListener("visibilitychange", hide); removeEventListener("keydown", arrows, true); coach?.stop(); lever.dispose(); input.dispose(); sound.dispose(); view.dispose(); };
  return s;
}
