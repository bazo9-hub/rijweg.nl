// oefenwijk: a district made up for practice, with shops, a roundabout, a school and a windmill. No map data and no files of
// its own: world.js builds the streets, and arnhem-static/index.js dresses them with the same walls, windows and trees.
import { dress } from "../arnhem-static/index.js";
import { buildWorld } from "./world.js";
import { AIR } from "../../view/air.js";
import { coloured, skyLight } from "../../view/materials.js";

// name, colour of the front, colour of the letters
const SHOPS = {
  bakker: ["Bakkerij", "#7a3b1d", "#fff3dc"], boeken: ["Boeken", "#1f3d3a", "#f3ead2"], kaas: ["Kaashuis", "#c98a14", "#2b1c08"], fietsen: ["Fietsen", "#123a63", "#ffffff"],
  bloemen: ["Bloemen", "#2f5d34", "#ffe9f1"], apotheek: ["Apotheek", "#0d6b4a", "#ffffff"], schoenen: ["Schoenen", "#2a2a2c", "#e9d7b0"], cafe: ["Café", "#3b1518", "#f0d9a0"],
  groente: ["Groente & fruit", "#44702a", "#fffbe6"], kapper: ["Kapper", "#8c1f2b", "#ffffff"], speelgoed: ["Speelgoed", "#c2401f", "#fff4c9"], vis: ["Vishandel", "#15516e", "#eaf7ff"],
  school: ["Basisschool", "#f2c230", "#1b3a6b"], brillen: ["Brillen", "#e4e0d6", "#1c2733"], ijs: ["IJssalon", "#d9798f", "#ffffff"], slager: ["Slagerij", "#6d1014", "#ffffff"], drogist: ["Drogist", "#23407c", "#ffffff"]
};

