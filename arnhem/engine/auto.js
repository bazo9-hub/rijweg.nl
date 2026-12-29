// auto.js: Easy mode. It works the clutch and the gears of the same car, so the rules, the brakes and the steering stay equal.
const UP = { 1: 13, 2: 25, 3: 39, 4: 54 }, DOWN = { 2: 8, 3: 18, 4: 30, 5: 45 }; // km/h

export function createAuto(car) {
  let pause = 0;
  const auto = {
    back: false, // reverse
    // D or R. Only while the car stands still.
    choose(back) { if (Math.abs(car.v) > .6) return false; auto.back = back; car.gear = back ? "R" : "1"; return true; },
    update(dt) {
      car.easy = true;
      if (!car.on) { car.on = true; car.rpm = 1000; car.events.push("start"); }
      if (car.gear === "N" || auto.back !== (car.gear === "R")) car.gear = auto.back ? "R" : "1";
      pause -= dt; if (auto.back || pause > 0) return;
      const g = Number(car.gear), to = car.kmh > UP[g] ? g + 1 : car.kmh < DOWN[g] ? g - 1 : g;
      if (to !== g) { car.gear = String(to); pause = .5; }
    }
  };
  return auto;
}
