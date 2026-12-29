// view.js: the picture. Light, sky, the inside of the car, the mirror and the camera.
import * as T from "../three.js";
import { loadEnvironment, offsetBetween } from "../env/index.js";
import { flatten } from "./parts.js";
import { makeMaterials, makeHaze, skyLight } from "./materials.js";
import { makeStreet } from "./street.js";
import { makeOthers } from "./others.js";
import { makeTrack } from "../engine/track.js";

const ASSETS = new URL("../assets/", import.meta.url);
const SUN = new T.Vector3(-.62, .62, .48).normalize(); // a clear afternoon, from the south-west over the river
export const LEVELS = ["low", "medium", "high"];
// ratio: most pixels per screen point, on a computer and on a phone. mirror: once every so many pictures.
const LOOK = { low: { ratio: [1, 1.25], shadow: 0, mirror: 5 }, medium: { ratio: [1.25, 1.75], shadow: 1536, mirror: 4 }, high: { ratio: [2, 2.5], shadow: 2560, mirror: 2 } };
const PHONE = matchMedia("(pointer: coarse)").matches;
const FLOOR = PHONE ? 1.1 : 1; // the automatic mode never makes the picture coarser than this

// A first guess. While driving, main.js goes lower when the pictures come too slowly.
export function guessQuality() {
  const phone = matchMedia("(pointer: coarse)").matches, few = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 8) <= 4;
  let card = "";
  try { const g = document.createElement("canvas").getContext("webgl2"), info = g.getExtension("WEBGL_debug_renderer_info"); card = info ? g.getParameter(info.UNMASKED_RENDERER_WEBGL) : ""; g.getExtension("WEBGL_lose_context")?.loseContext(); } catch {}
  if (/swiftshader|basic render|llvmpipe/i.test(card)) return "low";
  if (phone) return few ? "low" : "medium";
  return few || /intel.*(hd|uhd)/i.test(card) ? "medium" : "high";
}

