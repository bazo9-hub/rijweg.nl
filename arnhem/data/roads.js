// roads.js
// The streets as the game needs them: where you drive, where others drive, stop lines and signs. This is not the picture:
// the houses and the surface come from the environment (env/). All numbers are metres east and north of ORIGIN, so any
// environment that knows its latitude and longitude fits under the same roads.
// The centre lines follow OpenStreetMap (ODbL). Stop lines, lanes and arrows follow the open aerial photo of PDOK.

export const ORIGIN = { lat: 51.979745, lon: 5.904339 }; // Weerdjesstraat x Vossenstraat, Arnhem

// Moves a line sideways: positive is to the right of the direction
const side = (list, by) => list.map((p, i) => {
  const a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [p[0] + (b[1] - a[1]) / l * by, p[1] - (b[0] - a[0]) / l * by];
});

const RIJNKADE = [[-32.3, -138.6], [-60, -116], [-87.2, -93.9]];
const RIJNKADE_WEST = [[-97, -86], [-134.9, -55], [-158, -36.2]];
const SQUARE = [[-166.2, -27.5], [-167.2, -22], [-163.7, -16.5], [-147, 11.5], [-134.5, 29.3], [-118.2, 53.2], [-102.5, 76.3]];
const JOIN = [[-98.6, 81.6], [-95.2, 84.3], [-91, 84.2], [-86.4, 81], [-79.5, 75.6]];
const RIGHT_LANE = [[-71, 70.3], [-44.2, 42.4], [-15.1, 11.9]];
const LEFT_LANE = [[-71, 70.3], [-62, 61.4], [-52, 54], [-41.8, 44.7], [-12.7, 14.2]];
const TURN_RIGHT = [[-10.4, 7.4], [-8, 1], [-8.4, -3.4], [-11.4, -9.4], [-15.4, -14.8]];
const VOSSEN_SOUTH = [[-45.1, -45.8], [-81.2, -85.4]];
const TO_QUAY = [[-84.4, -89.6], [-88.6, -91.2], [-92.6, -89.4]];
const TURN_LEFT = [[-7.4, 8.6], [-2.4, 4.6], [2.6, 3.6], [7.4, 6], [14.6, 12.2]];
const VOSSEN_NORTH = [[35.4, 34], [38.4, 41], [48, 60]];

// Your ride: two rounds of the same block. The second round turns left at the big junction.
export const ROUTE = {
  start: { at: [-45.6, -123.4], heading: 140.9 }, // in a parking space at the right side of Rijnkade
  laps: [
    [[-49.5, -124.2], ...side(RIJNKADE, .1).slice(1), ...RIJNKADE_WEST, ...SQUARE, ...JOIN, ...RIGHT_LANE, ...TURN_RIGHT, ...VOSSEN_SOUTH, ...TO_QUAY],
    [...RIJNKADE_WEST, ...SQUARE, ...JOIN, ...LEFT_LANE, ...TURN_LEFT, ...VOSSEN_NORTH]
  ]
};

// Points on the ride. lap: the round it belongs to.
export const POINTS = {
  moveOff: { at: [-55.4, -118.6], lap: 0 },
  zoneStart: { at: [-99, -84.4], lap: 0 },
  zoneEnd: { at: [-152, -41], lap: 0 },
  zebra: { at: [-126.3, 41.4], lap: 0 },
  zebraLine: { at: [-128.6, 38], lap: 0 },
  teeth: { at: [-101.4, 77.8], lap: 0 },
  merge: { at: [-89, 83], lap: 0 },
  mainLine: { at: [-16.8, 13.6], lap: 0 },
  cycleCross: { at: [-8, 1], lap: 0 },
  quay: { at: [-81, -97.4], lap: 0 },
  quayCross: { at: [-86.4, -93], lap: 0 },
  walkLine: { at: [-101.4, 77.8], lap: 1 },
  walkCross: { at: [-89.8, 83.9], lap: 1 },
  mainLine2: { at: [-14.6, 16.1], lap: 1 },
  midJunction: { at: [-6, 7.4], lap: 1 },
  onComing: { at: [5.6, 4.9], lap: 1 },
  langstraat: { at: [32.4, 30.8], lap: 1 },
  langCross: { at: [37.3, 38.4], lap: 1 },
  finish: { at: [46.5, 57], lap: 1 }
};

