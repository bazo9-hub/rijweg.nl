// rain.js: falling drops around the camera, all in one object. The graphics card moves them.
import { AIR, AIR_WORDS } from "./air.js";
export function makeRain(T, count) {
  const place = [], drop = [], index = [];
  for (let i = 0; i < count; i++) { const p = [Math.random(), Math.random(), Math.random()]; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { place.push(...p); drop.push(a, b); } index.push(...[0, 1, 2, 0, 2, 3].map(k => i * 4 + k)); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(place, 3)); g.setAttribute("drop", new T.Float32BufferAttribute(drop, 2)); g.setIndex(index);
  const inside = { value: 1 }, m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false, side: T.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, AIR, { uInside: inside });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 drop; uniform float uInside; varying float vFade;\n" + AIR_WORDS).replace("#include <begin_vertex>", `
      vec3 room = vec3(18., 9., 18.), q = vec3(0.); float fall = uTime * (1. + position.x * .25);
      q.xz = (fract(position.xz - cameraPosition.xz / room.xz) - .5) * room.xz + cameraPosition.xz; q.y = cameraPosition.y - 3.4 + fract(position.y - fall) * room.y;
      vec3 out1 = q - cameraPosition; float away = length(out1); vec3 along = vec3(.05, .42, .02), aside = normalize(cross(along, out1)) * (.0022 + .0008 * away);
      vFade = smoothstep(9., 4., away) * smoothstep(1.6, 3., length(out1.xz)) * mix(1., smoothstep(2.4, 2.9, length(out1.xz)), uInside);
      vec3 transformed = q + along * drop.y + aside * drop.x * step(.01, vFade);`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vFade;\n" + AIR_WORDS).replace("#include <opaque_fragment>", "outgoingLight = uAbove * 1.25 + vec3(.05, .05, .06) + vec3(.35, .3, .22) * uBeamOn; diffuseColor.a *= vFade;\n#include <opaque_fragment>");
  };
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 200; mesh.layers.set(1);
  return { mesh, update(rain, outside) { mesh.visible = rain > .02; m.opacity = rain * .34; inside.value = outside ? 0 : 1; }, dispose() { g.dispose(); m.dispose(); } };
}
