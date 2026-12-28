'use strict';
// Rendering: reflection -> solid world -> water and see-through things -> glow and colour grading.
const LAYER = { WORLD: 0, CLEAR: 1, NOREFLECT: 2 };

const U = G.u = { // values every shader can read
  uTime: { value: 0 }, uSunDir: { value: V3(0, 1, 0) }, uSunCol: { value: hex('#fff') },
  uFogCol: { value: hex('#9fb8c8') }, uFogSun: { value: hex('#ffe0b0') }, uFogDen: { value: .002 }, uMist: { value: 0 },
  uClip: { value: 0 }, uWind: { value: .5 }, uNoise: { value: null }, uWaveTex: { value: null }, uCaust: { value: 1 }, uSnow: { value: 0 }, uDvT: { value: 0 }, uDvS: { value: 0 }, uWet: { value: 0 }, uCat: { value: 0 },
  uAmb: { value: hex('#8899aa') }, uWaterTint: { value: hex('#1d5a6c') }, uAbsorb: { value: V3(.5, .2, .15) }
};
const GLSL_FOG = `
uniform vec3 uFogCol,uFogSun,uSunDir; uniform float uFogDen,uMist;
vec3 airFog(vec3 c, vec3 wp){
  if(cameraPosition.y<0.) return c; // your own head is under water: waterFog does it all
  if(wp.y<-.02) return c; // under water: the water adds the air in front of it
  vec3 d=wp-cameraPosition; float L=length(d); vec3 v=d/max(L,.001);
  float k=v.y/2.2, q=abs(k*L)<.002?L:(1.-exp(clamp(-k*L,-40.,8.)))/k;
  float m=uMist*exp(-max(cameraPosition.y,0.)/2.2)*max(q,0.);
  float f=1.-exp(-L*uFogDen-m);
  vec3 fc=mix(uFogCol,uFogSun,pow(max(dot(v,uSunDir),0.),5.)*.8);
  return mix(c,fc,f);
}
uniform vec3 uWaterTint,uAbsorb,uSunCol,uAmb; uniform float uCat,uDvT,uDvS;
// Colour of something seen through the water, for a point below the surface.
vec3 waterFog(vec3 c, vec3 wp){
  if(cameraPosition.y<0.){ // seen by a diver
    vec3 d=wp-cameraPosition; float L=length(d); float up=d.y/max(L,.001); if(wp.y>0.) L*=clamp(-cameraPosition.y/max(d.y,.001),0.,1.);
    vec3 far=uWaterTint*(uAmb+.9+uSunCol*uDvS*.16)*(1.+.9*up)*exp(cameraPosition.y*.035);
    if(uDvS>.01){ // slanting sunbeams
      vec2 sl=uSunDir.xz/max(uSunDir.y,.4); float a=0.; for(int i=0;i<4;i++){ vec3 p=cameraPosition+d/max(L,.001)*min(L,11.)*(float(i)+.7)/4.; vec2 q=p.xz-sl*p.y; a+=pow(.5+.5*sin(q.x*1.15+sin(q.y*.7+uDvT*.3)*1.7+uDvT*.22)*sin(q.y*1.35-uDvT*.2+q.x*.4),4.)*exp(p.y*.10); }
      far+=uWaterTint*uSunCol*uDvS*a*.30; }
 vec3 k=exp(-uAbsorb*L*vec3(.46,.42,.40)*(1.-.5*uCat)); return c*k+far*(1.-k); }
  if(wp.y>0.) return c;
  float th=distance(wp,cameraPosition)*(-wp.y)/(cameraPosition.y-wp.y); vec3 tr=exp(-uAbsorb*(th*.62-wp.y*.75)*(1.-.74*uCat));
  vec3 light=uAmb*.34+uSunCol*.11*max(uSunDir.y,.05); return c*tr+uWaterTint*(light*2.1+.012)*(1.-tr);
}`;

