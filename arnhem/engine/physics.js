// physics.js
// The car: engine, clutch, gearbox, brakes and steering. Pure numbers: no 3D, no map, no buttons, so it is the same
// on every device and can be tested alone. Units: metres, seconds, kilograms. x = east, y = north, heading in radians from east.

export const GEARS = ["R", "N", "1", "2", "3", "4", "5"];
const RATIO = { R: -3.45, 1: 3.6, 2: 2.05, 3: 1.38, 4: 1.05, 5: .84 };
export const CAR = { mass: 1260, wheel: .31, final: 4.05, base: 2.8, length: 4.3, width: 1.85, idle: 850, limit: 6300, stall: 430 };
const STEP = 1 / 240, G = 9.81, ENGINE_INERTIA = .21, CLUTCH_MAX = 270, BRAKE_MAX = 10500;
const RPM = 60 / (2 * Math.PI);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Torque with the pedal on the floor, in newton metre
const fullTorque = rpm => rpm > CAR.limit ? 0 : 152 * Math.max(.35, 1 - ((rpm - 3700) / 4600) ** 2);
// How hard the clutch grips: nothing with the pedal down, the biting point is about half way
// The car does not go much faster than 60 km/h: this is a city. Too fast is still possible, and still a mistake.
const TOP = 60 / 3.6, fade = v => clamp((TOP - Math.abs(v)) / 2.2, 0, 1);
// How far the front wheels turn at most. In a bend you feel at most a third of your weight, so the car stays calm at speed.
export const mostSteer = v => Math.min(.6, Math.atan(3.3 * CAR.base / Math.max(1, v * v)));
export const clutchGrip = pedal => { const x = clamp((1 - pedal - .28) / .5, 0, 1); return x * x * (3 - 2 * x); };

