// cabin.js: the inside of the car. An ordinary hatchback, made here, with the driver on the left as in the Netherlands.
// Metres. x is left, y is up, z is forward; 0 is on the road under the middle of the car.
// Everything that does not move is one object with a colour per corner, so the whole inside costs a few draw calls.
import { coloured } from "./materials.js";
import { AIR, AIR_WORDS } from "./air.js";

export const EYE = [.36, 1.2, .35];
const TOP = [.042, .043, .046], SOFT = [.06, .061, .065], DARK = [.016, .017, .019], SATIN = [.15, .155, .165], LINER = [.15, .147, .14], CLOTH = [.075, .078, .085];
// The part of the backward picture in each mirror, from its left side to its right side, and its height
const VIEWS = { middle: [.2, .8, .21, .82], left: [.12, .44, .14, .85], right: [.56, .88, .14, .85] };

export function makeCabin(T, { dress, paint, mirrorMap, rich, phone }) {
  const group = new T.Group(), trash = [], own = x => (trash.push(x), x), still = [];
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const add = (g, colour, to = still) => { to.push(coloured(T, g.index ? g.toNonIndexed() : g, ...colour)); };
  // A skin over a row of lines. Points close together make a rounded edge.
  const skin = rows => {
    const g = new T.BufferGeometry(), n = rows[0].length, index = [];
    for (let r = 1; r < rows.length; r++) for (let k = 1; k < n; k++) { const a = (r - 1) * n + k - 1, b = a + 1, c = r * n + k - 1; index.push(a, b, c, b, c + 1, c); }
    g.setAttribute("position", new T.Float32BufferAttribute(rows.flat(2), 3)); g.setIndex(index); g.computeVertexNormals(); return g;
  };
  const range = (n, f) => [...Array(n + 1)].map((_, i) => f(i / n));
  // A beam between two points, w wide and h high, with round edges
  const beam = (a, b, w, h) => { const l = a.distanceTo(b), g = new T.CylinderGeometry(.5, .5, l, 10); g.scale(w, 1, h).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
  // A block with rounded corners when seen from the front
  const plate = (w, h, d, r, z0 = 0) => { const ring = (k, z) => range(32, t => { const a = t * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = k * r; return [Math.sign(c) * (w / 2 - r) * (Math.abs(c) > 1e-6 ? 1 : 0) + c * q, Math.sign(s) * (h / 2 - r) * (Math.abs(s) > 1e-6 ? 1 : 0) + s * q, z]; }); const mid = z => range(32, () => [0, 0, z]); return skin([mid(z0), ring(.8, z0), ring(1, z0 + d * .15), ring(1, z0 + d)]); };

  /* ---------- Dashboard ---------- */
  const across = f => range(28, t => { const x = .81 - t * 1.62; return f(x, -.1 * (x / .8) ** 2); });
  const profile = list => list.map(([z, y]) => across((x, bend) => [x, y - .012 * (x / .8) ** 4, z + bend * Math.max(0, (z - .94) / .36)]));
  add(skin(profile([[1.33, .95], [1.28, .968], [1.16, .98], [1.04, .984], [.99, .981], [.966, .97], [.955, .952], [.952, .93]])), TOP);
  add(skin(profile([[.952, .93], [.947, .927], [.947, .9], [.952, .897]])), SATIN);
  add(skin(profile([[.952, .897], [.962, .892], [.95, .872], [.95, .8], [.975, .7], [1.05, .5]])), SOFT);
  { // the hood over the instruments
    const arch = (z, w, top) => range(24, t => { const a = Math.PI * t, c = Math.cos(a), s = Math.sin(a); return [EYE[0] + Math.sign(c) * Math.abs(c) ** .32 * w, .93 + (top - .93) * s ** .32, z]; });
    add(skin([arch(.95, .124, 1.03), arch(.925, .13, 1.036), arch(.918, .136, 1.042), arch(.926, .141, 1.046), arch(1.0, .139, 1.036), arch(1.08, .13, 1.008), arch(1.16, .12, .975)]), TOP);
    add(new T.PlaneGeometry(.262, .1).rotateY(Math.PI).translate(EYE[0], .98, .957), DARK);
  }
  for (const [x, w] of [[.69, .15], [.055, .11], [-.075, .11], [-.69, .15]]) { // air vents
    const z = .94; add(new T.BoxGeometry(w + .012, .062, .012).translate(x, .855, z + .004), SATIN); add(new T.BoxGeometry(w, .05, .014).translate(x, .855, z), DARK);
    for (let i = 0; i < 4; i++) add(new T.BoxGeometry(w, .003, .012).rotateX(.5).translate(x, .838 + i * .0115, z - .006), SOFT);
  }
  { // middle: buttons and the console down to the gear lever
    for (let i = 0; i < 5; i++) add(new T.BoxGeometry(.034, .016, .014).translate(.07 - i * .04, .8, .944), i === 2 ? [.35, .012, .01] : DARK);
    add(skin([.15, .13, -.13, -.15].map((x, i) => [[x, .72, .97], [x, i % 3 ? .6 : .56, .85], [x, i % 3 ? .56 : .5, .3]])), SOFT);
  }

  /* ---------- Doors, pillars, roof and the other seat ---------- */
  for (const k of [1, -1]) {
    const line = (x, y) => range(10, t => [k * (x - .03 * Math.max(0, t - .75) * 4), y + .012 * t, -.75 + t * 1.87]);
    add(skin([line(.86, .925), line(.835, .945), line(.8, .952), line(.775, .945), line(.765, .92)]), TOP);
    add(skin([line(.765, .92), line(.768, .912), line(.768, .9), line(.77, .895)]), SATIN);
    add(skin([line(.77, .895), line(.785, .8), line(.76, .7), line(.71, .68), line(.72, .66), line(.77, .5), line(.78, .2)]), SOFT);
    add(beam(V(k * .8, .94, 1.2), V(k * .605, 1.44, .8), .034, .055), LINER);
    add(beam(V(k * .605, 1.44, .82), V(k * .585, 1.45, -.8), .06, .05), LINER);
    add(beam(V(k * .83, .82, -.21), V(k * .6, 1.45, -.28), .06, .1), LINER);
    add(beam(V(k * .8, .95, 1.06), V(k * .92, 1.045, 1.06), .034, .018), DARK); // the arm of the outside mirror
    // seats: back and head rest. The own seat is behind the eyes, so only seen when looking aside
    add(plate(.48, .62, .14, .11).rotateX(-.2).translate(k * .36, .78, -.3), CLOTH); add(plate(.25, .17, .1, .06).rotateX(-.12).translate(k * .36, 1.2, -.4), CLOTH);
  }
  add(skin(range(6, t => range(12, q => { const x = .61 - q * 1.22; return [x, 1.425 + .022 * (1 - (x / .61) ** 2) + .02 * Math.min(1, t * 3), .845 - t * 1.6]; }))), LINER);
  add(skin([[.845, 1.425], [.85, 1.418], [.84, 1.412], [.8, 1.42]].map(([z, y]) => range(12, q => { const x = .61 - q * 1.22; return [x, y + .022 * (1 - (x / .61) ** 2), z]; }))), DARK);
  add(new T.PlaneGeometry(1.6, 2.2).rotateX(-Math.PI / 2).translate(0, .24, .1), DARK); // floor
  add(beam(V(.12, 1.44, .86), V(.12, 1.385, .825), .014, .014), DARK); // the foot of the mirror

  const inside = own(rich ? new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: T.DoubleSide }) : new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  dress(inside, true);
  const shell = new T.Mesh(own(T.mergeGeometries(still)), inside); shell.receiveShadow = true; shell.renderOrder = -1; group.add(shell);

  /* ---------- Bonnet ---------- */
  const bonnet = new T.Mesh(own(skin(range(16, s => range(30, q => { const x = .76 - q * 1.52, a = Math.abs(x) / .76; return [x, .966 - .03 * s - .08 * s * s - .07 * a ** 5 + .012 * Math.exp(-(((a - .72) / .07) ** 2)) * (1 - s * .4), 1.33 + s * .86 - .1 * a * a]; })))), own(paint)); bonnet.receiveShadow = true; bonnet.renderOrder = -1; group.add(bonnet);

  /* ---------- Steering wheel. Its flat side looks at the driver ---------- */
  const holder = new T.Group(), wheel = new T.Group(), parts = []; holder.position.set(EYE[0], .8, .8); holder.rotation.order = "YXZ"; holder.rotation.set(-.44, Math.PI, 0);
  const LEATHER = [.034, .034, .036];
  add(new T.TorusGeometry(.183, .0165, 12, 56), LEATHER, parts);
  for (const a of [.12, Math.PI - .12, -Math.PI / 2]) { const c = Math.cos(a), s = Math.sin(a); add(beam(V(c * .05, s * .05, -.012), V(c * .178, s * .178, -.002), .036, .016), LEATHER, parts); add(beam(V(c * .075, s * .075, -.004), V(c * .165, s * .165, .004), .016, .012), SATIN, parts); }
  add(plate(.13, .1, .04, .045).rotateY(Math.PI).translate(0, -.004, .022), SOFT, parts);
  const rim = new T.Mesh(own(T.mergeGeometries(parts)), inside); rim.receiveShadow = true; rim.renderOrder = -2; wheel.add(rim); holder.add(wheel); group.add(holder);

  /* ---------- Windscreen: drops of rain and the wipers that take them away ---------- */
  const PIVOTS = [.64, .06], LONG = .56, screenAt = new T.Group(), sweep = { value: 0 }, fallen = { value: 0 }; screenAt.position.set(0, .972, 1.3); screenAt.rotation.x = -.785; group.add(screenAt);
  const pane = own(new T.BufferGeometry()); pane.setAttribute("position", new T.Float32BufferAttribute([-.8, 0, 0, .8, 0, 0, .6, .67, 0, -.6, .67, 0], 3)); pane.setIndex([0, 1, 2, 0, 2, 3]);
  const wetGlass = own(new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); wetGlass.onBeforeCompile = s => {
    Object.assign(s.uniforms, AIR, { uSweep: sweep, uFallen: fallen }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vGlass;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlass = position.xy;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec2 vGlass; uniform float uSweep, uFallen; ${AIR_WORDS}
      vec3 h4(vec2 p) { vec3 q = vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9))); return fract(sin(q) * 43758.5); }
      float since(float pivot) { // how long ago did the wiper pass here? In turns of the wiper
        vec2 d = vGlass - vec2(pivot, 0.); float r = length(d), a = atan(d.y, -d.x) / 1.75; if (r > ${LONG.toFixed(2)} || r < .07 || a < 0. || a > 1.) return 3.; float t = acos(1. - 2. * a) / 6.2831853; return min(fract(uSweep - t), fract(uSweep + t)); }`)
      .replace("#include <opaque_fragment>", `float dry = min(since(${PIVOTS[0].toFixed(2)}), since(${PIVOTS[1].toFixed(2)})), a = 0., shine = 0.;
        for (int i = 0; i < 2; i++) { float size = i == 0 ? .021 : .011; vec2 cell = floor(vGlass / size); vec3 h = h4(cell + float(i) * 37.); vec2 p = fract(vGlass / size) - .5 - (h.xy - .5) * .55; float r = .1 + .22 * h.z, here = step(fract(h.x * 7.3 + h.y * 3.1), min(.5, dry * .42)) , body1 = smoothstep(r, r * .72, length(p)); a = max(a, here * body1); shine = max(shine, here * body1 * smoothstep(-.1, .9, dot(normalize(p + 1e-4), vec2(-.4, -.9)))); }
        outgoingLight = mix(uAbove * .34, uAbove * 1.35 + vec3(1., .7, .4) * uNight * .12, shine); diffuseColor.a = a * .55 * uFallen;
        #include <opaque_fragment>`); };
  const wetPane = new T.Mesh(pane, wetGlass); wetPane.renderOrder = 210; screenAt.add(wetPane);
  const wipers = PIVOTS.map(x => { const list = [], o = new T.Group(); add(beam(V(0, 0, .02), V(-LONG, .012, .012), .013, .012), DARK, list); add(beam(V(-.06, .004, .012), V(-LONG, .004, .006), .007, .02), DARK, list); o.add(new T.Mesh(own(T.mergeGeometries(list)), inside)); o.position.set(x, .012, 0); screenAt.add(o); return o; });
  function weather(dt, rain) {
    fallen.value = Math.min(1, rain * 1.4); wetPane.visible = rain > .02; const working = rain > .08, before = sweep.value; if (working || before % 1 > .01) { sweep.value = before + dt / (rain > .6 ? 1.35 : 2.2); if (!working && Math.floor(sweep.value) > Math.floor(before)) sweep.value = 0; if (sweep.value > 1000) sweep.value -= 1000; }
    const a = 1.75 * (.5 - .5 * Math.cos(sweep.value * Math.PI * 2)); for (const w of wipers) w.rotation.z = -a;
  }

  const lever = new T.Group(), knob = []; add(new T.CylinderGeometry(.008, .012, .13, 10).translate(0, .065, 0), SATIN, knob); add(new T.SphereGeometry(.027, 16, 12).translate(0, .15, 0), LEATHER, knob);
  lever.add(new T.Mesh(own(T.mergeGeometries(knob)), inside)); lever.position.set(0, .58, .68); group.add(lever);

  /* ---------- Screens ---------- */
  const screen = (w, h, pw, ph) => {
    const c = document.createElement("canvas"); c.width = pw; c.height = ph; const map = own(new T.CanvasTexture(c)); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    return { ink: c.getContext("2d"), map, mesh: new T.Mesh(own(new T.PlaneGeometry(w, h)), own(new T.MeshBasicMaterial({ map, toneMapped: false, fog: false }))) };
  };
  const towards = (o, x, y, z, share = 1) => { const t = new T.Object3D(); t.position.set(x, y, z); t.lookAt(x + (EYE[0] - x) * share, y + (EYE[1] - y) * share, z + EYE[2] - z); o.position.set(x, y, z); o.quaternion.copy(t.quaternion); };
  const dash = screen(.236, .067, 1024, 290); towards(dash.mesh, EYE[0], .989, .94, .6); group.add(dash.mesh);
  const middle = new T.Group(), map = screen(.222, .118, 512, 272), frame = []; add(plate(.24, .136, .014, .014, -.016), DARK, frame); middle.add(new T.Mesh(own(T.mergeGeometries(frame)), inside), map.mesh); map.mesh.position.z = .0015; if (phone) { /* clear of the pedals on the glass */ towards(middle, .108, .998, .9, .25); middle.scale.setScalar(.8); } else towards(middle, .06, .966, .9, .25); group.add(middle);
  dash.mesh.renderOrder = middle.children[0].renderOrder = map.mesh.renderOrder = -1;

  let said = "", shown = "";
  const arrow = (g, x, y, size, kind) => { // 1 is up; left, right and straight on
    g.save(); g.translate(x, y); g.scale(size * (kind === "left" ? -1 : 1), size); g.beginPath();
    if (kind === "left" || kind === "right") { g.moveTo(-.3, .5); g.lineTo(-.3, -.12); g.quadraticCurveTo(-.3, -.3, -.12, -.3); g.lineTo(.2, -.3); } else { g.moveTo(0, .5); g.lineTo(0, -.3); }
    g.lineWidth = .17; g.stroke(); g.beginPath(); if (kind === "left" || kind === "right") { g.moveTo(.14, -.58); g.lineTo(.5, -.3); g.lineTo(.14, -.02); } else { g.moveTo(-.28, -.2); g.lineTo(0, -.56); g.lineTo(.28, -.2); } g.fill(); g.restore();
  };
  function drawDash(car, indicator, blink) {
    const held = car.hand > .5 || car.lock, speed = Math.round(car.kmh), gear = car.shown || car.gear, turns = Math.round(car.rpm / 100), text = [speed, gear, turns, car.on, blink && indicator, held].join(); if (text === said) return; said = text;
    const g = dash.ink; g.fillStyle = "#05070b"; g.fillRect(0, 0, 1024, 290); g.textAlign = "center";
    g.lineCap = "butt"; g.lineWidth = 20; const from = Math.PI * .85, all = Math.PI * 1.3, at = v => from + all * Math.min(1, v / 65);
    g.strokeStyle = "#1c2533"; g.beginPath(); g.arc(190, 158, 112, from, from + all); g.stroke(); g.strokeStyle = "#7c1d1b"; g.beginPath(); g.arc(190, 158, 112, at(55), from + all); g.stroke();
    if (turns) { g.strokeStyle = turns > 55 ? "#ff4b3e" : "#dfe8f5"; g.beginPath(); g.arc(190, 158, 112, from, at(turns)); g.stroke(); }
    g.fillStyle = "#f4f7fb"; g.font = "700 84px Arial"; g.fillText((turns / 10).toFixed(1), 190, 182); g.fillStyle = "#93a5bf"; g.font = "30px Arial"; g.fillText("x1000/min", 190, 262);
    g.fillStyle = "#ffffff"; g.font = "700 218px Arial"; g.fillText(speed, 540, 204); g.fillStyle = "#93a5bf"; g.font = "40px Arial"; g.fillText("km/h", 540, 264);
    g.fillStyle = "#ffa45c"; g.font = "700 170px Arial"; g.fillText(gear, 862, 214);
    for (const [side, x, k] of [["left", 380, -1], ["right", 704, 1]]) { g.fillStyle = blink && indicator === side ? "#3df08b" : "#17202c"; g.beginPath(); g.moveTo(x + k * 32, 46); g.lineTo(x, 14); g.lineTo(x, 32); g.lineTo(x - k * 30, 32); g.lineTo(x - k * 30, 60); g.lineTo(x, 60); g.lineTo(x, 78); g.fill(); }
    if (held) { g.strokeStyle = g.fillStyle = "#ff3b30"; g.lineWidth = 7; g.beginPath(); g.arc(862, 252, 24, 0, 7); g.stroke(); g.font = "700 34px Arial"; g.fillText("P", 862, 264); } // the parking brake
    dash.map.needsUpdate = true;
  }
  // The screen in the middle works as navigation: the next turn, how far it is, and the speed limit
  function drawMap(turn, limit) {
    const metres = turn ? Math.max(0, Math.round(turn.metres / 10) * 10) : 0, text = [turn?.turn, turn?.exit, metres, limit].join(); if (text === shown) return; shown = text;
    const g = map.ink, back = g.createLinearGradient(0, 0, 0, 272); back.addColorStop(0, "#14233c"); back.addColorStop(1, "#0b1526"); g.fillStyle = back; g.fillRect(0, 0, 512, 272);
    g.strokeStyle = g.fillStyle = "#ffffff"; if (turn?.turn === "finish") { for (let i = 0; i < 25; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#10192a"; g.fillRect(66 + i % 5 * 24, 74 + (i / 5 | 0) * 24, 24, 24); } }
    else if (turn?.turn === "round") { // the roundabout from above, with the exit to take
      const out = -Math.PI / 2 + (turn.exit - 2) * -Math.PI / 2, x = 126, y = 132, r = 40; g.lineWidth = 20; g.lineCap = "butt"; g.strokeStyle = "#4c5d7a"; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = "#ffffff"; g.beginPath(); g.moveTo(x, y + 104); g.lineTo(x, y + r); g.stroke(); g.beginPath(); g.arc(x, y, r, Math.PI / 2, out, true); g.stroke();
      const c = Math.cos(out), s = Math.sin(out), p = (f, k) => [x + c * f - s * k, y + s * f + c * k]; g.beginPath(); g.moveTo(...p(r - 8, 0)); g.lineTo(...p(74, 0)); g.stroke(); g.beginPath(); g.moveTo(...p(70, -25)); g.lineTo(...p(70, 25)); g.lineTo(...p(104, 0)); g.fill();
    } else if (turn) arrow(g, 126, 138, 150, turn.turn);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "700 84px Arial"; if (turn) g.fillText(metres + " m", 356, 116);
    g.beginPath(); g.arc(356, 196, 48, 0, 7); g.fill(); g.lineWidth = 11; g.strokeStyle = "#d2232a"; g.beginPath(); g.arc(356, 196, 43, 0, 7); g.stroke(); g.fillStyle = "#111"; g.font = "700 46px Arial"; g.fillText(limit, 356, 213);
    map.map.needsUpdate = true;
  }

  /* ---------- Mirrors: three pieces of one picture to the back ---------- */
  const glass = own(new T.MeshBasicMaterial({ map: mirrorMap, color: 0xe9eef0 }));
  const mirror = (w, h, r, [a, b, low, high]) => {
    const o = new T.Group(), g = own(new T.PlaneGeometry(w, h)), uv = g.attributes.uv, frame = []; for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - (a + (b - a) * uv.getX(i)), low + (high - low) * uv.getY(i));
    add(plate(w + .014, h + .014, .02, r, -.022), DARK, frame); const back = new T.Mesh(own(T.mergeGeometries(frame)), inside), face = new T.Mesh(g, glass), base = uv.array.slice(); o.userData.aim = (x, y) => { for (let i = 0; i < uv.count; i++) uv.setXY(i, base[i * 2] - x * .03, base[i * 2 + 1] + y * .035); uv.needsUpdate = true; }; back.renderOrder = face.renderOrder = -1; o.add(back, face); group.add(o); return o;
  };
  const inner = mirror(.2, .058, .018, VIEWS.middle);
  const sides = { inner, left: mirror(.165, .102, .03, VIEWS.left), right: mirror(.165, .102, .03, VIEWS.right) };
  towards(sides.left, .985, 1.095, 1.04, .35); towards(sides.right, -.985, 1.095, 1.04, .7);

  return {
    group, wheel, lever, aim(name, x, y) { sides[name].userData.aim(x, y); }, drawDash, drawMap, weather,
    // On a narrow screen the mirror comes closer to the middle, so that it stays in view. half: what the eye sees to one side at 1 metre
    fit(half) { towards(inner, EYE[0] - Math.min(.24, .45 * half * .62), 1.36, .8, .3); },
    dispose() { for (const x of trash) x.dispose(); }
  };
}