// Adds the shared fog, underwater look and mirror clipping to a three.js material.
// o.vert / o.frag: extra code at named spots.
function dress(m, o = {}) {
  m.fog = false;
  const key = o.key || JSON.stringify(Object.keys(o)) + (o.vert || '').length + '|' + (o.color || '').length + '|' + (o.normal || '').length;
  m.customProgramCacheKey = () => key + (o.noFog ? 'n' : '');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vWP; uniform float uTime,uWind; ${o.vertHead || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vec3 iPos=vec3(0.); 
#ifdef USE_INSTANCING
iPos=instanceMatrix[3].xyz;
#endif
${o.vert || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 w4=vec4(transformed,1.);
#ifdef USE_INSTANCING
w4=instanceMatrix*w4;
#endif
vWP=(modelMatrix*w4).xyz; }`);
    if (o.vertNormal) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vertNormal);
    if (o.vertEnd) s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', o.vertEnd);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP; uniform float uTime,uClip,uCaust,uWet,uSnow; uniform sampler2D uNoise,uWaveTex; 
${GLSL_FOG} ${o.fragHead || ''}`)
      .replace('#include <clipping_planes_fragment>', `if(uClip>.5&&vWP.y<-.03)discard;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.color || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.normal || ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.rough || ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.emissive || ''))
      .replace('#include <opaque_fragment>', (o.light || '') + '\n#include <opaque_fragment>')
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb=waterFog(gl_FragColor.rgb,vWP);' + (o.noFog ? '' : 'gl_FragColor.rgb=airFog(gl_FragColor.rgb,vWP);') + (o.end || ''));
  };
  return m;
}

G.quality = 'high';
const QUALITY = {
  low: { px: 1, scale: .8, msaa: 0, refl: .3, shadow: 1024, trees: .5, grass: .35, lod: 30, bloom: 1 },
  medium: { px: 1.4, scale: 1, msaa: 2, refl: .4, shadow: 1024, trees: .8, grass: .7, lod: 45, bloom: 1 },
  high: { px: 1.75, scale: 1, msaa: 4, refl: .5, shadow: 2048, trees: 1, grass: 1, lod: 60, bloom: 1 }
};
G.Q = QUALITY.high;

function initGfx(canvas) {
  const R = G.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.autoClear = false; R.info.autoReset = false; R.toneMapping = THREE.NoToneMapping;
  R.setClearColor(0, 1);
  G.scene = new THREE.Scene();
  const cam = G.cam = new THREE.PerspectiveCamera(64, 1, .07, 2600); cam.rotation.order = 'YXZ'; G.scene.add(cam);
  G.mirror = new THREE.PerspectiveCamera(); G.mirror.layers.set(0);
  const half = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  G.rtA = new THREE.WebGLRenderTarget(4, 4, { ...half, samples: G.Q.msaa });
  G.rtA.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  G.rtB = new THREE.WebGLRenderTarget(4, 4, half);
  G.rtR = new THREE.WebGLRenderTarget(4, 4, half);
  G.rtG = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, { ...half, depthBuffer: false }));
  // full-screen passes
  const quad = new THREE.Mesh(new THREE.BufferGeometry(), null); quad.frustumCulled = false;
  quad.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.Camera();
  const vs = 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
  const pass = (fs, u, extra) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
  G.blit = pass(`varying vec2 vUv; uniform sampler2D tC,tD; void main(){ gl_FragColor=texture2D(tC,vUv); gl_FragDepth=texture2D(tD,vUv).r; }`,
    { tC: { value: G.rtA.texture }, tD: { value: G.rtA.depthTexture } }, { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth });
  G.bright = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; void main(){ vec3 c=vec3(0.);
    for(int i=0;i<4;i++){ vec2 o=vec2(float(i%2)-.5,float(i/2)-.5)*2.; vec3 s=min(texture2D(tC,vUv+o*px).rgb,vec3(12.)); c+=s; }
    c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.85,2.2,l),1.); }`, { tC: { value: null }, px: { value: new THREE.Vector2() } });
  G.blur = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 d; void main(){ vec3 c=texture2D(tC,vUv).rgb*.227;
    c+=(texture2D(tC,vUv+d*1.385).rgb+texture2D(tC,vUv-d*1.385).rgb)*.316; c+=(texture2D(tC,vUv+d*3.231).rgb+texture2D(tC,vUv-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }`,
    { tC: { value: null }, d: { value: new THREE.Vector2() } });
  G.final = pass(`varying vec2 vUv; uniform sampler2D tC,tB1,tB2; uniform float uExp,uCat,uLid,uAspect,uTime,uGlow,uNightK,uSat,uDive,uLow; uniform vec3 uGrade; uniform vec2 px;
    vec3 aces(vec3 x){ // fitted ACES
      const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
      x=a*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return clamp(b*x,0.,1.); }
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 q=vUv-.5; vec2 wu=clamp(vUv+vec2(sin(vUv.y*17.+uTime*1.3),cos(vUv.x*15.+uTime*1.1))*.0022*uDive,.001,.999); vec3 c=texture2D(tC,wu).rgb;
      c+=texture2D(tB1,vUv).rgb*.42*uGlow+texture2D(tB2,vUv).rgb*.4*uGlow;
      c*=uExp;
      if(uCat>.001){ // a cat's night eyes: brighter, less red, a soft glow at the edge
        float l=dot(c,vec3(.12,.62,.26)); vec3 n=pow(c*3.2+l*vec3(.5,.95,.8)*1.5+.004,vec3(.82))*vec3(.74,1.04,.92); 
        float dayK=uNightK*clamp(1.35-l*.9,0.,1.); vec3 dy=mix(vec3(l),c,1.12)*vec3(.97,1.05,.98); vec3 m=mix(dy,n,dayK);
        vec2 e=q*vec2(uAspect,1.); float slit=length(e*vec2(.86,.92)); 
        m*=1.-.75*smoothstep(.42,.98,slit); m+=vec3(.05,.22,.13)*.35*smoothstep(.5,.85,slit)*(1.-smoothstep(.85,1.15,slit));
        c=mix(c,m,uCat); }
      c=aces(c*uGrade); c=pow(c,vec3(1./2.2));
      float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,uSat); c=mix(c,c*c*(3.-2.*c),.22);
      c*=1.-.32*smoothstep(.35,.95,length(q)*1.25);
      if(uDive>.01) c*=1.-uDive*.22*smoothstep(.35,.8,length(q)*1.2);
      if(uLow>.001){ float pu=.75+.25*sin(uTime*7.); float r=length(q*vec2(1.05,1.25)); c=mix(c,vec3(dot(c,vec3(.33))),uLow*.55); c*=1.-uLow*pu*smoothstep(.62-.42*uLow,.86-.24*uLow,r); }
      c+=(hash(vUv*913.+fract(uTime))-.5)*.014;
      if(uLid>.001){ float y=abs(q.y+q.x*q.x*.35*sign(q.y))*2.; float o=1.-uLid; c*=smoothstep(o*1.35-.12,o*1.35-.3,y+.02); }
      gl_FragColor=vec4(c,1.); }`,
    { tC: { value: null }, tB1: { value: null }, tB2: { value: null }, uExp: { value: 1 }, uCat: U.uCat, uLid: { value: 0 }, uAspect: { value: 1 }, uTime: U.uTime, uGlow: { value: 1 }, uNightK: { value: 0 }, uDive: { value: 0 }, uLow: { value: 0 }, uSat: { value: 1.06 }, uGrade: { value: V3(1, 1, 1) }, px: { value: new THREE.Vector2() } });
  G.smooth = pass(`varying vec2 vUv; uniform sampler2D tC; uniform vec2 px; float L(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
    void main(){ vec3 m=texture2D(tC,vUv).rgb,a=texture2D(tC,vUv+vec2(-1.,-1.)*px).rgb,b=texture2D(tC,vUv+vec2(1.,-1.)*px).rgb,c=texture2D(tC,vUv+vec2(-1.,1.)*px).rgb,d=texture2D(tC,vUv+vec2(1.,1.)*px).rgb;
      float lm=L(m),la=L(a),lb=L(b),lc=L(c),ld=L(d),mn=min(lm,min(min(la,lb),min(lc,ld))),mx=max(lm,max(max(la,lb),max(lc,ld)));
      if(mx-mn<max(.04,mx*.10)){ gl_FragColor=vec4(m,1.); return; }
      vec2 dir=vec2(-((la+lb)-(lc+ld)),((la+lc)-(lb+ld))); float r=max((la+lb+lc+ld)*.03125,.0078); dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+r),-8.,8.)*px;
      vec3 A=.5*(texture2D(tC,vUv-dir*.16667).rgb+texture2D(tC,vUv+dir*.16667).rgb),B=A*.5+.25*(texture2D(tC,vUv-dir*.5).rgb+texture2D(tC,vUv+dir*.5).rgb); float lB=L(B); gl_FragColor=vec4(lB<mn||lB>mx?A:B,1.); }`, { tC: { value: null }, px: { value: new THREE.Vector2() } });
  G.rtF = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  G.fullscreen = (mat, target) => { quad.material = mat; R.setRenderTarget(target); R.render(qs, qc); };
  G.dyn = 1; resizeGfx();
  addEventListener('resize', resizeGfx);
}

function resizeGfx() {
  const w = innerWidth || 800, h = innerHeight || 600, Q = G.Q, pr = Math.min(devicePixelRatio || 1, Q.px) * Q.scale * (G.dyn || 1);
  G.renderer.setPixelRatio(pr); G.renderer.setSize(w, h, false);
  const W = Math.max(2, Math.floor(w * pr)), H = Math.max(2, Math.floor(h * pr));
  G.rtA.samples = Q.msaa; G.rtA.setSize(W, H); G.rtB.setSize(W, H); G.rtF.setSize(W, H);
  G.rtR.setSize(Math.floor(W * Q.refl), Math.floor(H * Q.refl));
  G.rtG[0].setSize(W >> 2, H >> 2); G.rtG[1].setSize(W >> 2, H >> 2); G.rtG[2].setSize(W >> 4, H >> 4); G.rtG[3].setSize(W >> 4, H >> 4);
  G.cam.aspect = w / h; G.portrait = w < h; G.final.uniforms.uAspect.value = w / h; G.W = W; G.H = H; G.cam.updateProjectionMatrix();
}

const _m = new THREE.Matrix4(), _plane = new THREE.Vector4(), _q = new THREE.Vector4();
G.reflMat = new THREE.Matrix4();
function renderReflection() {
  const c = G.cam, m = G.mirror; c.updateMatrixWorld();
  // mirror the camera in the water surface (y = 0)
  m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false;
  const flip = _m.set(1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
  m.matrixWorld.copy(flip).multiply(c.matrixWorld).multiply(new THREE.Matrix4().makeScale(1, -1, 1));
  m.matrixWorldInverse.copy(m.matrixWorld).invert(); m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrixInverse.copy(c.projectionMatrixInverse);
  G.reflMat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
  U.uClip.value = 1; const R = G.renderer, sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
  R.setRenderTarget(G.rtR); R.clear(); R.render(G.scene, m); R.shadowMap.autoUpdate = sm; U.uClip.value = 0;
}

G.frame = 0;
function renderFrame() {
  const R = G.renderer, c = G.cam; R.info.reset(); G.frame++;
  if (G.onBeforeRender) G.onBeforeRender();
  c.layers.set(0); c.layers.enable(LAYER.NOREFLECT);
  R.setRenderTarget(G.rtA); R.clear(); R.render(G.scene, c);
  if (c.position.y > 0 && (G.frame % 2 || G.Q !== QUALITY.low)) renderReflection();
  const sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
  G.fullscreen(G.blit, G.rtB);
  c.layers.set(LAYER.CLEAR); R.setRenderTarget(G.rtB); R.render(G.scene, c); c.layers.set(0);
  R.shadowMap.autoUpdate = sm;
  const g = G.rtG, b = G.blur.uniforms;
  G.bright.uniforms.tC.value = G.rtB.texture; G.bright.uniforms.px.value.set(1 / G.W, 1 / G.H); G.fullscreen(G.bright, g[0]);
  const bl = (src, dst, dx, dy) => { b.tC.value = src.texture; b.d.value.set(dx / dst.width, dy / dst.height); G.fullscreen(G.blur, dst); };
  bl(g[0], g[1], 1, 0); bl(g[1], g[0], 0, 1); bl(g[0], g[2], 1, 1); bl(g[2], g[3], 1.4, 0); bl(g[3], g[2], 0, 1.4); bl(g[2], g[3], 2.6, 0); bl(g[3], g[2], 0, 2.6);
  const f = G.final.uniforms; f.tC.value = G.rtB.texture; f.tB1.value = g[0].texture; f.tB2.value = g[2].texture;
  G.fullscreen(G.final, G.rtF); G.smooth.uniforms.tC.value = G.rtF.texture; G.smooth.uniforms.px.value.set(1 / G.W, 1 / G.H); G.fullscreen(G.smooth, null);
}

// ---- shared repeating textures -------------------------------------------------
function makeSharedTextures() {
  // small waves: a repeating 256 px tile with exact slopes
  const N = 256, r = rng(7), H = new Float32Array(N * N), X = new Float32Array(N * N), Z = new Float32Array(N * N);
  const sin = new Float32Array(N), cos = new Float32Array(N); for (let i = 0; i < N; i++) { sin[i] = Math.sin(i / N * TAU); cos[i] = Math.cos(i / N * TAU); }
  for (let k = 0; k < 54; k++) {
    const m = 1.5 + Math.pow(r(), 1.5) * 22, a = r.range(-1.15, 1.15) + (r() < .25 ? Math.PI * r() : 0), kx = Math.round(Math.cos(a) * m), kz = Math.round(Math.sin(a) * m); if (!kx && !kz) continue;
    const kk = Math.hypot(kx, kz), amp = Math.pow(kk, -1.35), ph = Math.floor(r() * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = ((kx * x + kz * y + ph) % N + N) % N, i = y * N + x; H[i] += amp * sin[q]; X[i] += amp * kx * cos[q]; Z[i] += amp * kz * cos[q]; }
  }
  let mh = 0, ms = 0; for (let i = 0; i < N * N; i++) { mh = Math.max(mh, Math.abs(H[i])); ms = Math.max(ms, Math.abs(X[i]), Math.abs(Z[i])); }
  const D = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { D[i * 4] = 127.5 + 127 * X[i] / ms; D[i * 4 + 1] = 127.5 + 127 * Z[i] / ms; D[i * 4 + 2] = 127.5 + 127 * H[i] / mh; D[i * 4 + 3] = 255; }
  U.uWaveTex.value = tileTex(D, N);
  // general noise: R cloudy, G finer cloudy, B cells, A white
  const M = 256, E2 = new Uint8Array(M * M * 4), cells = [], cn = 14, cr = rng(3); for (let i = 0; i < cn * cn; i++) cells.push(cr(), cr());
  const per = (x, y, f, s) => { const xi = Math.floor(x * f), yi = Math.floor(y * f); let fx = x * f - xi, fy = y * f - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const h = (a, b) => hash2((a % f + f) % f, (b % f + f) % f, s); return lerp(lerp(h(xi, yi), h(xi + 1, yi), fx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy); };
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const u = x / M, v = y / M, i = (y * M + x) * 4; let a = 0, b = 0, w = .5;
    for (let o = 0, f = 4; o < 6; o++, f *= 2) { a += w * per(u, v, f, o); b += w * per(u, v, f * 3, o + 9); w *= .5; }
    const cx = Math.floor(u * cn), cy = Math.floor(v * cn); let d1 = 9, d2 = 9;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const ix = cx + p, iy = cy + q, j = ((iy + cn) % cn * cn + (ix + cn) % cn) * 2, dx = ix + cells[j] - u * cn, dy = iy + cells[j + 1] - v * cn, d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    E2[i] = a * 258; E2[i + 1] = b * 258; E2[i + 2] = clamp((d2 - d1) * 1.4) * 255; E2[i + 3] = hash2(x, y, 5) * 255;
  }
  U.uNoise.value = tileTex(E2, M);
}
function tileTex(d, n) { const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t; }
