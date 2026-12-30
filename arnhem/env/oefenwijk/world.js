// world.js: builds the practice district. It gives the same kind of data as world.json of arnhem-static (centimetres),
// so walls, windows, trees and lamps are made by the same code. All sizes below are metres, x east and y north.

const RAD = Math.PI / 180, STYLES = ["red", "brown", "orange", "dark", "plaster", "cream", "panel", "redband"];
const sweep = (cx, cy, r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * RAD; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

// Corners [x, y, radius] become a line with round corners
function rounded(list) {
  return list.flatMap(([x, y, r], i) => {
    if (!r) return [[x, y]];
    const p = list.at(i - 1), q = list[(i + 1) % list.length], a = Math.atan2(p[1] - y, p[0] - x), b = Math.atan2(q[1] - y, q[0] - x), half = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) / 2, d = r / Math.tan(half);
    const A = [x + Math.cos(a) * d, y + Math.sin(a) * d], B = [x + Math.cos(b) * d, y + Math.sin(b) * d];
    return Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * x + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * y + t * t * B[1]]; });
  });
}
// Any outline into triangles: cut off one ear at a time
function triangles(list) {
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), out = [];
  let p = list.filter((q, i) => Math.hypot(q[0] - list.at(i - 1)[0], q[1] - list.at(i - 1)[1]) > .001); if (p.reduce((s, q, i) => s + p.at(i - 1)[0] * q[1] - q[0] * p.at(i - 1)[1], 0) < 0) p = p.reverse();
  for (let guard = 0; p.length > 3 && guard < 5000; guard++) {
    const i = p.findIndex((b, i) => { const a = p.at(i - 1), c = p[(i + 1) % p.length]; return area(a, b, c) > 1e-9 && !p.some(q => q !== a && q !== b && q !== c && area(a, b, q) >= -1e-9 && area(b, c, q) >= -1e-9 && area(c, a, q) >= -1e-9); });
    if (i < 0) { const flat = p.findIndex((b, i) => Math.abs(area(p.at(i - 1), b, p[(i + 1) % p.length])) < 1e-6); if (flat < 0) break; p.splice(flat, 1); continue; }
    out.push(p.at(i - 1), p[i], p[(i + 1) % p.length]); p.splice(i, 1);
  }
  if (p.length === 3) out.push(...p); return out;
}

