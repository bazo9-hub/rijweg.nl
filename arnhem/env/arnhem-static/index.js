// arnhem-static: the first environment. A fixed file (world.json) with the real street plan, building heights and roof
// shapes around Weerdjesstraat and Rijnkade, dressed with materials, windows and trees. It does not load map data itself.
// Everything of one kind is one object: drawing few objects is much faster than drawing many small ones.
import { flatten, scatter } from "../../view/parts.js";
import { AIR, AIR_WORDS } from "../../view/air.js";
import { Surfaces, LAYERS, coloured, leafLight } from "../../view/materials.js";
const HERE = new URL(".", import.meta.url), ASSETS = new URL("../../assets/", HERE);

export const CREDITS = [
  { name: "3DBAG", by: "© 3DBAG by tudelft3d and 3DGI", licence: "CC BY 4.0", url: "https://docs.3dbag.nl/en/copyright/", note: { nl: "gebouwen en daken, aangepast", ar: "المباني والأسطح، معدّلة" } },
  { name: "BGT", by: "Kadaster / PDOK", licence: "CC0 1.0", url: "https://www.pdok.nl/introductie/-/article/basisregistratie-grootschalige-topografie-bgt-", note: { nl: "wegen, stoepen, bomen en palen", ar: "الطرق والأرصفة والأشجار والأعمدة" } }
];

// The real average colour of the material (part of the light that comes back) per style of wall
const WALL = { red: ["brick", .205, .098, .068], brown: ["brick", .148, .094, .07], orange: ["brick", .225, .145, .1], dark: ["darkbrick", .062, .05, .046], plaster: ["plaster", .5, .485, .45], cream: ["plaster", .5, .44, .33], panel: ["plaster", .33, .34, .345], redband: ["brick", .19, .08, .055] };
// Metres per picture. One brick is 21 x 5 cm, as in a real Dutch wall.
const METRES = { asphalt: 3, klinker: 1.35, stone: 1.9, tile: 4.4, brick: 1.18, oldbrick: 2.4, darkbrick: 1.4, roof: 2.6, plaster: 3.4, grass: 2.6 };
// Ground: [layer, height, red, green, blue]
const GROUND = {
  roadAsphalt: ["asphalt", 0, .088, .087, .085], roadBrick: ["klinker", 0, .155, .092, .07], roadStone: ["stone", 0, .15, .135, .118], parkBrick: ["klinker", 0, .125, .105, .09],
  cycle: ["klinker", .012, .165, .07, .052], pathBrick: ["klinker", .1, .175, .135, .108], pathTile: ["tile", .1, .235, .23, .218], grass: ["grass", .09, .088, .108, .042], lawn: ["grass", .115, .088, .108, .042], streetBrick: ["klinker", .007, .15, .1, .078], yard: ["stone", .095, .18, .165, .145]
};
const KIND = { roadAsphalt: "road", roadBrick: "road", roadStone: "road", parkBrick: "park", cycle: "cycle", pathBrick: "path", pathTile: "path", grass: "grass", lawn: "grass", streetBrick: "road", yard: "path" };
const NAMES = ["path", "road", "park", "cycle", "grass", "building", "water"];
// The edge of the quay. North-east of it is land.
const QUAY = [[-420, 190], [-232, -8], [-168, -59], [-92, -122], [-12, -186.4], [30, -214], [90, -262], [420, -520]];
// On the aerial photo the junction itself is paved with red brick
const RED_JUNCTION = [[-12.9, -.3], [-4.2, 8.4], [2, 11.6], [10.8, 11], [12.4, 5.6], [10.6, -2.2], [-3.4, -11.4], [-9.6, -10.4], [-13.4, -6]];

// Another place with the same kind of world file can use everything below: see env/oefenwijk
const ARNHEM = { world: async () => (await fetch(new URL("world.json", HERE))).json(), quay: QUAY, red: RED_JUNCTION, credits: CREDITS };
export const load = options => dress(options, ARNHEM);

