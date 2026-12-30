// les-roads.js: the driving lesson. The quiet Molenweg of the practice district, from a parking bay in the west to one in the east.
import * as WIJK from "./wijk-roads.js";
export const { ORIGIN, LIGHTS, SIGNS, MARKS, TRAFFIC, LAMPS, WEAR } = WIJK;

export const LANE = 123.4; // the middle of the lane
export const BAY = { from: 147.6, to: 169, y: 118.5 }; // the free space between two parked cars
export const ROUTE = {
  wide: 9, // the instructor lets you use the whole width of the road
  start: { at: [-194, 118.5], heading: 0 },
  laps: [[[-194, 118.5], [-188, 118.6], [-180, 120], [-172, 122.2], [-164, 123.3], [-156, LANE], [-60, LANE], [60, LANE], [190, LANE]]]
};
export const POINTS = { straight: { at: [-150, LANE], lap: 0 }, beforeBay: { at: [92, LANE], lap: 0 }, bay: { at: [150, LANE], lap: 0 }, passed: { at: [174, LANE], lap: 0 }, begin: { at: [-194, 118.5], lap: 0 }, finish: { at: [190, LANE], lap: 0 } };
export const PATHS = Object.fromEntries(Object.entries(WIJK.PATHS).filter(([name]) => name.startsWith("stroll")));
export const PARKED = [...WIJK.PARKED, [-203, 118.4, 0, 1], [145, 118.4, 0, 2], [171.4, 118.4, 0, 0]];
export const FAST = [{ from: "begin", to: "finish", max: 50 }];
export const TURNS = [];
// Few others, and only on the other side of the road
export const CALM = { cars: 2, cyclists: 1, walkers: 0, ways: ["molenWest", "bikeMolenWest"] };
