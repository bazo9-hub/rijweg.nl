// materials.js: the few materials that everything shares. Few materials and few objects is what keeps the game fast.
import { AIR, AIR_WORDS } from "./air.js";
export const LAYERS = ["asphalt", "klinker", "stone", "tile", "brick", "oldbrick", "darkbrick", "roof", "plaster", "grass"];
const SIZE = 512;
// Light from the sky and from the street, as two colours and not as a picture. The rest of the sum (roughness, relief, the sun)
// stays the same. Walls, roads and trees fill most of the screen, so this is what makes the game fast on a small graphics chip.
const SKY_LIGHT = `{ vec3 facing = (vec4(geometryNormal, 0.) * viewMatrix).xyz, mirrored = (vec4(reflect(-geometryViewDir, geometryNormal), 0.) * viewMatrix).xyz, world = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz;
  irradiance += PI * mix(uBelow, uAbove, facing.y * .5 + .5);
  #ifdef RE_IndirectSpecular
  radiance += mix(uBelow, uAbove, smoothstep(-.4, .5, mirrored.y)) * (1. - uWet * .55 * (1. - smoothstep(.12, .5, mirrored.y))); // low in a wet street you see houses, not the sky
  #endif
  if (uNight > .01) { // the street lamps: a pool of light, weaker higher up
    vec2 lampAt = (world.xz - uLampArea.xy) / uLampArea.z; float pool = texture2D(uLamps, lampAt).r * (1. - .75 * smoothstep(1., 6., world.y));
    irradiance += PI * vec3(1., .66, .34) * pool * uNight * (.16 + .5 * max(0., facing.y) + .16 * (1. - abs(facing.y)));
    #ifdef RE_IndirectSpecular
    vec3 calm = normalize(mix((vec4(reflect(-geometryViewDir, normalize(vNormal)), 0.) * viewMatrix).xyz, mirrored, .12)); if (calm.y > .02) { vec2 far = (world.xz + calm.xz * (4.4 - world.y) / max(calm.y, .05) - uLampArea.xy) / uLampArea.z; radiance += vec3(1., .7, .4) * texture2D(uLamps, far).g * uNight * (.5 + 1.9 * uWet); }
    #endif
  }
  if (uBeamOn > .01) { // your headlights
    vec3 way = world - uBeam; float r = length(way), ahead = dot(way / r, uBeamWay), cone = smoothstep(.55, .99, ahead) * (1. - smoothstep(.0, .09, way.y / r)) + smoothstep(.93, .99, ahead) * .1;
    irradiance += PI * vec3(1., .94, .82) * uBeamOn * cone * (1. - smoothstep(18., 52., r)) * 2.6 / (1. + r * r * .014) * (.35 + .65 * max(0., dot(facing, -way / r)));
  }
}`;
export const skyLight = s => { Object.assign(s.uniforms, AIR); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + AIR_WORDS).replace("#include <lights_fragment_maps>", SKY_LIGHT); };

async function pixels(url, options) {
  const answer = await fetch(url); if (!answer.ok) throw new Error(url);
  return createImageBitmap(await answer.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none", ...options });
}

// All surfaces lie under each other in one picture. On the graphics card they become one texture with layers.
async function layered(T, url, colour, sharpness) {
  const image = await pixels(url), c = document.createElement("canvas"); c.width = SIZE; c.height = image.height;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0); image.close();
  const t = new T.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, SIZE, c.height).data.buffer), SIZE, SIZE, c.height / SIZE);
  t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = sharpness;
  if (colour) t.colorSpace = T.SRGBColorSpace;
  t.needsUpdate = true; return t;
}

