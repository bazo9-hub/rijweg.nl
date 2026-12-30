// others.js: the pictures of the other road users: cyclists and people on foot. The cars are in fleet.js.
import { makeFleet } from "./fleet.js";
import { coloured, skyLight } from "./materials.js";
const PEOPLE = ["man1", "man2", "man3", "woman1", "woman2"];

export async function makeOthers(T, { assets, ride, roads, makeTrack, quality, kit, materials }) {
  const group = new T.Group(), models = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const people = await Promise.all(PEOPLE.map(n => models.loadAsync(new URL(`mod/${n}.glb`, assets).href)));
  const bike = bicycle(T, materials.plain), all = [...ride.actors, ...ride.others], cars = all.filter(a => a.kind === "car");
  const fleet = makeFleet(T, { kit, material: materials.cars, places: roads.PARKED.filter(p => p[3] !== 3).map(([x, y, a]) => [x, y, a * Math.PI / 180]), moving: cars.length, shadows: quality !== "low" }); group.add(fleet.group);
  let next = 0;
  for (const p of people) p.scene.traverse(x => { if (x.isMesh) { x.geometry.deleteAttribute("color"); x.material.vertexColors = false; x.material.onBeforeCompile = skyLight; } }); // one of them has empty colours in the file
  // Someone who is out of view costs nothing, also not the sums for all the bones
  const show = (o, on) => { if (o.visible !== on) { o.visible = on; if (on) { delete o.updateMatrixWorld; o.updateMatrixWorld(true); } else o.updateMatrixWorld = () => {}; } };
  const person = () => {
    const from = people[next++ % people.length], o = T.cloneSkinned(from.scene), bones = {};
    o.traverse(x => { if (x.isBone) bones[x.name.replace("Bip01_", "")] = x; if (x.isMesh) { x.castShadow = false; x.frustumCulled = false; } });
    o.scale.multiplyScalar(.01);
    return { o, bones, clip: from.animations[0] };
  };
  const walker = speed => { const p = person(), holder = new T.Group(); holder.add(p.o); const mixer = new T.AnimationMixer(p.o), walk = mixer.clipAction(p.clip); walk.play(); mixer.update(Math.random()); return { o: holder, lift: .1, move(dt, v) { mixer.update(dt * v / 1.35); } }; };

  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3(), q = new T.Quaternion(), w = new T.Quaternion(), back = new T.Quaternion();
  // Turns a bone so that the next one lies in the direction of a place
  const aim = (bone, child, to) => { bone.updateWorldMatrix(true, true); bone.getWorldPosition(a); child.getWorldPosition(b); q.setFromUnitVectors(b.sub(a).normalize(), c.copy(to).sub(a).normalize()); bone.getWorldQuaternion(w); bone.parent.getWorldQuaternion(back).invert(); bone.quaternion.copy(back.multiply(q.multiply(w))); };
  const knee = new T.Vector3(), pole = new T.Vector3();
  const reach = (first, second, end, to, bend) => { // hip, knee, foot
    first.updateWorldMatrix(true, true); const A = first.getWorldPosition(new T.Vector3()), l1 = A.distanceTo(second.getWorldPosition(b)), l2 = b.distanceTo(end.getWorldPosition(d));
    const dir = c.copy(to).sub(A), l = Math.min(dir.length(), (l1 + l2) * .995); dir.normalize(); const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    pole.copy(bend).addScaledVector(dir, -bend.dot(dir)).normalize(); knee.copy(A).addScaledVector(dir, x).addScaledVector(pole, h);
    const goal = A.clone().addScaledVector(dir, l), k = knee.clone(); aim(first, second, k); aim(second, end, goal);
  };
  const cyclist = () => {
    const p = person(), holder = new T.Group(), frame = bike.make(); p.o.position.set(0, .07, -.2); holder.add(frame.o, p.o); let turn = 0; const B = p.bones, t = new T.Vector3(), bend = new T.Vector3(), world = new T.Quaternion();
    return { o: holder, lift: .012, move(dt, v) {
      turn += v * dt / .34; frame.turn(turn, turn * .42);
      holder.updateWorldMatrix(true, true); holder.getWorldQuaternion(world);
      if (B.Spine) { p.lean ||= (B.Spine.rotateZ(0), true); }
      [["L", 1, 0], ["R", -1, Math.PI]].forEach(([s, side, half]) => {
        const k = turn * .42 + half; holder.localToWorld(t.set(side * .12, .3 - Math.cos(k) * .17 + .1, .1 + Math.sin(k) * .17 - .03)); bend.set(side * .12, .2, 1).applyQuaternion(world); reach(B[s + "_Thigh"], B[s + "_Calf"], B[s + "_Foot"], t.clone(), bend.clone());
        holder.localToWorld(t.set(side * .27, 1.1, .36)); bend.set(side * .6, -.8, -.5).applyQuaternion(world); reach(B[s + "_UpperArm"], B[s + "_Forearm"], B[s + "_Hand"], t.clone(), bend.clone());
      });
    } };
  };

  const shown = all.filter(a => a.kind !== "car").map(actor => { const m = actor.kind === "cyclist" ? cyclist() : walker(); group.add(m.o); m.o.updateMatrixWorld(true); show(m.o, false); return { actor, m }; });
  // People on the pavement, back and forth. Not part of a situation.
  const life = Object.entries(roads.PATHS).filter(([n]) => n.startsWith("stroll")).flatMap(([, p], i) => (quality === "low" ? [0] : [0, 1]).map(k => { const m = walker(); group.add(m.o); const track = makeTrack(p); return { m, track, s: track.length * (.2 + .5 * k), way: k ? -1 : 1, v: 1.2 + .1 * ((i + k) % 3) }; }));
  const FAR = quality === "low" ? 70 : quality === "medium" ? 95 : 140; let turnOf = 0;
  const put = (o, x, y, heading, lift = 0) => { o.position.set(x, lift, -y); o.rotation.y = heading + Math.PI / 2; };
  return {
    group,
    // way: where the camera looks, or null when it can be anywhere. People outside the picture and the mirrors cost nothing,
    // and people far away move their arms and legs every third picture
    update(dt, x, y, way = null) {
      turnOf++; const seen = (px, py) => { const dx = px - x, dy = py - y, d = Math.hypot(dx, dy); if (d < 9 || way === null) return d < FAR; const c = (dx * Math.cos(way) + dy * Math.sin(way)) / d; return d < FAR && (c > .45 || c < -.8 && d < 32); };
      const move = (m, i, px, py, v) => { m.late = (m.late || 0) + dt; if (quality !== "high" && Math.hypot(px - x, py - y) > 28 && (turnOf + i) % 3) return; m.move(m.late, v); m.late = 0; };
      fleet.begin(dt); cars.forEach((a, i) => fleet.car(i, a.active ? a : null));
      for (const [i, { actor, m }] of shown.entries()) { show(m.o, actor.active && seen(actor.x, actor.y)); if (!m.o.visible) continue; fleet.shade(actor.x, actor.y, actor.heading, actor.kind === "walker" ? .75 : .8, actor.kind === "walker" ? .75 : 2); m.up = (m.up ?? .02) + ((actor.kind !== "walker" ? m.lift || 0 : actor.way && !actor.crossing ? .1 : .02) - (m.up ?? .02)) * Math.min(1, dt * 7); put(m.o, actor.x, actor.y, actor.heading, m.up); move(m, i, actor.x, actor.y, actor.hold > 0 ? 0 : actor.v); }
      for (const [i, l] of life.entries()) {
        l.s += l.way * l.v * dt; if (l.s > l.track.length - .5 || l.s < .5) l.way = l.s < .5 ? 1 : -1;
        const p = l.track.at(l.s); show(l.m.o, Math.hypot(p.x - x, p.y - y) < (quality === "low" ? 40 : 60) && seen(p.x, p.y)); if (!l.m.o.visible) continue;
        put(l.m.o, p.x, p.y, p.heading + (l.way < 0 ? Math.PI : 0), l.m.lift); move(l.m, i, p.x, p.y, l.v); fleet.shade(p.x, p.y, p.heading, .75, .75, .125);
      }
      fleet.end();
    },
    dispose() { fleet.dispose(); bike.dispose(); }
  };
}