// Ways of the others
export const PATHS = {
  quayTraffic: [...side([[36.5, -188.6], [-32.3, -138.6], [-60, -116], [-87.2, -93.9]], .1), ...RIJNKADE_WEST, ...SQUARE.slice(0, 4)],
  zebraWalk: [[-119.6, 36.8], [-122.6, 38.9], [-126.3, 41.4], [-131, 44.6], [-137, 48.6]],
  mainTraffic: [[-214, 118], [-187.5, 126.6], [-165, 127.8], [-150, 125.6], [-131.9, 116.8], [-109, 100.8], [-93.6, 87.8], [-79.5, 75.6], ...RIGHT_LANE, [2, -6.6], [74, -80], [104, -111]],
  cycleSouth: [[-95, 87.5], [-81.2, 76], [-49, 42.6], [-16.9, 10], [-8, 1], [-3.6, -3.6], [34.2, -43], [70, -79]],
  quayCyclist: [[-30, -28.6], [-45.6, -45.2], [-79, -83.6], [-84, -89.2], [-87, -94], [-86.2, -99.2], [-80, -105.4], [-41.8, -136.2]],
  walkAlong: [[-118, 47.3], [-106, 64.7], [-98.6, 75.6], [-94.6, 80], [-92.2, 80.8], [-89.8, 83.9], [-86.4, 90], [-82, 95]],
  cycleNorth: [[105, -103], [78.3, -74.7], [59.7, -55.9], [52.3, -38.9], [28.2, -14.6], [15.8, -5.2], [9.4, .9], [5.6, 4.9], [-35.7, 47.1], [-81, 93.6]],
  langstraatCar: [[98, -18.6], [60.4, 20.4], [41.8, 38.2], [37.3, 38.4], [32.8, 35.4], [12, 13], [9.4, 10.2]],
  // People on the pavement, only for life in the street
  strollQuay: [[-46, -152], [-120, -91], [-160, -58]],
  strollVossen: [[-20.6, -14.8], [-70.6, -70]],
  strollMain: [[-20, 7], [-76, 65]],
  strollNorth: [[21.6, 10.4], [40, 28.6]]
};

export const LIGHTS = {
  // name: where the posts stand, the way the light looks at (degrees from east), and who follows it
  square: { posts: [[-97.2, 77.4], [-104.6, 81.4]], look: 236 },
  main: { posts: [[-19.6, 8.4], [-9.6, 17.6]], look: 134 },
  vossen: { posts: [[17.6, 9.2]], look: 46, always: "red" },
  west: { posts: [[-116.2, 99.4]], look: 142 } // for the Weerdjesstraat before the square: red when the square is green
};

export const SIGNS = [
  { file: "A1-zone.svg", at: [-73, -97.4], look: 320 }, // zone 30
  { file: "L2.svg", at: [-124, 36.6], look: 236, situation: "zebra" },
  { file: "B6.svg", at: [-97.2, 77.4], look: 236, low: true, situation: "teeth" }
];

// Paint on the road. practice: not there in the real street, only added to learn the rule.
export const MARKS = [
  { type: "line", from: [-17.9, 10.4], to: [-11.9, 16.2], width: .3 },
  { type: "line", from: [-19.4, 12], to: [-69, 63.6], width: .12, edge: true },
  { type: "dashes", from: [-17, 14.6], to: [-62, 61.6], width: .12, dash: 3, gap: 3 },
  { type: "line", from: [-12.9, 17.4], to: [-64, 70.4], width: .12 },
  { type: "arrow", at: [-20.6, 20.6], look: 314, shape: "left" },
  { type: "arrow", at: [-23, 17.6], look: 314, shape: "straightRight" },
  { type: "arrow", at: [-40.5, 41.5], look: 314, shape: "left" },
  { type: "arrow", at: [-43, 38.6], look: 314, shape: "straightRight" },
  { type: "dashes", from: [1.6, -4.8], to: [96, -103], width: .12, dash: 3, gap: 6 },
  // the cycle paths over the junction
  { type: "dashes", from: [-15.6, 7.6], to: [-.6, -7.6], width: .16, dash: .6, gap: .6 },
  { type: "dashes", from: [-14, 9.2], to: [1, -6], width: .16, dash: .6, gap: .6 },
  { type: "dashes", from: [9.6, -.8], to: [-4.6, 13.8], width: .16, dash: .6, gap: .6 },
  { type: "dashes", from: [11.2, .8], to: [-3, 15.4], width: .16, dash: .6, gap: .6 },
  { type: "teeth", from: [-103.6, 79.3], to: [-99, 76.2], look: 56, practice: true },
  { type: "zebra", at: [-126.3, 41.4], look: 55.5, width: 5.2, length: 4, practice: true },
  { type: "walk", from: [-92.4, 80.4], to: [-86, 91], width: 3 }
];

// Places with parked cars: [x, y, heading in degrees, kind]
export const PARKED = [
  [-58.4, -113.2, 140.9, 1], [-39, -128.8, 140.9, 2], [-70.2, -103.6, 140.9, 3],
  [-27.8, -36.2, 227, 1], [-55.4, -52.6, 227, 2], [-60, -57.6, 227, 0], [-64.8, -62.8, 227, 3], [-73.4, -72.2, 227, 2],
  [-104.4, -74.6, 141, 1], [-112, -68.4, 141, 0], [-125.4, -57.4, 141, 2],
  [62.4, 5.4, 314, 3], [68, -.4, 314, 1], [78, -10.6, 314, 0], [-88, -120, 141, 2], [-96, -113.4, 141, 0], [-132, -84.2, 141, 1]
];

// Highest speed, between two points of the ride. Everywhere else 30.
export const FAST = [{ from: "merge", to: "cycleCross", max: 50 }, { from: "walkCross", to: "onComing", max: 50 }];

