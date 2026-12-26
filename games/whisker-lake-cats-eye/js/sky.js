'use strict';
// Sky dome, sun and moon, clouds, stars, northern lights, and the light they give.
const SKY = G.sky = {};
const KEYS = [ // by height of the sun: zenith, horizon, colour near the sun, sunlight, sky light, strength of each
  { e: -.30, z: '#04081a', h: '#0d1a30', g: '#122038', s: '#8fb0e6', a: '#20304c', si: .5, ai: .42 },
  { e: -.10, z: '#121c46', h: '#4c4a72', g: '#b86a78', s: '#9aa0dc', a: '#4c5688', si: .35, ai: .8 },
  { e: .02, z: '#34528e', h: '#cf9f90', g: '#ffa860', s: '#ff9a5c', a: '#8086ac', si: 1.7, ai: 1.1 },
  { e: .16, z: '#3a6cac', h: '#e8bf92', g: '#ffc46c', s: '#ffb878', a: '#8296b8', si: 3, ai: 1.15 },
  { e: .45, z: '#2f6fbe', h: '#b4cfe0', g: '#fff0cc', s: '#fff0d8', a: '#93b0d2', si: 4.1, ai: 1.35 },
  { e: 1.1, z: '#2a68bc', h: '#a9cbe4', g: '#fffaf0', s: '#fffaf0', a: '#9ab8dc', si: 4.4, ai: 1.4 }
].map(k => ({ ...k, z: hex(k.z), h: hex(k.h), g: hex(k.g), s: hex(k.s), a: hex(k.a) }));