export function createCar(place = { x: 0, y: 0, heading: 0 }) {
  const car = {
    ...place, v: 0, rpm: 0, gear: "N", on: false, steer: 0, slip: 0, load: 0, accel: 0, yaw: 0, distance: 0, easy: false,
    hand: 0, lock: false, creep: false, // the parking brake from 0 to 1. Automatic: locked in P, and creeping in D or R without gas
    why: "", // why the last gear was refused: "clutch", "reverse", "forward" or "low"
    grip: 1, rough: false, // grip: 1 on a dry road, less in the rain. rough: with the wheels on the pavement or on grass
    events: [], // "start", "stall", "grind", "shift", emptied by the reader
    get kmh() { return Math.abs(this.v) * 3.6; }
  };
  let rest = 0, pushed = 0;

  car.start = pedals => {
    if (car.on) return true;
    // A modern car only starts with the clutch down or in neutral
    if (car.gear !== "N" && pedals.clutch < .7) { car.events.push("noStart"); return false; }
    car.on = true; car.rpm = 1100; car.events.push("start");
    return true;
  };
  car.stop = () => { if (!car.on || Math.abs(car.v) > .3) return false; car.on = false; car.events.push("stop"); return true; };
  car.shift = (gear, pedals) => {
    if (gear === car.gear || !GEARS.includes(gear)) return false;
    // The synchro rings refuse a gear that would make the engine turn far too fast, and reverse only goes in when standing still
    const wild = Number(gear) && car.v > 1 && car.v / CAR.wheel * RATIO[gear] * CAR.final * RPM > 4600 && Number(gear) < 2;
    car.why = gear === "N" ? "" : pedals.clutch < .6 ? "clutch" : gear === "R" && Math.abs(car.v) > 1 ? "reverse" : gear !== "R" && car.v < -1 ? "forward" : wild ? "low" : "";
    if (car.why) { car.events.push("grind"); return false; }
    car.gear = gear; car.events.push("shift");
    return true;
  };
  car.shiftBy = (n, pedals) => car.shift(GEARS[clamp(GEARS.indexOf(car.gear) + n, 0, GEARS.length - 1)], pedals);
  car.put = p => Object.assign(car, { x: p.x, y: p.y, heading: p.heading, v: 0, steer: 0, yaw: 0, accel: 0, gear: "N" });

  // pedals: gas, brake and clutch from 0 to 1, steer from -1 (left) to 1 (right). slope: metres up per metre.
  function step(pedals, slope) {
    const dt = STEP, ratio = car.gear === "N" ? 0 : RATIO[car.gear] * CAR.final;
    let w = car.rpm / RPM;
    // The engine by itself
    let torque = 0;
    if (car.on) {
      const idle = clamp((CAR.idle - car.rpm) * .45, 0, 88);
      torque = Math.max(pedals.gas * fullTorque(car.rpm) * fade(car.v), idle);
    }
    const drag = car.rpm > 1 ? 9 + car.rpm * .0042 : 0;
    // The clutch pulls the engine and the wheels to the same speed, as strong as it grips
    let clutch = 0;
    const grip = clutchGrip(pedals.clutch);
    if (ratio && !car.easy) {
      const wheelSide = car.v / CAR.wheel * ratio, slip = w - wheelSide;
      const heavy = CAR.mass * CAR.wheel ** 2 / ratio ** 2;
      clutch = clamp(slip / dt / (1 / ENGINE_INERTIA + 1 / heavy), -CLUTCH_MAX * grip, CLUTCH_MAX * grip);
      car.slip = slip * RPM;
    } else car.slip = 0;
    if (car.easy) { // the gearbox does the work: the engine follows the wheels, and slips a little while pulling away
      const want = !car.on ? 0 : Math.max(CAR.idle + pedals.gas * 1100, Math.abs(car.v / CAR.wheel * ratio) * RPM);
      w += (want / RPM - w) * Math.min(1, dt * 9);
    } else w = Math.max(0, w + (torque - drag - clutch) / ENGINE_INERTIA * dt);
    car.rpm = w * RPM;
    car.load = car.on ? pedals.gas : 0;
    if (car.on && !car.easy && car.rpm < CAR.stall) { car.on = false; car.events.push("stall"); }

    // The forces on the car
    // Easy mode: the pedal asks for an acceleration, strong at first and less at speed. Without gas the engine slows the car down.
    const inGear = car.on && ratio !== 0, roll = car.creep && inGear && pedals.gas < .05 ? clamp((1.6 - Math.abs(car.v)) * 1.1, 0, .8) : 0; // the torque converter pushes a little by itself
    const ask = !inGear ? 0 : roll || pedals.gas * (2.7 - 1.1 * Math.min(1, Math.abs(car.v) / 14)) * fade(car.v) - (pedals.gas < .05 ? .45 * Math.min(1, Math.abs(car.v)) : 0);
    pushed += ((car.easy ? ask : 0) - pushed) * Math.min(1, dt * 7);
    const pull = car.easy ? pushed * CAR.mass * (car.gear === "R" ? -.6 : 1) + (car.on ? Math.sign(ratio) * pedals.gas * 160 : 0) : clamp(clutch * ratio / CAR.wheel * .93, -CAR.mass * G * .55, CAR.mass * G * .55);
    const hill = -CAR.mass * G * slope;
    const push = pull + hill;
    // The brake gives way a little just before standing still, as a good driver does
    const hold = pedals.brake * BRAKE_MAX * Math.min(1, car.grip * 1.02) * (.4 + .6 * Math.min(1, Math.abs(car.v) / 1.6)) + 150 + .45 * car.v * car.v + (car.rough ? 1100 : 0) + car.hand * 5200 + (car.lock ? 14000 : 0);
    const before = car.v;
    let v = car.v + push / CAR.mass * dt;
    const slow = hold / CAR.mass * dt;
    v = Math.abs(v) <= slow ? 0 : v - Math.sign(v) * slow;
    car.v = v;
    rest += ((v - before) / dt - car.accel) * .04;
    car.accel += ((v - before) / dt - car.accel) * .04;

    // Steering: the wheels follow the hands, but never suddenly. The tyres hold at most .75 g.
    car.steer += clamp((clamp(pedals.steer, -1, 1) * mostSteer(v) - car.steer) * 14, -1.5, 1.5) * dt;
    let yaw = -v * Math.tan(car.steer) / CAR.base;
    const cap = 7.4 * car.grip / Math.max(1, Math.abs(v));
    yaw = clamp(yaw, -cap, cap);
    car.yaw = yaw;
    // The point x, y is the middle of the car; the rear axle follows the track
    const back = CAR.base / 2, rx = car.x - Math.cos(car.heading) * back, ry = car.y - Math.sin(car.heading) * back;
    const nx = rx + Math.cos(car.heading + yaw * dt / 2) * v * dt, ny = ry + Math.sin(car.heading + yaw * dt / 2) * v * dt;
    car.heading += yaw * dt;
    car.x = nx + Math.cos(car.heading) * back;
    car.y = ny + Math.sin(car.heading) * back;
    car.distance += Math.abs(v) * dt;
  }

  // Always the same small steps, however many frames a device draws
  let left = 0;
  car.update = (dt, pedals, slope = 0) => {
    left = Math.min(left + dt, .1);
    while (left >= STEP) { step(pedals, slope); left -= STEP; }
  };
  return car;
}
