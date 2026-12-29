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
export const clutchGrip = pedal => { const x = clamp((1 - pedal - .28) / .5, 0, 1); return x * x * (3 - 2 * x); };

export function createCar(place = { x: 0, y: 0, heading: 0 }) {
  const car = {
    ...place, v: 0, rpm: 0, gear: "N", on: false, steer: 0, slip: 0, load: 0, accel: 0, yaw: 0, distance: 0,
    events: [], // "start", "stall", "grind", "shift", emptied by the reader
    get kmh() { return Math.abs(this.v) * 3.6; }
  };
  let rest = 0;

  car.start = pedals => {
    if (car.on) return true;
    // A modern car only starts with the clutch down or in neutral
    if (car.gear !== "N" && pedals.clutch < .7) { car.events.push("noStart"); return false; }
    car.on = true; car.rpm = 1100; car.events.push("start");
    return true;
  };
  car.shift = (gear, pedals) => {
    if (gear === car.gear || !GEARS.includes(gear)) return false;
    const blocked = gear !== "N" && pedals.clutch < .6 || gear === "R" && Math.abs(car.v) > 1;
    if (blocked) { car.events.push("grind"); return false; }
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
      torque = Math.max(pedals.gas * fullTorque(car.rpm), idle);
    }
    const drag = car.rpm > 1 ? 9 + car.rpm * .0042 : 0;
    // The clutch pulls the engine and the wheels to the same speed, as strong as it grips
    let clutch = 0;
    const grip = clutchGrip(pedals.clutch);
    if (ratio) {
      const wheelSide = car.v / CAR.wheel * ratio, slip = w - wheelSide;
      const heavy = CAR.mass * CAR.wheel ** 2 / ratio ** 2;
      clutch = clamp(slip / dt / (1 / ENGINE_INERTIA + 1 / heavy), -CLUTCH_MAX * grip, CLUTCH_MAX * grip);
      car.slip = slip * RPM;
    } else car.slip = 0;
    w = Math.max(0, w + (torque - drag - clutch) / ENGINE_INERTIA * dt);
    car.rpm = w * RPM;
    car.load = car.on ? pedals.gas : 0;
    if (car.on && car.rpm < CAR.stall) { car.on = false; car.events.push("stall"); }

    // The forces on the car
    const pull = clamp(clutch * ratio / CAR.wheel * .93, -CAR.mass * G * .55, CAR.mass * G * .55);
    const hill = -CAR.mass * G * slope;
    const push = pull + hill;
    const hold = pedals.brake * BRAKE_MAX + 150 + .45 * car.v * car.v;
    const before = car.v;
    let v = car.v + push / CAR.mass * dt;
    const slow = hold / CAR.mass * dt;
    v = Math.abs(v) <= slow ? 0 : v - Math.sign(v) * slow;
    car.v = v;
    rest += ((v - before) / dt - car.accel) * .04;
    car.accel += ((v - before) / dt - car.accel) * .04;

    // Steering: the wheels turn less at speed, and the tyres hold at most .75 g
    const most = .62 / (1 + v * v / 110);
    car.steer += clamp(clamp(pedals.steer, -1, 1) * most - car.steer, -1.7 * dt, 1.7 * dt);
    let yaw = -v * Math.tan(car.steer) / CAR.base;
    const cap = 7.4 / Math.max(1, Math.abs(v));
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
