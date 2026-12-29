// fleet.js: all cars in the street. Every kind of car is one object with many copies, each with its own paint.
// Also the soft dark spot on the road under everything that moves.
const KINDS = ["hatch", "estate", "hatch", "pickup", "estate", "hatch"];
// Colours as you see them in a Dutch street: mostly grey, black, white and blue
const PAINT = [[.30, .31, .32], [.018, .02, .023], [.075, .08, .086], [.56, .57, .56], [.022, .045, .1], [.17, .175, .18], [.17, .018, .016], [.05, .075, .085], [.02, .022, .03], [.24, .22, .185]];

export function makeFleet(T, { kit, material, places, moving, shadows }) {
  const group = new T.Group(), one = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), at = new T.Vector3(), size = new T.Vector3(1, 1, 1), none = new T.Matrix4().makeScale(0, 0, 0);
  const paint = i => new T.Color(...PAINT[i % PAINT.length]), all = [];
  const matrix = (x, y, heading, z = 0) => one.compose(at.set(x, z, -y), turn.setFromAxisAngle(up, heading + Math.PI / 2), size.set(1, 1, 1));
  const make = (count, cast, first) => { // gives back put(i, matrix)
    const lists = {}, slot = [];
    for (let i = 0; i < count; i++) { const kind = KINDS[(i + first) % KINDS.length]; (lists[kind] ||= []).push(i); slot[i] = [kind, lists[kind].length - 1]; }
    const meshes = Object.fromEntries(Object.entries(lists).map(([kind, list]) => {
      const m = new T.InstancedMesh(kit[kind], material, list.length); list.forEach((i, k) => { m.setMatrixAt(k, none); m.setColorAt(k, paint(i * 3 + first)); });
      m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = cast; group.add(m); all.push(m); return [kind, m];
    }));
    return { meshes, put(i, value) { const [kind, k] = slot[i]; meshes[kind].setMatrixAt(k, value || none); meshes[kind].instanceMatrix.needsUpdate = true; } };
  };
  const still = make(places.length, shadows, 0); places.forEach(([x, y, heading], i) => still.put(i, matrix(x, y, heading))); for (const m of Object.values(still.meshes)) m.computeBoundingSphere();
  const driving = make(moving, false, 4);

  const spot = document.createElement("canvas"); spot.width = 64; spot.height = 128; const g = spot.getContext("2d"), data = g.createImageData(64, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const soft = (v, n) => Math.min(1, (1 - Math.abs(v / n * 2 - 1)) * 3.4), a = soft(x + .5, 64) * soft(y + .5, 128); data.data[(y * 64 + x) * 4 + 3] = 190 * a * a * (3 - 2 * a); }
  g.putImageData(data, 0, 0); const map = new T.CanvasTexture(spot), dark = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  const flat = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), spots = new T.InstancedMesh(flat, dark, places.length + 40); spots.frustumCulled = false; spots.renderOrder = 3; spots.count = places.length; group.add(spots);
  const ground = (k, x, y, heading, w, l, z) => spots.setMatrixAt(k, one.compose(at.set(x, z, -y), turn.setFromAxisAngle(up, heading + Math.PI / 2), size.set(w, 1, l)));
  places.forEach(([x, y, heading], i) => ground(i, x, y, heading, 2.25, 4.9, .045));

  return {
    group,
    begin() { spots.count = places.length; },
    shade(x, y, heading, w, l, z = .045) { if (spots.count < spots.instanceMatrix.count) ground(spots.count++, x, y, heading, w, l, z); },
    car(i, a) { if (!a) return driving.put(i, null); driving.put(i, matrix(a.x, a.y, a.heading)); this.shade(a.x, a.y, a.heading, 2.25, 4.9); },
    end() { spots.instanceMatrix.needsUpdate = true; },
    dispose() { for (const m of [...all, spots]) m.dispose(); map.dispose(); dark.dispose(); flat.dispose(); }
  };
}
