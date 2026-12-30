// lesson.js: the driving instructor. No 3D and no words here, only what the instructor sees and decides, so it can be tested alone.
// Nothing is recorded: every frame the instructor looks at the pedals, the lever, the revs and the road, and gives the next instruction.
//   steps   what you learn, in order. A step is done when the car really did it
//   hint    the instruction of this moment (words: data/les-text.js)
//   error   what went wrong. Found from what your feet did just before
import { clutchGrip } from "./physics.js";
import { LANE, BAY } from "../data/les-roads.js";

export const STEPS = {
  manual: ["seat", "mirrors", "pedals", "engine", "gear1", "bite", "look", "moveOff", "stop", "again", "gears", "slow", "halt", "reverse", "park", "secure"],
  easy: ["seat", "mirrors", "pedals", "lever", "engine", "driveD", "look", "creep", "moveOff", "stop", "speed", "halt", "reverse", "park", "secure"]
};
const biting = c => { const g = clutchGrip(c.input.clutch); return g > .04 && g < .27; };
const still = c => Math.abs(c.car.v) < .06;

// What did the feet do just before? Also used in the ride, to say why the engine stalled.
export function createWatch(car, input) {
  let now = 0, last = input.clutch, drop = 0, fastAt = -9, brakedAt = -9;
  return {
    update(dt) {
      now += dt; const rate = (last - input.clutch) / Math.max(dt, 1e-3); last = input.clutch;
      drop = rate > 1.9 ? drop + rate * dt : 0; if (drop > .25) fastAt = now;
      if (input.brake > .08 && Math.abs(car.v) > .8) brakedAt = now;
    },
    stall() {
      if (car.hand > .5) return "stallHand";
      if (now - brakedAt < 1.2) return "stallBrake";
      if (Number(car.gear) > 1) return "stallGear";
      if (now - fastAt < 1.4) return "stallFast";
      return "stallGas";
    }
  };
}

