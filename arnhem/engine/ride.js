// ride.js
// The ride: plays the situations and judges what the driver does. It reads the data of roads.js and situations.js and knows
// nothing about 3D or the map. The environment only answers one question: what is the surface at this place?
import { makeTrack } from "./track.js";
import { CAR } from "./physics.js";

const COST = { big: 60, small: 20, stall: 10, loose: 15 };
const HALF = { car: 2.1, cyclist: .9, walker: .3 };
const NOSE = CAR.length / 2;

export function createRide(roads, situations, surfaceAt, obstacles = []) {
  const track = makeTrack(roads.ROUTE.laps.flat());
  const lapEnd = makeTrack(roads.ROUTE.laps[0]).length;
  const place = {}; // distance of every named point along the ride
  for (const [name, p] of Object.entries(roads.POINTS)) place[name] = track.find(...p.at, p.lap ? lapEnd : 0, p.lap ? track.length : lapEnd).s;
  const spot = ([name, metres = 0]) => { if (!(name in place)) throw new Error("Unknown point: " + name); return place[name] + metres; };
  const paths = Object.fromEntries(Object.entries(roads.PATHS).map(([name, p]) => [name, makeTrack(p)]));
  const turns = roads.TURNS.map(t => ({ ...t, s: track.find(...t.at, t.lap ? lapEnd : 0, t.lap ? track.length : lapEnd).s }));

  const list = situations.map(data => ({
    data, from: spot(data.from), to: spot(data.to), state: "wait", score: 100, faults: [], step: 0, stepTime: 0, still: 0,
    actors: data.actors.map(a => ({ ...a, track: paths[a.path], active: false, done: false, s: 0, v: 0, hold: 0, x: 0, y: 0, heading: 0, meetS: place[(a.meet || [a.at])[0]], situation: data.id }))
  }));
  for (const sit of list) for (const a of sit.actors) { const p = roads.POINTS[(a.meet || [a.at])[0]].at; a.cross = a.track.find(...p).s; }

  const ride = {
    track, place, list, lights: Object.fromEntries(Object.entries(roads.LIGHTS).map(([k, l]) => [k, l.always || "green"])),
    actors: list.flatMap(s => s.actors), others: [], progress: 0, off: 0, finished: false, events: [], loose: 0,
    stats: { time: 0, stalls: 0, top: 0, hard: 0, mistakes: 0 },
    get current() { return list.find(s => s.state === "on") || null; },
    get done() { return list.filter(s => s.state === "done").length; },
    get score() { return Math.max(0, list.reduce((n, s) => n + (s.state === "done" || s.faults.length ? Math.max(0, s.score) : 0), 0) - ride.loose); },
    get limit() { return roads.FAST.find(f => ride.progress >= place[f.from] && ride.progress < place[f.to])?.max || 30; },
    get turn() { const t = turns.find(t => t.s > ride.progress - 1); return t && { turn: t.turn, exit: t.exit, metres: t.s - ride.progress }; }
  };

  let start = null, timers = {}, braking = false, front = null;

  function fault(kind, { sit = ride.current, minor = false, value, again = false } = {}) {
    if (sit && !again && sit.faults.some(f => f.kind === kind)) return;
    if (!sit && timers["loose" + kind] > ride.stats.time - 12) return;
    timers["loose" + kind] = ride.stats.time;
    const f = { kind, minor, value, situation: sit?.data || null };
    if (sit) { sit.faults.push(f); sit.score -= kind === "stall" ? COST.stall : minor ? COST.small : COST.big; }
    else ride.loose += COST.loose;
    if (kind !== "stall") ride.stats.mistakes++;
    ride.events.push({ type: "mistake", ...f });
  }
  // True when something was true long enough without a break
  const lasting = (name, yes, seconds, dt) => (timers[name] = yes ? (timers[name] || 0) + dt : 0) >= seconds;

  function moveActors(dt, car) {
    for (const sit of list) for (const a of sit.actors) {
      if (a.done) continue;
      if (!a.active) {
        const go = a.when === "engine" ? car.on : ride.progress >= spot(a.when);
        if (!go || sit.state === "done") continue;
        if (a.back !== undefined) a.s = a.cross - a.back;
        else {
          const eta = Math.max(0, a.meetS - ride.progress - NOSE) / Math.max(4.6, car.v * .8);
          a.s = a.cross - a.speed * (eta + a.meet[1]);
        }
        if (a.s < 0) { a.hold = -a.s / a.speed; a.s = 0; }
        a.active = true; a.v = a.speed;
      }
      if (a.hold > 0) { a.hold -= dt; a.v = 0; }
      else {
        // They brake for a car that stands in the way, and for each other
        const p = a.track.at(a.s), look = HALF[a.kind] + 1.2 + a.v * .8;
        const blocked = (x, y, r) => { const dx = x - p.x, dy = y - p.y, ahead = dx * Math.cos(p.heading) + dy * Math.sin(p.heading), beside = Math.abs(dx * Math.sin(p.heading) - dy * Math.cos(p.heading)); return ahead > 0 && ahead < look + r && beside < (r === NOSE ? 1.35 : r); };
        const stop = blocked(car.x, car.y, NOSE) || ride.others.some(o => o.active && (Math.cos(o.heading - p.heading) > .3 && blocked(o.x, o.y, HALF[o.kind]) || a.kind !== "walker" && o.kind === "walker" && o.crossing && blocked(o.x, o.y, 1.9) && (o.x - p.x) * Math.cos(p.heading) + (o.y - p.y) * Math.sin(p.heading) > HALF[a.kind] + .9)) || sit.actors.some(o => o !== a && o.active && !o.done && o.path === a.path && o.s > a.s && o.s - a.s < look + HALF[o.kind]);
        a.v += Math.max(-6 * dt, Math.min(2.2 * dt, (stop ? 0 : a.speed) - a.v));
        a.s += Math.max(0, a.v) * dt;
      }
      a.halt = a.v < .3 && !(a.hold > 0) ? (a.halt || 0) + dt : 0; a.polite = a.halt > 1 ? 4 : Math.max(0, (a.polite || 0) - dt); // who waited for you just now does not count as passed over
      Object.assign(a, a.track.at(a.s));
      if (a.s >= a.track.length - .3) { a.done = true; a.active = false; }
    }
  }

  function moveLights(dt, car) {
    for (const sit of list) {
      const step = sit.data.lights?.[sit.step];
      if (!step) continue;
      sit.stepTime += dt;
      sit.still = Math.abs(car.v) < .2 ? sit.still + dt : 0;
      const ready = step.at ? ride.progress >= spot(step.at) : step.after !== undefined ? sit.stepTime >= step.after : sit.still >= step.stopped;
      if (!ready) continue;
      ride.lights[step.light] = step.set; sit.step++; sit.stepTime = 0; sit.still = 0;
    }
  }

  const CHECK = {
    giveWay(c, sit, car) {
      const s = place[c.at], inside = c.moving ? Math.hypot(car.x - start.x, car.y - start.y) > .7 && ride.progress < s + 3 : front > s - 1.3 && ride.progress - NOSE < s + .8;
      if (!inside || !c.moving && Math.abs(car.v) < .15 && front < s - .6) return;
      for (const id of c.to) {
        const a = sit.actors.find(a => a.id === id), rest = a.cross - a.s;
        if (a.active && !a.done && !a.polite && rest > -(HALF[a.kind] + .5) && rest / Math.min(a.speed, Math.max(a.v, a.speed * .55)) < c.gap) { for (const o of sit.actors) o.missed = true; return fault("giveWay", { sit }); } // one mistake, not also a crash
      }
    },
    light(c, sit, car, dt, before) { const s = place[c.line]; if (before < s && front >= s && ride.lights[c.light] === "red") fault("light", { sit }); },
    signal(c, sit, car, dt, before, input) { const s = place[c.at]; if (before < s && front >= s && input.indicator !== c.side) fault("signal", { sit, minor: c.minor }); },
    speed() {}, // the highest speed is watched everywhere, see below
    gear(c, sit, car, dt, before, input) { const g = Number(car.gear); if (lasting("gear", car.kmh > 16 && input.clutch < .2 && Math.abs(car.accel) < .8 && !(g >= c.low && g <= c.high), 3.5, dt)) fault("gear", { sit, minor: c.minor }); }
  };

  // Where a car touches something: three circles over its length
  function touch(car) {
    for (const k of [-1.25, 0, 1.25]) {
      const x = car.x + Math.cos(car.heading) * k, y = car.y + Math.sin(car.heading) * k;
      const kind = surfaceAt(x, y);
      if (kind === "building" || kind === "water") return { solid: true };
      for (const o of obstacles) if (Math.hypot(o.x - x, o.y - y) < o.r + .82) return { solid: true };
      for (const a of ride.actors) if (a.active && !a.done && a.hold <= 0 && !a.missed) {
        for (const m of a.kind === "car" ? [-1.25, 0, 1.25] : [0]) if (Math.hypot(a.x + Math.cos(a.heading) * m - x, a.y + Math.sin(a.heading) * m - y) < (a.kind === "car" ? 1.5 : 1.15)) return { actor: a };
      }
    }
    // Someone of the other traffic. Who stands still and is hit did nothing wrong.
    for (const a of ride.others) if (a.active && Math.abs(car.v) > .7 && Math.hypot(a.x - car.x, a.y - car.y) < 6) for (const k of [-1.25, 0, 1.25]) for (const m of a.kind === "car" ? [-1.25, 0, 1.25] : [0])
      if (Math.hypot(a.x + Math.cos(a.heading) * m - car.x - Math.cos(car.heading) * k, a.y + Math.sin(a.heading) * m - car.y - Math.sin(car.heading) * k) < (a.kind === "car" ? 1.6 : 1.15)) return { other: a };
    return null;
  }

  ride.update = (dt, car, input) => {
    if (ride.finished) return;
    start ||= { x: car.x, y: car.y };
    const near = track.find(car.x, car.y, ride.progress - 12, ride.progress + 25), before = front ?? near.s + NOSE;
    ride.progress = near.s; ride.off = near.off; ride.away = near.away; front = near.s + NOSE;
    const st = ride.stats;
    if (car.on || Math.abs(car.v) > .1) st.time += dt;
    st.top = Math.max(st.top, car.kmh);
    if (car.accel < -6.2 && !braking) st.hard++;
    braking = car.accel < -5;

    for (const sit of list) {
      if (sit.state === "wait" && front >= sit.from && !ride.current) { sit.state = "on"; ride.events.push({ type: "begin", situation: sit.data }); }
      if (sit.state === "on" && ride.progress >= sit.to) { sit.state = "done"; for (const a of sit.actors) if (!a.active) a.done = true; ride.events.push({ type: "passed", situation: sit.data, clean: !sit.faults.length }); }
    }
    moveLights(dt, car);
    moveActors(dt, car);
    const now = ride.current;
    if (now) for (const c of now.data.checks) CHECK[c.do](c, now, car, dt, before, input);

    if (lasting("speed", car.kmh > ride.limit + 4, 1.2, dt)) { timers.speed = 0; fault("speed", { value: ride.limit, minor: !now?.data.checks.some(c => c.do === "speed") }); }
    const kind = surfaceAt(car.x, car.y); car.rough = [-1, 1].some(k => ["path", "grass"].includes(surfaceAt(car.x + Math.sin(car.heading) * k * .75, car.y - Math.cos(car.heading) * k * .75))); const wide = roads.ROUTE.wide || (near.s < 14 ? 5 : 3.6);
    if (near.away > wide || lasting("road", !["road", "park", "cycle"].includes(kind) && near.away > 1.4, .5, dt)) { fault("road", { again: true }); ride.events.push({ type: "back" }); }
    const hit = touch(car);
    if (hit) { if (hit.actor) hit.actor.done = true; if (hit.other) hit.other.active = false; fault("crash", { again: true, value: Math.round(car.kmh) }); ride.events.push({ type: "back" }); }
    if (ride.progress >= place.finish) { ride.finished = true; for (const s of list) if (s.state !== "done") s.state = "done"; ride.events.push({ type: "finish" }); }
  };
  // True while the situations need the traffic lights: from a while before a junction until you are over it
  const need = [["teeth", -75, "merge", 10], ["mainLine", -95, "cycleCross", 12], ["walkLine", -85, "walkCross", 10], ["mainLine2", -125, "onComing", 12]].filter(([a, , b]) => a in place && b in place).map(([a, m, b, n]) => [spot([a, m]), spot([b, n])]);
  ride.lightsBusy = () => need.some(([a, b]) => ride.progress > a && ride.progress < b);
  ride.move = s => { ride.progress = s; front = null; }; // put somewhere else on the way
  ride.stalled = () => { ride.stats.stalls++; fault("stall", { minor: true }); };
  // A safe place on the road, a little before the spot where it went wrong
  ride.safePlace = () => {
    const s = Math.max(0, ride.progress - 5);
    if (s < 6) return roads.ROUTE.start.at && { x: roads.ROUTE.start.at[0], y: roads.ROUTE.start.at[1], heading: roads.ROUTE.start.heading * Math.PI / 180 };
    return track.at(s);
  };
  return ride;
}
