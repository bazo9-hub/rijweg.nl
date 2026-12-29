// view.js: the picture. Light, sky, the inside of the car, the mirror and the camera.
import * as T from "../three.js";
import { loadEnvironment, offsetBetween } from "../env/index.js";
import { flatten } from "./parts.js";
import { makeStreet } from "./street.js";
import { makeOthers } from "./others.js";
import { makeEffects } from "./effects.js";
import { makeTrack } from "../engine/track.js";

const ASSETS = new URL("../assets/", import.meta.url);
const SUN = new T.Vector3(-.62, .62, .48).normalize(); // a warm afternoon, from the south-west over the river
export const LEVELS = ["low", "medium", "high"];
const LOOK = { low: { ratio: 1, shadow: 0, effects: false }, medium: { ratio: 1.25, shadow: 1024, effects: false }, high: { ratio: 1.75, shadow: 2048, effects: true } };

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
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: quality !== "high", powerPreference: "high-performance" });
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .82;
  renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(62, 1, .06, 900);
  const small = quality === "low";

  const load = Promise.all([
    new T.HDRLoader().loadAsync(new URL("tex/sky.hdr", ASSETS).href),
    new T.TextureLoader().loadAsync(new URL(`tex/${small ? "low/" : ""}sky.webp`, ASSETS).href),
    loadEnvironment({ T, renderer, quality, progress: s => progress(.1 + s * .5) })
  ]);
  const [hdr, sky, environment] = await load;
  hdr.mapping = sky.mapping = T.EquirectangularReflectionMapping; sky.colorSpace = T.SRGBColorSpace;
  const maker = new T.PMREMGenerator(renderer), light = maker.fromEquirectangular(hdr); hdr.dispose(); maker.dispose();
  scene.environment = light.texture; scene.environmentIntensity = .62; scene.background = sky; scene.backgroundIntensity = 1.15;
  scene.fog = new T.FogExp2(0xc9cfd2, .0016);
  // The picture may have another zero point than the roads
  const move = offsetBetween(environment.origin, roads.ORIGIN);
  environment.group.position.set(move.x, 0, -move.y); scene.add(environment.group);
  const surfaceAt = (x, y) => environment.surfaceAt(x - move.x, y - move.y);

  const sun = new T.DirectionalLight(0xffe0b0, 3.6);
  scene.add(sun, sun.target, new T.HemisphereLight(0xcfe0f2, 0x7a6a58, .35));
  sun.castShadow = true; sun.shadow.bias = -.0004; sun.shadow.normalBias = .05;
  Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 10, far: 330 });

  const street = await makeStreet(T, roads, ASSETS, quality); scene.add(street.group); progress(.75);

  /* ---------- The car around you ---------- */
  const models = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder), own = (await models.loadAsync(new URL("mod/car.glb", ASSETS).href)).scene; progress(.92);
  const body = new T.Group(), cabin = new T.Group(); body.add(own, cabin); scene.add(body);
  const wheels = [], find = {};
  const dash = document.createElement("canvas"); dash.width = 1024; dash.height = 256; const ink = dash.getContext("2d"), dashMap = new T.CanvasTexture(dash); dashMap.colorSpace = T.SRGBColorSpace; dashMap.flipY = false;
  own.traverse(o => {
    find[o.name] = o;
    if (/^Wheel(Front|Rear)[LR]$/.test(o.name)) wheels.push(o);
    if (!o.isMesh) return;
    o.receiveShadow = !small; o.castShadow = /^Body(Hood|Pillars|Rear|Roof|Door.Color1)/.test(o.name) && !/Window|Glass/.test(o.name);
    if (o.material.name === "Glass") o.visible = false; // clear glass costs a lot and adds nothing from the inside
    if (o.material.name === "Dashboard") o.material = new T.MeshStandardMaterial({ color: 0x050608, emissive: 0xffffff, emissiveMap: dashMap, emissiveIntensity: 1.1, roughness: 1, envMapIntensity: .1 });
    if (/^Paint 1/.test(o.material.name)) { o.material.color?.setRGB(.012, .06, .3); o.material.roughness = Math.max(.5, o.material.roughness); o.material.envMapIntensity = .6; }
    if (/^Interior 3/.test(o.material.name)) { o.material.color?.setRGB(.2, .062, .01); }
  });
  const column = find.InteriorSteeringCylinder, columnAt = column?.quaternion.clone(), spin = new T.Quaternion(), axis = new T.Vector3(0, 1, 0);
  // Added to the model: a gear lever and a clutch pedal, because this car has neither
  const dark = new T.MeshStandardMaterial({ color: 0x14161a, roughness: .5 }), silver = new T.MeshStandardMaterial({ color: 0xaab0b6, roughness: .3, metalness: .8 });
  const lever = new T.Group(); lever.add(new T.Mesh(new T.CylinderGeometry(.009, .012, .2, 10).translate(0, .1, 0), silver), new T.Mesh(new T.SphereGeometry(.027, 18, 12).translate(0, .215, 0), dark)); lever.position.set(-.3, .42, .92); cabin.add(lever);
  const clutch = new T.Group(); clutch.add(new T.Mesh(new T.BoxGeometry(.055, .075, .014), dark), new T.Mesh(new T.BoxGeometry(.014, .2, .014).translate(0, .11, .03), silver)); clutch.position.set(.19, .26, 1.5); cabin.add(clutch);
  const pedalAt = {}; for (const [k, n] of [["gas", "InteriorPedalAccel"], ["brake", "InteriorPedalBrake"]]) if (find[n]) pedalAt[k] = [find[n], find[n].rotation.x];

  { // The parts that never move become one object per material
    const moving = new Set([column, ...wheels, ...Object.values(pedalAt).map(p => p[0])]), still = [new T.Group(), new T.Group()], fixed = [];
    own.updateMatrixWorld(true);
    own.traverse(o => { if (!o.isMesh || o.material.name === "Dashboard") return; for (let up = o; up; up = up.parent) if (moving.has(up)) return; fixed.push(o); });
    for (const o of fixed) { if (o.visible) still[o.castShadow ? 1 : 0].attach(o); else o.removeFromParent(); }
    still.forEach((g, cast) => { for (const p of flatten(T, g)) { const m = new T.Mesh(p.geometry, p.material); m.castShadow = !!cast; m.receiveShadow = !small; own.add(m); } });
  }

  /* ---------- Mirror ---------- */
  const seen = new T.WebGLRenderTarget(small ? 320 : 640, small ? 96 : 192, { type: T.HalfFloatType, samples: small ? 0 : 2 }), backward = new T.PerspectiveCamera(26, 640 / 192, .3, 160);
  seen.texture.repeat.x = -1; seen.texture.offset.x = 1; seen.texture.wrapS = T.RepeatWrapping;
  // Without effects the mirror is drawn in a corner of the screen and copied, so that it needs no shaders of its own
  let copy = null; const glassMap = new T.MeshBasicMaterial({ map: seen.texture }), screenCopy = { value: 0 };
  glassMap.onBeforeCompile = s => { // the copy has screen colours, which have to go back to light first
    s.uniforms.screenCopy = screenCopy;
    s.fragmentShader = "uniform float screenCopy;\n" + s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, pow(diffuseColor.rgb, vec3(2.2)), screenCopy);");
  };
  const mirror = new T.Group(); mirror.add(new T.Mesh(new T.BoxGeometry(.226, .074, .012).translate(0, 0, .008), dark), new T.Mesh(new T.PlaneGeometry(.214, .064).rotateY(Math.PI), glassMap));
  cabin.add(mirror);
  const eye = new T.Object3D(); eye.position.set(0, 1.0, .42); body.add(eye); eye.rotation.y = Math.PI; eye.add(camera);

  let others = null, effects = null, level = quality, frame = 0, pitch = 0, roll = 0, look = 0, dashText = "";
  function setLevel(name) {
    level = name; const l = LOOK[name];
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, l.ratio)); renderer.shadowMap.enabled = l.shadow > 0; sun.castShadow = l.shadow > 0;
    if (l.shadow && sun.shadow.mapSize.x !== l.shadow) { sun.shadow.mapSize.set(l.shadow, l.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
    if (l.effects && !effects) effects = makeEffects(T, renderer, scene, camera);
    if (!l.effects && effects) { effects.dispose(); effects = null; }
    environment.setQuality(name); resize();
  }
  function resize() {
    const w = canvas.clientWidth || 640, h = canvas.clientHeight || 360;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w > h ? 60 : 76; camera.updateProjectionMatrix(); effects?.resize();
    copy?.dispose(); copy = null;
    if (effects) { glassMap.map = seen.texture; glassMap.toneMapped = true; screenCopy.value = 0; }
    else {
      const cw = Math.min(384, canvas.width), ch = Math.round(cw * .3);
      copy = new T.FramebufferTexture(cw, ch); copy.minFilter = copy.magFilter = T.LinearFilter; copy.wrapS = T.RepeatWrapping; copy.repeat.x = -1; copy.offset.x = 1;
      glassMap.map = copy; glassMap.toneMapped = false; screenCopy.value = 1;
    }
    // the mirror stays in view on narrow screens
    const half = Math.tan(camera.fov * Math.PI / 360) * .52, side = Math.min(.2, half * camera.aspect * .5);
    mirror.position.set(-side, 1.0 + half * (w > h ? .62 : .42), .94); mirror.rotation.y = -side * .8; mirror.scale.setScalar(w > h ? 1 : .8);
  }
  function drawMirror() {
    if (!copy) { renderer.setRenderTarget(seen); renderer.render(scene, backward); renderer.setRenderTarget(null); return; }
    const k = renderer.getPixelRatio(), { width, height } = copy.image;
    renderer.setViewport(0, 0, width / k, height / k); renderer.setScissor(0, 0, width / k, height / k); renderer.setScissorTest(true);
    renderer.render(scene, backward); renderer.copyFramebufferToTexture(copy);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, canvas.width / k, canvas.height / k);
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
    scene.traverse(o => { if (!o.visible && !(o.isMesh && o.material.name === "Glass")) { hidden.push(o); o.visible = true; } if (o.isMesh && o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
    if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
    // First all shaders, side by side and without blocking the page
    if (effects) renderer.setRenderTarget(seen);
    const ready = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); await ready;
    drawMirror();
    if (effects) effects.render(); else renderer.render(scene, camera);
    for (const o of hidden) o.visible = false; for (const o of culled) o.frustumCulled = true;
  }

  setLevel(quality);
  return {
    T, scene, camera, renderer, environment, street, surfaceAt, obstacles: [...environment.obstacles.map(o => ({ ...o, x: o.x + move.x, y: o.y + move.y })), ...street.obstacles],
    get level() { return level; }, setLevel, resize,
    async addOthers(ride) { others = await makeOthers(T, ASSETS, street, ride, roads, makeTrack, quality); scene.add(others.group); await warm(); progress(1); },
    swapRide(ride) { others && scene.remove(others.group); others?.dispose(); return this.addOthers(ride); },
    draw(dt, car, input, ride) {
      frame++;
      pitch += (Math.max(-1, Math.min(1, -car.accel / 9)) * .022 - pitch) * Math.min(1, dt * 7); roll += (Math.max(-1, Math.min(1, car.yaw * car.v / 8)) * .025 - roll) * Math.min(1, dt * 6);
      const shake = car.on && !car.v ? Math.sin(frame * 1.7) * .0004 * Math.max(0, 1.4 - car.rpm / 1400) : 0;
      body.position.set(car.x, shake + Math.sin(car.distance * 1.9) * .0016 * Math.min(1, car.v / 5), -car.y); body.rotation.set(0, car.heading + Math.PI / 2, 0); body.rotateX(-pitch); body.rotateZ(roll);
      if (column) column.quaternion.copy(columnAt).multiply(spin.setFromAxisAngle(axis, car.steer * 5.2));
      for (const w of wheels) { const front = /Front/.test(w.name); w.rotation.set(car.distance / .38 * Math.sign(car.v || 1), 0, front ? -car.steer : 0, "ZXY"); }
      const g = { R: [.5, -1], 1: [-1, 1], 2: [-1, -1], 3: [0, 1], 4: [0, -1], 5: [1, 1], N: [0, 0] }[car.gear]; lever.rotation.x += (g[1] * .24 - lever.rotation.x) * Math.min(1, dt * 14); lever.rotation.z += (g[0] * .2 - lever.rotation.z) * Math.min(1, dt * 14);
      clutch.rotation.x = input.clutch * .5; clutch.position.z = 1.5 + input.clutch * .05; for (const k in pedalAt) pedalAt[k][0].rotation.x = pedalAt[k][1] - input[k] * .3;
      look += ((input.look || 0) * 1.25 - look) * Math.min(1, dt * 8); camera.rotation.set(.012, -look - car.steer * .18 * Math.min(1, car.v / 3), 0, "YXZ");
      drawDash(car, ride.limit);
      environment.update(dt, car.x - move.x, car.y - move.y); street.update(dt, ride.lights, car.x, car.y); others?.update(dt, car.x, car.y);
      sun.target.position.set(car.x + Math.cos(car.heading) * 26, 0, -car.y - Math.sin(car.heading) * 26); sun.position.copy(sun.target.position).addScaledVector(SUN, 170);
      if (renderer.shadowMap.enabled && (level === "high" || frame % 2)) renderer.shadowMap.needsUpdate = true;
      if (frame % (small ? 4 : 2) === 0) {
        backward.position.set(0, 1.12, -2.3).applyMatrix4(body.matrixWorld); backward.rotation.set(0, body.rotation.y, 0, "YXZ"); backward.rotation.y = car.heading + Math.PI / 2; backward.rotateX(-.05);
        mirror.visible = false; drawMirror(); mirror.visible = true;
      }
      if (effects) effects.render(); else renderer.render(scene, camera);
    },
    dispose() { others?.dispose(); street.dispose(); environment.dispose(); effects?.dispose(); seen.dispose(); copy?.dispose(); light.dispose(); sky.dispose(); dashMap.dispose(); own.traverse(o => { o.geometry?.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); }
  };
}