export function createLesson({ manual, car, input, ride, auto, setup, at = 0 }) {
  const names = STEPS[manual ? "manual" : "easy"], watch = createWatch(car, input), timers = {}, seen = {};
  const lesson = { names, index: at, hint: "", error: null, events: [], finished: false, results: names.map(() => ({ done: false, errors: [] })), get step() { return names[lesson.index]; } };
  let m = {}, now = 0, rest = 0;
  const c = { car, input };
  const lasting = (name, yes, seconds, dt) => (timers[name] = yes ? (timers[name] || 0) + dt : 0) >= seconds;
  const wrong = name => {
    if (now - (seen[name] ?? -99) < 7) return; seen[name] = now;
    lesson.error = { name, until: now + 11 }; lesson.results[lesson.index]?.errors.push(name); lesson.events.push({ type: "error", name });
  };
  const put = name => { lesson.events.push({ type: "put", at: ride.track.at(ride.place[name]) }); m.moved = false; };

  /* ---------- What to do now? ---------- */
  // From standing still to driving, in the gear that is asked for. "" when the car drives well
  function away(gear = "1") {
    if (!manual) {
      const to = gear === "R" ? "R" : "D";
      if (!car.on) return !"PN".includes(auto.pos) ? "selN" : input.brake < .25 ? "brakeDown" : "startAuto";
      if (auto.pos !== to) return Math.abs(car.v) > .6 ? "brakeStop" : input.brake < .25 ? "brakeDown" : "sel" + to;
      if (car.hand > .5) return "handOff";
      return Math.abs(car.v) < .5 && input.brake > .1 ? "brakeUp" : "";
    }
    if (!car.on) return input.clutch < .7 ? "clutchDown" : "start";
    if (gear !== "R" && car.v > 2.8) return ""; // rolling well: from here on it is about changing gear
    const right = gear === "R" ? car.gear === "R" : Number(car.gear) > 0 && !(still(c) && car.gear !== "1");
    if (!right) return Math.abs(car.v) > 1 && gear === "R" ? "brakeStop" : input.clutch < .7 ? "clutchDown" : "gear" + gear;
    if (Math.abs(car.v) < .5) {
      if (input.clutch > .66) return "toBite";
      if (car.hand > .5) return "handOff";
      return input.brake > .1 ? "brakeUp" : input.gas < .12 ? "gas" : "clutchUp";
    }
    return input.clutch > .12 ? "clutchUp" : "";
  }
  function shift(to, kmh) { // up or down to a gear while driving
    if (car.gear === to) return input.clutch > .12 ? "clutchUpFast" : "";
    if (car.kmh < kmh && input.clutch < .4) return "faster";
    return input.clutch < .7 ? "clutchIn" : "gear" + to;
  }
  // To the middle of the lane, or into the bay
  function steer(y) {
    if (Math.abs(car.v) < .5 || Math.abs(y - car.y) < .5 && Math.abs(car.heading) < .06) return "";
    const wish = Math.max(-.22, Math.min(.22, (y - car.y) * .11)), more = wish - Math.atan2(Math.sin(car.heading), Math.cos(car.heading));
    return more > .07 ? "steerLeft" : more < -.07 ? "steerRight" : "straight";
  }
  function stopping() {
    if (still(c)) return manual ? input.clutch < .7 && car.gear !== "N" ? "clutchDown" : "gearN" : input.brake > .1 ? "brakeHold" : "brakeDown";
    if (input.gas > .05) return "gasUp";
    if (manual && car.kmh < 14 && input.clutch < .7) return "clutchIn";
    return input.brake < .1 ? "brakeSoft" : "brakeHold";
  }
  const moved = () => { if (Math.abs(car.v) > 1.6) m.moved = true; if (!car.on) m.moved = false; return m.moved; };
  const stopped = () => moved() && still(c) && car.on && (manual ? car.gear === "N" : input.brake > .1);
  const inBay = () => car.x > BAY.from + 1.5 && car.x < BAY.to - 1.5 && Math.abs(car.y - BAY.y) < .95 && Math.abs(Math.sin(car.heading)) < .16;

  /* ---------- The steps: hint() is the instruction of this moment, done() looks if it really happened ---------- */
  const S = {
    seat: { calm: true,
      hint: () => setup.seat[0] < -1 ? "seatForward" : setup.seat[0] > 1 ? "seatBack" : setup.seat[1] < -1 ? "seatUp" : setup.seat[1] > 1 ? "seatDown" : "fine",
      done: dt => lasting("seat", lesson.hint === "fine", 1.2, dt) },
    mirrors: { calm: true,
      hint() { const name = ["inner", "left", "right"].find(n => setup.mirrors[n][0] || setup.mirrors[n][1]); lesson.mirror = name || lesson.mirror || "inner"; if (!name) return "fine"; const [x, y] = setup.mirrors[name]; return y > 0 ? "mirrorDown" : y < 0 ? "mirrorUp" : x > 0 ? "mirrorLeft" : "mirrorRight"; },
      done: dt => lasting("mirrors", lesson.hint === "fine", 1, dt) },
    pedals: {
      hint() { if (input.clutch > .95) m.clutch = true; if (input.brake > .6) m.brake = true; if (input.gas > .5) m.gas = true; return manual && !m.clutch ? "tryClutch" : !m.brake ? "tryBrake" : !m.gas ? "tryGas" : "fine"; },
      done: dt => lasting("pedals", lesson.hint === "fine", .6, dt) },
    engine: { hint: () => car.on ? "fine" : manual ? car.gear !== "N" && input.clutch < .7 || input.clutch < .7 ? "clutchDown" : "start" : away(), done: dt => lasting("engine", car.on, 1, dt) },
    gear1: { hint: () => !car.on ? away() : input.clutch < .7 && car.gear !== "1" ? "clutchDown" : car.gear !== "1" ? "gear1" : "clutchKeep", done: dt => lasting("gear1", car.on && car.gear === "1" && input.clutch > .6, .8, dt) },
    bite: {
      hint: () => !car.on || car.gear !== "1" ? away() : biting(c) ? "biteHold" : input.clutch > .6 ? "toBite" : "biteBack",
      done: dt => lasting("bite", car.on && car.gear === "1" && biting(c), 1.1, dt) },
    look: {
      hint() { if (input.look < -.4) m.look = true; return input.indicator !== "left" ? "signalLeft" : !m.look ? "lookLeft" : "fine"; },
      done: dt => lasting("look", m.look && input.indicator === "left", .5, dt) },
    moveOff: { hint: () => away() || (manual && car.gear !== "N" && input.clutch > .12 ? "clutchUp" : "") || steer(LANE) || (car.v < 2 ? "gas" : "straight"), done: dt => lasting("moveOff", car.on && car.v > 1 && Math.abs(car.y - LANE) < .9 && (!manual || input.clutch < .12), .8, dt) },
    stop: { hint: () => !moved() && !still(c) || !m.moved && still(c) ? away() || "gas" : stopping(), done: dt => lasting("stop", stopped(), .5, dt) },
    again: { hint: () => away() || shift("2", 15) || steer(LANE) || "fine", done: dt => lasting("again", car.on && car.gear === "2" && input.clutch < .12 && car.kmh > 10, .7, dt) },
    gears: { hint() { if (car.v < 2) return away() || "faster"; const g = Number(car.gear); if (input.clutch < .12) m.from = g; const to = g > (m.from || 1) ? g : Math.min(4, (m.from || 1) + 1); return g >= 4 ? shift(String(g), 0) || "faster" : shift(String(to), [0, 0, 15, 28, 42][to]) || "faster"; },
      done: dt => lasting("gears", car.on && Number(car.gear) >= 4 && input.clutch < .12 && car.kmh > 36, .8, dt) },
    slow: { hint() { if (car.v < 2) return away() || shift("2", 14); return car.kmh > 26 ? input.gas > .05 ? "gasUp" : input.brake < .08 ? "brakeSoft" : "brakeHold" : car.gear === "2" && input.brake > .08 ? "brakeUp" : shift("2", 0) || "fine"; },
      done: dt => lasting("slow", car.on && car.gear === "2" && input.clutch < .12 && car.kmh > 7 && car.kmh < 29, .7, dt) },
    halt: { hint: () => S.stop.hint(), done: dt => lasting("halt", stopped(), .5, dt) },
    reverse: {
      hint() { m.x ??= car.x; const far = m.x - car.x; return far > 6 ? still(c) ? "fine" : manual && input.clutch < .7 ? "clutchIn" : "brakeStop" : away("R") || (input.look ? "backSlow" : "lookBack"); },
      done: dt => lasting("reverse", m.x - car.x > 6 && still(c) && car.on, .5, dt) },
    park: {
      hint() {
        if (inBay()) return still(c) ? "fine" : stopping();
        const far = BAY.from - 6 - car.x; m.far = Math.max(0, Math.round(far / 5) * 5);
        if (away()) return away();
        if (manual && Number(car.gear) > 1 && input.clutch > .12 && car.kmh > 9) return "clutchUpFast";
        if (far > 45) return manual ? car.gear === "1" ? shift("2", 15) || "driveOn" : car.kmh > 32 ? "slower" : "driveOn" : car.kmh > 40 ? "slower" : "driveOn";
        if (input.indicator !== "right" && car.y > 121.5) return "signalRight";
        if (car.kmh > 14) return "slower";
        if (far > 0) return "bayComes";
        return car.x > BAY.to - 5 ? "brakeStop" : steer(BAY.y) || "straight";
      },
      done: dt => lasting("park", inBay() && still(c), .6, dt) },
    secure: {
      hint() {
        if (car.hand < .5) return "handOn";
        if (!manual) return auto.pos !== "P" ? "selP" : car.on ? "engineOff" : "fine";
        if (car.on) return car.gear !== "N" ? input.clutch < .7 ? "clutchDown" : "gearN" : "engineOff";
        return car.gear !== "1" ? input.clutch < .7 ? "clutchDown" : "gear1" : "fine";
      },
      done: dt => lasting("secure", car.hand > .5 && !car.on && still(c) && (manual ? car.gear === "1" : auto.pos === "P"), .8, dt) },
    // Only for the automatic
    lever: { hint: () => "sel" + (["R", "N", "P"].find(p => !(m.tried ||= {})[p]) || "P"), done(dt) { (m.tried ||= {}); if (auto.pos !== "P" || m.tried.N) m.tried[auto.pos] = true; if (auto.pos === "P" && input.brake < .25 && !m.tried.N) lesson.hint = "brakeDown"; return lasting("lever", m.tried.R && m.tried.N && auto.pos === "P", .5, dt); } },
    driveD: { hint: () => !car.on ? away() : auto.pos !== "D" ? input.brake < .25 ? "brakeDown" : "selD" : input.brake > .1 ? "fine" : "brakeDown", done: dt => lasting("driveD", car.on && auto.pos === "D" && input.brake > .1, .7, dt) },
    creep: { hint: () => away() || "creeping", done: dt => lasting("creep", car.on && car.v > .8 && input.gas < .05, .9, dt) },
    speed: { hint: () => away() || (car.kmh < 42 ? "faster" : "fine"), done: dt => lasting("speed", car.kmh > 40, .8, dt) }
  };
  lesson.calm = () => !!S[lesson.step]?.calm; // the feet have nothing to do: the arrow keys move the seat and the mirrors

  function next(done) {
    if (lesson.finished) return;
    lesson.results[lesson.index].done = done; for (const k in timers) timers[k] = 0; m = {};
    lesson.events.push({ type: done ? "good" : "skip", step: lesson.step }); if (done) lesson.error = null;
    lesson.index++; rest = done ? .9 : 0; if (lesson.index >= names.length) { lesson.finished = true; lesson.events.push({ type: "finish" }); }
  }
  lesson.skip = () => { if (lesson.step === "seat") setup.seat = [0, 0]; if (lesson.step === "mirrors") for (const n in setup.mirrors) setup.mirrors[n] = [0, 0]; next(false); };
  lesson.metres = () => m.far || 0;

  // What the car says: "stall", "grind", "noStart", "locked"
  lesson.event = e => {
    if (e === "stall") { m.moved = false; wrong(watch.stall()); }
    if (e === "grind") wrong({ clutch: "grindClutch", reverse: "grindReverse", forward: "grindForward", low: "grindLow" }[car.why] || "grindClutch");
    if (e === "noStart") wrong("startClutch");
    if (e === "locked") wrong({ moving: "selMoving", brake: "selBrake", startGear: "startGear", startBrake: "startBrake" }[auto?.why] || "selBrake");
  };
  // What the ride says: off the road, touched something, too fast
  lesson.mistake = kind => { if (["road", "crash", "speed"].includes(kind)) wrong(kind); };

  lesson.update = dt => {
    if (lesson.finished) return;
    now += dt; watch.update(dt); rest -= dt;
    if (lesson.error && now > lesson.error.until) lesson.error = null;
    const g = Number(car.gear);
    if (lasting("revs", car.on && car.rpm > 4600, 1, dt)) wrong(manual ? input.clutch > .5 || !g ? "revFree" : "revHigh" : "revFree");
    if (lasting("low", manual && car.on && g > 2 && input.clutch < .1 && car.rpm < 1000 && car.v > 1, 1.6, dt)) wrong("revLow");
    if (lasting("half", manual && input.clutch > .14 && input.clutch < .7 && car.v > 4, 3.5, dt)) wrong("halfClutch");
    if (lasting("hand", car.hand > .5 && Math.abs(car.v) > .7, .7, dt)) wrong("handOn");
    if (lasting("back", car.v < -2.8, .5, dt)) wrong("backFast");
    // The end of the road comes closer: back to a place with room
    if (lesson.step === "park" ? ride.progress > ride.place.passed && !inBay() : lesson.step !== "secure" && ride.progress > ride.place.passed) { lesson.events.push({ type: "again" }); put(lesson.step === "park" ? "beforeBay" : "straight"); }
    const step = S[lesson.step]; if (rest > 0) { lesson.hint = "good"; return; }
    lesson.hint = step.hint(); if (step.done(dt)) next(true);
  };
  return lesson;
}