export async function dress({ T, renderer, materials: M, kit, sun, quality, progress = () => {} }, { world: read, quay: QUAY = [], red: RED = null, credits: CREDITS = [] }) {
  const small = quality === "low", group = new T.Group(), trash = [], own = x => (trash.push(x), x);
  const models = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const fan = list => { const t = []; for (let i = 1; i < list.length - 1; i++) { const a = [list[0], list[i], list[i + 1]]; if ((a[1][0] - a[0][0]) * (a[2][1] - a[0][1]) - (a[1][1] - a[0][1]) * (a[2][0] - a[0][0]) < 0) a.reverse(); a.forEach(p => t.push(p[0] * 100, p[1] * 100)); } return t; };
  const pieces = Promise.all(["lamp", "bench"].map(async n => flatten(T, (await models.loadAsync(new URL(`mod/${n}.glb`, ASSETS).href)).scene)));
  const world = await read();
  progress(.4);

  /* ---------- What is where: a grid of a third of a metre ---------- */
  const CELL = 3, X0 = -235, Y0 = -215, W = 430 * CELL, H = 430 * CELL, grid = new Uint8Array(W * H);
  const paint = (t, value) => {
    for (let i = 0; i < t.length; i += 6) {
      const p = [0, 2, 4].map(k => [(t[i + k] / 100 - X0) * CELL, (t[i + k + 1] / 100 - Y0) * CELL]);
      const top = Math.max(0, Math.ceil(Math.min(p[0][1], p[1][1], p[2][1]) - .5)), end = Math.min(H - 1, Math.floor(Math.max(p[0][1], p[1][1], p[2][1]) - .5));
      for (let r = top; r <= end; r++) {
        let a = 1e9, b = -1e9;
        for (let k = 0; k < 3; k++) { const [x1, y1] = p[k], [x2, y2] = p[(k + 1) % 3], y = r + .5; if ((y1 <= y) !== (y2 <= y)) { const x = x1 + (x2 - x1) * (y - y1) / (y2 - y1); a = Math.min(a, x); b = Math.max(b, x); } }
        for (let c = Math.max(0, Math.ceil(a - .5)); c <= Math.min(W - 1, Math.floor(b - .5)); c++) grid[r * W + c] = value;
      }
    }
  };
  const river = []; for (let i = 1; i < QUAY.length; i++) { const [a, b] = [QUAY[i - 1], QUAY[i]]; river.push(...fan([a, b, [b[0] - 500, b[1] - 500], [a[0] - 500, a[1] - 500]])); }
  paint(river, 6);
  for (const [k, t] of Object.entries(world.ground)) paint(t, NAMES.indexOf(KIND[k]));
  if (RED) paint(fan(RED), 1);
  for (const b of world.buildings) for (let i = 0; i < b.f.length || i < b.r.length; i += 15) for (const s of [b.f, b.r]) if (i < s.length) paint([s[i], s[i + 1], s[i + 5], s[i + 6], s[i + 10], s[i + 11]], 5);
  const surfaceAt = (x, y) => { const c = Math.floor((x - X0) * CELL), r = Math.floor((y - Y0) * CELL); return c < 0 || r < 0 || c >= W || r >= H ? "building" : NAMES[grid[r * W + c]]; };

  /* ---------- Ground, river, bridge, walls and roofs: two objects ---------- */
  const ground = new Surfaces(), high = new Surfaces(80); // in squares of 80 metres, so that what is behind you costs nothing
  const flat = (t, height, [layer, r, g, b]) => { const k = LAYERS.indexOf(layer), m = METRES[layer]; for (let i = 0; i < t.length; i += 2) { const x = t[i] / 100, y = t[i + 1] / 100; ground.corner(x, height, -y, 0, 1, 0, x / m, y / m, k, [r, g, b]); } };
  const face = (to, layer, c, a, b, d) => { // a triangle standing up, with the pattern in metres along the wall and up
    const n = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])], l = Math.hypot(...n) || 1, k = LAYERS.indexOf(layer), m = METRES[layer];
    // seen from both sides
    for (const side of [1, -1]) for (const p of [a, b, d]) to.corner(...p, n[0] / l * side, n[1] / l * side, n[2] / l * side, (Math.abs(n[1] / l) > .7 ? p[0] : Math.abs(n[0]) > Math.abs(n[2]) ? p[2] : p[0]) / m, (Math.abs(n[1] / l) > .7 ? p[2] : p[1]) / m, k, c);
  };
  for (const [k, t] of Object.entries(world.ground)) if (t.length) { const [layer, z, ...c] = GROUND[k]; flat(t, z, [layer, ...c]); }
  const land = []; for (let i = 1; i < QUAY.length; i++) { const [a, b] = [QUAY[i - 1], QUAY[i]]; land.push(...fan([a, b, [b[0] + 700, b[1] + 700], [a[0] + 700, a[1] + 700]])); }
  if (QUAY.length) flat(land, -.14, ["stone", .15, .135, .12]); else flat(fan([[-900, -900], [900, -900], [900, 900], [-900, 900]]), -.14, ["grass", .088, .108, .042]);
  if (RED) flat(fan(RED), .022, ["klinker", .155, .088, .067]);
  { // kerbs: a side and a top of concrete
    const c = world.curb, grey = [.3, .295, .28];
    for (let i = 0; i < c.length; i += 4) {
      const [ax, ay, bx, by] = [c[i] / 100, -c[i + 1] / 100, c[i + 2] / 100, -c[i + 3] / 100], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l * .06, ny = (bx - ax) / l * .06;
      for (const k of [-1, 1]) { const A = [ax + nx * k, 0, ay + ny * k], B = [bx + nx * k, 0, by + ny * k]; face(ground, "plaster", grey, A, B, [B[0], .108, B[2]]); face(ground, "plaster", grey, A, [B[0], .108, B[2]], [A[0], .108, A[2]]); }
      const q = [[ax - nx, ay - ny], [bx - nx, by - ny], [bx + nx, by + ny], [ax + nx, ay + ny]].map(p => [p[0], p[1]]); for (const k of [0, 1, 2, 0, 2, 3]) ground.corner(q[k][0], .108, q[k][1], 0, 1, 0, q[k][0] / 3.4, q[k][1] / 3.4, 8, grey);
    }
  }
  if (QUAY.length) { // quay wall and the other side of the river
    for (let i = 1; i < QUAY.length; i++) { const [a, b] = [QUAY[i - 1], QUAY[i]], A = [a[0], 0, -a[1]], B = [b[0], 0, -b[1]]; face(high, "oldbrick", [.13, .11, .1], A, [B[0], -4, B[2]], B); face(high, "oldbrick", [.13, .11, .1], A, [A[0], -4, A[2]], [B[0], -4, B[2]]); }
    const bank = QUAY.map(([x, y]) => [x - 88, y - 100]), t = []; for (let i = 1; i < bank.length; i++) { const [a, b] = [bank[i - 1], bank[i]]; t.push(...fan([a, b, [b[0] - 300, b[1] - 330], [a[0] - 300, a[1] - 330]])); }
    flat(t, -1.5, ["grass", .085, .1, .042]);
  }
  if (world.deck.length) { // Nelson Mandela bridge: over the river, down towards the city
    const height = y => 8.2 - Math.max(0, Math.min(1, (y - 40) / 190)) * 4.6, grey = [.3, .295, .28];
    for (const d of world.deck) {
      for (let i = 0; i < d.t.length; i += 6) { const p = [0, 2, 4].map(k => [d.t[i + k] / 100, height(d.t[i + k + 1] / 100), -d.t[i + k + 1] / 100]); face(high, "asphalt", [.09, .09, .09], ...p); face(high, "plaster", grey, ...p.map(q => [q[0], q[1] - 1.2, q[2]])); }
      for (let i = 0; i < d.e.length; i += 2) { const j = (i + 2) % d.e.length, [ax, ay, bx, by] = [d.e[i] / 100, d.e[i + 1] / 100, d.e[j] / 100, d.e[j + 1] / 100], ha = height(ay), hb = height(by); face(high, "plaster", grey, [ax, ha + .5, -ay], [bx, hb - 1.3, -by], [bx, hb + .5, -by]); face(high, "plaster", grey, [ax, ha + .5, -ay], [ax, ha - 1.3, -ay], [bx, hb - 1.3, -by]); }
    }
  }
  const ROOF = [[.1, .06, .045], [.075, .07, .068], [.13, .065, .042], [.06, .058, .058]];
  world.buildings.forEach((b, k) => { // every house a little lighter or darker than the next one
    const f = .86 + (k * 37 % 11) * .028, style = world.styles[b.s]; let [layer, ...c] = WALL[style]; if (layer === "brick" && b.y < 1930) layer = "oldbrick"; c = c.map((v, i) => v * f * (1 + ((k * 13 + i * 5) % 7 - 3) * .012));
    const add = (list, layer, c, turned) => { const n = LAYERS.indexOf(layer), m = METRES[layer]; for (let i = 0; i < list.length; i += 15) {
      const v = [0, 5, 10].map(q => [list[i + q] / 100, list[i + q + 2] / 100, -list[i + q + 1] / 100]), [p, q, d] = v, x = [(q[1] - p[1]) * (d[2] - p[2]) - (q[2] - p[2]) * (d[1] - p[1]), (q[2] - p[2]) * (d[0] - p[0]) - (q[0] - p[0]) * (d[2] - p[2]), (q[0] - p[0]) * (d[1] - p[1]) - (q[1] - p[1]) * (d[0] - p[0])], l = Math.hypot(...x) || 1, up = turned && x[1] < 0 ? -1 : 1;
      v.forEach((w, j) => high.corner(...w, x[0] / l * up, x[1] / l * up, x[2] / l * up, list[i + j * 5 + 3] / 100 / m, list[i + j * 5 + 4] / 100 / m, n, c)); } };
    add(b.w, layer, c); add(b.r, "roof", ROOF[k % 4], true); add(b.f, "stone", [.12, .118, .112], true);
  });
  for (const [s, cast] of [[ground, false], [high, true]]) for (const g of s.geometries(T)) { const m = new T.Mesh(own(g), M.surface); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); }
  const water = own(new T.MeshStandardMaterial({ color: 0x3a4038, roughness: .22 })), stream = new T.Mesh(own(new T.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2)), water); stream.position.y = -3.4; if (QUAY.length) group.add(stream);
  progress(.55);

  /* ---------- Windows, doors, roof edges and drainpipes ---------- */
  const squares = [], copies = (parts, places, options) => { const s = own(scatter(T, group, parts, places, options)); squares.push(s); return s; };
  // A box without the side that is against the wall
  const cube = own(new T.BoxGeometry(1, 1, 1)); cube.setIndex([...cube.index.array].slice(0, 30)); cube.clearGroups();
  const strip = own(new T.PlaneGeometry(1, 1).translate(0, 0, .5)), boxes = [], tints = [], fine = [], fineTints = [], sills = [], panes = [], looks = [];
  const col = (r, g, b) => new T.Color(r, g, b), WHITE = [col(.62, .6, .55), col(.66, .65, .62), col(.5, .47, .4), col(.07, .085, .085), col(.6, .58, .54)], SILL = col(.32, .31, .29), DOOR = [col(.03, .055, .045), col(.05, .03, .025), col(.03, .04, .07), col(.09, .085, .08)];
  const FRAME = { sash: [1.05, 1.9, [["h", .95]]], wide: [2, 1.5, [["v", .32]]], pair: [1.3, 1.5, [["v", 0]]], grid: [1.2, 1.45, []], shop: [1.8, 2.5, [["h", 2]]], door: [1.05, 2.35, [["h", 2]]] };
  for (const [type, list] of Object.entries(world.windows)) for (let i = 0; i < list.length; i += 5) {
    const [w, h, bars] = FRAME[type], x = list[i] / 100, y = list[i + 1] / 100, z = list[i + 2] / 100, a = list[i + 3] / 1000, style = world.styles[list[i + 4]], [layer, ...c] = WALL[style], nx = Math.cos(a), ny = Math.sin(a), house = Math.abs(Math.round(x / 14) * 7 + Math.round(y / 14) * 13), n = Math.abs(Math.round(x * 7.3 + y * 3.1 + z * 5.7));
    const paint = type === "door" ? DOOR[n % 4] : WHITE[house % 5], t = .07;
    const bar = (along, up, wide, tall, deep, out, colour, detail) => { (detail ? fine : boxes).push([x - ny * along + nx * (out + deep / 2), y + nx * along + ny * (out + deep / 2), z + up, a + Math.PI / 2, [wide, tall, deep]]); (detail ? fineTints : tints).push(colour); };
    bar(-w / 2 + t / 2, h / 2, t, h, .05, 0, paint); bar(w / 2 - t / 2, h / 2, t, h, .05, 0, paint); bar(0, h - t / 2, w, t, .05, 0, paint); bar(0, t / 2, w, t, .05, 0, paint);
    for (const [k, at] of bars) k === "h" ? bar(0, at, w, .055, .045, 0, paint, true) : bar(at, h / 2, .055, h, .045, 0, paint, true);
    if (type === "door") bar(0, 1, w - .12, 1.96, .035, 0, paint); else sills.push([x + nx * .055, y + ny * .055, z - .045, a + Math.PI / 2, [w + .14, .07, .11]]);
    if (layer !== "plaster") bar(0, h + .105, w + .2, .21, .012, 0, col(c[0] * .62, c[1] * .6, c[2] * .62), true); // standing bricks over the window
    if (type !== "door" || !small) { panes.push([x + nx * .012, y + ny * .012, z + (type === "door" ? 2.02 : 0), a + Math.PI / 2, [w - .04, type === "door" ? .3 : h, 1]]); looks.push(type === "shop" ? 7 : n % 7); }
  }
  const edges = [], edgeTints = [];
  { // white edge along the roofs and a pipe down at the end
    const c = world.cornice;
    for (let i = 0; i < c.length; i += 6) {
      const [x, y, z, a, l] = [c[i] / 100, c[i + 1] / 100, c[i + 2] / 100, c[i + 3] / 1000, c[i + 4] / 100], old = c[i + 5], out = old ? .32 : .14, h = old ? .32 : .24, nx = Math.cos(a), ny = Math.sin(a);
      edges.push([x + nx * out * .4, y + ny * out * .4, z - h / 2 + .06, a + Math.PI / 2, [l, h, out]]); edgeTints.push(old ? WHITE[0] : i % 5 ? col(.42, .41, .39) : col(.12, .125, .13));
      if (l > 5 && z > 5 && z < 24) { edges.push([x - ny * (l / 2 - .3) + nx * .06, y + nx * (l / 2 - .3) + ny * .06, z / 2, a, [.09, z - .2, .09]]); edgeTints.push(col(.24, .24, .235)); }
    }
  }
  copies([{ geometry: cube, material: M.box, colour: true }], edges, { cell: 90, far: small ? 130 : 260, tint: i => edgeTints[i] });
  // Far away the frame is only painted on the glass picture
  copies([{ geometry: cube, material: M.box, colour: true }], boxes, { detail: true, cell: 45, far: small ? 16 : 38, tint: i => tints[i] });
  copies([{ geometry: cube, material: M.box, colour: true }], sills, { detail: true, cell: 45, far: small ? 30 : 75, tint: () => SILL });
  copies([{ geometry: strip, material: M.box, colour: true }], fine, { detail: true, cell: 45, far: small ? 22 : 60, tint: i => fineTints[i] });
  { // behind the glass: curtains, plants and dark rooms, and the shadow of the wall on the glass
    const glass = own(new T.MeshStandardMaterial({ map: own(roomPicture(T)), roughness: .06, metalness: 0, envMapIntensity: 1.15 })), pane = own(new T.PlaneGeometry(1, 1).translate(0, .5, 0));
    glass.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n{ float k = floor(instanceColor.r * 8. + .01); vMapUv = (uv * .98 + .01 + vec2(mod(k, 4.), floor(k / 4.))) * vec2(.25, .5); }"); 
      // Glass shows the sky, and lower down the houses on the other side. The flatter you look at it, the more it reflects.
      Object.assign(s.uniforms, AIR); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + AIR_WORDS).replace("#include <color_fragment>", "").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        { vec3 out1 = normalize((vec4(normal, 0.) * viewMatrix).xyz), eye1 = normalize((vec4(normalize(vViewPosition), 0.) * viewMatrix).xyz); vec2 which = floor(vMapUv * vec2(4., 2.));
          vec3 back = reflect(-eye1, out1); back.y += (fract(which.x * .37 + which.y * .61) - .5) * .06; float flat1 = 1. - clamp(dot(eye1, out1), 0., 1.);
          vec3 seen = mix(uBelow * vec3(.45, .37, .33), uAbove * mix(vec3(1.2, 1.13, 1.05), vec3(.67, .8, .98), clamp(back.y * 1.6, 0., 1.) * (1. - uCloud)), smoothstep(.16, .24, back.y + sin(atan(back.z, back.x) * 23.) * .035));
          totalEmissiveRadiance += seen * (.13 + .75 * flat1 * flat1 * flat1);
          float lit = step(.52, vColor.g) * smoothstep(.25, .75, uNight + vColor.g * .35 - .3); totalEmissiveRadiance += (diffuseColor.rgb * 1.5 + .16) * vec3(1., .74, .42) * lit * .95; } // somebody is at home`); };
    const code = looks.map((k, i) => col(k / 8 + .02, (i * 7919 % 101) / 101, 0));
    copies([{ geometry: pane, material: glass, colour: true }], panes, { cell: 80, tint: i => code[i] });
  }
  progress(.7);

  /* ---------- Trees, lamps, benches and covers in the road ---------- */
  const obstacles = [], P = world.points;
  const each = (list, f) => { for (let i = 0; i < list.length; i += 2) f(list[i] / 100, list[i + 1] / 100, i / 2); };
  const trees = [], lamps = [], benches = [], posts = [], covers = [];
  each(P.tree, (x, y, i) => { if (["building", "road"].includes(surfaceAt(x, y))) return; trees.push([x, y, 0, i * 2.4, .84 + (i * 37 % 10) * .045]); obstacles.push({ x, y, r: .28 }); });
  each(P.lamp, (x, y) => { if (surfaceAt(x, y) === "building") return; lamps.push([x, y, .08, 0, 1.25]); obstacles.push({ x, y, r: .12 }); });
  each(P.bench, (x, y, i) => benches.push([x, y, .1, i, 1]));
  each(P.bollard, (x, y) => { posts.push([x, y, .05, 0, 1]); obstacles.push({ x, y, r: .1 }); }); each(P.quay, (x, y) => posts.push([x, y, .05, 0, 1]));
  each(P.manhole, (x, y, i) => { if (["road", "park", "cycle"].includes(surfaceAt(x, y))) covers.push([x, y, .036, i, 1]); });
  // the far bank, so the river does not end in nothing
  if (QUAY.length) for (let i = 0; i < 46; i++) trees.push([-330 + i * 12, -78 - i * 7.4 - (i * 53 % 17), -1.6, i, .9 + (i % 5) * .11]);
  const [lampParts, benchParts] = await pieces;
  const one = (parts, colour) => own(T.mergeGeometries(parts.map(p => coloured(T, p.geometry, ...colour(p.material.name)))));
  const lampGlow = own(new T.MeshBasicMaterial({ color: 0, toneMapped: false })), bulbs = lampParts.filter(p => /glass/.test(p.material.name)); // the glass of the lamps shines at night
  if (bulbs.length) copies(bulbs.map(p => ({ geometry: p.geometry, material: lampGlow })), lamps, { cell: 90, far: 260 });
  if (bulbs.length) for (let i = lampParts.length - 1; i >= 0; i--) if (bulbs.includes(lampParts[i])) lampParts.splice(i, 1);
  copies([{ geometry: one(lampParts, n => /glass/.test(n) ? [.5, .48, .42] : [.018, .022, .021]), material: M.plain }], lamps, { cell: 70, far: small ? 70 : 130, cast: true });
  copies([{ geometry: one(benchParts, n => /timber/.test(n) ? [.16, .1, .06] : [.05, .05, .052]), material: M.plain }], benches, { detail: true, cell: 90, far: 60 });
  copies([{ geometry: own(coloured(T, new T.CylinderGeometry(.07, .09, .9, 10).translate(0, .45, 0), .03, .045, .04)), material: M.plain }], posts, { cell: 90, far: 80 });
  copies([{ geometry: own(new T.PlaneGeometry(.72, .72).rotateX(-Math.PI / 2)), material: own(new T.MeshStandardMaterial({ map: own(coverPicture(T)), transparent: true, roughness: .6, metalness: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })) }], covers, { detail: true, cell: 90, far: 60 });
  const wood = forest(trees);
  progress(1);

  // Trees close by in full, further away with less detail, and far away as a picture on two crossed planes
  function forest(places) {
    const picture = own(new T.WebGLRenderTarget(256, 256, { colorSpace: T.SRGBColorSpace, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter })), g0 = kit["treeA-mid"], scene = new T.Scene(); g0.computeBoundingBox(); const box = g0.boundingBox;
    scene.add(new T.Mesh(g0, new T.MeshBasicMaterial({ map: M.treeMap, vertexColors: true, alphaTest: .42, side: T.DoubleSide })));
    const h = box.max.y, w = Math.max(-box.min.x, box.max.x), eye = new T.OrthographicCamera(-w, w, h, 0, .1, 100); eye.position.z = 50;
    const tone = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; renderer.setClearColor(0x4a5230, 0); renderer.setRenderTarget(picture); renderer.clear(); renderer.render(scene, eye); renderer.setRenderTarget(null); renderer.setClearColor(0, 1); renderer.toneMapping = tone;
    const plane = new T.PlaneGeometry(w * 2, h).translate(0, h / 2, 0), cross = own(T.mergeGeometries([plane, plane.clone().rotateY(Math.PI / 2)])); cross.attributes.normal.array.forEach((_, i, a) => { a[i] = i % 3 === 1 ? .8 : i % 3 === 2 ? .3 : 0; });
    const card = own(leafLight(new T.MeshBasicMaterial({ map: picture.texture, alphaTest: .3, alphaToCoverage: true, side: T.DoubleSide }), sun));
    const levels = [[["treeA", "treeB"], small ? 0 : 16], [["treeA-mid", "treeB-mid"], small ? 26 : 48], [null, Infinity]].map(([shapes, to], k) => ({ to, meshes: (shapes || ["card"]).map(n => { const m = own(new T.InstancedMesh(shapes ? kit[n] : cross, shapes ? M.trees : card, places.length)); m.frustumCulled = false; m.castShadow = k < 2; m.receiveShadow = false; m.matrixAutoUpdate = false; group.add(m); return m; }) }));
    const one = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), where = new T.Vector3(), scale = new T.Vector3(); let lastX = 1e9, lastY = 0, lastA = 0;
    return (x, y, a = 0) => { // a: where the driver looks. Behind the car only the mirror sees the trees.
      if (Math.hypot(x - lastX, y - lastY) < 4 && Math.cos(a - lastA) > .96) return;
      lastX = x; lastY = y; lastA = a; const fx = Math.cos(a), fy = Math.sin(a); for (const l of levels) for (const m of l.meshes) m.count = 0;
      places.forEach(([px, py, z, a, s], i) => { const dx = px - x, dy = py - y, d = Math.hypot(dx, dy) * (dx * fx + dy * fy < -3 ? 2.6 : 1), l = levels.find(l => d < l.to), m = l.meshes[i % l.meshes.length]; m.setMatrixAt(m.count++, one.compose(where.set(px, z, -py), turn.setFromAxisAngle(up, a), scale.set(s, s, s))); });
      for (const l of levels) for (const m of l.meshes) { m.instanceMatrix.needsUpdate = true; m.visible = m.count > 0; }
    };
  }

  return {
    origin: world.origin, group, surfaceAt, obstacles, lamps, credits: CREDITS, attribution: () => "",
    update(dt, x, y, heading) { const n = AIR.uNight.value, on = Math.min(1, n * 1.6); lampGlow.color.setRGB(.42 + on * 1.4, .4 + on * .85, .36 + on * .28).multiplyScalar(on > .02 ? 1 : 1 - AIR.uCloud.value * .3); for (const s of squares) s.update(x, y); wood(x, y, heading); },
    setQuality() {},
    dispose() { for (const x of trash) x.dispose?.(); group.clear(); }
  };
}

