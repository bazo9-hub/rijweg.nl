// parts.js: a helper for the 3D models, for the environment and for the street
// A model as loose parts with their place worked in, ready for many copies
export function flatten(T, root) {
  root.updateMatrixWorld(true);
  const byMaterial = new Map();
  root.traverse(m => {
    if (!m.isMesh) return;
    const g = new T.BufferGeometry();
    for (const name of ["position", "normal", "uv"]) { const a = m.geometry.attributes[name], size = name === "uv" ? 2 : 3, out = new Float32Array((a?.count ?? m.geometry.attributes.position.count) * size); if (a) for (let i = 0; i < a.count; i++) { out[i * size] = a.getX(i); out[i * size + 1] = a.getY(i); if (size === 3) out[i * size + 2] = a.getZ(i); } g.setAttribute(name, new T.BufferAttribute(out, size)); }
    const c = m.geometry.attributes.color; if (c) { const out = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) out.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3); g.setAttribute("color", new T.BufferAttribute(out, 3)); }
    g.setIndex(m.geometry.index ? [...m.geometry.index.array] : [...Array(m.geometry.attributes.position.count).keys()]);
    g.applyMatrix4(m.matrixWorld);
    if (!byMaterial.has(m.material)) byMaterial.set(m.material, []);
    byMaterial.get(m.material).push(g);
  });
  return [...byMaterial].map(([material, list]) => ({ material, geometry: list.length > 1 ? T.mergeGeometries(list) : list[0] }));
}


// Many copies of a model, in squares of the map. A square that is not in view or too far away costs nothing.
// places: [x east, y north, height, turn, size] or with a list of three sizes. tint(i): a colour for copy i.
export function scatter(T, group, parts, places, { cell = 60, far = Infinity, cast = false, detail = false, tint } = {}) {
  const cells = new Map(), one = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), at = new T.Vector3(), size = new T.Vector3(), made = [];
  places.forEach((p, i) => { const k = Math.floor(p[0] / cell) + "," + Math.floor(p[1] / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); });
  for (const list of cells.values()) for (const { geometry, material, colour, cast: own } of parts) {
    const mesh = new T.InstancedMesh(geometry, material, list.length); let x = 0, y = 0;
    list.forEach((i, k) => {
      const [px, py, z, a, s] = places[i]; x += px / list.length; y += py / list.length;
      mesh.setMatrixAt(k, one.compose(at.set(px, z, -py), turn.setFromAxisAngle(up, a), Array.isArray(s) ? size.set(...s) : size.set(s, s, s)));
      if (colour && tint) mesh.setColorAt(k, tint(i));
    });
    mesh.castShadow = own ?? cast; mesh.receiveShadow = true; mesh.computeBoundingSphere(); mesh.matrixAutoUpdate = false; if (detail) mesh.layers.set(1); group.add(mesh); made.push({ mesh, x, y, far: far + cell * .7 });
  }
  return { update(x, y) { for (const m of made) m.mesh.visible = Math.hypot(m.x - x, m.y - y) < m.far; }, dispose() { for (const m of made) m.mesh.dispose(); } };
}