function initSky() {
  const u = SKY.u = { uZen: { value: hex('#fff') }, uHor: { value: hex('#fff') }, uGlowC: { value: hex('#fff') }, uCloud: { value: .4 }, uStars: { value: 0 }, uMoonDir: { value: V3(0, 1, 0) }, uAurora: { value: 0 }, uCloudLit: { value: hex('#fff') }, uCloudDark: { value: hex('#888') }, uSunVis: { value: 1 } };
  SKY.glsl = `
uniform vec3 uZen,uHor,uGlowC,uMoonDir,uCloudLit,uCloudDark; uniform float uCloud,uStars,uAurora,uSunVis;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 skyCol(vec3 d, float detail){
  float y=max(d.y,0.); float sd=max(dot(d,uSunDir),0.);
  vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,y),.62));
  float low=1.-smoothstep(0.,.42,y);
  c=mix(c,uGlowC,pow(sd,3.5)*.5*(low*.75+.25)*uSunVis); c+=uGlowC*(pow(sd,60.)*.35+pow(sd,900.)*1.6)*uSunVis;
  if(detail>.5) c+=uGlowC*smoothstep(.99955,.99975,sd)*22.*uSunVis;
  if(uStars>.01){
    vec2 g=vec2(atan(d.x,d.z)*62.,d.y*88.); vec2 id=floor(g); float r=h21(id); vec2 f=fract(g)-.5-(vec2(h21(id+7.),h21(id+13.))-.5)*.6;
    float tw=.65+.35*sin(uTime*(1.+r*3.)+r*40.); float st=smoothstep(.95,1.,r)*exp(-dot(f,f)*210.)*tw;
    float band=texture2D(uNoise,vec2(d.x*.5+d.z*.3,d.y*.6)).r; c+=(vec3(.8,.9,1.)*st*4.+vec3(.10,.12,.2)*smoothstep(.45,.75,band)*.35)*uStars*smoothstep(.0,.2,y);
    float md=dot(d,uMoonDir); float disc=smoothstep(.99962,.99972,md); vec3 mp=d-uMoonDir; float mt=.75+.5*texture2D(uNoise,mp.xy*9.+.3).r;
    c=mix(c,vec3(1.9,1.95,2.05)*mt,disc*uStars); c+=vec3(.35,.45,.65)*(pow(max(md,0.),420.)*.7+pow(max(md,0.),24.)*.12)*uStars;
  }
  if(uAurora>.01&&d.y>.02){
    vec2 a=d.xz/(d.y+.25); float w=0.; vec3 ac=vec3(0.);
    for(int i=0;i<3;i++){ float fi=float(i); float n=texture2D(uNoise,a*.045*(1.+fi*.3)+vec2(uTime*.0014,fi*.3)).r; float r=1.-abs(n-.5)*(9.+fi*3.); r=max(r,0.);
      float s=texture2D(uNoise,vec2(a.x*.6+uTime*.004,a.y*.05+fi*.2)).g; ac+=mix(vec3(.08,.95,.5),vec3(.45,.25,.95),clamp(d.y*1.5-.15+fi*.12,0.,1.))*r*r*(.4+s)*.55; }
    c+=ac*uAurora*smoothstep(.03,.25,d.y)*(1.-smoothstep(.75,1.,d.y));
  }
  if(uCloud>.01&&d.y>.005){
    vec2 p=d.xz/(d.y+.11); vec2 w=vec2(uTime*.0011,uTime*.0005);
    float n=texture2D(uNoise,p*.12+w).r*.66+texture2D(uNoise,p*.21+w*2.1).g*.24+texture2D(uNoise,p*.63-w).g*.10;
    float cov=1.-uCloud; float a=smoothstep(cov,cov+.17,n);
    vec2 sd2=normalize(uSunDir.xz+.001)*.05; float n2=texture2D(uNoise,(p*.12+w)+sd2*.5).r*.66+texture2D(uNoise,p*.21+w*2.1+sd2*.6).g*.24+.05;
    float lit=clamp(.62+(n-n2)*3.4,0.,1.); vec3 cc=mix(uCloudDark,uCloudLit,lit*(1.-.35*a)); cc+=uGlowC*pow(sd,8.)*.55*(1.-a*.7)*uSunVis;
    c=mix(c,cc,a*.93*smoothstep(.01,.17,d.y));
  }
  return c;
}`;
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { ...U, ...u },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; gl_Position.z=p.w*.99999; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSunDir,uFogCol; uniform float uTime; uniform sampler2D uNoise; ${SKY.glsl} void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d,1.); gl_FragColor=vec4(c,1.); }`
  });
  SKY.dome = new THREE.Mesh(new THREE.SphereGeometry(100, 48, 32), m); SKY.dome.frustumCulled = false; SKY.dome.renderOrder = 100; G.scene.add(SKY.dome);
  const sun = SKY.sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.layers.enableAll();
  const s = sun.shadow; s.mapSize.set(G.Q.shadow, G.Q.shadow); s.camera.near = 1; s.camera.far = 160; s.bias = -.0006; s.normalBias = .03; s.radius = 2;
  G.scene.add(sun, sun.target);
  SKY.hemi = new THREE.HemisphereLight('#fff', '#555', 1); SKY.hemi.layers.enableAll(); G.scene.add(SKY.hemi);
  G.hour = 7; G.rain = 0; G.rainTo = 0; SKY.elev = .5;
}

const _c = hex('#000'), _c2 = hex('#000');
function sunAt(h) { const a = (h - 6) / 12 * Math.PI; return V3(Math.cos(a) * .82, Math.sin(a) * .86 + .03, -.5 * Math.sin(a) - .22).normalize(); }
function updateSky(dt) {
  const P = G.place; if (!P) return;
  const dir = sunAt(G.hour), e = dir.y; SKY.elev = e;
  let i = 0; while (i < KEYS.length - 2 && e > KEYS[i + 1].e) i++;
  const A = KEYS[i], B = KEYS[i + 1], k = clamp((e - A.e) / (B.e - A.e)), u = SKY.u, wet = G.rain, night = 1 - sstep(-.16, .04, e); G.night = P.indoor ? 1 : night; G.day = 1 - night;
  const mixc = (t, key) => t.copy(A[key]).lerp(B[key], k);
  mixc(u.uZen.value, 'z'); mixc(u.uHor.value, 'h'); mixc(u.uGlowC.value, 'g');
  const grey = _c.set('#7d8a96').multiplyScalar(lerp(.1, 1, 1 - night)); u.uZen.value.lerp(grey, wet * .75); u.uHor.value.lerp(grey, wet * .7);
  if (P.id === 'maple') u.uHor.value.lerp(_c2.set('#e8c49a').multiplyScalar(lerp(.12, 1, 1 - night)), .25);
  if (P.id === 'frozen') u.uZen.value.lerp(_c2.set('#86a9c8').multiplyScalar(lerp(.08, 1, 1 - night)), .3);
  u.uCloud.value = clamp(P.cloud + .06 + wet * .5); u.uStars.value = clamp(night * (1 - wet)) * (P.indoor ? 0 : 1); u.uAurora.value = P.id === 'frozen' ? night * (1 - wet * .8) : 0; u.uSunVis.value = (1 - wet * .85) * sstep(-.13, .02, e);
  const moon = V3(-dir.x * .7 + .25, Math.max(.25, -dir.y) * .75 + .1, -.62).normalize(); u.uMoonDir.value.copy(moon);
  const sun = SKY.sun, L = e > -.07 ? dir : moon; U.uSunDir.value.copy(L);
  mixc(sun.color, 's'); let si = lerp(A.si, B.si, k) * (1 - wet * .8); const sw = Math.abs(e + .07); si *= sstep(0, .05, sw); // fades while sun and moon change over
  if (P.indoor) { si = .0; }
  sun.intensity = si; U.uSunCol.value.copy(sun.color).multiplyScalar(si);
  mixc(SKY.hemi.color, 'a'); let ai = lerp(A.ai, B.ai, k);
  SKY.hemi.intensity = ai * (P.indoor ? 1.15 : 1.25); SKY.hemi.groundColor.set(P.ground[0]).multiplyScalar(.55).lerp(SKY.hemi.color, P.snow ? .7 : .25);
  const br = lerp(1.05, 1.75, sstep(-.05, .35, e)); if (!P.indoor) { u.uZen.value.multiplyScalar(br * .92); u.uHor.value.multiplyScalar(br); u.uGlowC.value.multiplyScalar(lerp(1, 1.4, sstep(0, .3, e))); }
  if (P.indoor) { SKY.hemi.color.set('#3f6f98'); SKY.hemi.groundColor.set('#1f6272'); u.uZen.value.set('#01060c'); u.uHor.value.set('#020a12'); u.uGlowC.value.set('#04121c'); }
  U.uAmb.value.copy(SKY.hemi.color).multiplyScalar(SKY.hemi.intensity);
  u.uCloudLit.value.copy(sun.color).multiplyScalar(.34 + .52 * Math.min(si, 3.6)).lerp(u.uHor.value, .22); u.uCloudDark.value.copy(u.uHor.value).lerp(u.uZen.value, .45).multiplyScalar(lerp(.6, .86, 1 - wet));
  // air: warm toward the sun, thick at dawn
  U.uFogCol.value.copy(u.uHor.value).multiplyScalar(P.indoor ? 1 : .94); U.uFogSun.value.copy(u.uHor.value).lerp(u.uGlowC.value, .7 * u.uSunVis.value);
  const h = G.hour, dawn = sstep(4, 5.5, h) * (1 - sstep(7.4, 9.6, h)) + .35 * sstep(18.2, 20, h);
  U.uMist.value = P.indoor ? .006 : (P.id === "ducky" ? .006 : .010) * dawn + .004 * wet + (P.id === 'guardian' ? .003 : 0) + .0005;
  U.uFogDen.value = P.indoor ? .006 : (P.snow ? .0013 : .0007) + wet * .004 + dawn * .0006;
  U.uCaust.value = (P.indoor ? .12 : clamp(si / 3)) ; U.uWet.value = wet * (P.snow ? 0 : 1); U.uSnow.value = P.snow ? 1 : 0;
  const f = G.final.uniforms; f.uExp.value = (P.indoor ? 1.5 : lerp(1.12, 2.9, night)) * (P.snow ? lerp(.72, .9, night) : 1); f.uNightK.value = P.indoor ? .8 : night; f.uSat.value = 1.06 - wet * .14; f.uGlow.value = P.indoor ? 1.5 : lerp(.75, 1.4, night);
  // keep the shadow area around the boat
  const b = G.boat ? G.boat.pos : V3(); const S = 26, sc = sun.shadow.camera; if (sc.right !== S) { sc.left = sc.bottom = -S; sc.right = sc.top = S; sc.updateProjectionMatrix(); }
  sun.target.position.set(Math.round(b.x * 2) / 2, 0, Math.round(b.z * 2) / 2); sun.position.copy(sun.target.position).addScaledVector(L, 80); sun.castShadow = si > .05;
  SKY.dome.visible = true;
}
