// traffic.js: the traffic that is always there. No 3D here, only numbers, so it can be tested alone.
// Nobody follows a recorded film: every driver looks ahead, keeps distance, brakes for lights, gives way and reacts to you.
//   ways      where they go, from data/roads.js (TRAFFIC)
//   ride      the lights, and the road users of the situations: for them the traffic brakes as well
import { makeTrack } from "./track.js";

const SIZE = { car: { half: 2.15, wide: .95, speed: 7.9, go: 1.6, brake: 2.4, gap: 2.2 }, cyclist: { half: .9, wide: .35, speed: 4.7, go: .9, brake: 1.8, gap: 1.2 }, walker: { half: .3, wide: .3, speed: 1.3, go: 2, brake: 3, gap: .5 } };
const YOU = { half: 2.15, wide: .95 };
const HARD = 7.5; // the strongest braking, only in an emergency

// Is there room for a to drive on past o, who stands still? Then a is the one to go when they wait for each other
const parts3 = (kind, x, y, h) => (kind === "car" ? [-1.45, 0, 1.45] : [0]).map(k => [x + Math.cos(h) * k, y + Math.sin(h) * k]);
function room(a, o) {
  const still = parts3(o.kind, o.x, o.y, o.heading), wide = (a.kind === "car" ? .95 : .4) + (o.kind === "car" ? .95 : .4);
  for (let q = .5; q < 9; q += .5) { const p = a.way.track.at(a.s + q), h = p.heading; if (a.back) return false; if (parts3(a.kind, p.x, p.y, h).some(([x, y]) => still.some(([u, v]) => Math.hypot(x - u, y - v) < wide))) return false; }
  return true;
}