export async function load(options) {
  const { T, materials: M, quality } = options, world = buildWorld(), base = await dress(options, { world: async () => world }), trash = [], own = x => (trash.push(x), x), { group } = base;
  const still = (g, m, cast = false) => { const o = new T.Mesh(own(g), m); o.castShadow = cast; o.receiveShadow = true; o.matrixAutoUpdate = false; group.add(o); return o; };

  /* ---------- Shops: a board with the name that shines in the dark, and an awning ---------- */
  const names = Object.keys(SHOPS), picture = own(boards(T, names)), awnings = [], signs = [], CLOTH = [[.36, .035, .035], [.03, .13, .07], [.42, .38, .3], [.03, .07, .17], [.4, .2, .03]];
  world.shops.forEach((s, i) => {
    const place = g => g.rotateY(s.a + Math.PI / 2).translate(s.x, 0, -s.y), k = names.indexOf(s.name), board = new T.BoxGeometry(s.w, .62, .12).translate(0, s.z, .07), uv = board.attributes.uv, n = board.attributes.normal, share = Math.min(1, s.w * .62 / .62 / 8);
    for (let j = 0; j < uv.count; j++) { const u = uv.getX(j), v = uv.getY(j), front = n.getZ(j) > .5; uv.setXY(j, front ? .5 + (u - .5) * share * 1.6 : .01, 1 - (k + (front ? 1 - v : .5) * .92 + .04) / names.length); }
    signs.push(place(board));
    if (i % 3 === 2 || s.plain) return; // not every shop has an awning
    const deep = 1.35, high = s.z - .42, low = high - .5, stripes = Math.round(s.w / .55), wide = s.w / stripes, c = CLOTH[i % 5];
    for (let j = 0; j < stripes; j++) { const x = -s.w / 2 + (j + .5) * wide, colour = j % 2 ? [.55, .53, .48] : c, l = Math.hypot(deep, high - low); awnings.push(coloured(T, place(new T.BoxGeometry(wide, .025, l).rotateX(Math.atan2(high - low, deep)).translate(x, (high + low) / 2, deep / 2 + .02)), ...colour), coloured(T, place(new T.BoxGeometry(wide, .2, .02).translate(x, low - .09, deep + .02)), ...colour)); }
  });
  const shine = own(new T.MeshStandardMaterial({ map: picture, roughness: .5, emissiveMap: picture, emissive: 0xffffff, emissiveIntensity: 0 })); shine.onBeforeCompile = skyLight;
  still(T.mergeGeometries(signs), shine); still(T.mergeGeometries(awnings), M.plain, quality !== "low");

  /* ---------- The windmill at the end of Schoolstraat ---------- */
  const X = 2, Y = 163, BRICK = [.16, .075, .05], REED = [.12, .095, .065], WHITE = [.55, .53, .47], DARK = [.05, .035, .025], parts = [], arms = [], part = (list, g, c) => list.push(coloured(T, g.index ? g.toNonIndexed() : g, ...c));
  part(parts, new T.CylinderGeometry(4.5, 5, 5, 8).translate(0, 2.5, 0), BRICK); part(parts, new T.CylinderGeometry(2.6, 4.3, 9.5, 8).translate(0, 9.75, 0), REED); part(parts, new T.CylinderGeometry(6.4, 6.4, .16, 16).translate(0, 5.05, 0), WHITE);
  part(parts, new T.SphereGeometry(2.75, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .95, 1.2).translate(0, 14.4, 0), REED); part(parts, new T.BoxGeometry(1.3, 2.3, .1).translate(0, 1.15, 4.9), [.03, .09, .05]);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; part(parts, new T.BoxGeometry(.09, 1, .09).translate(Math.cos(a) * 6.3, 5.6, Math.sin(a) * 6.3), WHITE); } part(parts, new T.TorusGeometry(6.3, .05, 6, 32).rotateX(Math.PI / 2).translate(0, 6.1, 0), WHITE); part(parts, new T.CylinderGeometry(.28, .28, 2.2, 10).rotateX(Math.PI / 2).translate(0, 15.3, 3.6), DARK);
  for (let k = 0; k < 4; k++) { const put = g => g.rotateZ(k * Math.PI / 2); part(arms, put(new T.BoxGeometry(.22, 10.4, .2).translate(0, 5.2, 0)), DARK); for (let i = 0; i < 9; i++) part(arms, put(new T.BoxGeometry(1.75, .06, .06).translate(.85, 1.9 + i, .06)), WHITE); for (const x of [.55, 1.1, 1.7]) part(arms, put(new T.BoxGeometry(.05, 8.2, .05).translate(x, 6, .06)), WHITE); part(arms, put(new T.BoxGeometry(1.55, 8, .02).translate(.9, 5.95, .02)), [.42, .36, .27]); }
  const mill = still(T.mergeGeometries(parts).translate(X, 0, -Y), M.plain, true), sails = new T.Mesh(own(T.mergeGeometries(arms)), M.plain); sails.position.set(X, 15.3, -Y + 4.8); sails.castShadow = quality !== "low"; group.add(sails); mill.name = "mill";

  let angle = .4;
  return {
    ...base, credits: [],
    update(dt, x, y, heading) { base.update(dt, x, y, heading); angle -= dt * .55; sails.rotation.z = angle; sails.updateMatrix(); sails.matrixWorld.multiplyMatrices(group.matrixWorld, sails.matrix); shine.emissiveIntensity = Math.min(1, AIR.uNight.value * 1.5) * .85; },
    dispose() { for (const x of trash) x.dispose(); base.dispose(); }
  };
}

function boards(T, names) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 128 * names.length; const g = c.getContext("2d"); g.textAlign = "center"; g.textBaseline = "middle";
  names.forEach((n, i) => { const [text, back, ink] = SHOPS[n]; g.fillStyle = back; g.fillRect(0, i * 128, 1024, 128); g.strokeStyle = ink; g.globalAlpha = .35; g.lineWidth = 3; g.strokeRect(-20, i * 128 + 12, 1064, 104); g.globalAlpha = 1; g.fillStyle = ink; g.font = `${i % 3 ? "700" : "italic 700"} 78px ${i % 2 ? "Georgia, serif" : "Arial, sans-serif"}`; g.fillText(text, 512, i * 128 + 68, 560); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