export async function makeMaterials(T, assets, quality, renderer, sun) {
  const low = quality === "low", sharpness = Math.min({ low: 2, medium: 4, high: 12 }[quality], renderer.capabilities.getMaxAnisotropy()), at = n => new URL("tex/" + n, assets).href;
  const picture = async name => { const t = new T.Texture(await pixels(at(name), { imageOrientation: "flipY" })); t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = sharpness; t.needsUpdate = true; return t; };
  const [surfaceMap, reliefMap, treeMap, carMap] = await Promise.all([layered(T, at("surface.webp"), true, sharpness), low ? null : layered(T, at("relief.webp"), false, Math.ceil(sharpness / 2)), picture("tree.webp"), picture("cars.webp")]);

  /* Ground, walls and roofs. Every corner has a layer and a colour. The picture gives the pattern, the colour the shade. */
  const surface = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
  const relief = { value: reliefMap }; if (!low) surface.defines.RELIEF = 1;
  surface.onBeforeCompile = s => {
    skyLight(s); s.uniforms.surfaceMap = { value: surfaceMap }; s.uniforms.reliefMap = relief;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 place; varying vec3 vPlace; varying vec3 vSpot; varying vec3 vSide;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlace = place; vSpot = position; vSide = normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      precision highp sampler2DArray; uniform sampler2DArray surfaceMap; 
      #ifdef RELIEF
      uniform sampler2DArray reliefMap;
      #endif
      varying vec3 vPlace; varying vec3 vSpot; varying vec3 vSide;`)
      .replace("#include <map_fragment>", `
        vec3 spot = vec3(vPlace.xy, floor(vPlace.z + .5));
        vec3 pattern = texture(surfaceMap, spot).rgb * 4.;
        if (abs(spot.z - 5.) < .5) pattern = mix(vec3(1.), pattern, .5); // old brick: the stones differ less than in the picture
        float wide = texture(surfaceMap, vec3(vSpot.xz * .041 + vSpot.y * .053, 8.)).g * 4.; // large soft stains, so that the pattern does not repeat in view
        diffuseColor.rgb *= pattern * mix(1., wide, .75);
        float wall = 1. - smoothstep(.3, .6, abs(vSide.y));
        diffuseColor.rgb *= mix(1., mix(.62, 1., smoothstep(0., 1.3, vSpot.y + wide * .5 - .5)), wall);
        float soaked = uWet * smoothstep(.8, .97, vSide.y), puddle = 0.; // rain: dark stones with puddles in the low places
        if (soaked > .01) { puddle = smoothstep(1.0, 1.16, texture(surfaceMap, vec3(vSpot.xz * .063 + .31, 8.)).g * 4. + (uWet - 1.) * .3) * soaked; diffuseColor.rgb *= mix(1., mix(.62, .36, puddle), soaked); } diffuseColor.rgb *= 1. - .18 * uWet * wall;`)
      .replace("#include <normal_fragment_maps>", `
        #ifdef RELIEF
        vec4 relief = texture(reliefMap, spot);
        { vec3 up = normalize(vSide), along = abs(up.y) > .95 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), up)), over = cross(up, along);
          vec2 bump = (relief.xy * 2. - 1.) * vec2(.9, -.9); vec3 bent = normalize(up + along * bump.x + over * bump.y);
          float seen = dot((viewMatrix * vec4(up, 0.)).xyz, vViewPosition) < 0. ? -1. : 1.; normal = normalize((viewMatrix * vec4(bent, 0.)).xyz) * mix(1., 1., puddle) * seen; }
        #endif
        if (puddle > .01) normal = normalize(mix(normal, normalize((viewMatrix * vec4(normalize(vSide), 0.)).xyz), puddle * .96));`)
      .replace("#include <lights_physical_fragment>", "#ifdef RELIEF\nroughnessFactor = clamp(relief.b * 1.05, .35, 1.);\n#endif\nroughnessFactor = mix(roughnessFactor, mix(.4, .05, puddle), soaked);\n#include <lights_physical_fragment>");
  };

  /* Things with one flat colour per corner: frames, posts, kerbs */
  const plain = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
  const box = new T.MeshStandardMaterial({ roughness: .75 }); // many boxes, each with its own colour
  plain.onBeforeCompile = box.onBeforeCompile = skyLight;

  /* Cars. Alpha in the picture tells paint (1), glass (.6) and the rest (.3) apart. */
  const cars = new T.MeshStandardMaterial({ map: carMap, roughness: .5, metalness: 0, side: T.DoubleSide });
  cars.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 signal; varying vec4 vSignal; varying vec3 vPart;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPart = position; vSignal = signal;");
    skyLight(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vSignal; varying vec3 vPart;");
    s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `
        vec4 skin = texture2D(map, vMapUv); float paint = smoothstep(.78, .95, skin.a), pane = 1. - smoothstep(.08, .16, abs(skin.a - .6));
        vec3 tint = diffuseColor.rgb, part = vec3(abs(vPart.x), vPart.yz);
        diffuseColor.rgb = mix(skin.rgb, vec3(.012, .015, .019), smoothstep(.4, .52, skin.a) * (1. - paint)); // also hides the edge between paint and glass
        float lamp = (1. - smoothstep(.03, .06, abs(skin.a - .6))) * smoothstep(.44, .47, part.x), rear = lamp * step(part.z, -1.35) * step(part.y, .98), front = lamp * step(1.2, part.z) * step(part.y, .86);
        diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(.3, .008, .006), rear), vec3(.5, .52, .54), front);`)
      .replace("#include <color_fragment>", "\n#ifdef USE_COLOR\n tint *= vColor.rgb;\n#endif\n#ifdef USE_INSTANCING_COLOR\n tint *= vColor.rgb;\n#endif\n diffuseColor.rgb = mix(diffuseColor.rgb, min(vec3(1.), .25 + skin.rgb * .85) * tint, paint); diffuseColor.a = 1.;")
      // signal: brakes, indicator left, indicator right, lights
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float outer = smoothstep(.56, .62, part.x), flash = vPart.x > 0. ? vSignal.y : vSignal.z; totalEmissiveRadiance += vec3(1., .02, .012) * rear * (vSignal.x * 1.5 + vSignal.w * .28) + vec3(1., .96, .86) * front * vSignal.w * 1.7;
        totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(1.9, .62, .03), (rear + front) * outer * flash);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(.8, .26, paint), .07, pane);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = .35 * paint;");
  };

  /* Trees: bark and leaves in one picture */
  const trees = leafLight(new T.MeshBasicMaterial({ map: treeMap, vertexColors: true, side: T.DoubleSide, alphaTest: .42, alphaToCoverage: true }), sun);

  // Another quality while the game is open: with or without relief
  const setRelief = async on => { if (on && !relief.value) relief.value = await layered(T, at("relief.webp"), false, Math.ceil(sharpness / 2)); if (on) surface.defines.RELIEF = 1; else delete surface.defines.RELIEF; surface.needsUpdate = true; };
  return { surface, plain, box, cars, trees, treeMap, setRelief, dispose() { for (const x of [surfaceMap, relief.value, treeMap, carMap, surface, plain, box, cars, trees]) x?.dispose(); } };
}

// Leaves lie over each other many times, so their light is worked out once per corner and not for every pixel.
// They take the light of the whole crown, and the sun shines through them a little.
export function leafLight(material, sun) {
  material.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
      { vec3 crown = normal;
        #ifdef USE_INSTANCING
        crown = mat3(instanceMatrix) * crown;
        #endif
        float sunny = dot(normalize(crown), uSun);
        vec3 light = mix(uBelow, uAbove * 1.05, crown.y * .5 + .5) + uSunColor * (vec3(.66, .68, .54) * max(0., sunny) + vec3(.16, .2, .05) * max(0., -sunny));
        if (uNight > .01) { vec4 spotAt = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
        spotAt = instanceMatrix * spotAt;
        #endif
        spotAt = modelMatrix * spotAt; light += vec3(1., .66, .34) * uNight * texture2D(uLamps, (spotAt.xz - uLampArea.xy) / uLampArea.z).r * .4 * (1. - smoothstep(2., 8., spotAt.y)); }
        #ifdef USE_COLOR
        vColor.rgb = mix(vec3(dot(vColor.rgb, vec3(.3, .6, .1))), vColor.rgb, .62) * light * .92; // leaves in the street are greyer than in a picture
        #else
        vLeaf = light;
        #endif
      }`).replace("#include <common>", "#include <common>\nvarying vec3 vLeaf;\n" + AIR_WORDS); Object.assign(s.uniforms, AIR);
    if (!material.vertexColors) s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLeaf;").replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb *= vLeaf;");
  };
  return material;
}

