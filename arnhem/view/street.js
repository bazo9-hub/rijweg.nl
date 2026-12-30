// street.js: lines on the road, signs, traffic lights and parked cars. Drawn by the game over any environment.
import { flatten, scatter } from "./parts.js";
import { coloured, skyLight } from "./materials.js";
import { AIR } from "./air.js";
import { makeTrack } from "../engine/track.js";
const RAD = Math.PI / 180;

export async function makeStreet(T, roads, assets, quality, plain, { surfaceAt, lamps: near = [], obstacles: taken = [] } = {}) {
  const group = new T.Group(), trash = [], own = x => (trash.push(x), x), obstacles = [];
  /* ---------- Paint ---------- */
  const paint = own(new T.MeshStandardMaterial({ color: 0xc9c7c0, roughness: .75, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, depthWrite: false }));
  paint.onBeforeCompile = s => { // worn by tyres
    skyLight(s); // white in the light of the lamps and of your car
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSpot;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vSpot; float h2(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
      float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }`)
      .replace("#include <map_fragment>", "#include <map_fragment>\n{ float n = n2(vSpot.xz * 1.1) * .45 + n2(vSpot.xz * 9.) * .35 + n2(vSpot.xz * 34.) * .2; diffuseColor.a *= smoothstep(.16, .5, n) * .92; }");
  };
  const flat = [], tri = (...p) => { const [a, b, c] = p; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) p.reverse(); p.forEach(q => flat.push(q[0], .042, -q[1])); };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const strip = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w / 2, ny = (b[0] - a[0]) / l * w / 2; quad([a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]); };
  const dashes = (a, b, w, dash, gap) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = s => [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]; for (let s = 0; s < l; s += dash + gap) strip(at(s), at(Math.min(l, s + dash)), w); };
  const placed = (at, look) => { const c = Math.cos(look * RAD), s = Math.sin(look * RAD); return (f, r) => [at[0] + f * c + r * s, at[1] + f * s - r * c]; }; // forward, right
  for (const m of roads.MARKS) {
    if (m.type === "line") strip(m.from, m.to, m.width);
    if (m.type === "dashes") dashes(m.from, m.to, m.width, m.dash, m.gap);
    if (m.type === "walk") { const l = Math.hypot(m.to[0] - m.from[0], m.to[1] - m.from[1]), nx = -(m.to[1] - m.from[1]) / l * m.width / 2, ny = (m.to[0] - m.from[0]) / l * m.width / 2; for (const k of [-1, 1]) dashes([m.from[0] + nx * k, m.from[1] + ny * k], [m.to[0] + nx * k, m.to[1] + ny * k], .15, .5, .5); }
    if (m.type === "teeth") { // the points look at the driver
      const p = placed(m.from, m.look), l = Math.hypot(m.to[0] - m.from[0], m.to[1] - m.from[1]), n = Math.floor(l / .75);
      for (let i = 0; i < n; i++) { const c = (i + .5) * l / n; tri(p(0, c - .25), p(0, c + .25), p(-.7, c)); }
    }
    if (m.type === "zebra") { const p = placed(m.at, m.look), n = Math.round(m.width / 1); for (let i = 0; i < n; i++) { const c = (i + .5) * m.width / n - m.width / 2; quad(p(-m.length / 2, c - .25), p(m.length / 2, c - .25), p(m.length / 2, c + .25), p(-m.length / 2, c + .25)); } }
    if (m.type === "arrow") {
      const p = placed(m.at, m.look); quad(p(0, -.08), p(m.shape === "left" ? 2.6 : 3.2, -.08), p(m.shape === "left" ? 2.6 : 3.2, .08), p(0, .08));
      if (m.shape === "straightRight") tri(p(3.1, -.4), p(3.1, .4), p(4.7, 0));
      const k = m.shape === "left" ? -1 : 1, f = m.shape === "left" ? 2.6 : 1.7; quad(p(f - .16, 0), p(f + .16, 0), p(f + .5, k * .62), p(f + .18, k * .62)); tri(p(f - .25, k * .55), p(f + .95, k * .55), p(f + .36, k * 1.35));
    }
  }
  const g = own(new T.BufferGeometry()); g.setAttribute("position", new T.Float32BufferAttribute(flat, 3)); g.computeVertexNormals();
  const lines = new T.Mesh(g, paint); lines.receiveShadow = true; group.add(lines);

  /* ---------- Cracks, repairs and tyre marks along the way ---------- */
  if (quality !== "low") {
    const kinds = [0, 1, 2, 3].map(k => own(new T.MeshStandardMaterial({ map: own(wearPicture(T, k)), transparent: true, depthWrite: false, roughness: k === 1 ? .8 : .95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
    for (const m of kinds) m.onBeforeCompile = skyLight;
    const plane = own(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), ways = roads.WEAR ? [] : [roads.PATHS.mainTraffic.slice(7), roads.ROUTE.laps[1].slice(-12, -3)];
    let seed = 5; const worn = [[], [], [], []]; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const way of [...(roads.WEAR || [[[-86, 81], [-15, 12]], [[2, -7], [100, -108]], [[-82, 86], [-14, 16]], [[-14, -14], [-78, -83]]]), ...ways.map(w => [w[0], w.at(-1)])]) for (let i = 0; i < 16; i++) {
      const s = rnd(), k = [0, 0, 1, 2, 3][rnd() * 5 | 0], a = Math.atan2(way[1][1] - way[0][1], way[1][0] - way[0][0]);
      worn[k].push([way[0][0] + (way[1][0] - way[0][0]) * s + (rnd() - .5) * 2.4, way[0][1] + (way[1][1] - way[0][1]) * s + (rnd() - .5) * 2.4, .032,
        a + (k === 2 ? (rnd() - .5) * .12 : k === 1 ? 0 : rnd() * 6), k === 2 ? [7, 1, 2] : k === 1 ? [1.4 + rnd() * 2, 1, 1 + rnd()] : [2.4, 1, 2.4]]);
    }
    worn.forEach((places, k) => own(scatter(T, group, [{ geometry: plane, material: kinds[k] }], places, { cell: 400 })));
  }

  /* ---------- Signs ---------- */
  // Posts and housings never move: together they are one object. The lamps are one object too, with a colour for each lamp.
  const still = [], glow = [], STEEL = [.3, .31, .32], BLACK = [.012, .013, .015];
  const fixed = (g, at, look) => g.rotateY(look * RAD + Math.PI / 2).translate(at[0], 0, -at[1]);
  const facing = (o, at, look) => { o.position.set(at[0], 0, -at[1]); o.rotation.y = look * RAD + Math.PI / 2; group.add(o); };
  const post = (h, r = .035) => coloured(T, new T.CylinderGeometry(r, r, h, 10).translate(0, h / 2, 0), ...STEEL);
  await Promise.all(roads.SIGNS.map(async sign => {
    const image = new Image(); image.src = new URL("../../images/" + sign.file, import.meta.url).href;
    await image.decode();
    const c = document.createElement("canvas"), k = (image.naturalHeight || 1) / (image.naturalWidth || 1); c.width = 256; c.height = Math.round(256 * k); c.getContext("2d").drawImage(image, 0, 0, c.width, c.height);
    const map = own(new T.CanvasTexture(c)); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const lit = m => { m.onBeforeCompile = skyLight; return m; };
    const o = new T.Group(), y = sign.low ? 2 : 2.35, w = .66, plate = new T.PlaneGeometry(w, w * k);
    const face = new T.Mesh(own(plate), own(lit(new T.MeshStandardMaterial({ map, transparent: true, alphaTest: .4, roughness: .4 })))), back = new T.Mesh(plate, own(new T.MeshStandardMaterial({ map, alphaTest: .4, color: 0x555555, side: T.DoubleSide })));
    face.position.set(0, y, .045); back.position.set(0, y, .04); face.castShadow = true; still.push(fixed(post(y + w * k / 2 + .05), sign.at, sign.look)); o.add(back, face); facing(o, sign.at, sign.look); obstacles.push({ x: sign.at[0], y: sign.at[1], r: .05 });
  }));

  /* ---------- Traffic lights ---------- */
  const lights = {}, lens = own(new T.SphereGeometry(.1, 14, 4, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, .35));
  const ON = { red: [1, .035, .012], yellow: [1, .36, .01], green: [.02, .82, .33] }, OFF = [.012, .012, .012]; let corner = 0;
  for (const [name, l] of Object.entries(roads.LIGHTS)) {
    const on = { red: [], yellow: [], green: [] };
    for (const at of l.posts) {
      const add = (g, c) => still.push(fixed(coloured(T, g.index ? g.toNonIndexed() : g, ...c), at, l.look));
      add(post(3.3, .055), STEEL); add(new T.BoxGeometry(.46, 1.1, .03).translate(0, 2.85, .06), [.72, .72, .7]); add(new T.BoxGeometry(.38, 1.02, .2).translate(0, 2.85, .14), BLACK);
      add(new T.BoxGeometry(.13, .36, .1).translate(0, 1.45, .09), BLACK); // the small one at eye height, for who stands first in line
      ["red", "yellow", "green"].forEach((k, i) => {
        const hood = new T.CylinderGeometry(.125, .125, .16, 16, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 3.17 - i * .32, .3).toNonIndexed(), inside = hood.clone(), p = inside.attributes.position, n = inside.attributes.normal;
        for (let t = 0; t < p.count; t += 3) { const a = [p.getX(t), p.getY(t), p.getZ(t)]; p.setXYZ(t, p.getX(t + 1), p.getY(t + 1), p.getZ(t + 1)); p.setXYZ(t + 1, ...a); } for (let t = 0; t < n.count; t++) n.setXYZ(t, -n.getX(t), -n.getY(t), -n.getZ(t));
        add(hood, BLACK); add(inside, BLACK);
        for (const g of [lens.clone().translate(0, 3.17 - i * .32, .24), lens.clone().scale(.42, .42, .42).translate(0, 1.56 - i * .11, .14)]) { const x = fixed(coloured(T, g.toNonIndexed(), ...OFF), at, l.look), count = x.attributes.position.count; glow.push(x); on[k].push([corner, count]); corner += count; }
      });
      obstacles.push({ x: at[0], y: at[1], r: .08 });
    }
    lights[name] = on;
  }
  const lamps = glow.length ? new T.Mesh(own(T.mergeGeometries(glow)), own(new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))) : null; if (lamps) { lamps.matrixAutoUpdate = false; group.add(lamps); }

  /* ---------- Street lamps where the map has none: on the pavement beside the road, the arm over the street ---------- */
  const poles = [], bulbs = [];
  if (surfaceAt) {
    for (const name of roads.LAMPS || ["block", "main", "mainLeft", "lang", "quay"]) { const way = roads.TRAFFIC.ways[name], t = makeTrack(way.line); let k = 0;
      for (let s = 8; s < t.length - 4; s += 4) { const p = t.at(s); if ([...poles.map(q => q.head), ...near].some(q => Math.hypot(q[0] - p.x, q[1] - p.y) < 24)) continue;
        for (const side of k % 2 ? [1, -1] : [-1, 1]) { let found = null; for (let d = 2.6; d < 12 && !found; d += .3) { const x = p.x + Math.sin(p.heading) * side * d, y = p.y - Math.cos(p.heading) * side * d, kind = surfaceAt(x, y); if (kind === "building" || kind === "water") break; if ((kind === "path" || kind === "grass") && surfaceAt(x + Math.sin(p.heading) * side * .5, y - Math.cos(p.heading) * side * .5) !== "road") found = [x + Math.sin(p.heading) * side * .35, y - Math.cos(p.heading) * side * .35]; }
          if (!found || surfaceAt(...found) === "building" || taken.some(o => Math.hypot(o.x - found[0], o.y - found[1]) < o.r + 1) || roads.PARKED.some(q => Math.hypot(q[0] - found[0], q[1] - found[1]) < 3)) continue;
          const a = p.heading + (side > 0 ? Math.PI / 2 : -Math.PI / 2); poles.push({ at: found, a, head: [found[0] + Math.cos(a) * 1.5, found[1] + Math.sin(a) * 1.5] }); obstacles.push({ x: found[0], y: found[1], r: .1 }); k++; break; } } }
    for (const { at, a } of poles) { const place = g => g.rotateY(a).translate(at[0], 0, -at[1]), IRON = [.1, .11, .115];
      still.push(coloured(T, place(new T.CylinderGeometry(.045, .085, 5.6, 8).translate(0, 2.8, 0)).toNonIndexed(), ...IRON), coloured(T, place(new T.CylinderGeometry(.03, .035, 1.4, 6).rotateZ(-Math.PI / 2).translate(.7, 5.58, 0)).toNonIndexed(), ...IRON), coloured(T, place(new T.BoxGeometry(.62, .07, .24).translate(1.5, 5.58, 0)).toNonIndexed(), ...IRON));
      bulbs.push(place(new T.BoxGeometry(.52, .03, .19).translate(1.5, 5.535, 0)).toNonIndexed()); }
  }
  const shine = own(new T.MeshBasicMaterial({ color: 0x555555, toneMapped: false })); if (bulbs.length) { const m = new T.Mesh(own(T.mergeGeometries(bulbs)), shine); m.matrixAutoUpdate = false; group.add(m); }
  const posts = new T.Mesh(own(T.mergeGeometries(still.map(g => g.index ? g.toNonIndexed() : g))), plain); posts.castShadow = true; posts.receiveShadow = true; posts.matrixAutoUpdate = false; group.add(posts);

  /* ---------- Parked cars: one under a cover. The others are in fleet.js ---------- */
  const covered = flatten(T, (await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).loadAsync(new URL("mod/covered.glb", assets).href)).scene);
  const list = roads.PARKED.filter(p => p[3] === 3), parked = own(scatter(T, group, covered, list.map(([x, y, a]) => [x, y, 0, a * RAD + Math.PI / 2, 1]), { cell: 60, far: quality === "low" ? 50 : 90, cast: quality !== "low" }));
  for (const [x, y, a] of roads.PARKED) for (const k of [-1.5, 0, 1.5]) obstacles.push({ x: x + Math.cos(a * RAD) * k, y: y + Math.sin(a * RAD) * k, r: .85 });

  let clock = 0, shown = "";
  return {
    group, obstacles, lamps: poles.map(p => p.head),
    update(dt, states, x, y) {
      parked.update(x, y); clock += dt; const n = Math.min(1, AIR.uNight.value * 1.6); shine.color.setRGB(.35 + n * 1.5, .35 + n * .95, .35 + n * .4);
      const now = Object.entries(lights).flatMap(([name, on]) => { const s = states[name]; return Object.keys(on).map(k => s === k || s === "blink" && k === "yellow" && clock % 1.1 < .55 ? 1 : 0); }).join("");
      if (now === shown || !lamps) return; shown = now;
      const c = lamps.geometry.attributes.color; let i = 0;
      for (const on of Object.values(lights)) for (const [k, places] of Object.entries(on)) { const v = now[i++] === "1" ? ON[k] : OFF; for (const [from, count] of places) for (let n = from; n < from + count; n++) c.setXYZ(n, ...v); }
      c.needsUpdate = true;
    },
    dispose() { for (const x of trash) x.dispose?.(); }
  };
}

// 0 cracks, 1 repair, 2 tyre marks, 3 oil
function wearPicture(T, kind) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); let s = 11 + kind; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  if (kind === 0) { g.strokeStyle = "rgba(12,12,12,.42)"; for (let k = 0; k < 3; k++) { let x = 128, y = 128, a = r() * 6.3; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 16; i++) { a += (r() - .5) * 1.2; x += Math.cos(a) * 8; y += Math.sin(a) * 8; g.lineTo(x, y); if (r() < .25) { g.lineTo(x + (r() - .5) * 34, y + (r() - .5) * 34); g.moveTo(x, y); } } g.stroke(); } }
  if (kind === 1) { g.fillStyle = "rgba(28,28,30,.2)"; g.fillRect(8, 8, 240, 240); g.strokeStyle = "rgba(8,8,8,.28)"; g.lineWidth = 4; g.strokeRect(8, 8, 240, 240); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + r() * 60 | 0},${90 + r() * 60 | 0},${90 + r() * 60 | 0},.25)`; g.fillRect(8 + r() * 238, 8 + r() * 238, 2, 2); } }
  if (kind === 2) for (const y of [56, 200]) { const f = g.createLinearGradient(0, 0, 256, 0); f.addColorStop(0, "rgba(10,10,10,0)"); f.addColorStop(.3, "rgba(10,10,10,.42)"); f.addColorStop(1, "rgba(10,10,10,0)"); g.fillStyle = f; g.fillRect(0, y - 11, 256, 22); }
  if (kind === 3) { const f = g.createRadialGradient(128, 128, 4, 128, 128, 100); f.addColorStop(0, "rgba(8,8,10,.6)"); f.addColorStop(.5, "rgba(8,8,10,.25)"); f.addColorStop(1, "rgba(8,8,10,0)"); g.fillStyle = f; g.fillRect(0, 0, 256, 256); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