// A Dutch city bike: upright bars, chain case, carrier
function bicycle(T, plain) {
  const v = (x, y, z) => new T.Vector3(x, y, z), tube = (a, b, r) => { const l = a.distanceTo(b), g = new T.CylinderGeometry(r, r, l, 8); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize())); return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
  const crank = v(0, .3, .1), seat = v(0, .9, -.13), rear = v(0, .34, -.5), front = v(0, .34, .62), head = v(0, .86, .4), low = v(0, .68, .45);
  const frame = T.mergeGeometries([tube(crank, seat, .017), tube(crank, low, .02), tube(seat.clone().lerp(crank, .25), head, .017), ...[-.05, .05].flatMap(x => [tube(v(x, .3, .1), v(x, .34, -.5), .01), tube(v(x * .5, .84, -.12), v(x, .34, -.5), .009), tube(v(x, .7, .45), v(x, .34, .62), .012)]), tube(low, head, .024), new T.BoxGeometry(.02, .1, .56).translate(.06, .31, -.18), new T.BoxGeometry(.16, .015, .36).translate(0, .74, -.56), tube(v(.07, .74, -.7), v(.05, .34, -.5), .006), tube(v(-.07, .74, -.7), v(-.05, .34, -.5), .006)]);
  const shiny = T.mergeGeometries([tube(head, v(0, 1.08, .36), .013), tube(v(-.27, 1.1, .3), v(.27, 1.1, .3), .012), ...[-1, 1].map(k => tube(v(k * .27, 1.1, .3), v(k * .3, 1.07, .12), .012)), new T.SphereGeometry(.05, 12, 8).translate(0, .92, .5)]);
  const saddle = new T.BoxGeometry(.2, .06, .27).translate(0, .95, -.17), light = new T.BoxGeometry(.07, .04, .02).translate(0, .7, -.75);
  const spokes = []; for (let i = 0; i < 14; i++) spokes.push(new T.CylinderGeometry(.0016, .0016, .64, 4).rotateX(i / 14 * Math.PI)); const wire = T.mergeGeometries([...spokes, new T.TorusGeometry(.318, .009, 6, 36).rotateY(Math.PI / 2), new T.CylinderGeometry(.022, .022, .09, 10).rotateZ(Math.PI / 2)]), tyre = new T.TorusGeometry(.338, .02, 8, 40).rotateY(Math.PI / 2);
  const pedals = T.mergeGeometries([1, -1].flatMap(k => [new T.BoxGeometry(.016, .17, .025).translate(k * .075, -k * .085, 0), new T.BoxGeometry(.09, .02, .07).translate(k * .12, -k * .17, 0)]));
  // Everything that turns together is one object with colours
  const together = list => T.mergeGeometries(list.map(([g, c]) => coloured(T, g.index ? g.toNonIndexed() : g, ...c))), BLACK = [.012, .014, .016], CHROME = [.42, .43, .44], RUBBER = [.012, .012, .012];
  const body = together([[frame, BLACK], [shiny, CHROME], [saddle, RUBBER], [light, [.35, .012, .008]]]), wheel = together([[wire, CHROME], [tyre, RUBBER]]), crankset = together([[pedals, CHROME]]), all = [frame, shiny, saddle, light, wire, tyre, pedals, body, wheel, crankset];
  return {
    make() {
      const o = new T.Group(), m = (g, to = o) => { const x = new T.Mesh(g, plain); to.add(x); return x; }; m(body);
      const wheels = [rear, front].map(p => { const w = new T.Group(); w.position.copy(p); m(wheel, w); o.add(w); return w; }), cranks = m(crankset); cranks.position.copy(crank);
      return { o, turn(a, p) { wheels.forEach(w => { w.rotation.x = a; }); cranks.rotation.x = -p; } };
    },
    dispose() { all.forEach(x => x.dispose()); }
  };
}