// Eight rooms behind a window, drawn once. The dark edge at the top and left is the shadow of the wall: it gives the window depth.
function roomPicture(T) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d"); let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 8; k++) {
    const x = k % 4 * 256, y = 256 - (k >> 2) * 256; g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); g.translate(x, y);
    const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, "#1c1d1d"); f.addColorStop(1, "#33312d"); g.fillStyle = f; g.fillRect(0, 0, 256, 256);
    if (k === 7) { for (let i = 0; i < 9; i++) { g.fillStyle = ["#6b6256", "#4c5560", "#7a6a50"][i % 3]; g.fillRect(12 + i * 27, 130 + r() * 50, 20, 120); } g.fillStyle = "rgba(255,236,200,.35)"; for (let i = 0; i < 5; i++) g.fillRect(24 + i * 48, 26, 26, 5); }
    const cloth = (x0, w, tone) => { for (let i = 0; i < w; i += 7) { const v = tone + Math.sin(i * .55) * 16 + r() * 8; g.fillStyle = `rgb(${v},${v * .975 | 0},${v * .92 | 0})`; g.fillRect(x0 + i, 0, 8, 256); } };
    if (k === 0 || k === 4) { cloth(0, 46, 128); cloth(210, 46, 128); } if (k === 1) cloth(0, 74, 104);
    if (k === 2) for (let i = 0; i < 256; i += 9) { g.fillStyle = i % 18 ? "#8d8a83" : "#a19e96"; g.fillRect(0, i, 256, 7); if (i > 120) break; }
    if (k === 3 || k === 6) { g.fillStyle = "rgba(168,166,158,.62)"; g.fillRect(0, 132, 256, 124); }
    if (k === 4 || k === 5) for (let i = 0; i < 26; i++) { g.fillStyle = ["#2c3b22", "#3b4c2b", "#22301c"][i % 3]; g.beginPath(); g.ellipse(70 + r() * 110, 236 - r() * 62, 13, 5, r() * 3, 0, 7); g.fill(); }
    const top = g.createLinearGradient(0, 0, 0, 52); top.addColorStop(0, "rgba(0,0,0,.72)"); top.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = top; g.fillRect(0, 0, 256, 52);
    const left = g.createLinearGradient(0, 0, 34, 0); left.addColorStop(0, "rgba(0,0,0,.55)"); left.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = left; g.fillRect(0, 0, 34, 256);
    g.strokeStyle = "#a9a79f"; g.lineWidth = 17; g.strokeRect(8, 8, 240, 240); g.restore();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

function coverPicture(T) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"); g.translate(64, 64);
  g.fillStyle = "#3c3b39"; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill();
  g.strokeStyle = "#1f1e1d"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke();
  g.fillStyle = "#5a5854"; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) < 4.3) g.fillRect(i * 10 - 3, j * 10 - 3, 6, 6);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
