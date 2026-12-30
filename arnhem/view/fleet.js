// fleet.js: all cars in the street. Every kind of car is one object with many copies, each with its own paint.
// Also the soft dark spot on the road under everything that moves.
const KINDS = ["hatch", "estate", "hatch", "pickup", "estate", "hatch"];
// Colours as you see them in a Dutch street: mostly grey, black, white and blue
const PAINT = [[.30, .31, .32], [.018, .02, .023], [.075, .08, .086], [.56, .57, .56], [.022, .045, .1], [.17, .175, .18], [.17, .018, .016], [.05, .075, .085], [.02, .022, .03], [.24, .22, .185]];

import { AIR } from "./air.js";
export function makeFleet(T, { kit, material, places, moving, shadows }) {
  const group = new T.Group(), one = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), at = new T.Vector3(), size = new T.Vector3(1, 1, 1), none = new T.Matrix4().makeScale(0, 0, 0);
  const paint = i => new T.Color(...PAINT[i % PAINT.length]), all = [];
  const matrix = (x, y, heading, z = 0) => one.compose(at.set(x, z, -y), turn.setFromAxisAngle(up, heading + Math.PI / 2), size.set(1, 1, 1));
  const make = (count, cast, first, alive) => { // gives back put(i, matrix)
    const lists = {}, slot = [];
    for (let i = 0; i < count; i++) { const kind = KINDS[(i + first) % KINDS.length]; (lists[kind] ||= []).push(i); slot[i] = [kind, lists[kind].length - 1]; }
    const meshes = Object.fromEntries(Object.entries(lists).map(([kind, list]) => {
      const shape = alive ? kit[kind].clone() : kit[kind], m = new T.InstancedMesh(shape, material, list.length); if (alive) { m.signal = new m.instanceMatrix.constructor(new Float32Array(list.length * 4), 4); shape.setAttribute("signal", m.signal); } list.forEach((i, k) => { m.setMatrixAt(k, none); m.setColorAt(k, paint(i * 3 + first)); });
      m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = cast; group.add(m); all.push(m); return [kind, m];
    }));
    return { meshes, put(i, value) { const [kind, k] = slot[i]; meshes[kind].setMatrixAt(k, value || none); meshes[kind].instanceMatrix.needsUpdate = true; }, lights(i, ...v) { const [kind, k] = slot[i], a = meshes[kind].signal; a.array.set(v, k * 4); a.needsUpdate = true; } };
  };
  const still = make(places.length, shadows, 0); places.forEach(([x, y, heading], i) => still.put(i, matrix(x, y, heading))); for (const m of Object.values(still.meshes)) m.computeBoundingSphere();
  const driving = make(moving, false, 4, true);

  const spot = document.createElement("canvas"); spot.width = 64; spot.height = 128; const g = spot.getContext("2d"), data = g.createImageData(64, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const soft = (v, n) => Math.min(1, (1 - Math.abs(v / n * 2 - 1)) * 3.4), a = soft(x + .5, 64) * soft(y + .5, 128); data.data[(y * 64 + x) * 4 + 3] = 190 * a * a * (3 - 2 * a); }
  g.putImageData(data, 0, 0); const map = new T.CanvasTexture(spot), dark = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  const flat = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), spots = new T.InstancedMesh(flat, dark, places.length + 40); spots.frustumCulled = false; spots.renderOrder = 3; spots.count = places.length; group.add(spots);
  const ground = (k, x, y, heading, w, l, z) => spots.setMatrixAt(k, one.compose(at.set(x, z, -y), turn.setFromAxisAngle(up, heading + Math.PI / 2), size.set(w, 1, l)));
  places.forEach(([x, y, heading], i) => ground(i, x, y, heading, 2.25, 4.9, .045));

  // The light of their headlamps on the road, only in the dark and in the rain
  const lit = document.createElement("canvas"); lit.width = 64; lit.height = 128; { const g = lit.getContext("2d"), f = g.createRadialGradient(32, 92, 2, 32, 92, 34); f.addColorStop(0, "rgba(255,240,214,.85)"); f.addColorStop(.5, "rgba(255,236,205,.3)"); f.addColorStop(1, "rgba(255,236,205,0)"); g.setTransform(1, 0, 0, 1.5, 0, -46); g.fillStyle = f; g.fillRect(0, 0, 64, 128); }
  const litMap = new T.CanvasTexture(lit), beam = new T.MeshBasicMaterial({ map: litMap, transparent: true, depthWrite: false, blending: 2, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -7 }), beams = new T.InstancedMesh(flat, beam, Math.max(1, moving)); beams.frustumCulled = false; beams.renderOrder = 4; beams.count = 0; group.add(beams); let clock = 0;

  return {
    group,
    begin(dt = 0) { clock += dt; beams.count = 0; spots.count = places.length; },
    shade(x, y, heading, w, l, z = .045) { if (spots.count < spots.instanceMatrix.count) ground(spots.count++, x, y, heading, w, l, z); },
    car(i, a) { if (!a) return driving.put(i, null); driving.put(i, matrix(a.x, a.y, a.heading)); const on = (clock + i * .13) % .74 < .38, lamps = AIR.uBeamOn.value; driving.lights(i, (a.brakes ?? a.v < a.speed - .5) ? 1 : 0, on && a.blink < 0 ? 1 : 0, on && a.blink > 0 ? 1 : 0, lamps > .01 ? 1 : 0);
      if (lamps > .01) beams.setMatrixAt(beams.count++, one.compose(at.set(a.x + Math.cos(a.heading) * 5.6, .06, -(a.y + Math.sin(a.heading) * 5.6)), turn.setFromAxisAngle(up, a.heading + Math.PI / 2), size.set(4, 1, 9))); this.shade(a.x, a.y, a.heading, 2.25, 4.9); },
    end() { spots.instanceMatrix.needsUpdate = true; beams.visible = beams.count > 0; beams.instanceMatrix.needsUpdate = true; beam.opacity = Math.min(1, AIR.uBeamOn.value); },
    dispose() { for (const m of [...all, spots, beams]) { m.dispose(); if (m.signal) m.geometry.dispose(); } litMap.dispose(); beam.dispose(); map.dispose(); dark.dispose(); flat.dispose(); }
  };
}
