// arnhem-static: the first environment. A fixed file (world.json) with the real street plan, building heights and roof
// shapes around Weerdjesstraat and Rijnkade, dressed with materials, windows and trees. It does not load map data itself.
import { flatten, scatter } from "../../view/parts.js";
const HERE = new URL(".", import.meta.url), ASSETS = new URL("../../assets/", HERE);

export const CREDITS = [
  { name: "3DBAG", by: "© 3DBAG by tudelft3d and 3DGI", licence: "CC BY 4.0", url: "https://docs.3dbag.nl/en/copyright/", note: { nl: "gebouwen en daken, aangepast", ar: "المباني والأسطح، معدّلة" } },
  { name: "BGT", by: "Kadaster / PDOK", licence: "CC0 1.0", url: "https://www.pdok.nl/introductie/-/article/basisregistratie-grootschalige-topografie-bgt-", note: { nl: "wegen, stoepen, bomen en palen", ar: "الطرق والأرصفة والأشجار والأعمدة" } }
];

// Colour of the wall per style: [texture, red, green, blue] (multiplied with the picture)
const WALL = { red: ["brick", 1.02, .84, .78], brown: ["brick", .66, .56, .5], orange: ["brick", 1.3, .92, .66], dark: ["darkbrick", 1.5, 1.35, 1.25], plaster: ["plaster", 1.5, 1.5, 1.46], cream: ["plaster", 1.4, 1.28, 1.02], panel: ["plaster", 1.02, 1.06, 1.1], redband: ["brick", 1, .62, .5] };
// Ground: [texture, metres per picture, height, red, green, blue]
const GROUND = {
  roadAsphalt: ["asphalt", 3.2, 0, .34, .345, .36], roadBrick: ["klinker", 1.7, .002, 3, 1.75, 1.5], roadStone: ["stone", 2, .004, 1.5, 1.45, 1.4], parkBrick: ["klinker", 1.7, .003, 1.7, 1.25, 1.15],
  cycle: ["klinker", 1.5, .012, 3.2, 1.45, 1.15], pathBrick: ["klinker", 1.4, .1, 2.6, 1.8, 1.55], pathTile: ["tile", 2.4, .1, .8, .79, .77], grass: ["grass", 3, .09, .42, .62, .3], yard: ["stone", 2, .095, 1.3, 1.25, 1.15]
};
const KIND = { roadAsphalt: "road", roadBrick: "road", roadStone: "road", parkBrick: "park", cycle: "cycle", pathBrick: "path", pathTile: "path", grass: "grass", yard: "path" };
const NAMES = ["path", "road", "park", "cycle", "grass", "building", "water"];
// The edge of the quay. North-east of it is land.
const QUAY = [[-420, 190], [-232, -8], [-168, -59], [-92, -122], [-12, -186.4], [30, -214], [90, -262], [420, -520]];
// On the aerial photo the junction itself is paved with red brick
const RED_JUNCTION = [[-12.9, -.3], [-4.2, 8.4], [2, 11.6], [10.8, 11], [12.4, 5.6], [10.6, -2.2], [-3.4, -11.4], [-9.6, -10.4], [-13.4, -6]];

