// air.js: time of day and weather. One set of values, shared by all materials, so the whole street changes together
// without new shaders and almost without cost.
import * as T from "../three.js";

export const AIR = {
  uSun: { value: new T.Vector3(-.62, .62, .48).normalize() }, uSunColor: { value: new T.Color(1, 1, 1) }, // how strong the sun shines, for the leaves
  uAbove: { value: new T.Color(.6, .69, .8) }, uBelow: { value: new T.Color(.33, .315, .29) }, // light from the sky and from the street
  uNight: { value: 0 }, uWet: { value: 0 }, uCloud: { value: 0 }, uTime: { value: 0 },
  uLamps: { value: null }, uLampArea: { value: new T.Vector3(-240, -200, 440) }, // the street lamps, drawn from above: x, z of the corner and the size
  uBeam: { value: new T.Vector3() }, uBeamWay: { value: new T.Vector3(0, 0, 1) }, uBeamOn: { value: 0 } // your headlights
};
export const AIR_WORDS = "uniform vec3 uSun, uSunColor, uAbove, uBelow, uLampArea, uBeam, uBeamWay; uniform float uNight, uWet, uCloud, uTime, uBeamOn; uniform sampler2D uLamps;";

// One picture of all lamps: a wide pool of light on the street (red) and the lamp itself (green), for its reflection on wet stone
export function lampPicture(places) {
  const size = 1024, area = AIR.uLampArea.value, c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, size, size); g.globalCompositeOperation = "lighter";
  const spot = (x, z, r, colour) => { const px = (x - area.x) / area.z * size, py = (z - area.y) / area.z * size, pr = r / area.z * size, f = g.createRadialGradient(px, py, 0, px, py, pr); for (const [at, v] of [[0, 1], [.25, .72], [.5, .33], [.75, .09], [1, 0]]) f.addColorStop(at, colour(v)); g.fillStyle = f; g.fillRect(px - pr, py - pr, pr * 2, pr * 2); };
  for (const [x, y] of places) { spot(x, -y, 15, v => `rgb(${Math.round(v * 215)},0,0)`); spot(x, -y, 1.7, v => `rgb(0,${Math.round(v * 255)},0)`); }
  const t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = T.LinearFilter; AIR.uLamps.value?.dispose(); AIR.uLamps.value = t; return t;
}

const mix = (a, b, k) => a + (b - a) * k, soft = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const HOURS = { day: 14.5, evening: 17.05, night: 23 }, WEATHER = { sun: [0, 0], clouds: [.85, 0], rain: [1, 1] };
const HOUR = 45; // seconds for one hour when the time runs

// time: "cycle", "day", "evening" or "night". weather: "change", "sun", "clouds" or "rain"
export function createAir({ time = "cycle", weather = "change" } = {}) {
  const air = { hour: HOURS[time] ?? 15.5, cloud: 0, rain: 0, wet: 0, night: 0, day: 1, sun: new T.Vector3(), sunLight: new T.Color(), power: 3.3, haze: new T.Color(), env: 1, time, weather, lamps: false };
  let clock = 0;
  const target = () => WEATHER[air.weather] || WEATHER[["sun", "clouds", "rain", "clouds"][Math.floor(clock / 55) % 4]];
  air.set = part => { if (part.time) { air.time = part.time; if (HOURS[part.time] !== undefined) air.hour = HOURS[part.time]; } if (part.weather) { air.weather = part.weather; const [c, r] = target(); air.cloud = c; air.rain = r; air.wet = r; } air.update(0); };
  air.update = dt => {
    clock += dt; AIR.uTime.value = (AIR.uTime.value + dt) % 600; if (air.time === "cycle") air.hour = (air.hour + dt / HOUR) % 24;
    const [cloud, rain] = target(), k = Math.min(1, dt * .12); air.cloud = mix(air.cloud, cloud, k); air.rain = mix(air.rain, rain && air.cloud > .7 ? 1 : 0, Math.min(1, dt * .25)); if (air.rain < .004) air.rain = 0;
    air.wet = Math.max(0, Math.min(1, air.wet + dt * (air.rain > .2 ? .09 : -.018))); // the street gets wet quickly and dries slowly
    const t = (air.hour - 6) / 12 * Math.PI, high = Math.sin(t) * .8, day = soft(-.1, .3, high), low = soft(.5, .02, high) * soft(-.16, .02, high), clear = 1 - air.cloud * .93;
    air.day = day; air.night = 1 - soft(-.1, .16, high); air.dusk = low * (1 - air.cloud * .8); const moon = high < -.02;
    if (moon) air.sun.set(-.35, .8, .5).normalize(); else air.sun.set(Math.cos(t) * .95, Math.max(.05, high), Math.max(.12, Math.sin(t) * .6)).normalize();
    air.power = moon ? .22 * clear : 3.3 * soft(-.02, .22, high) * clear; air.sunLight.setRGB(moon ? .55 : 1, moon ? .68 : mix(.86, .5, low), moon ? 1 : mix(.72, .2, low));
    const grey = air.cloud * .42, l = mix(.03, 1, day) * (1 - air.cloud * .25), set = (u, a, b) => { const m = (a[0] + a[1] + a[2]) / 3; u.value.setRGB(...a.map((v, i) => mix(v, m, grey) * l * mix(1, b[i], low * .8) + [.036, .043, .066][i] * air.night)); };
    set(AIR.uAbove, [.6, .69, .8], [.95, .75, .72]); set(AIR.uBelow, [.33, .315, .29], [1.05, .8, .62]);
    AIR.uSun.value.copy(air.sun); const p = air.power / 3.3; AIR.uSunColor.value.setRGB(air.sunLight.r * p, air.sunLight.g * p * 1.1, air.sunLight.b * p * 1.2);
    AIR.uNight.value = air.night; AIR.uWet.value = air.wet; AIR.uCloud.value = air.cloud; air.env = l;
    const h = mix(.02, 1, day); air.haze.setRGB(mix(.62, .56, air.cloud) * h * mix(1, 1.2, air.dusk), mix(.7, .6, air.cloud) * h * mix(1, .8, air.dusk), mix(.78, .64, air.cloud) * h * mix(1, .62, air.dusk));
    air.lamps = air.night > .25 || air.rain > .3; AIR.uBeamOn.value = air.lamps ? Math.max(.12, air.night) : 0;
  };
  const [c, r] = target(); air.cloud = c; air.rain = r; air.wet = r; air.update(0); return air;
}
