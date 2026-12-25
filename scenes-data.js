// scenes-data.js
// The situations of "Who goes first?" (scenes.js draws them). Nothing here is written by hand per situation: a list of
// possible situations is made, the rules below decide who has to wait for whom, and a situation is only kept when the
// answer is certain. The rules follow the RVV 1990 (version of 1 July 2026):
//   article 15: drivers give way to drivers from the right, and to a tram       article 18: who turns off, waits
//   article 64 and 68: traffic lights go before signs; red is stop              article 80, signs B1, B6 and B7: signs
// REVIEW-scenarios.md lists every situation with its answer and rule.

// The four sides of a junction, against the clock. You always come from the bottom (S).
const SIDES = "SENW";
const turnOf = u => (SIDES.indexOf(u.to) - SIDES.indexOf(u.from) + 4) % 4; // 1: right, 2: straight on, 3: left
// Where b comes from, seen from a: 1 from the right, 2 from the front, 3 from the left.
const sideOf = (a, b) => (SIDES.indexOf(b.from) - SIDES.indexOf(a.from) + 4) % 4;

// Do the ways of a and b touch? true, false, or null when that depends on the size of the junction: then it is not used.
function waysTouch(a, b) {
  const side = sideOf(a, b);
  if (side === 3) return waysTouch(b, a);
  const x = turnOf(a), y = turnOf(b);
  if (side === 2) return x === 2 && y === 2 ? false : x === 3 && y !== 3 || y === 3 && x !== 3 ? true : null;
  if (side === 1) return x === 2 || x === 3 && y !== 1 ? true : null; // b comes from the right of a
  return true;
}

// Who of the two waits, and why: { waits, goes, why } or null when they do not meet.
function whoWaits(scene, a, b) {
  const { kind, major, stop, lights } = scene;
  if (kind === "round") return a.ring ? { waits: b, goes: a, why: "round" } : { waits: a, goes: b, why: "round" };
  if (a.from === b.from) return { waits: turnOf(a) === 2 ? b : a, goes: turnOf(a) === 2 ? a : b, why: "beside" };
  const across = sideOf(a, b) !== 2;
  if (lights && across) {
    const red = lights.includes(a.from) ? b : a;
    return { waits: red, goes: red === a ? b : a, why: scene.over ? "over" : "light" };
  }
  if (!waysTouch(a, b)) return null;
  if (!across) { // the same road, towards each other: article 18
    const x = turnOf(a), y = turnOf(b);
    if (x === 3 && y === 1 || x === 1 && y === 3) return { waits: x === 3 ? a : b, goes: x === 3 ? b : a, why: "left" };
    return { waits: x === 2 ? b : a, goes: x === 2 ? a : b, why: "turn" };
  }
  if (major) {
    const minor = major.includes(a.from) ? b : a;
    return { waits: minor, goes: minor === a ? b : a, why: stop ? "stop" : "teeth" };
  }
  if (a.what === "tram" || b.what === "tram") return { waits: a.what === "tram" ? b : a, goes: a.what === "tram" ? a : b, why: "tram" };
  return sideOf(a, b) === 1 ? { waits: a, goes: b, why: "right" } : { waits: b, goes: a, why: "right" };
}

// Gives the scene with its answer, or null when the answer is not certain.
function solveScene(scene) {
  const { users } = scene, pairs = [];
  for (let i = 0; i < users.length; i++) for (let k = i + 1; k < users.length; k++) {
    const a = users[i], b = users[k];
    if (scene.kind !== "round" && a.from !== b.from && !(scene.lights && sideOf(a, b) !== 2) && waysTouch(a, b) === null) return null;
    const pair = whoWaits(scene, a, b);
    if (pair) pairs.push(pair);
  }
  // Rounds of driving: in every round go the ones that wait for nobody who is still there.
  const order = [];
  for (let left = [...users]; left.length;) {
    const free = left.filter(u => !pairs.some(p => p.waits === u && left.includes(p.goes)));
    if (!free.length) return null; // everybody waits for somebody
    order.push(free);
    left = left.filter(u => !free.includes(u));
  }
  // One goes first, or two that do not meet go together.
  const together = order[0].length > 1;
  if (together && users.length > 2) return null;
  const answer = together ? "together" : order[0][0].id;
  // Per road user that waits, the reason that counts most: the one it waits for directly.
  const step = u => order.findIndex(o => o.includes(u));
  const why = users.filter(u => step(u) > 0).sort((a, b) => step(a) - step(b)).map(u => pairs.filter(p => p.waits === u).sort((p, q) => step(q.goes) - step(p.goes))[0]);
  return { ...scene, order, answer, why };
}

/* ---------- Making the list ---------- */

const VEHICLES = ["blue", "truck", "motor", "bike", "bus", "green"]; // blue and green: cars
const SHAPES = { cross: "SENW", tEnd: "SEW", tLeft: "SNW", tRight: "SEN" }; // the sides the junction has

