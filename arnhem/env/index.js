// env/index.js
// The surroundings of the ride can be replaced without touching the game. An environment is a folder with an index.js that
// exports load(options) and gives back this object:
//
//   origin            { lat, lon } of the point 0, 0. The roads (data/roads.js) use the same origin; when they differ,
//                     offsetBetween() below tells how many metres to move the picture
//   group             everything to draw. Metres, y is up, x is east and z is south
//   surfaceAt(x, y)   what is there, x east and y north: "road", "park", "cycle", "path", "grass", "building" or "water"
//   obstacles         [{ x, y, r }] things you can hit, such as trees and posts
//   lamps             [[x, y]] street lamps, for the light in the dark. May be left out
//   update(dt, x, y, heading)  called every frame with the place of the car, for moving water or for loading tiles
//   setQuality(name)  "low", "medium" or "high"
//   credits           [{ name, by, licence, url, note }], shown in the game
//   attribution()     text that has to be in view all the time, or "". It may change while driving
//   dispose()         clean up
//
// options: { T: the 3D library, renderer, materials (view/materials.js), kit (trees by name), sun (direction), quality, progress(share) }
// The lines on the road, traffic lights, signs and road users are not part of it: the game draws them over any environment.
// To add one: make the folder, add a line below and name it in data/places.js.

const LIST = {
  "arnhem-static": () => import("./arnhem-static/index.js"), // the real street plan
  "oefenwijk": () => import("./oefenwijk/index.js") // made up for practice, with shops and a roundabout
};
export const CURRENT = "arnhem-static";

export const loadEnvironment = async (options, name = CURRENT) => (await LIST[name]()).load(options);

export function offsetBetween(from, to) {
  return { x: (from.lon - to.lon) * 111320 * Math.cos(to.lat * Math.PI / 180), y: (from.lat - to.lat) * 111250 };
}
