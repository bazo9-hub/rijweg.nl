// auto.js: the automatic gearbox. It works the clutch and the gears of the same car, so the rules, the brakes and the steering stay equal.
const UP = { 1: 13, 2: 25, 3: 39, 4: 54 }, DOWN = { 2: 8, 3: 18, 4: 30, 5: 45 }; // km/h
export const POSITIONS = ["P", "R", "N", "D"];

// free: in the ride. The engine runs already, the lever is in D and Auto Hold keeps the car still until you give gas.
// In the lesson it is like a cold car: the lever is in P, the engine is off, and in D the car creeps when the brake comes up.
export function createAuto(car, free = true) {
  let pause = 0;
  const auto = {
    pos: free ? "D" : "P", why: "", // why the lever did not move: "moving" or "brake"
    get back() { return auto.pos === "R"; },
    // true is R and false is D, for the keys that only know those two
    choose(to, pedals) {
      if (typeof to === "boolean") to = to ? "R" : "D";
      if (!POSITIONS.includes(to)) return false;
      if (to === auto.pos) return true;
      const between = "ND".includes(to) && "ND".includes(auto.pos); auto.why = "";
      if (!between && Math.abs(car.v) > .6) auto.why = "moving";
      else if (auto.pos === "P" && pedals && pedals.brake < .25) auto.why = "brake"; // the shift lock of every automatic
      if (auto.why) { car.events.push("locked"); return false; }
      auto.pos = to; car.events.push("shift"); fit(); return true;
    },
    // The engine only starts in P or N, with a foot on the brake
    start(pedals) {
      if (car.on) return true;
      auto.why = !"PN".includes(auto.pos) ? "startGear" : pedals.brake < .25 ? "startBrake" : "";
      if (auto.why) { car.events.push("locked"); return false; }
      car.on = true; car.rpm = 1000; car.events.push("start"); return true;
    },
    reset() { auto.pos = "D"; fit(); },
    update(dt) {
      car.easy = true; car.creep = !free;
      if (!car.on && free) { car.on = true; car.rpm = 1000; car.events.push("start"); }
      fit(); pause -= dt; if (auto.pos !== "D" || pause > 0) return;
      const g = Number(car.gear), to = car.kmh > UP[g] ? g + 1 : car.kmh < DOWN[g] ? g - 1 : g;
      if (to !== g) { car.gear = String(to); pause = .5; }
    }
  };
  function fit() { car.lock = auto.pos === "P"; const now = car.gear; if (auto.pos === "R") car.gear = "R"; else if (auto.pos === "D") { if (now === "R" || now === "N") car.gear = car.kmh > 30 ? "3" : car.kmh > 15 ? "2" : "1"; } else car.gear = "N"; }
  return auto;
}