// Collects triangles with the surface material, in squares of the map. Corners that are the same are kept once.
export class Surfaces {
  constructor(cell = Infinity) { this.cell = cell; this.squares = new Map(); this.waiting = []; }
  corner(...c) { this.waiting.push(c); if (this.waiting.length === 3) { this.triangle(this.waiting); this.waiting = []; } }
  triangle(t) {
    { // the front is the side the normal points to; the back is never drawn
      const [a, b, c] = t, n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
      if (n[0] * a[3] + n[1] * a[4] + n[2] * a[5] < 0) t = [a, c, b];
    }
    const where = this.cell === Infinity ? 0 : Math.floor((t[0][0] + 2000) / this.cell) * 1000 + Math.floor((t[0][2] + 2000) / this.cell);
    let q = this.squares.get(where); if (!q) this.squares.set(where, q = { n: 0, position: [], normal: [], place: [], color: [], index: [], last: [] });
    for (const c of t) {
      let k = -1; // the same corner is nearly always in one of the last triangles
      for (const [o, i] of q.last) if (o[0] === c[0] && o[1] === c[1] && o[2] === c[2] && o[3] === c[3] && o[4] === c[4] && o[5] === c[5] && o[6] === c[6] && o[7] === c[7]) { k = i; break; }
      if (k < 0) { k = q.n++; q.position.push(c[0], c[1], c[2]); q.normal.push(c[3], c[4], c[5]); q.place.push(c[6], c[7], c[8]); q.color.push(c[9][0], c[9][1], c[9][2]); q.last.push([c, k]); if (q.last.length > 9) q.last.shift(); }
      q.index.push(k);
    }
  }
  geometries(T) {
    return [...this.squares.values()].map(q => {
      const g = new T.BufferGeometry(), normal = new Int8Array(q.normal.length), color = new Uint16Array(q.color.length); for (let i = 0; i < normal.length; i++) { normal[i] = Math.round(q.normal[i] * 127); color[i] = Math.min(65535, Math.round(q.color[i] * 65535)); }
      g.setAttribute("position", new T.Float32BufferAttribute(q.position, 3)); g.setAttribute("normal", new T.BufferAttribute(normal, 3, true)); g.setAttribute("place", new T.Float32BufferAttribute(q.place, 3)); g.setAttribute("color", new T.BufferAttribute(color, 3, true)); g.setIndex(q.index); return g;
    });
  }
}