export function buildWorld() {
  const cm = v => Math.round(v * 100), ground = {}, curb = [], buildings = [], cornice = [], windows = { wide: [], pair: [], sash: [], shop: [], door: [] }, shops = [];
  const points = { tree: [], lamp: [], bench: [], bollard: [], quay: [], manhole: [] }, put = (kind, ...list) => { for (const [x, y] of list) points[kind].push(cm(x), cm(y)); };
  const lay = (kind, outline, kerb = false) => { (ground[kind] ||= []).push(...triangles(outline).flat().map(cm)); if (kerb) outline.forEach((p, i) => { const q = outline[(i + 1) % outline.length]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .01) curb.push(cm(p[0]), cm(p[1]), cm(q[0]), cm(q[1])); }); };
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  let seed = 11; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = list => list[random() * list.length | 0];

  /* ---------- Roads: one sheet, with the pavements as higher pieces on top ---------- */
  lay("roadAsphalt", box(-235, -215, 195, 215)); lay("streetBrick", box(-235, -7.4, -31, 7.4));
  // The corner between two arms of the roundabout: along one arm, around the cycle path, along the next arm
  const corner = a => {
    const turn = (r, side, b) => [r * Math.cos(b * RAD) - side * Math.sin(b * RAD), r * Math.sin(b * RAD) + side * Math.cos(b * RAD)], wide = b => b % 180 === 0 ? [[31, 5], 7.2] : [[38, 3.2], 5.2], [[r1, h1], w1] = wide(a), [[r2, h2], w2] = wide(a + 90), g1 = Math.asin(w1 / 23) / RAD, g2 = Math.asin(w2 / 23) / RAD;
    return [turn(r2, -h2, a + 90), ...sweep(0, 0, 23, a + 90 - g2, a + g1, 14), turn(r1, h1, a)];
  };
  const blocks = [
    [...corner(0), [56.8, 5, 6], [56.8, 120, 6], [3.2, 120, 6]],
    [...corner(90), [-3.2, 120, 6], [-172, 120], [-174, 117.2], [-206, 117.2], [-208, 120], [-235, 120], [-235, 5], [-190, 5], [-188, 7.3], [-104, 7.3], [-102, 5]],
    [...corner(180), [-102, -5], [-104, -7.3], [-188, -7.3], [-190, -5], [-235, -5], [-235, -215], [-3.2, -215]],
    [...corner(270), [3.2, -215], [195, -215], [195, -5]],
    [[63.2, 5, 6], [111.8, 5, 6], [111.8, 56], [114.9, 60.5], [114.9, 75.5], [111.8, 80], [111.8, 120, 6], [63.2, 120, 6]],
    [[118.2, 5, 6], [195, 5], [195, 120], [176, 120], [174, 117.2], [142, 117.2], [140, 120], [118.2, 120, 6], [118.2, 48], [120.6, 46], [120.6, 21], [118.2, 19]],
    [[-235, 130], [195, 130], [195, 215], [-235, 215]]
  ];
  blocks.forEach((b, i) => lay(i === 1 || i === 2 ? "pathBrick" : "pathTile", rounded(b), true));
  // The roundabout: a red cycle path around it, green verges and a round island in the middle
  for (const a of [0, 90, 180, 270]) {
    lay("cycle", [...sweep(0, 0, 23, a, a + 90, 18), ...sweep(0, 0, 20, a + 90, a, 18)]);
    const inner = Math.asin(5.2 / 16) / RAD, outer = Math.asin(5.2 / 20) / RAD; lay("lawn", [...sweep(0, 0, 20, a + outer, a + 90 - outer, 12), ...sweep(0, 0, 16, a + 90 - inner, a + inner, 12)], true);
    const c = Math.cos(a * RAD), s = Math.sin(a * RAD); lay("pathTile", [[24.6, 0], [25, -.4], [27.6, -.4], [28, 0], [27.6, .4], [25, .4]].map(([x, y]) => [x * c - y * s, x * s + y * c]), true);
  }
  lay("lawn", sweep(0, 0, 8.6, 0, 350, 35), true);
  for (const a of [0, 90, 180, 270]) lay("streetBrick", [...sweep(0, 0, 9.9, a, a + 90, 10), ...sweep(0, 0, 8.6, a + 90, a, 10)]);
  for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const c = sx > 0 && sy > 0 ? [[13, 29], [17, 25], [23, 21.5], [31, 14], [31, 23], [17, 29]] : [[13, 29], [17, 25], [22, 20.5], [28, 13.5], [31.5, 13.5], [31.5, 29]]; lay("lawn", c.map(([x, y]) => [x * sx, y * sy])); put("tree", [24.5 * sx, 24.5 * sy], [29 * sx, 18 * sy]); put("bench", [19.6 * sx, 26.6 * sy]); }
  for (const [a, b] of [[-206, -174], [142, 174]]) lay("parkBrick", [[a, 117.2], [b, 117.2], [b + 2, 120], [a - 2, 120]]);
  for (const y of [-4.1, 4.1]) { lay("cycle", box(-235, y - .85, -31, y + .85)); lay("cycle", box(31, y - .85, 195, y + .85)); lay("cycle", box(-235, 125 + y - .85, 195, 125 + y + .85)); }
  // Gardens, the school yard and the park
  lay("yard", box(6, 46, 13.6, 104)); lay("lawn", box(18, 26, 40, 44)); lay("lawn", box(122.6, 10, 195, 114)); lay("lawn", box(-235, 133.4, 195, 215));

  /* ---------- Houses. a: left end of the front, u: along the front, the street is on the right side of u ---------- */
  function house([ax, ay], [ux, uy], w, { deep = 9.5, floors = 2, roof = "along", style = pick([0, 0, 1, 2, 7]), shop = null, first = 3, door = true, kind = null, year = 1960, ends = [0, 0] } = {}) {
    const nx = uy, ny = -ux, h = first + (floors - 1) * 2.9 + .35, at = (s, d) => [ax + ux * s - nx * d, ay + uy * s - ny * d], b = { s: style, y: year, w: [], r: [], f: [] };
    const tri = (list, ...v) => { for (const [p, z, uu, vv] of v) list.push(cm(p[0]), cm(p[1]), cm(z), cm(uu), cm(vv)); }, quad = (list, a, b, c, d) => { tri(list, a, b, c); tri(list, a, c, d); };
    const C = [at(0, 0), at(w, 0), at(w, deep), at(0, deep)], long = [w, deep, w, deep];
    C.forEach((p, i) => { const q = C[(i + 1) % 4], l = long[i]; quad(b.w, [p, 0, 0, 0], [q, 0, l, 0], [q, h, l, h], [p, h, 0, h]); });
    const angle = Math.atan2(ny, nx), edge = (s, z, l, old = 0, back = false) => { const p = at(s, back ? deep : 0); cornice.push(cm(p[0]), cm(p[1]), cm(z), Math.round((angle + (back ? Math.PI : 0)) * 1000), cm(l), old); };
    if (roof === "flat") { quad(b.f, [C[0], h - .15, 0, 0], [C[1], h - .15, w, 0], [C[2], h - .15, w, deep], [C[3], h - .15, 0, deep]); edge(w / 2, h + .06, w); edge(w / 2, h + .06, w, 0, true); }
    else if (roof === "along") { // the ridge runs along the street
      const top = h + deep * .36, R = [at(0, deep / 2), at(w, deep / 2)], l = Math.hypot(deep / 2, top - h), P = [at(-.02, -.3), at(w + .02, -.3), at(w + .02, deep + .3), at(-.02, deep + .3)], low = h - .2;
      quad(b.r, [P[0], low, 0, 0], [P[1], low, w, 0], [R[1], top, w, l], [R[0], top, 0, l]); quad(b.r, [P[2], low, 0, 0], [P[3], low, w, 0], [R[0], top, w, l], [R[1], top, 0, l]);
      tri(b.w, [C[1], h, 0, h], [C[2], h, deep, h], [R[1], top - .05, deep / 2, top]); tri(b.w, [C[3], h, 0, h], [C[0], h, deep, h], [R[0], top - .05, deep / 2, top]); edge(w / 2, h, w);
    } else { // the ridge runs away from the street, behind a stepped or a plain gable, as in an old Dutch town
      const top = h + w * .62, F = at(w / 2, .05), B = at(w / 2, deep), l = Math.hypot(w / 2, top - h);
      quad(b.r, [C[3], h, 0, 0], [at(0, .05), h, deep, 0], [F, top, deep, l], [B, top, 0, l]); quad(b.r, [at(w, .05), h, 0, 0], [C[2], h, deep, 0], [B, top, deep, l], [F, top, 0, l]); tri(b.w, [C[2], h, 0, h], [C[3], h, w, h], [B, top, w / 2, top]);
      if (roof === "steps") for (let k = 0; k < 5; k++) { // each step is a flat piece of wall in front of the roof
        const s0 = w * .1 * k, s1 = w - s0, z0 = h + (top - h) * k / 5, z1 = h + (top - h) * (k + 1.1) / 5 + .15; if (s1 - s0 < .4) break;
        quad(b.w, [at(s0, 0), z0, s0, z0], [at(s1, 0), z0, s1, z0], [at(s1, 0), z1, s1, z1], [at(s0, 0), z1, s0, z1]); quad(b.w, [at(s1, .3), z0, 0, z0], [at(s0, .3), z0, s1 - s0, z0], [at(s0, .3), z1, s1 - s0, z1], [at(s1, .3), z1, 0, z1]);
        for (const s of [s0 + w * .05, s1 - w * .05]) edge(s, z1 + .04, w * .1 + .06);
      } else { tri(b.w, [C[0], h, 0, h], [C[1], h, w, h], [F, top + .1, w / 2, top]); }
      edge(w / 2, h + .02, w * .98);
    }
    // Windows and doors
    const open = (type, s, z, back = false) => { const p = at(s, back ? deep : 0); windows[type].push(cm(p[0]), cm(p[1]), cm(z), Math.round((angle + (back ? Math.PI : 0)) * 1000), style); };
    const type = kind || (style > 3 ? "pair" : roof === "steps" || roof === "point" ? "sash" : pick(["wide", "pair", "sash"])), width = { wide: 2.5, pair: 1.9, sash: 1.6 }[type], n = Math.max(1, Math.floor((w - .5) / width));
    for (let f = shop ? 1 : 0; f < floors; f++) { const z = (f ? first + (f - 1) * 2.9 : 0) + (type === "sash" ? .62 : .85); for (let i = 0; i < n; i++) { const s = w * (i + .5) / n; if (!f && door && i === n - 1) { open("door", s, .05); continue; } open(type, s, z); if (i % 2 === 0 || n < 3) open("pair", s, z, true); } }
    if (roof === "steps" || roof === "point") open("pair", w / 2, h + .75);
    ends.forEach((yes, k) => { if (yes) for (let f = shop ? 1 : 0; f < floors; f++) for (const d of deep > 12 ? [2.4, 5.2, 8, 10.8, 13] : [2.6, 6.6]) { const p = at(k ? w : 0, d); windows.pair.push(cm(p[0]), cm(p[1]), cm((f ? first + (f - 1) * 2.9 : 0) + .85), Math.round((angle + (k ? Math.PI / 2 : -Math.PI / 2)) * 1000), style); } }); // the side of the last house of a row
    if (shop) { const k = Math.max(1, Math.floor((w - 1.7) / 1.95)); for (let i = 0; i < k; i++) open("shop", .25 + 1 + i * 1.95, .28); open("door", w - .8, .05); const p = at(w / 2, 0); shops.push({ x: p[0], y: p[1], a: angle, w: w - .3, z: first + .1, name: shop }); }
    buildings.push(b);
  }
  // A row of houses that all touch each other
  function row(start, u, length, make) { let s = 0, i = 0; while (length - s > 4.4) { const o = make(i++); let w = o.w; if (length - s - w < 4.4) w = Math.min(length - s, 9); house([start[0] + u[0] * s, start[1] + u[1] * s], u, w, { ...o, ends: [s === 0, length - s - w <= 4.4] }); s += w; } }

  const NAMES = ["bakker", "boeken", "kaas", "fietsen", "bloemen", "apotheek", "schoenen", "cafe", "groente", "kapper", "speelgoed", "vis", "brillen", "ijs", "slager", "drogist"]; let next = 0;
  const shopping = i => { const roof = ["steps", "flat", "point", "along", "steps", "flat"][(i * 5 + 1) % 6]; return { w: roof === "flat" || roof === "along" ? 7.4 + i % 3 * .8 : 6 + i % 2 * .7, floors: 2 + (i * 7 % 3 > 0), first: 3.45, roof, shop: NAMES[next++ % 16], style: [0, 5, 3, 2, 4, 1, 7, 0][(i * 3) % 8], deep: 11 }; };
  const terrace = (style, roof = "along") => i => ({ w: 5.7, floors: 2, roof, style, kind: i % 2 ? "wide" : "pair" });
  row([-222, 11], [1, 0], 186, shopping); row([-36, -11], [-1, 0], 186, shopping);
  row([34, 11], [1, 0], 17, i => ({ w: 8.2, floors: 3, roof: "flat", style: i % 2 ? 0 : 6 })); row([70, 11], [1, 0], 36, terrace(2)); // Stationsweg
  row([190, -11], [-1, 0], 154, i => i % 9 < 4 ? { w: 9.6, floors: 4, roof: "flat", style: 6 + i % 2, kind: "wide" } : { w: 6, floors: 2, roof: "along", style: 1, kind: "pair" });
  row([-8.4, 34], [0, 1], 66, terrace(0)); // Schoolstraat, and on the other side the school
  house([14, 102], [0, -1], 54, { floors: 2, first: 3.5, roof: "flat", style: 5, deep: 15, kind: "wide", ends: [1, 1] }); shops.push({ x: 14, y: 75, a: Math.PI, w: 9, z: 3.62, name: "school", plain: true });
  row([49.4, 26], [0, 1], 74, terrace(7)); row([68, 104], [0, -1], 78, terrace(1)); // Eikenlaan
  row([105, 24], [0, 1], 78, i => ({ w: 6.4, floors: 2, roof: i % 4 === 3 ? "point" : "along", style: 0, kind: "wide" })); // Parklaan
  row([-14, 115], [-1, 0], 205, i => ({ w: i % 7 === 6 ? 9 : 5.8, floors: i % 7 === 6 ? 3 : 2, roof: i % 7 === 6 ? "flat" : "along", style: [0, 0, 0, 2, 2, 2, 1][i % 7] })); row([99, 115], [-1, 0], 26, terrace(2)); row([48, 115], [-1, 0], 34, terrace(0)); // Molenweg, south side
  row([-215, 136], [1, 0], 150, i => ({ w: 6.2, floors: 2, roof: "along", style: [7, 7, 0, 0, 1][i % 5] })); row([44, 136], [1, 0], 146, i => ({ w: 7, floors: 2, roof: i % 3 ? "along" : "point", style: [2, 5, 0][i % 3], kind: "wide" })); // north side, with the mill in between
  row([-8.4, -204], [0, 1], 168, terrace(1)); row([8.4, -36], [0, -1], 168, terrace(0)); // Dorpsstraat

  /* ---------- Trees, old lamps and benches ---------- */
  for (let x = -94; x <= -40; x += 26) put("tree", [x, 6.6], [x + 13, -6.6]); put("tree", [3.4, 1.6], [-3.2, 3], [-.6, -4.2]);
  for (let y = 40; y < 112; y += 15) put("tree", [5, y + 6]); for (let x = 36; x < 190; x += 17) if (Math.abs(x - 60) > 9 && Math.abs(x - 115) > 10) put("tree", [x, 6.6]);
  for (let i = 0; i < 46; i++) put("tree", [126 + random() * 64, 14 + random() * 96]); for (let i = 0; i < 34; i++) put("tree", [-228 + i * 12.6, 176 + random() * 32]);
  for (let x = -222; x < -50; x += 13) put("tree", [x, 60 + random() * 14], [x, -52 - random() * 18]); for (let i = 0; i < 12; i++) put("tree", [22 + i % 4 * 5, 29 + (i >> 2) * 5.5], [86 + i % 2 * 5, 34 + i * 6]);
  for (let y = 14; y < 118; y += 13) if (Math.abs(y - 68) > 11) put("tree", [121.6, y]);
  for (let x = -96; x <= -40; x += 18) put("lamp", [x + 4, -6.1], [x - 4, 6.1]); for (let x = -186; x < -104; x += 20) put("lamp", [x, 8.1], [x + 9, -8.1]);
  put("bench", [-90, 8.4], [-66, -8.4], [-48, 8.4], [122, 26], [122, 52], [122, 90], [20, 24]); for (const x of [-83.4, -76.6]) put("bollard", [x, 5.5], [x, -5.5]);
  for (let x = -210; x < 180; x += 31) put("manhole", [x, x > -31 && x < 31 ? 60 : 1.2], [x + 9, 123]); put("manhole", [1.2, 52], [-1, 88], [113.6, 30], [58, 60], [11, 5], [-4, -12]);
  return { origin: { lat: 52, lon: 5.9 }, ground, curb, deck: [], points, styles: STYLES, buildings, windows, cornice, shops };
}