export async function createView({ canvas, quality, roads, progress }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, stencil: false, powerPreference: "high-performance" });
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1; // natural colours: bright things become white, not neon
  renderer.debug.checkShaderErrors = false; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(60, 1, .14, 1400), small = quality === "low", clearHaze = makeHaze(T, SUN, small);

  const models = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder), model = name => models.loadAsync(new URL(`mod/${name}.glb`, ASSETS).href);
  const [sky, materials, kitFile, carFile] = await Promise.all([new T.TextureLoader().loadAsync(new URL(`tex/${small ? "low/" : ""}sky.webp`, ASSETS).href), makeMaterials(T, ASSETS, quality, renderer, SUN), model("kit"), model("car")]); progress(.3);
  const kit = {}; for (const o of [...kitFile.scene.children]) kit[o.name] = flatten(T, o)[0].geometry;
  const environment = await loadEnvironment({ T, renderer, materials, kit, sun: SUN, quality, progress: s => progress(.3 + s * .35) });

  sky.mapping = T.EquirectangularReflectionMapping; sky.colorSpace = T.SRGBColorSpace; sky.generateMipmaps = false; sky.minFilter = T.LinearFilter;
  const maker = new T.PMREMGenerator(renderer), light = maker.fromEquirectangular(sky); maker.dispose();
  scene.environment = light.texture; scene.environmentIntensity = 1.05;
  const haze = new T.Color(.62, .7, .78); scene.fog = new T.FogExp2(haze, .0015);
  // The sky is drawn last, only where nothing else is. Near the horizon it goes over into the haze.
  const dome = new T.Mesh(new T.SphereGeometry(1200, 32, 20), new T.MeshBasicMaterial({ side: T.DoubleSide, depthWrite: false, fog: false }));
  dome.material.onBeforeCompile = s => {
    s.uniforms.skyMap = { value: sky }; s.uniforms.haze = { value: haze };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWay;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWay = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D skyMap; uniform vec3 haze; varying vec3 vWay;").replace("#include <map_fragment>", `
      vec3 way = normalize(vWay); float glow = max(0., dot(way, vec3(${SUN.toArray().map(v => v.toFixed(4)).join(", ")})));
      vec3 air = haze * mix(vec3(.93, .98, 1.06), vec3(1.16, 1.06, .9), glow * glow * glow);
      diffuseColor.rgb = mix(texture2D(skyMap, vec2(atan(way.z, way.x) * .15915494 + .5, asin(clamp(way.y, -1., 1.)) * .31830989 + .5)).rgb * 1.25, air, exp(-max(0., way.y) * 7.) * .85);`);
  };
  dome.renderOrder = 100; dome.frustumCulled = false; scene.add(dome);
  // The picture may have another zero point than the roads
  const move = offsetBetween(environment.origin, roads.ORIGIN);
  environment.group.position.set(move.x, 0, -move.y); scene.add(environment.group);
  const surfaceAt = (x, y) => environment.surfaceAt(x - move.x, y - move.y);

  const sun = new T.DirectionalLight(0xffeed6, 3.3), REACH = 58;
  scene.add(sun, sun.target); sun.castShadow = true; sun.shadow.bias = -.0005; sun.shadow.normalBias = .16; sun.shadow.radius = 1.6;
  Object.assign(sun.shadow.camera, { left: -REACH, right: REACH, top: REACH, bottom: -REACH, near: 10, far: 330 });

  const street = await makeStreet(T, roads, ASSETS, quality, materials.plain); scene.add(street.group); progress(.8);

  /* ---------- The car around you ---------- */
  const own = carFile.scene;
  const body = new T.Group(), cabin = new T.Group(); body.add(own, cabin); scene.add(body);
  const find = {};
  const dash = document.createElement("canvas"); dash.width = 1024; dash.height = 256; const ink = dash.getContext("2d"), dashMap = new T.CanvasTexture(dash); dashMap.colorSpace = T.SRGBColorSpace; dashMap.flipY = false;
  // The dark inside of the car fills a third of the screen. Without gloss it looks nearly the same and costs half.
  const matted = new Map(), matte = m => { if (!matted.has(m)) { const n = new T.MeshLambertMaterial({ color: m.color, map: m.map, normalMap: m.normalMap, side: m.side }); if (m.normalMap) n.normalScale.copy(m.normalScale); n.name = m.name; matted.set(m, n); } return matted.get(m); };
  // Under the roof there is less light: the sun only comes in through the windscreen, on the top of the dashboard
  const roofed = new Set(), roof = m => {
    if (roofed.has(m)) return; roofed.add(m);
    m.onBeforeCompile = s => {
      skyLight(s);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vInside;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvInside = (modelMatrix * vec4(position, 1.)).xyz - cameraPosition;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vInside;").replace("#include <aomap_fragment>", `#include <aomap_fragment>
        { float open = smoothstep(-.42, -.2, vInside.y) * smoothstep(.45, .75, length(vInside.xz)); reflectedLight.directDiffuse *= .1 + .75 * open; reflectedLight.directSpecular *= .05 + .4 * open; reflectedLight.indirectDiffuse *= 1.25 + .2 * open; reflectedLight.indirectSpecular *= .55 + .35 * open; }`);
    };
  };
  own.traverse(o => { if (o.isMesh && o.material.isMeshPhysicalMaterial) { const m = new T.MeshStandardMaterial(); T.MeshStandardMaterial.prototype.copy.call(m, o.material); o.material = m; } }); // no second layer of lacquer: too heavy
  own.traverse(o => {
    find[o.name] = o;
    if (!o.isMesh) return;
    o.receiveShadow = !small; o.castShadow = false;
    if (o.material.name === "Dashboard") o.material = new T.MeshStandardMaterial({ name: "Dashboard", color: 0x050608, emissive: 0xffffff, emissiveMap: dashMap, emissiveIntensity: 1.1, roughness: 1, envMapIntensity: .1 });
    if (/^Paint 1/.test(o.material.name)) { o.material.color?.setRGB(.012, .035, .11); o.material.roughness = Math.max(.42, o.material.roughness); }
    else if (o.material.name !== "Dashboard") {
      if (quality !== "high" && o.material.name !== "Mirror") o.material = matte(o.material);
      roof(o.material);
    }
    if (/^Interior 3/.test(o.material.name)) { o.material.color?.setRGB(.052, .05, .048); }
  });
  const column = find.InteriorSteeringCylinder, columnAt = column?.quaternion.clone(), spin = new T.Quaternion(), axis = new T.Vector3(0, 1, 0);
  // Added to the model: a gear lever, because this car has none
  const dark = new T.MeshStandardMaterial({ color: 0x14161a, roughness: .5 }), silver = new T.MeshStandardMaterial({ color: 0xaab0b6, roughness: .3, metalness: .8 });
  const lever = new T.Group(); lever.add(new T.Mesh(new T.CylinderGeometry(.009, .012, .2, 10).translate(0, .1, 0), silver), new T.Mesh(new T.SphereGeometry(.027, 18, 12).translate(0, .215, 0), dark)); lever.position.set(-.3, .42, .92); cabin.add(lever);

  { // The parts that never move become one object per material
    const moving = new Set([column]), still = [new T.Group(), new T.Group()], fixed = [];
    own.updateMatrixWorld(true);
    own.traverse(o => { if (!o.isMesh || o.material.name === "Dashboard") return; for (let up = o; up; up = up.parent) if (moving.has(up)) return; fixed.push(o); });
    for (const o of fixed) { let seen = true; for (let up = o; up; up = up.parent) seen &&= up.visible; if (seen) still[o.castShadow ? 1 : 0].attach(o); else o.removeFromParent(); }
    still.forEach((g, cast) => { for (const p of flatten(T, g)) { const m = new T.Mesh(p.geometry, p.material); m.receiveShadow = !small; m.renderOrder = -1; own.add(m); } });
  }

  /* ---------- Mirror ---------- */
  const seen = new T.WebGLRenderTarget(small ? 256 : 448, small ? 77 : 134, { colorSpace: T.SRGBColorSpace, samples: small ? 0 : 4 }), backward = new T.PerspectiveCamera(26, 640 / 192, .3, 1400);
  seen.texture.repeat.x = -1; seen.texture.offset.x = 1; seen.texture.wrapS = T.RepeatWrapping;
  const glassMap = new T.MeshBasicMaterial({ map: seen.texture });
  const mirror = new T.Group(); mirror.add(new T.Mesh(new T.BoxGeometry(.226, .074, .012).translate(0, 0, .008), dark), new T.Mesh(new T.PlaneGeometry(.214, .064).rotateY(Math.PI), glassMap));
  cabin.add(mirror);
  const eye = new T.Object3D(); eye.position.set(0, 1.0, .42); body.add(eye); eye.rotation.y = Math.PI; eye.add(camera); camera.layers.enable(1); // layer 1: small things that the mirror does not need

  let others = null, level = quality, frame = 0, pitch = 0, roll = 0, look = 0, dashText = "", ratio = 1, shadowX = 1e9, shadowY = 0;
  const most = () => Math.min(devicePixelRatio || 1, LOOK[level].ratio[PHONE ? 1 : 0]);
  function useLevel() { const { shadow } = LOOK[level]; renderer.shadowMap.enabled = sun.castShadow = shadow > 0; if (shadow && sun.shadow.mapSize.x !== shadow) { sun.shadow.mapSize.set(shadow, shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; } shadowX = 1e9; ratio = most(); renderer.setPixelRatio(ratio); resize(); }
  // Another quality by hand. New shaders are made side by side, so the picture does not freeze.
  async function setLevel(name) {
    if (name === level) return; level = name; await materials.setRelief(name !== "low"); useLevel();
    scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); environment.setQuality(name); await warm();
  }
  // One small step to fewer pixels, for the automatic mode. Costs nothing, needs no new shaders. False when it is low enough.
  function fewer() { if (ratio <= Math.min(FLOOR, most())) return false; ratio = Math.max(Math.min(FLOOR, most()), ratio * .88); renderer.setPixelRatio(ratio); return true; }
  function resize() {
    const w = canvas.clientWidth || 640, h = canvas.clientHeight || 360;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w > h ? Math.min(60, 60 * Math.sqrt(1.95 / Math.max(1.95, w / h))) : 76; camera.updateProjectionMatrix();
    // the mirror stays in view on narrow screens
    const half = Math.tan(camera.fov * Math.PI / 360) * .52, side = Math.min(.2, half * camera.aspect * .5);
    mirror.position.set(-side, 1.0 + half * (w > h ? .62 : .42), .94); mirror.rotation.y = -side * .8; mirror.scale.setScalar(w > h ? 1 : .8);
  }
  function drawMirror() { body.visible = false; renderer.setRenderTarget(seen); renderer.render(scene, backward); renderer.setRenderTarget(null); body.visible = true; }
  // Houses, trees and parked cars do not move, so their shadows are drawn once every few metres and not for every picture
  function moveShadow(car) {
    const x = car.x + Math.cos(car.heading) * 26, y = car.y + Math.sin(car.heading) * 26; if (Math.hypot(x - shadowX, y - shadowY) < 7) return;
    shadowX = x; shadowY = y; const step = REACH * 2 / sun.shadow.mapSize.x * 8;
    sun.target.position.set(Math.round(x / step) * step, 0, -Math.round(y / step) * step); sun.position.copy(sun.target.position).addScaledVector(SUN, 170); sun.target.updateMatrixWorld();
    if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
  }
  function drawDash(car, limit) {
    const text = [Math.round(car.kmh), car.gear, Math.round(car.rpm / 60), car.on].join(); if (text === dashText) return; dashText = text;
    ink.fillStyle = "#04060a"; ink.fillRect(0, 0, 1024, 256); ink.textAlign = "center"; ink.fillStyle = "#f4f7fb"; ink.font = "700 150px Arial"; ink.fillText(Math.round(car.kmh), 600, 170); ink.font = "30px Arial"; ink.fillStyle = "#9db4d6"; ink.fillText("km/h", 600, 218);
    ink.fillStyle = "#ff9443"; ink.font = "700 120px Arial"; ink.fillText(car.gear, 850, 160);
    for (let i = 0; i < 26; i++) { ink.fillStyle = i * 250 < car.rpm ? i > 21 ? "#ff3b30" : i > 11 ? "#ff9443" : "#7db1ff" : "#1b2636"; ink.fillRect(110 + i * 12, 170 - i * 3.6, 8, 40 + i * 3.6); }
    ink.fillStyle = "#9db4d6"; ink.font = "26px Arial"; ink.fillText("rpm x 1000", 250, 246); dashMap.needsUpdate = true;
  }

  // Draws everything once while loading, also what is out of view. Otherwise the picture stops when a new car or street appears.
  async function warm() {
    const hidden = [], culled = [];
    scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
    if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
    // First all shaders, side by side and without blocking the page: for the screen and for the mirror
    const ready = [renderer.compileAsync(scene, camera)]; body.removeFromParent(); renderer.setRenderTarget(seen); ready.push(renderer.compileAsync(scene, backward)); renderer.setRenderTarget(null); scene.add(body); await Promise.all(ready);
    drawMirror(); renderer.render(scene, camera);
    for (const o of hidden) o.visible = false; for (const o of culled) o.frustumCulled = true;
  }

  useLevel();
  return {
    T, scene, camera, renderer, environment, street, surfaceAt, obstacles: [...environment.obstacles.map(o => ({ ...o, x: o.x + move.x, y: o.y + move.y })), ...street.obstacles],
    get level() { return level; }, get ratio() { return ratio; }, setLevel, fewer, resize,
    async addOthers(ride) {
      others = await makeOthers(T, { assets: ASSETS, ride, roads, makeTrack, quality, kit, materials }); scene.add(others.group);
      const { at: [x, y], heading } = roads.ROUTE.start; environment.update(0, x - move.x, y - move.y); moveShadow({ x, y, heading: heading * Math.PI / 180 }); street.update(0, ride.lights, x, y); others.update(0, x, y);
      scene.updateMatrixWorld(true); for (const o of [environment.group, street.group]) o.updateMatrixWorld = () => {}; scene.matrixWorldAutoUpdate = false;
      await warm(); progress(1);
    },
    swapRide(ride) { others && scene.remove(others.group); others?.dispose(); return this.addOthers(ride); },
    draw(dt, car, input, ride) {
      frame++;
      pitch += (Math.max(-1, Math.min(1, -car.accel / 9)) * .022 - pitch) * Math.min(1, dt * 7); roll += (Math.max(-1, Math.min(1, car.yaw * car.v / 8)) * .025 - roll) * Math.min(1, dt * 6);
      const shake = car.on && !car.v ? Math.sin(frame * 1.7) * .0004 * Math.max(0, 1.4 - car.rpm / 1400) : 0;
      body.position.set(car.x, shake + Math.sin(car.distance * 1.9) * .0016 * Math.min(1, car.v / 5), -car.y); body.rotation.set(0, car.heading + Math.PI / 2, 0); body.rotateX(-pitch); body.rotateZ(roll);
      if (column) column.quaternion.copy(columnAt).multiply(spin.setFromAxisAngle(axis, car.steer * 5.2));
      const g = { R: [.5, -1], 1: [-1, 1], 2: [-1, -1], 3: [0, 1], 4: [0, -1], 5: [1, 1], N: [0, 0] }[car.gear]; lever.rotation.x += (g[1] * .24 - lever.rotation.x) * Math.min(1, dt * 14); lever.rotation.z += (g[0] * .2 - lever.rotation.z) * Math.min(1, dt * 14);
      look += ((input.look || 0) * 1.25 - look) * Math.min(1, dt * 8); camera.rotation.set(.012, -look - car.steer * .18 * Math.min(1, car.v / 3), 0, "YXZ");
      drawDash(car, ride.limit);
      environment.update(dt, car.x - move.x, car.y - move.y, car.heading); street.update(dt, ride.lights, car.x, car.y); others?.update(dt, car.x, car.y);
      // All places are worked out once per picture. Streets and houses never move.
      scene.updateMatrixWorld(); moveShadow(car); camera.getWorldPosition(dome.position);
      if (frame % LOOK[level].mirror === 0) {
        backward.position.set(0, 1.12, -2.3).applyMatrix4(body.matrixWorld); backward.rotation.set(0, car.heading + Math.PI / 2, 0, "YXZ"); backward.rotateX(-.05); drawMirror();
      }
      renderer.render(scene, camera);
    },
    dispose() { others?.dispose(); street.dispose(); environment.dispose(); materials.dispose(); clearHaze(); seen.dispose(); light.dispose(); sky.dispose(); dashMap.dispose(); own.traverse(o => { o.geometry?.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); }
  };
}