// The same colour on every corner of a geometry
export function coloured(T, geometry, r, g, b) {
  const n = geometry.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([r, g, b], i * 3);
  for (const k of Object.keys(geometry.attributes)) if (!["position", "normal"].includes(k)) geometry.deleteAttribute(k);
  geometry.setAttribute("color", new T.BufferAttribute(a, 3)); return geometry;
}

// Air between you and the houses. Its colour comes from air.js.
export function makeHaze(T, sun, simple) {
  const C = T.ShaderChunk, first = [C.fog_pars_vertex, C.fog_vertex, C.fog_pars_fragment, C.fog_fragment];
  if (!simple) {
    C.fog_pars_vertex = "#ifdef USE_FOG\n varying vec3 vAir;\n#endif";
    C.fog_vertex = "#ifdef USE_FOG\n vAir = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif";
    C.fog_pars_fragment = "#ifdef USE_FOG\n uniform vec3 fogColor; varying vec3 vAir; uniform float fogDensity;\n#endif";
    C.fog_fragment = `#ifdef USE_FOG
      float way = length(vAir);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 1. - exp(-fogDensity * fogDensity * way * way));
    #endif`;
  }
  return () => { [C.fog_pars_vertex, C.fog_vertex, C.fog_pars_fragment, C.fog_fragment] = first; };
}