export function createTraffic(data, ride, { cars = 8, cyclists = 3, walkers = 2, seed = 7 } = {}) {
  let rnd = seed; const random = () => (rnd = rnd * 16807 % 2147483647) / 2147483647;
  const ways = {};
  for (const [name, w] of Object.entries(data.ways)) {
    const track = makeTrack(w.line), at = p => track.find(...p).s;
    // How fast can you go through every bend? At most 2 m/s2 to the side.
    const calm = track.list.map((_, i) => { const a = track.at(i * track.step - 2), b = track.at(i * track.step + 2), turn = Math.abs(Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading))) / 4; return Math.sqrt(2 / Math.max(turn, .003)); });
    ways[name] = { ...w, name, track, calm, stops: (w.stops || []).map(x => ({ ...x, s: at(x.at) })), gives: (w.gives || []).map(x => ({ ...x, s: at(x.at), stop: x.stop ? at(x.stop) : at(x.at) - (w.kind === "car" ? 2.6 : 1.2) })), turns: (w.turns || []).map(([p, side]) => ({ s: at(p), side })), cross: (w.cross || []).map(at), change: w.change && { to: w.change.to, from: at(w.change.from), until: at(w.change.until) },
      fast: w.kind === "car" ? data.fast.map(f => { const a = track.find(...f.from), b = track.find(...f.to); return a.away < 5 && b.away < 5 && b.s > a.s ? [a.s, b.s] : a.away < 5 && b.away >= 5 ? [a.s, a.s + 60] : null; }).filter(Boolean) : [] };
  }
  const list = [], traffic = { list, ways, events: [], stats: { hard: 0, changes: 0, waits: 0 } };
  const make = (kind, i) => { const a = { id: list.length, kind, ...SIZE[kind], active: false, x: 0, y: 0, heading: 0, v: 0, s: 0, way: null, brakes: false, blink: 0, rest: i * 1.3, stuck: 0, own: .9 + random() * .2, mood: 1 + random() * .5, from: 0, slide: 0 }; list.push(a); return a; };
  for (let i = 0; i < cars; i++) make("car", i); for (let i = 0; i < cyclists; i++) make("cyclist", i); for (let i = 0; i < walkers; i++) make("walker", i);

  const named = kind => Object.values(ways).filter(w => w.kind === kind && w.spawn !== false);
  const others = () => [...list, ...ride.actors];
  const here = o => o.active && !o.done && !(o.hold > 0);
  const full = w => w.most && list.filter(o => o.active && o.way === w).length >= w.most; // a short street: a longer queue would block the junction
  const free = (x, y, room, me, car) => Math.hypot(car.x - x, car.y - y) > room + 3 && !others().some(o => o !== me && here(o) && Math.hypot(o.x - x, o.y - y) < room);
  const put = (a, way, s) => { Object.assign(a, way.track.at(s), { active: true, way, s, stuck: 0, slide: 0, looked: 0, lane: 0, back: way.kind === "walker" && random() < .5 }); if (a.back) { a.s = way.track.length - s; } a.v = a.speed * .7; };

  // At the start the streets are already busy. Later everyone comes in at the end of a street, out of view.
  function fill(car) {
    for (const a of list) {
      const options = named(a.kind);
      for (let n = 0; n < 40 && !a.active; n++) { const way = options[random() * options.length | 0], s = a.kind === "walker" ? 0 : random() * way.track.length * .9, p = way.track.at(s); if (Math.hypot(p.x - car.x, p.y - car.y) > 35 && free(p.x, p.y, 14, a, car) && !full(way) && !way.stops.some(l => l.s - s > -3 && l.s - s < 16) && !way.gives.some(g => Math.abs(g.s - s) < 8)) put(a, way, s); }
    }
  }
  function enter(a, car) {
    const options = named(a.kind).filter(w => !w.loop && !(w.quiet && ride.progress > ride.place[w.quiet[0]] + w.quiet[1] && ride.progress < ride.place[w.quiet[2]] + w.quiet[3])), way = options[random() * options.length | 0], p = way.track.at(0), far = a.kind === "walker" ? 16 : 45;
    if (full(way) || Math.hypot(p.x - car.x, p.y - car.y) < far || !free(p.x, p.y, a.kind === "car" ? 13 : 5, a, car)) { a.rest = 1 + random() * 2; return; }
    put(a, way, 0);
  }

  // How long until someone is at this place? Endless when they do not come there. Below zero: just passed.
  function arrival(o, x, y) {
    const t = o.way?.track || o.track; if (!t) return Infinity;
    o.near ||= new Map(); const key = (o.way?.name || o.path) + x + "," + y; let f = o.near.get(key); if (!f) o.near.set(key, f = t.find(x, y));
    if (f.away > 3.2) return Infinity;
    const left = (o.back === true ? t.length - f.s : f.s) - o.s; return left < -(SIZE[o.kind].half + 1.2) ? Infinity : left / Math.max(o.v, SIZE[o.kind].speed * .45);
  }
  function yours(car, x, y) {
    const f = ride.track.find(x, y, ride.progress - 4, ride.progress + 45); if (f.away > 3.2) return Infinity;
    const left = f.s - ride.progress; return left < -3.2 ? Infinity : left / Math.max(Math.abs(car.v), 1.2);
  }

  /* How fast may a driver go now? The lowest answer of every reason to slow down wins. Gives back an acceleration. */
  function think(a, car, crowd) {
    const w = a.way, t = w.track, stopping = a.v * a.v / (2 * a.brake), look = 9 + a.v * 1.6 + stopping * 1.4;
    let top = a.speed * a.own; if (w.fast.some(([p, q]) => a.s > p && a.s < q)) top = 12.6 * a.own;
    for (let d = 0; d < look; d += 2) { let s = a.s + d; if (w.loop) s %= t.length; const c = w.calm[Math.min(w.calm.length - 1, s / t.step | 0)]; top = Math.min(top, Math.sqrt(c * c + 2 * 1.5 * d)); }
    let push = a.go * (1 - (a.v / Math.max(.5, top)) ** 4), why = "";
    if (a.v > top + .3) push = Math.max(-a.brake, (top - a.v) * 1.6);
    // Keep distance (the Intelligent Driver Model): room = metres to the bumper ahead
    const behind = (room, speed, reason, polite = 1) => {
      const wish = a.gap + a.v * a.mood * polite + a.v * (a.v - speed) / (2 * Math.sqrt(a.go * a.brake)), p = a.go * (1 - (a.v / Math.max(.5, top)) ** 4 - (Math.max(a.gap, wish) / Math.max(.15, room)) ** 2);
      if (p < push) { push = p; why = reason; }
    };
    const stopAt = (s, reason) => { const room = s - a.s - a.half; if (room > -1.2) behind(Math.max(.15, room + a.gap - 1.2), 0, reason, .35); };
    // Is anything in my lane ahead? And does someone come into it, just when I am there?
    const dx = Math.cos(a.heading), dy = Math.sin(a.heading);
    for (const o of crowd) {
      if (o === a) continue;
      const you = o === car, size = you ? YOU : SIZE[o.kind], x = o.x - a.x, y = o.y - a.y, far = Math.hypot(x, y); if (far > look + 8) continue;
      const along = x * dx + y * dy; if (along < -1 && far > 3) continue;
      if (a.pass === o.id && !you && a.passFor > 0 && Math.cos(o.heading - a.heading) < .7) continue;
      const scan = (px, py) => { const from = a.s, to = a.s + look + size.half, f = t.find(px, py, from, Math.min(to, t.length)); if (w.loop && to > t.length) { const g = t.find(px, py, 0, to - t.length); if (g.away < f.away) return { ...g, s: g.s + t.length }; } if (a.slide > 0 && f.away < 6) { const e = Math.max(0, a.slide - Math.max(0, f.s - a.s - 3) / 14); f.away = Math.abs(f.off - a.from * e * e * (3 - 2 * e)); } return f; };
      const width = a.wide + size.wide + (a.kind === "car" && o.kind === "cyclist" ? .55 : .3), turned = Math.abs(Math.sin(o.heading - a.heading));
      // The real shape: three circles over the length of a car. The nearest one in my lane counts.
      const long = size.half * (1 - turned) + size.wide * turned, side = width + (size.half - size.wide) * turned * .8; let first = Infinity;
      for (const m of you || o.kind === "car" ? [-1.3, 0, 1.3] : [0]) { const c = scan(o.x + Math.cos(o.heading) * m, o.y + Math.sin(o.heading) * m); if (c.away < width - .08 && c.s - a.s > (m ? .8 : .1)) first = Math.min(first, c.s - a.s - a.half - size.wide); }
      if (first < Infinity) { behind(first, Math.max(0, (o.v || 0) * Math.cos(o.heading - a.heading)), you ? "you" : "ahead"); continue; }
      const v = Math.abs(o.v || 0); if (v < .4 || a.v < .3 && !you) continue;
      for (const after of [.6, 1.2, 1.8, 2.6]) {
        if (!you && after > 1.3) break; // the rules take care of the others, only a driver like you can do something unexpected
        const bend = you ? (o.yaw || 0) * Math.min(after, 1.2) / 2 : 0, f = scan(o.x + Math.cos(o.heading + bend) * o.v * after, o.y + Math.sin(o.heading + bend) * o.v * after);
        if (you && Math.hypot(o.x + Math.cos(o.heading) * o.v * after - o.x, o.y + Math.sin(o.heading) * o.v * after - o.y) - size.half - 1 > o.v * o.v / 7) break; // you can still stop in time: trust that you will
        const mine = (f.s - a.s) / Math.max(1, a.v); if (f.away < side * .9 && f.s - a.s > 1 && Math.abs(mine - after) < 1.3 && (you || o.id > a.id || o.kind !== "car")) { behind(f.s - a.s - a.half - size.half, 0, you ? "you" : "coming", .5); break; }
      }
    }
    // Traffic lights
    for (const l of w.stops) {
      const room = l.s - a.s - a.half, state = ride.lights[l.light]; if (room < -1 || room > look + 12) continue;
      if (state === "red" || state === "yellow" && room > (a.v < 3.5 ? .15 : a.v * a.v / (2 * 3.2))) stopAt(l.s, "light");
    }
    // Giving way
    for (const g of w.gives) {
      const room = g.stop - a.s - a.half; if (room < -1.4 || room > look) continue;
      if (g.light && ride.lights[g.light] === "green") continue;
      const wait = crowd.some(o => o !== a && o !== car && here(o) && !(a.pass === o.id && a.passFor > 0) && (g.to.includes(o.kind) || g.to.includes(o.way?.name) || g.to.includes(o.path)) && o.way !== w && (o.crossing !== false) && arrival(o, ...g.at) < g.gap + (a.v < 1 ? 0 : .6)) || (a.kind === "car" && yours(car, ...g.at) < 2.4 && Math.hypot(car.x - a.x, car.y - a.y) > 6 && !sameWay(car, a) && !after(car, a));
      if (wait) { if (a.v > 1) traffic.stats.waits++; stopAt(g.stop, "giveWay"); }
    }
    a.why = why; return Math.max(-HARD, push);
  }
  const after = (car, a) => Math.cos(car.heading - a.heading) > .7 && (car.x - a.x) * Math.cos(a.heading) + (car.y - a.y) * Math.sin(a.heading) < 0 && Math.abs((car.x - a.x) * Math.sin(a.heading) - (car.y - a.y) * Math.cos(a.heading)) < 2.5; // you wait behind this driver
  const sameWay = (car, a) => { const f = a.way.track.find(car.x, car.y, a.s, a.s + 40); return f.away < 1.8 && Math.cos(car.heading - a.heading) > .5; };

  // To the other lane: first the indicator, then a gap, then calmly aside. Someone in a queue behind a slow car also looks for a gap.
  function changeLane(a, dt, crowd) {
    const c = a.way?.change; if (!c || a.slide > 0) return;
    if (a.s < c.from - 26) { a.wish = undefined; return; }
    if (a.s > c.until) { if (!a.slide) a.lane = 0; return; }
    a.wish ??= random() < .45; if ((a.why === "ahead" || a.why === "you") && a.v < 2.5 && ride.lights.main !== "red") a.slow = (a.slow || 0) + dt; else a.slow = 0;
    const stands = ride.lights.main === "green" && crowd.some(o => { if (o === a || Math.abs(o.v || 0) > 1 || Math.hypot(o.x - a.x, o.y - a.y) > 32) return false; const f = a.way.track.find(o.x, o.y, a.s + 4, a.s + 32); return f.away < 1.6 && f.s > a.s + 4; });
    if (stands && !a.wish) { a.wish = true; a.lane = .8; } if (a.slow > 2) a.wish = true;
    if (!a.wish) return;
    a.lane = (a.lane || 0) + dt; if (a.lane < 1.6 || a.s < c.from) return;
    const to = ways[c.to], p = to.track.find(a.x, a.y), clear = !crowd.some(o => { if (o === a || Math.hypot(o.x - a.x, o.y - a.y) > 40) return false; const f = to.track.find(o.x, o.y, p.s - 30, p.s + 20); if (f.away > 1.7) return false; const d = f.s - p.s, v = Math.abs(o.v || 0); return d > -5.5 - Math.max(0, v - a.v) * 2.6 - v * .5 && d < 5.5 + a.v * .7; });
    if (!clear || crowd.some(o => { if (o === a || Math.hypot(o.x - a.x, o.y - a.y) > 12) return false; const f = a.way.track.find(o.x, o.y, a.s, a.s + 14); return f.away < 1.6 && f.s - a.s > .5 && f.s - a.s < 10.5 && Math.abs(o.v || 0) < 4; })) return; // too close behind someone to steer past
    const old = a.way.track.at(a.s), next = to.track.at(p.s); a.from = (old.x - next.x) * Math.sin(next.heading) - (old.y - next.y) * Math.cos(next.heading); a.slide = 1; a.way = to; a.s = p.s; traffic.stats.changes++;
  }

  function walk(a, dt, car, crowd) { // people: along the way and back, and over the road only when it is safe
    const t = a.way.track, [c1, c2] = a.back ? a.way.cross.map(s => t.length - s).reverse() : a.way.cross, edge = a.s > c1 - .9 && a.s < c1, over = a.s >= c1 && a.s <= c2;
    let go = true;
    if (edge) {
      const mid = t.at((a.way.cross[0] + a.way.cross[1]) / 2), dist = Math.hypot(car.x - mid.x, car.y - mid.y), to = ride.track.find(mid.x, mid.y, ride.progress - 5, ride.progress + 60), you = to.away < 4 && to.s > ride.progress - 5 && dist < 45;
      const busy = crowd.some(o => o !== car && o.kind !== "walker" && here(o) && (() => { const e = arrival(o, mid.x, mid.y); return e < (a.way.zebra ? 1.6 : 5) && !(o.v < .3 && e > .8); })());
      go = !you && !busy; a.looked = go ? (a.looked || 0) + dt : 0; go = a.looked > .7; // looks left and right first
    }
    a.crossing = over || edge && a.way.zebra ? true : false;
    if (over && Math.abs(car.v) > 1) { const f = Math.hypot(car.x + Math.cos(car.heading) * car.v - a.x, car.y + Math.sin(car.heading) * car.v - a.y); if (f < 2.6 && a.s < c1 + 1.2) go = false; }
    if (crowd.some(o => o !== a && o.kind === "walker" && o.way === a.way && o.back === a.back && o.s > a.s && o.s - a.s < 1.1)) go = false;
    const fx = a.x + Math.cos(a.heading) * .9, fy = a.y + Math.sin(a.heading) * .9; if (crowd.some(o => o.kind !== "walker" && Math.hypot(o.x - a.x, o.y - a.y) < 5 && (o.kind === "cyclist" ? [0] : [-1.3, 0, 1.3]).some(m => Math.hypot(o.x + Math.cos(o.heading) * m - fx, o.y + Math.sin(o.heading) * m - fy) < (o.kind === "cyclist" ? .7 : 1.25)))) go = false; // someone stands in the way
    a.v += Math.max(-4 * dt, Math.min(3 * dt, (go ? a.speed * a.own * (over ? 1.12 : 1) : 0) - a.v)); a.s += a.v * dt;
    const p = t.at(a.back ? t.length - a.s : a.s); a.heading = p.heading + (a.back ? Math.PI : 0); a.x = p.x + Math.sin(a.heading) * .4; a.y = p.y - Math.cos(a.heading) * .4; // everyone on the right
    if (a.s > t.length - .4) { if (Math.hypot(a.x - car.x, a.y - car.y) > 25) { a.active = false; a.rest = 2 + random() * 6; } else { a.back = !a.back; a.s = .4; a.looked = 0; } }
  }

  // The lights change by themselves while you are far away. Close by the situations of the ride decide.
  let clock = 0; const amber = {};
  const calmly = (name, to, dt) => { // never from green to red at once
    const now = ride.lights[name]; if (to === "red" && now !== "red") { amber[name] = now === "yellow" ? (amber[name] || 0) + dt : 0; ride.lights[name] = amber[name] > 3 ? "red" : "yellow"; } else ride.lights[name] = to;
  };
  function lights(dt) {
    if (ride.lightsBusy?.()) { clock = 17; calmly("vossen", "red", dt); calmly("west", { green: "red", yellow: "red", red: "green", blink: "blink" }[ride.lights.square] || "green", dt); return; }
    clock += dt; const c = clock % 36; ride.lights.main = c < 17 ? "green" : c < 20 ? "yellow" : "red"; ride.lights.vossen = c > 21.5 && c < 29.5 ? "green" : c >= 29.5 && c < 32.5 ? "yellow" : "red";
    const d = (clock + 19) % 30; ride.lights.square = d < 9 ? "green" : d < 12 ? "yellow" : "red"; calmly("west", d < 13.5 || d > 25.5 ? "red" : "green", dt);
  }

  let started = false;
  traffic.update = (dt, car) => {
    if (!started) { started = true; fill(car); }
    lights(dt); car.id = -1; car.active = true;
    const crowd = [car, ...others().filter(here)];
    for (const a of list) {
      if (!a.active) { a.rest -= dt; if (a.rest <= 0) enter(a, car); continue; }
      if (a.kind === "walker") { walk(a, dt, car, crowd); continue; }
      const push = think(a, car, crowd); if (a.passFor > 0) a.passFor -= dt;
      const soft = push < a.push ? 14 : 5; a.push = (a.push || 0) + Math.max(-soft * dt * 3, Math.min(soft * dt, push - (a.push || 0))); if (push < -4) { if (a.push > -4) traffic.stats.hard++; a.push = Math.min(a.push, push * .8); }
      a.v = Math.max(0, a.v + a.push * dt); if (a.v < .06 && push <= .05) a.v = 0;
      a.brakes = a.push < -.5 || a.v < .1; a.s += a.v * dt;
      if (a.kind === "car") changeLane(a, dt, crowd);
      if (a.way.loop && a.s >= a.way.track.length) a.s -= a.way.track.length;
      const p = a.way.track.at(a.s); let turn = p.heading;
      if (a.slide > 0) { a.slide = Math.max(0, a.slide - dt * a.v / 14); const e = a.slide * a.slide * (3 - 2 * a.slide), off = a.from * e; p.x += Math.sin(p.heading) * off; p.y -= Math.cos(p.heading) * off; turn += Math.sin(a.slide * Math.PI) * Math.min(.13, Math.abs(a.from) * .04) * Math.sign(a.from); }
      a.x = p.x; a.y = p.y; a.heading = turn;
      const bend = a.way.turns.find(b => b.s > a.s - 5 && b.s < a.s + 32); a.blink = a.slide > 0 || a.lane > 0 && a.way.change ? -1 : bend ? -bend.side * -1 : 0;
      // You block the road: first wait, then the horn
      a.stuck = a.v < .2 ? a.stuck + dt : 0;
      if (a.why === "you" && a.stuck > 6 && Math.hypot(a.x - car.x, a.y - car.y) < 9 && !(a.horn > 0) && !blockedByLight()) { a.horn = 9; traffic.events.push({ type: "horn", x: a.x, y: a.y }); } a.horn = Math.max(0, (a.horn || 0) - dt);
      // Two drivers who wait for each other: the one who came first goes
      if (a.stuck > 7 && (a.why === "ahead" || a.why === "coming" || a.why === "giveWay")) { const o = crowd.filter(o => o !== a && o !== car && o.stuck > 5 && o.pass !== a.id && o.way !== a.way && Math.hypot(o.x - a.x, o.y - a.y) < 9 && (room(a, o) || a.stuck > 22 && o.id > a.id))[0]; if (o) { a.pass = o.id; a.passFor = 5; } }
      const out = !a.way.loop && a.s >= a.way.track.length - .6, lost = a.stuck > 75 && Math.hypot(a.x - car.x, a.y - car.y) > 60; if (out || lost) { a.active = false; a.rest = 1 + random() * 4; a.v = 0; }
    }
  };
  const blockedByLight = () => { const t = ride.track; for (const n of ["mainLine", "mainLine2"]) { const s = ride.place[n]; if (ride.progress < s && s - ride.progress < 25 && ride.lights.main !== "green") return true; } return !!ride.current; };
  // After a mistake you are put back: nobody may stand on that place
  traffic.clear = (p, room = 13) => { for (const a of list) if (a.active && a.kind !== "walker" && Math.hypot(a.x - p.x, a.y - p.y) < room) { a.active = false; a.rest = 3; } };
  return traffic;
}