// Directions for the driver
export const TURNS = [
  { at: [-166.6, -25], lap: 0, turn: "right" }, { at: [-94, 84.3], lap: 0, turn: "right" }, { at: [-8.2, 0], lap: 0, turn: "right" }, { at: [-86.6, -90.8], lap: 0, turn: "right" },
  { at: [-166.6, -25], lap: 1, turn: "right" }, { at: [-94, 84.3], lap: 1, turn: "right" }, { at: [0, 4], lap: 1, turn: "left" }, { at: [47, 58], lap: 1, turn: "finish" }
];

// The other traffic, that is always there (engine/traffic.js). Every way has a highest speed, the lights it obeys and the
// places where it gives way: { at: point, to: [ways or kinds that go first], gap: seconds }.
const BLOCK = [...RIJNKADE_WEST, ...SQUARE, ...JOIN, ...RIGHT_LANE, ...TURN_RIGHT, ...VOSSEN_SOUTH, ...TO_QUAY];
const WEST = PATHS.mainTraffic.slice(0, 8), OUT = [[2, -6.6], [74, -80], [104, -111]];
const AT = { zebra: [-126.3, 41.4], merge: [-89, 83], walk: [-89.8, 83.9], cycle: [-8, 1], quay: [-86.4, -93], left: [5.6, 4.9], north: [-2.2, 10.6], lang: [37.3, 38.4], enter: [7.6, 5.4] };
const SQUARE_STOPS = [{ light: "square", at: [-101.4, 77.8] }, { light: "main", at: [-16.8, 13.6] }];
const SQUARE_GIVES = [{ at: AT.zebra, to: ["walker"], gap: 4 }, { at: AT.merge, stop: [-101.4, 77.8], to: ["main", "mainLeft", "mainTraffic"], gap: 6, light: "square" }, { at: AT.walk, to: ["walker"], gap: 3 }];
export const TRAFFIC = {
  ways: {
    block: { kind: "car", line: [...BLOCK, BLOCK[0]], loop: true, stops: SQUARE_STOPS, gives: [...SQUARE_GIVES, { at: AT.cycle, to: ["cyclist"], gap: 3.2 }], turns: [[[-166.6, -25], 1], [[-94, 84.3], 1], [[-8.2, 0], 1], [[-86.6, -90.8], 1]] },
    quay: { kind: "car", line: [[4, -165], ...PATHS.quayTraffic.slice(1, 4), ...RIJNKADE_WEST, ...SQUARE, ...JOIN, ...RIGHT_LANE, ...OUT], stops: SQUARE_STOPS, gives: [{ at: AT.quay, to: ["block", "cyclist"], gap: 3 }, ...SQUARE_GIVES], turns: [[[-166.6, -25], 1], [[-94, 84.3], 1]] },
    main: { kind: "car", line: PATHS.mainTraffic, stops: [{ light: "west", at: [-112, 103.2] }, { light: "main", at: [-16.8, 13.6] }], gives: [], turns: [], change: { to: "mainLeft", from: [-76, 72.4], until: [-34, 32] } },
    mainLeft: { kind: "car", line: [...WEST, [-68.6, 72.7], [-41.8, 44.7], [-12.7, 14.2], ...TURN_LEFT, ...VOSSEN_NORTH], stops: [{ light: "main", at: [-14.6, 16.1] }], gives: [{ at: AT.left, to: ["cyclist"], gap: 3 }, { at: AT.lang, stop: [32.4, 30.8], to: ["lang", "langstraatCar"], gap: 4 }], turns: [[[0, 4], -1]], spawn: false },
    // quiet: no new cars from here while you are between these points, because a situation needs this street
    lang: { kind: "car", most: 2, quiet: ["walkLine", -120, "finish", 0], line: [...PATHS.langstraatCar.slice(0, 5), [16, 17.2], [10, 9.4], [5, 1.4], [4, -5], [8.4, -13.1], ...OUT.slice(1)], stops: [{ light: "vossen", at: [17.6, 19] }], gives: [{ at: AT.enter, to: ["cyclist"], gap: 3 }], turns: [[[8, 4], -1]] },
    bikeSouth: { kind: "cyclist", line: PATHS.cycleSouth, stops: [{ light: "main", at: [-18.4, 11.5] }], gives: [], turns: [] },
    bikeNorth: { kind: "cyclist", line: PATHS.cycleNorth, stops: [{ light: "main", at: [14.4, -4] }], gives: [], turns: [] },
    bikeQuay: { kind: "cyclist", line: PATHS.quayCyclist, stops: [], gives: [], turns: [] },
    // cross: where a walker looks first and only goes when it is safe. lights: goes with that light
    walkZebra: { kind: "walker", line: PATHS.zebraWalk, cross: [[-122.6, 38.9], [-130.4, 44.2]], zebra: true },
    walkSquare: { kind: "walker", line: PATHS.walkAlong, cross: [[-92.2, 80.8], [-86.4, 90]] }
  },
  fast: [{ from: [-109, 100.8], to: [-10, 5] }, { from: [2, -6.6], to: [104, -111] }] // 50 here, 30 elsewhere
};