function makeScenes() {
  const list = [], seen = new Set();
  let turn = 0;
  const add = (group, scene) => {
    const solved = solveScene(scene);
    if (!solved) return false;
    const id = [group, scene.shape, scene.major && `m${scene.major}`, scene.stop && "stop", scene.lights && `g${scene.lights}`, ...scene.users.map(u => `${u.from}${u.to}${u.ring ? "r" : ""}${u.what === "me" ? "" : u.what}`)].filter(Boolean).join("-").toLowerCase();
    if (seen.has(id)) return false;
    seen.add(id);
    list.push({ ...solved, id, group });
    return true;
  };
  const me = (to, more) => ({ id: "me", what: "me", from: "S", to, ...more });
  const other = (from, to, what, id = "a", more) => ({ id, what: what || VEHICLES[turn++ % VEHICLES.length], from, to, ...more });
  const ways = shape => { // every way through a junction, without going back
    const sides = SHAPES[shape];
    return [...sides].flatMap(from => [...sides].filter(to => to !== from).map(to => [from, to]));
  };
  // Every meeting of you with one other: work(shape, your way, the other way).
  const meetings = (shapes, work) => {
    for (const shape of shapes) for (const [, mine] of ways(shape).filter(([f]) => f === "S")) for (const [from, to] of ways(shape).filter(([f]) => f !== "S"))
      if (waysTouch({ from: "S", to: mine }, { from, to })) work(shape, mine, from, to);
  };

  // 1. Junctions without signs
  meetings(["cross", "tEnd", "tLeft", "tRight"], (shape, mine, from, to) => add("equal", { kind: "cross", shape, users: [me(mine), other(from, to)] }));
  add("equal", { kind: "cross", shape: "cross", users: [me("N"), other("N", "S", "blue")] });
  for (const [mine, from, to] of [["N", "W", "E"], ["E", "W", "E"], ["W", "W", "E"], ["N", "E", "W"], ["W", "E", "W"]]) add("equal", { kind: "cross", shape: "cross", users: [me(mine), other(from, to, "tram")] });
  add("equal", { kind: "cross", shape: "cross", users: [me("E"), other("S", "N", "bike", "a", { beside: 1 })] });
  // 2. Priority roads and signs. A road that bends is not used.
  let count = 0;
  meetings(["cross", "tEnd", "tLeft", "tRight"], (shape, mine, from, to) => {
    for (const major of shape === "cross" ? ["SN", "EW"] : shape === "tEnd" ? ["EW"] : ["SN"]) add("signs", { kind: "cross", shape, major, stop: count++ % 3 === 2, users: [me(mine), other(from, to)] });
  });
  add("signs", { kind: "cross", shape: "cross", major: "SN", users: [me("E"), other("S", "N", "bike", "a", { beside: 1 })] });
  // 3. Traffic lights. lights: the sides that have green.
  meetings(["cross"], (shape, mine, from, to) => {
    if (from === "N") add("lights", { kind: "cross", shape, lights: "SN", users: [me(mine), other(from, to)] });
    else for (const lights of ["SN", "EW"]) if (mine === "N" || to === "W" || to === "E") add("lights", { kind: "cross", shape, lights, users: [me(mine), other(from, to)] });
  });
  add("lights", { kind: "cross", shape: "cross", lights: "SN", users: [me("E"), other("S", "N", "bike", "a", { beside: 1 })] });
  add("lights", { kind: "cross", shape: "cross", lights: "SN", users: [me("N"), other("N", "S", "green")] });
  for (const [major, lights] of [["EW", "SN"], ["SN", "EW"]]) for (const [from, to] of [["E", "W"], ["W", "E"]])
    add("lights", { kind: "cross", shape: "cross", major, lights, over: true, users: [me("N"), other(from, to)] });
  // 4. Roundabouts with shark's teeth at every entrance
  for (const mine of "ENW") for (const to of "EN") add("round", { kind: "round", shape: "cross", users: [me(mine), other("W", to, null, "a", { ring: 1 })] });
  for (const mine of "NW") for (const to of "NWS") add("round", { kind: "round", shape: "cross", users: [me(mine, { ring: 1 }), other("E", to)] });
  // 5. Three road users
  const three = [];
  for (const [major, stop] of [[null], ["SN"], ["EW", true]]) for (const [, mine] of ways("cross").filter(([f]) => f === "S")) for (const [f1, t1] of ways("cross")) for (const [f2, t2] of ways("cross"))
    if (f1 !== "S" && f2 !== "S" && SIDES.indexOf(f1) < SIDES.indexOf(f2)) three.push({ kind: "cross", shape: "cross", major, stop, users: [me(mine), { id: "a", from: f1, to: t1 }, { id: "b", from: f2, to: t2 }] });
  const good = three.filter(solveScene), wanted = THREE_COUNT;
  for (let k = 0; k < wanted; k++) { // spread over everything that is possible
    const s = good[Math.floor(k * good.length / wanted)], first = VEHICLES[turn++ % VEHICLES.length];
    s.users[1].what = first;
    s.users[2].what = VEHICLES[(turn + 1) % VEHICLES.length] === first ? "green" : VEHICLES[(turn + 1) % VEHICLES.length];
    add("three", s);
  }
  return list;
}
const THREE_COUNT = 38;
const SCENE_GROUPS = ["equal", "signs", "lights", "round", "three"];
const SCENES = makeScenes();
