// effects.js: soft contact shadows (ambient occlusion), a little bloom, film-like colours (ACES)
export function makeEffects(T, renderer, scene, camera) {
  const size = new T.Vector2();
  class SceneWithShade extends T.Pass {
    constructor() {
      super(); this.needsSwap = false;
      this.full = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(4, 4, T.FloatType) });
      this.half = new T.WebGLRenderTarget(4, 4);
      const vertexShader = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
      const depth = `uniform sampler2D tDepth; uniform vec2 range; uniform vec2 lens; varying vec2 vUv;
        float far(vec2 uv) { float d = texture2D(tDepth, uv).x; return range.x * range.y / (range.y - d * (range.y - range.x)); }
        vec3 spot(vec2 uv) { float z = far(uv); return vec3((uv * 2. - 1.) * lens * z, -z); }`;
      this.shade = new T.FullScreenQuad(new T.ShaderMaterial({ vertexShader, depthTest: false, depthWrite: false,
        uniforms: { tDepth: { value: this.full.depthTexture }, range: { value: new T.Vector2() }, lens: { value: new T.Vector2() } },
        fragmentShader: depth + `
        void main() {
          vec3 p = spot(vUv), n = normalize(cross(dFdx(p), dFdy(p)));
          if (-p.z > 160.) { gl_FragColor = vec4(1.); return; }
          float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, sum = 0.;
          float reach = mix(.06, 1.3, smoothstep(1.2, 5., -p.z)), r = clamp(reach / (-p.z * lens.y * 2.), .003, .16);
          for (int i = 0; i < 12; i++) {
            float k = (float(i) + .6) / 12., a = turn + float(i) * 2.39996;
            vec3 d = spot(vUv + vec2(cos(a) * lens.y / lens.x, sin(a)) * r * k) - p; float l = length(d);
            sum += max(0., dot(n, d / (l + 1e-4)) - .12) * smoothstep(reach * 1.6, reach * .3, l);
          }
          gl_FragColor = vec4(vec3(clamp(1. - sum / 12. * 1.7, 0., 1.)), 1.);
        }` }));
      this.mix = new T.FullScreenQuad(new T.ShaderMaterial({ vertexShader, depthTest: false, depthWrite: false,
        uniforms: { tColor: { value: this.full.texture }, tShade: { value: this.half.texture }, tDepth: { value: this.full.depthTexture }, range: { value: new T.Vector2() }, lens: { value: new T.Vector2() }, pixel: { value: new T.Vector2() } },
        fragmentShader: depth + `
        uniform sampler2D tColor, tShade; uniform vec2 pixel;
        void main() {
          float z = far(vUv), sum = 0., all = 0.;
          for (int x = -1; x <= 2; x++) for (int y = -1; y <= 2; y++) { vec2 q = vUv + (vec2(x, y) - .5) * pixel; float w = 1. / (.02 * z + abs(far(q) - z)); sum += texture2D(tShade, q).r * w; all += w; }
          gl_FragColor = texture2D(tColor, vUv); gl_FragColor.rgb *= sum / all;
        }` }));
    }
    setSize(w, h) { this.full.setSize(w, h); this.half.setSize(w >> 1, h >> 1); this.mix.material.uniforms.pixel.value.set(2 / w, 2 / h); }
    render(r, write, read) {
      r.setRenderTarget(this.full); r.render(scene, camera);
      const t = Math.tan(camera.fov * Math.PI / 360);
      for (const q of [this.shade, this.mix]) { q.material.uniforms.range.value.set(camera.near, camera.far); q.material.uniforms.lens.value.set(t * camera.aspect, t); }
      r.setRenderTarget(this.half); this.shade.render(r);
      r.setRenderTarget(read); this.mix.render(r);
    }
    dispose() { this.full.depthTexture.dispose(); this.full.dispose(); this.half.dispose(); this.shade.dispose(); this.mix.dispose(); }
  }
  const composer = new T.EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }));
  const passes = [new SceneWithShade(), new T.UnrealBloomPass(new T.Vector2(256, 256), .1, .45, 1.4), new T.OutputPass()];
  passes.forEach(p => composer.addPass(p));
  return {
    render: () => composer.render(),
    resize() { renderer.getSize(size); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(size.x, size.y); },
    dispose() { passes.forEach(p => p.dispose()); composer.dispose(); }
  };
}
