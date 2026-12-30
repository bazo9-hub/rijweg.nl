// wijk-roads.js
// The practice district: streets made for this game, not a real place. The same kind of data as roads.js.
// The roundabout is at 0, 0. West of it the shopping street, east Stationsweg, north Schoolstraat, south Dorpsstraat.
// Molenweg (50 km/h) runs along the north side, Eikenlaan and Parklaan go down from it to Stationsweg.

export const ORIGIN = { lat: 52, lon: 5.9 }; // only used to put the streets and the picture on each other

const turned = (list, a) => { const c = Math.round(Math.cos(a * Math.PI / 180)), s = Math.round(Math.sin(a * Math.PI / 180)); return list.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
// Over the roundabout, against the clock: in from one arm, out at another. Arms: 0 east, 90 north, 180 west, 270 south
const IN = [[-38, -1.6], [-26, -2.1], [-20.5, -2.6], [-16.2, -3.2], [-12.6, -4.8], [-10, -7.2]], OUT = [[7.2, 10], [4.8, 12.6], [3.2, 16.2], [2.6, 20.5], [2.1, 26], [1.6, 38]];
const round = (from, to) => { while (to <= from) to += 360; const ring = []; for (let a = from + 60; a <= to - 60; a += 30) ring.push([12.3 * Math.cos(a * Math.PI / 180), 12.3 * Math.sin(a * Math.PI / 180)]); return [...turned(IN, from - 180), ...ring, ...turned(OUT, to - 90)]; };
// Cyclists go around on their own red path
const bikeRound = (from, to) => { while (to <= from) to += 360; const ring = []; for (let a = from + 20; a <= to - 20 + .1; a += (to - from - 40) / Math.round((to - from - 40) / 15)) ring.push([21.5 * Math.cos(a * Math.PI / 180), 21.5 * Math.sin(a * Math.PI / 180)]); return ring; };

const TO_MOLENWEG = [[1.6, 60], [1.6, 100], [1.6, 113], [2.1, 117.3], [4.6, 121.2], [9, 123.1], [14, 123.4]];
const TO_PARKLAAN = [[60, 123.4], [98, 123.4], [104.5, 123.1], [109.6, 121.2], [112.7, 117], [113.4, 112], [113.4, 92], [113.8, 86], [116.2, 79], [116.7, 75], [116.7, 61], [116.2, 57], [113.8, 50], [113.4, 44], [113.4, 14], [113.1, 9.5], [111.4, 5.2], [108, 2.4], [103, 1.6]];
const EIKENLAAN = [[58.4, 112], [58.4, 13], [58, 9], [56.2, 4.9], [53, 2.3], [48, 1.6]];

export const ROUTE = {
  start: { at: [-152, -6.3], heading: 0 }, // in a parking bay of the shopping street
  laps: [
    [[-152, -6.3], [-148, -6.2], [-142, -5], [-135, -2.7], [-128, -1.7], [-90, -1.6], [-60, -1.6], ...round(180, 90), ...TO_MOLENWEG],
    [[24, 123.4], ...TO_PARKLAAN, [80, 1.6], [58, 1.6], ...round(0, 180), [-60, 1.6], [-90, 1.6]]
  ]
};

export const POINTS = {
  moveOff: { at: [-139, -3.9], lap: 0 },
  zebraLine: { at: [-83.6, -1.6], lap: 0 },
  zebra: { at: [-80, -1.6], lap: 0 },
  ringLine: { at: [-26, -2.1], lap: 0 },
  ringBike: { at: [-21.4, -2.5], lap: 0 },
  ringIn: { at: [-12.6, -4.8], lap: 0 },
  ringOut: { at: [4.8, 12.6], lap: 0 },
  outBike: { at: [2.6, 21.3], lap: 0 },
  schoolStart: { at: [1.6, 42], lap: 0 },
  schoolEnd: { at: [1.6, 94], lap: 0 },
  teeth: { at: [2, 116.8], lap: 0 },
  mergeBike: { at: [4.4, 121], lap: 0 },
  merge: { at: [9, 123.1], lap: 0 },
  parkLine: { at: [104.5, 123.1], lap: 1 },
  parkBike: { at: [109.6, 121.2], lap: 1 },
  narrowLine: { at: [113.7, 87], lap: 1 },
  narrow: { at: [115.2, 82], lap: 1 },
  narrowEnd: { at: [116.5, 59], lap: 1 },
  eikLine: { at: [66, 1.6], lap: 1 },
  eik: { at: [57, 1.6], lap: 1 },
  ring2Line: { at: [26, 2.1], lap: 1 },
  ring2Bike: { at: [21.4, 2.5], lap: 1 },
  ring2In: { at: [12.6, 4.8], lap: 1 },
  ring2Out: { at: [-12.6, 4.8], lap: 1 },
  out2Bike: { at: [-21.3, 2.6], lap: 1 },
  finish: { at: [-68, 1.6], lap: 1 }
};

const BIKE_IN = [[-190, -4.1], [-34, -4.1], [-25, -5.4]], BIKE_OUT = [[25, -5.4], [34, -4.1], [185, -4.1]]; // from the west, to the east
const BIKES = {
  westEast: [[-225, -4.1], ...BIKE_IN.slice(1), ...bikeRound(180, 360), ...BIKE_OUT],
  eastWest: [[190, 4.1], [34, 4.1], [25, 5.4], ...bikeRound(0, 180), [-25, 5.4], [-34, 4.1], [-225, 4.1]],
  eastSouth: [[190, 4.1], [34, 4.1], [25, 5.4], ...bikeRound(0, 270), [-3.6, -25], [-2.5, -38], [-2.5, -200]],
  southWest: [[2.5, -200], [2.5, -38], [3.6, -25], ...bikeRound(270, 180), [-25, 5.4], [-34, 4.1], [-225, 4.1]],
  molenEast: [[-225, 120.9], [190, 120.9]],
  molenWest: [[190, 129.1], [-225, 129.1]]
};

export const PATHS = {
  shopCar: [[-225, -1.6], [-90, -1.6], ...round(180, 270), [-1.6, -200]],
  zebraWalk: [[-96, -9], [-83.4, -8.9], [-80.6, -8.2], [-80, -5.6], [-80, 0], [-80, 5.6], [-79.4, 8.2], [-76.6, 8.9], [-64, 9]],
  ringCar: [[-1.6, 118], [-1.6, 60], ...round(90, 270), [-1.6, -200]],
  ringBikeWest: BIKES.eastSouth,
  ringBikeNorth: BIKES.eastWest,
  molenCar: [[-225, 123.4], [190, 123.4]],
  molenBike: BIKES.molenEast,
  narrowCar: [[190, 1.6], [126, 1.6], [120.5, 2.8], [117.2, 6.8], [116.6, 13], [116.6, 60], [116.6, 74], [117, 80], [117, 90], [116.6, 98], [116.6, 110], [117.2, 116.5], [120.4, 121.4], [126, 123.2], [190, 123.4]],
  eikCar: [...EIKENLAAN, ...round(0, 270), [-1.6, -200]],
  ring2Car: [[1.6, -200], [1.6, -60], ...round(270, 90), [1.6, 60], [1.6, 108]],
  ring2Bike: BIKES.southWest,
  // people on the pavement, only for life in the street
  strollShopsNorth: [[-215, 9.4], [-36, 9.4]], strollShopsSouth: [[-215, -9.4], [-36, -9.4]],
  strollSchool: [[-6, 34], [-6, 108]], strollPark: [[121, 14], [121, 110]], strollStation: [[34, -8.4], [185, -8.4]]
};

export const LIGHTS = {};

export const SIGNS = [
  { file: "A1-zone.svg", at: [-176, -8.2], look: 180 },
  { file: "L2.svg", at: [-83.2, -6.2], look: 180, situation: "wijk-zebra" }, { file: "L2.svg", at: [-76.8, 6.2], look: 0 },
  { file: "B6.svg", at: [-18, -6.4], look: 180, low: true }, { file: "B6.svg", at: [18, 6.4], look: 0, low: true }, { file: "B6.svg", at: [6.4, -18], look: 270, low: true }, { file: "B6.svg", at: [-6.4, 18], look: 90, low: true },
  { file: "D1.svg", at: [-25.7, 0], look: 180, low: true }, { file: "D1.svg", at: [25.7, 0], look: 0, low: true }, { file: "D1.svg", at: [0, -25.7], look: 270, low: true }, { file: "D1.svg", at: [0, 25.7], look: 90, low: true },
  { file: "J21.svg", at: [4.4, 41], look: 270 },
  { file: "B6.svg", at: [5.6, 115.6], look: 270, low: true }, { file: "B1.svg", at: [-6, 118.6], look: 180 }, { file: "B1.svg", at: [40, 118.8], look: 180 },
  { file: "F5.svg", at: [110.6, 83.4], look: 90, situation: "wijk-versmalling" }, { file: "F6.svg", at: [119.4, 54], look: 270 }
];

const each = [0, 90, 180, 270], spin = ([p], a) => turned([p], a)[0];
export const MARKS = [
  { type: "zebra", at: [-80, 0], look: 0, width: 10, length: 4 },
  // shark teeth of the roundabout: before the cycle path, before the ring, and before the cycle path on the way out
  ...each.flatMap(a => [
    { type: "teeth", from: spin([[-23.9, -.8]], a), to: spin([[-23.9, -4.4]], a), look: a }, { type: "teeth", from: spin([[-17, -.6]], a), to: spin([[-17, -4.9]], a), look: a },
    { type: "teeth", from: spin([[19.2, -.7]], a), to: spin([[19.2, -4.6]], a), look: a },
    ...[-1, 1].map(k => ({ type: "dashes", from: spin([[21.5 + k * 1.5, -5.2]], a), to: spin([[21.5 + k * 1.5, 5.2]], a), width: .16, dash: .5, gap: .5 }))
  ]),
  // cycle lanes
  ...[-3.2, 3.2].flatMap(y => [{ type: "dashes", from: [-230, y], to: [-31, y], width: .12, dash: 1, gap: 1 }, { type: "dashes", from: [31, y], to: [190, y], width: .12, dash: 1, gap: 1 }, { type: "dashes", from: [-230, 125 + y], to: [190, 125 + y], width: .12, dash: 1, gap: 1 }]),
  { type: "dashes", from: [-230, 125], to: [190, 125], width: .12, dash: 3, gap: 6 },
  { type: "teeth", from: [.3, 119], to: [3.2, 119], look: 90 }, { type: "teeth", from: [60.3, 119], to: [63.2, 119], look: 90 }, { type: "teeth", from: [115.3, 119], to: [118.2, 119], look: 90 }
];

export const PARKED = [
  [-184, -6.2, 0, 1], [-177, -6.2, 0, 0], [-168, -6.2, 0, 3], [-134, -6.3, 0, 2], [-127, -6.2, 0, 1], [-112, -6.2, 0, 0],
  [-182, 6.2, 180, 2], [-170, 6.2, 180, 1], [-163, 6.2, 180, 0], [-146, 6.2, 180, 2], [-139, 6.2, 180, 1], [-121, 6.2, 180, 3], [-110, 6.2, 180, 0],
  [119.4, 24, 90, 1], [119.4, 31, 90, 2], [119.4, 44, 90, 0]
];

export const FAST = [{ from: "merge", to: "parkBike", max: 50 }];

export const TURNS = [
  { at: [-20.5, -2.6], lap: 0, turn: "round", exit: 3 }, { at: [4.8, 12.6], lap: 0, turn: "right" }, { at: [3, 119.5], lap: 0, turn: "right" },
  { at: [109.6, 121.2], lap: 1, turn: "right" }, { at: [112.4, 7], lap: 1, turn: "right" }, { at: [20.5, 2.6], lap: 1, turn: "round", exit: 2 }, { at: [-12.6, 4.8], lap: 1, turn: "right" }, { at: [-68, 1.6], lap: 1, turn: "finish" }
];

/* ---------- The other traffic ---------- */
// arm: where a way comes in. On the roundabout everybody who is already on it goes first, but not who waits behind you.
const CARS = {
  shopEast: { arm: 180, out: 0, line: [[-225, -1.6], [-90, -1.6], ...round(180, 0), [90, -1.6], [190, -1.6]] },
  shopNorth: { arm: 180, out: 90, line: [[-225, -1.6], [-90, -1.6], ...round(180, 90), ...TO_MOLENWEG, [90, 123.4], [190, 123.4]] },
  shopSouth: { arm: 180, out: 270, line: PATHS.shopCar },
  southWest: { arm: 270, out: 180, line: [[1.6, -200], [1.6, -60], ...round(270, 180), [-90, 1.6], [-225, 1.6]] },
  southEast: { arm: 270, out: 0, line: [[1.6, -200], [1.6, -60], ...round(270, 0), [90, -1.6], [190, -1.6]] },
  stationSouth: { arm: 0, out: 270, line: [[190, 1.6], [90, 1.6], ...round(0, 270), [-1.6, -200]] },
  parkWest: { arm: 0, out: 180, line: [[-225, 123.4], [0, 123.4], ...TO_PARKLAAN, [80, 1.6], [58, 1.6], ...round(0, 180), [-90, 1.6], [-225, 1.6]] },
  eikWest: { arm: 0, out: 180, line: [[-225, 123.4], [0, 123.4], [44, 123.4], [50, 123], [55, 121], [57.8, 116.8], ...EIKENLAAN, ...round(0, 180), [-90, 1.6], [-225, 1.6]] },
  molenEast: { line: PATHS.molenCar },
  molenWest: { line: [[190, 126.6], [-225, 126.6]] }
};
const names = Object.keys(CARS), SCRIPTED = { 180: ["ringCar", "eikCar", "ring2Car"], 0: ["ringCar", "ring2Car", "shopCar"], 270: ["ringCar", "shopCar", "eikCar"] };
const gives = (name, w) => {
  const list = [], add = (at, stop, to, gap) => list.push({ at, stop, to, gap });
  if (w.arm !== undefined) {
    const a = w.arm - 180, before = names.filter(n => CARS[n].arm !== undefined && CARS[n].arm !== w.arm);
    add(spin([[-21.4, -2.5]], a), spin([[-24.6, -2.2]], a), ["cyclist"], 3);
    add(spin([[-12.6, -4.8]], a), spin([[-17.2, -3.1]], a), [...before, ...SCRIPTED[w.arm]], 3);
    add(spin([[2.6, 21.3]], w.out - 90), spin([[3, 18.6]], w.out - 90), ["cyclist"], 3);
  }
  if (w.arm === 180) add([-80, -1.6], [-83.4, -1.6], ["walker"], 4);
  if (w.out === 180) add([-80, 1.6], [-76.6, 1.6], ["walker"], 4);
  if (name === "shopNorth") { add([4.4, 121], [2, 118], ["cyclist"], 4); add([9, 123.1], [2, 118], ["molenEast", "parkWest", "eikWest", "molenCar"], 5.5); }
  if (name === "parkWest") { add([109.6, 121.2], [106.4, 122.6], ["cyclist"], 3.2); add([116.6, 82], [113.6, 87.5], ["narrowCar"], 5); }
  if (name === "eikWest") add([55, 121], [51.6, 122.8], ["cyclist"], 3.2);
  if (name === "stationSouth") add([108, 2.4], [119.6, 1.6], ["parkWest"], 3.4);
  if (["stationSouth", "parkWest"].includes(name)) add([54, 2.8], [64.4, 1.6], ["eikWest", "eikCar"], 3.6);
  return list;
};
const bends = { shopNorth: [[[3, 119.5], 1]], parkWest: [[[109.6, 121.2], 1], [[112.4, 7], 1]], eikWest: [[[55, 121], 1], [[57, 7], 1]] };
const bike = (line, more = []) => ({ kind: "cyclist", line, stops: [], gives: more, turns: [] });
export const TRAFFIC = {
  ways: {
    ...Object.fromEntries(names.map(n => [n, { kind: "car", line: CARS[n].line, stops: [], gives: gives(n, CARS[n]), turns: [...(CARS[n].out !== undefined ? [[spin([[4.8, 12.6]], CARS[n].out - 90), 1]] : []), ...(bends[n] || [])] }])),
    bikeWestEast: bike(BIKES.westEast, [{ at: [-80, -4.1], to: ["walker"], gap: 3 }]),
    bikeEastWest: bike(BIKES.eastWest, [{ at: [55.4, 4.1], stop: [63.6, 4.1], to: ["eikWest", "eikCar"], gap: 3 }, { at: [-80, 4.1], to: ["walker"], gap: 3 }]),
    bikeEastSouth: bike(BIKES.eastSouth, [{ at: [55.4, 4.1], stop: [63.6, 4.1], to: ["eikWest", "eikCar"], gap: 3 }]),
    bikeSouthWest: bike(BIKES.southWest, [{ at: [-80, 4.1], to: ["walker"], gap: 3 }]),
    bikeMolenEast: bike(BIKES.molenEast), bikeMolenWest: bike(BIKES.molenWest),
    walkZebra: { kind: "walker", line: PATHS.zebraWalk, cross: [[-80, -5.2], [-80, 5.2]], zebra: true }
  },
  fast: [{ from: [16, 123.4], to: [96, 123.4] }, { from: [-215, 123.4], to: [40, 123.4] }, { from: [186, 126.6], to: [-215, 126.6] }]
};

// Where the lamps with an arm come, and where the road is worn
export const LAMPS = ["shopEast", "shopNorth", "molenWest", "parkWest", "eikWest", "southEast"];
export const WEAR = [[[-220, -1.6], [-30, -1.6]], [[-30, 1.6], [-220, 1.6]], [[1.6, 35], [1.6, 112]], [[-200, 123.4], [185, 123.4]], [[113.4, 110], [113.4, 15]], [[185, 1.6], [32, 1.6]], [[32, -1.6], [185, -1.6]]];