export async function load({ T, renderer, quality, progress = () => {} }) {
  const small = quality === "low", group = new T.Group(), trash = [];
  const textures = new T.TextureLoader(), models = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const own = x => (trash.push(x), x);

  const picture = (name, kind) => {
    const t = own(textures.load(new URL(`tex/${small ? "low/" : ""}${name}_${kind}.webp`, ASSETS).href));
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = small ? 2 : 8;
    if (kind === "diff") t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const sets = {};
  const set = name => sets[name] ||= { map: picture(name, "diff"), normalMap: picture(name, "nor"), ...(small ? {} : { roughnessMap: picture(name, "arm") }) };
  // A soft, large pattern over the picture, so the same stones do not repeat in view
  const varied = (material, strength) => {
    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSpot;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = position;");
      shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>
        varying vec3 vSpot;
        float spotHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float spotNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(spotHash(i), spotHash(i + vec2(1., 0.)), f.x), mix(spotHash(i + vec2(0., 1.)), spotHash(i + 1.), f.x), f.y); }`)
        .replace("#include <map_fragment>", `#include <map_fragment>
        { vec2 q = vSpot.xz + vSpot.y * .7; float n = spotNoise(q * .13) * .5 + spotNoise(q * .55) * .3 + spotNoise(q * 2.3) * .2; diffuseColor.rgb *= 1. + (n - .5) * ${strength.toFixed(2)}; }`);
    };
    material.customProgramCacheKey = () => "varied" + strength;
    return material;
  };
  const solid = (name, r, g, b, more = {}) => own(varied(new T.MeshStandardMaterial({ ...set(name), color: new T.Color(r, g, b), roughness: 1, ...more }), .55));
  const geometry = (position, uv, normal) => {
    const g = own(new T.BufferGeometry());
    g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
    if (uv) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    if (normal) g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3)); else g.computeVertexNormals();
    return g;
  };
  const add = (g, m, { cast = false, receive = true } = {}) => { const mesh = new T.Mesh(g, m); mesh.castShadow = cast; mesh.receiveShadow = receive; mesh.matrixAutoUpdate = false; group.add(mesh); return mesh; };
  const flat = (t, height, size) => { // triangles in centimetres, seen from above
    const p = [], uv = [], n = [];
    for (let i = 0; i < t.length; i += 2) { const x = t[i] / 100, y = t[i + 1] / 100; p.push(x, height, -y); uv.push(x / size, y / size); n.push(0, 1, 0); }
    return geometry(p, uv, n);
  };
  const fan = list => { const t = []; for (let i = 1; i < list.length - 1; i++) { const a = [list[0], list[i], list[i + 1]]; if ((a[1][0] - a[0][0]) * (a[2][1] - a[0][1]) - (a[1][1] - a[0][1]) * (a[2][0] - a[0][0]) < 0) a.reverse(); a.forEach(p => t.push(p[0] * 100, p[1] * 100)); } return t; };

  const world = await (await fetch(new URL("world.json", HERE))).json();
  progress(.3);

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
  paint(fan(RED_JUNCTION), 1);
  for (const b of world.buildings) for (let i = 0; i < b.f.length || i < b.r.length; i += 15) for (const s of [b.f, b.r]) if (i < s.length) paint([s[i], s[i + 1], s[i + 5], s[i + 6], s[i + 10], s[i + 11]], 5);
  const surfaceAt = (x, y) => { const c = Math.floor((x - X0) * CELL), r = Math.floor((y - Y0) * CELL); return c < 0 || r < 0 || c >= W || r >= H ? "building" : NAMES[grid[r * W + c]]; };

  /* ---------- Ground, river and bridge ---------- */
  for (const [k, t] of Object.entries(world.ground)) { const [tex, size, z, r, g, b] = GROUND[k]; if (t.length) add(flat(t, z, size), solid(tex, r, g, b)); }
  const land = []; for (let i = 1; i < QUAY.length; i++) { const [a, b] = [QUAY[i - 1], QUAY[i]]; land.push(...fan([a, b, [b[0] + 700, b[1] + 700], [a[0] + 700, a[1] + 700]])); }
  add(flat(land, -.05, 1.6), solid("stone", 1.3, 1.2, 1.1));
  add(flat(fan(RED_JUNCTION), .006, 1.7), solid("klinker", 3, 1.75, 1.5));
  { // kerbs
    const p = []; const c = world.curb;
    for (let i = 0; i < c.length; i += 4) { const [ax, ay, bx, by] = [c[i] / 100, -c[i + 1] / 100, c[i + 2] / 100, -c[i + 3] / 100]; p.push(ax, 0, ay, bx, 0, by, bx, .1, by, ax, 0, ay, bx, .1, by, ax, .1, ay); }
    add(geometry(p), own(new T.MeshStandardMaterial({ color: 0x8d8a84, roughness: .95, side: T.DoubleSide })));
  }
  const waterMaterial = own(new T.MeshStandardMaterial({ color: 0x4a4f42, roughness: .16, metalness: 0, normalMap: set("plaster").normalMap.clone(), normalScale: new T.Vector2(.5, .5) }));
  trash.push(waterMaterial.normalMap);
  add(flat(river, -3.4, 9), waterMaterial);
  { // quay wall and the other side of the river
    const p = [], uv = []; let u = 0;
    for (let i = 1; i < QUAY.length; i++) { const [a, b] = [QUAY[i - 1], QUAY[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.push(a[0], 0, -a[1], b[0], -4, -b[1], b[0], 0, -b[1], a[0], 0, -a[1], a[0], -4, -a[1], b[0], -4, -b[1]); uv.push(u, 0, u + l / 2, 2, u + l / 2, 0, u, 0, u, 2, u + l / 2, 2); u += l / 2; }
    add(geometry(p, uv), solid("darkbrick", 1.6, 1.5, 1.4, { side: T.DoubleSide }));
    const bank = QUAY.map(([x, y]) => [x - 88, y - 100]), t = []; for (let i = 1; i < bank.length; i++) { const [a, b] = [bank[i - 1], bank[i]]; t.push(...fan([a, b, [b[0] - 300, b[1] - 330], [a[0] - 300, a[1] - 330]])); }
    add(flat(t, -1.5, 6), solid("grass", .4, .58, .28));
  }
  if (world.deck.length) { // Nelson Mandela bridge: over the river, down towards the city
    const height = y => 8.2 - Math.max(0, Math.min(1, (y - 40) / 190)) * 4.6, top = [], uv = [], wall = [];
    for (const d of world.deck) {
      for (let i = 0; i < d.t.length; i += 2) { const x = d.t[i] / 100, y = d.t[i + 1] / 100; top.push(x, height(y), -y); uv.push(x / 3, y / 3); }
      for (let i = 0; i < d.e.length; i += 2) { const j = (i + 2) % d.e.length, [ax, ay, bx, by] = [d.e[i] / 100, d.e[i + 1] / 100, d.e[j] / 100, d.e[j + 1] / 100], ha = height(ay), hb = height(by); wall.push(ax, ha + .5, -ay, bx, hb - 1.3, -by, bx, hb + .5, -by, ax, ha + .5, -ay, ax, ha - 1.3, -ay, bx, hb - 1.3, -by); }
    }
    add(geometry(top, uv), solid("asphalt", .4, .4, .42, { side: T.DoubleSide }), { cast: true });
    add(geometry(wall), own(new T.MeshStandardMaterial({ color: 0xb9b6ad, roughness: .9, side: T.DoubleSide })), { cast: true });
  }

  /* ---------- Buildings ---------- */
  const bucket = {};
  const push = (name, list, size) => { const b = bucket[name] ||= { p: [], uv: [], n: [] }; for (let i = 0; i < list.length; i += 15) {
    const v = [0, 5, 10].map(k => [list[i + k] / 100, list[i + k + 2] / 100, -list[i + k + 1] / 100]), [a, c, d] = v;
    const n = [(c[1] - a[1]) * (d[2] - a[2]) - (c[2] - a[2]) * (d[1] - a[1]), (c[2] - a[2]) * (d[0] - a[0]) - (c[0] - a[0]) * (d[2] - a[2]), (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0])], l = Math.hypot(...n) || 1;
    v.forEach((q, k) => { b.p.push(...q); b.uv.push(list[i + k * 5 + 3] / 100 / size, list[i + k * 5 + 4] / 100 / size); b.n.push(n[0] / l, n[1] / l, n[2] / l); });
  } };
  for (const b of world.buildings) { push("w-" + world.styles[b.s], b.w, 1.9); push("roof", b.r, 2.2); push("flat", b.f, 4); }
  for (const [name, b] of Object.entries(bucket)) {
    if (!b.p.length) continue;
    const material = name === "roof" ? solid("roof", .82, .56, .46, { side: T.DoubleSide }) : name === "flat" ? solid("asphalt", .5, .5, .48, { side: T.DoubleSide }) : solid(...WALL[name.slice(2)], { side: T.DoubleSide });
    add(geometry(b.p, b.uv, b.n), material, { cast: true });
  }

  /* ---------- Windows and doors ---------- */
  const one = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), where = new T.Vector3(), scale = new T.Vector3(1, 1, 1);
  // A box without the side that is against the wall
  const box = (w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d).translate(x, y, z); g.setIndex([...g.index.array].slice(0, 30)); g.clearGroups(); return g; };
  const squares = [], copies = (parts, places, options) => { const s = own(scatter(T, group, parts, places, options)); squares.push(s); return s; };
  const FRAME = {
    sash: { w: 1.05, h: 1.9, bars: [["h", .95]], sill: 1 }, wide: { w: 2, h: 1.5, bars: [["v", .32]], sill: 1 }, pair: { w: 1.3, h: 1.5, bars: [["v", 0]], sill: 1 }, grid: { w: 1.2, h: 1.45, bars: [], sill: 0 },
    shop: { w: 1.8, h: 2.5, bars: [["h", 2]], sill: 0 }, door: { w: 1.05, h: 2.35, bars: [["h", 2]], sill: 0, door: 1 }
  };
  const glass = own(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .13, metalness: .2, envMapIntensity: 1.1 }));
  const white = own(new T.MeshStandardMaterial({ color: 0xe9e6dc, roughness: .6 })), green = own(new T.MeshStandardMaterial({ color: 0x24382f, roughness: .5 }));
  const shades = [0x10161b, 0x182026, 0x222b30, 0x2c3233, 0x141c22, 0x5a564c, 0x7d776a].map(c => new T.Color(c));
  for (const [type, list] of Object.entries(world.windows)) {
    const f = FRAME[type], n = list.length / 5, b = small ? .1 : .075;
    const parts = [box(b, f.h, .09, -f.w / 2 + b / 2, f.h / 2, .02), box(b, f.h, .09, f.w / 2 - b / 2, f.h / 2, .02), box(f.w, b, .09, 0, f.h - b / 2, .02), box(f.w, b, .09, 0, b / 2, .02)];
    for (const [k, at] of f.bars) parts.push(k === "h" ? box(f.w, .06, .07, 0, at, .02) : box(.06, f.h, .07, at, f.h / 2, .02));
    if (f.sill && !small) parts.push(box(f.w + .16, .07, .2, 0, -.05, .06));
    const frame = own(T.mergeGeometries(parts)), pane = own(new T.PlaneGeometry(f.w - .04, f.h - .04).translate(0, f.h / 2, .025));
    const places = []; for (let i = 0; i < n; i++) { const a = list[i * 5 + 3] / 1000; places.push([list[i * 5] / 100 + Math.cos(a) * .012, list[i * 5 + 1] / 100 + Math.sin(a) * .012, list[i * 5 + 2] / 100, a + Math.PI / 2, 1]); }
    copies([{ geometry: frame, material: f.door ? green : white }], places, { cell: 90, far: small ? 60 : 110 });
    copies([{ geometry: pane, material: glass, colour: true }], places, { cell: 90, tint: i => f.door ? green.color : shades[(i * 7919 + (i >> 3)) % shades.length] });
  }
  { // white edge along the roofs
    const c = world.cornice, places = [];
    for (let i = 0; i < c.length; i += 6) { const a = c[i + 3] / 1000, old = c[i + 5], out = old ? .34 : .16, h = old ? .34 : .26; places.push([c[i] / 100 + Math.cos(a) * out * .4, c[i + 1] / 100 + Math.sin(a) * out * .4, c[i + 2] / 100 - h / 2 + .06, a + Math.PI / 2, [c[i + 4] / 100, h, out]]); }
    copies([{ geometry: own(new T.BoxGeometry(1, 1, 1)), material: white }], places, { cell: 110, far: 220 });
  }
  progress(.55);

  /* ---------- Trees, lamps, benches and covers in the road ---------- */
  const obstacles = [], P = world.points;
  const each = (list, f) => { for (let i = 0; i < list.length; i += 2) f(list[i] / 100, list[i + 1] / 100, i / 2); };
  const [tree, lowTree, lamp, bench] = await Promise.all([small ? "tree-low" : "tree", "tree-low", "lamp", "bench"].map(async n => flatten(T, (await models.loadAsync(new URL(`mod/${n}.glb`, ASSETS).href)).scene)));
  progress(.8);
  const trees = [], lamps = [], benches = [];
  each(P.tree, (x, y, i) => { if (["building", "road"].includes(surfaceAt(x, y))) return; trees.push([x, y, 0, i * 2.4, .46 + (i * 37 % 10) * .022]); obstacles.push({ x, y, r: .28 }); });
  each(P.lamp, (x, y) => { if (surfaceAt(x, y) === "building") return; lamps.push([x, y, .08, 0, 1.25]); obstacles.push({ x, y, r: .12 }); });
  each(P.bench, (x, y, i) => benches.push([x, y, .1, i, 1]));
  // the far bank, so the river does not end in nothing
  for (let i = 0; i < 46; i++) trees.push([-330 + i * 12, -78 - i * 7.4 - (i * 53 % 17), -1.6, i, .5 + (i % 5) * .06]);
  // Leaves take the light as one round crown, and the same on both sides
  const oneSide = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"); }; return m; };
  for (const p of [...tree, ...lowTree]) if (p.material.alphaTest) {
    p.material.color.setRGB(.6, .82, .42); p.material.normalMap = null; oneSide(p.material);
    const at = p.geometry.attributes.position, n = p.geometry.attributes.normal, v = new T.Vector3(); p.geometry.computeBoundingBox(); const mid = p.geometry.boundingBox.getCenter(new T.Vector3());
    for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i).sub(mid).normalize(); v.y += .55; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  }
  const wood = forest(trees);
  copies(lamp, lamps, { cast: !small, far: 130 }); copies(bench, benches, { far: 70 });
  {
    const post = own(new T.CylinderGeometry(.07, .09, .9, 10).translate(0, .45, 0)), posts = [];
    each(P.bollard, (x, y) => { posts.push([x, y, .05, 0, 1]); obstacles.push({ x, y, r: .1 }); }); each(P.quay, (x, y) => posts.push([x, y, .05, 0, 1]));
    copies([{ geometry: post, material: green }], posts, { cast: !small, far: 90 });
  }
  { // manhole covers and worn places
    const covers = []; each(P.manhole, (x, y, i) => { if (["road", "park", "cycle"].includes(surfaceAt(x, y))) covers.push([x, y, .016, i, 1]); });
    const plane = own(new T.PlaneGeometry(.72, .72).rotateX(-Math.PI / 2));
    copies([{ geometry: plane, material: own(new T.MeshStandardMaterial({ map: own(coverPicture(T)), transparent: true, roughness: .55, metalness: .5, polygonOffset: true, polygonOffsetFactor: -2 })) }], covers, { far: 60 });
  }
  progress(1);

  // Trees close by in full, further away with less detail, and far away as a picture on two crossed planes
  function forest(places) {
    const picture = own(new T.WebGLRenderTarget(256, 256, { colorSpace: T.SRGBColorSpace })), box = new T.Box3(), scene = new T.Scene();
    for (const p of lowTree) { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox); scene.add(new T.Mesh(p.geometry, new T.MeshBasicMaterial({ map: p.material.map, color: p.material.color, alphaTest: p.material.alphaTest, side: T.DoubleSide }))); }
    const h = box.max.y, w = Math.max(-box.min.x, box.max.x), eye = new T.OrthographicCamera(-w, w, h, 0, .1, 100); eye.position.z = 50;
    const tone = renderer.toneMapping, clear = renderer.getClearAlpha(); renderer.toneMapping = T.NoToneMapping; renderer.setClearAlpha(0); renderer.setRenderTarget(picture); renderer.clear(); renderer.render(scene, eye); renderer.setRenderTarget(null); renderer.setClearAlpha(clear); renderer.toneMapping = tone;
    const plane = new T.PlaneGeometry(w * 2, h).translate(0, h / 2, 0), cross = own(T.mergeGeometries([plane, plane.clone().rotateY(Math.PI / 2)])); cross.attributes.normal.array.forEach((_, i, a) => { a[i] = i % 3 === 1 ? 1 : 0; });
    const card = [{ geometry: cross, material: own(oneSide(new T.MeshStandardMaterial({ map: picture.texture, alphaTest: .35, side: T.DoubleSide, roughness: 1, color: 0xb8b8b8 }))) }];
    const levels = [[tree, 26], [lowTree, small ? 38 : 60], [card, Infinity]].map(([parts, to], k) => ({ to, meshes: parts.map(p => { const m = own(new T.InstancedMesh(p.geometry, p.material, places.length)); m.frustumCulled = false; m.castShadow = !small && k < 2; m.receiveShadow = k < 2; m.matrixAutoUpdate = false; group.add(m); return m; }) }));
    let lastX = 1e9, lastY = 0;
    return (x, y) => {
      if (Math.hypot(x - lastX, y - lastY) < 4) return;
      lastX = x; lastY = y; const n = [0, 0, 0];
      for (const [px, py, z, a, s] of places) { const d = Math.hypot(px - x, py - y), k = levels.findIndex(l => d < l.to); one.compose(where.set(px, z, -py), turn.setFromAxisAngle(up, a), scale.set(s, s, s)); for (const m of levels[k].meshes) m.setMatrixAt(n[k], one); n[k]++; }
      levels.forEach((l, k) => l.meshes.forEach(m => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; }));
    };
  }

  return {
    origin: world.origin, group, surfaceAt, obstacles, credits: CREDITS, attribution: () => "",
    update(dt, x, y) { for (const s of squares) s.update(x, y); wood(x, y); waterMaterial.normalMap.offset.x += dt * .012; waterMaterial.normalMap.offset.y += dt * .007; },
    setQuality() {},
    dispose() { for (const x of trash) x.dispose?.(); group.clear(); }
  };
}

function coverPicture(T) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"); g.translate(64, 64);
  g.fillStyle = "#3c3b39"; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill();
  g.strokeStyle = "#1f1e1d"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke();
  g.fillStyle = "#5a5854"; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) < 4.3) g.fillRect(i * 10 - 3, j * 10 - 3, 6, 6);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
