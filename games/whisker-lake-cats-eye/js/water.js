'use strict';
// The water: real reflections, see-through shallows, ripples, rain, foam and ice.
const WATER = G.water = { rings: [], };
const WAVES = [[.9, .35, .042, 9.5, 1.15], [-.4, .92, .028, 6.1, 1.4], [.62, -.78, .016, 3.7, 1.9], [.15, .99, .009, 2.3, 2.6]]; // dir x, dir z, height, length, speed
const RINGS = 16;

function waveY(x, z) {
  const t = U.uTime.value, k = WATER.amp; let y = 0;
  for (const w of WAVES) y += w[2] * Math.sin((x * w[0] + z * w[1]) * TAU / w[3] + t * w[4]);
  return y * k;
}
function ring(x, z, size = 1) { // a ripple spreading from a point
  const r = WATER.ringU[WATER.ringI = ((WATER.ringI || 0) + 1) % RINGS]; r.set(x, z, U.uTime.value, size);
}

function initWater() {
  WATER.amp = 1; WATER.ringU = Array.from({ length: RINGS }, () => new THREE.Vector4(0, 0, -99, 0));
  // rings of the mesh are close together near the boat and far apart in the distance
  const nr = 84, na = 112, pos = [], idx = []; pos.push(0, 0, 0);
  for (let i = 1; i <= nr; i++) { const r = .3 * i + Math.pow(i / nr, 3.4) * 560; for (let j = 0; j < na; j++) { const a = j / na * TAU; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < na; j++) idx.push(0, 1 + (j + 1) % na, 1 + j);
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < na; j++) { const a = 1 + i * na + j, b = 1 + i * na + (j + 1) % na, c = a + na, d = b + na; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const u = WATER.u = { ...U, ...SKY.u, tCol: { value: G.rtA.texture }, tDep: { value: G.rtA.depthTexture }, tRef: { value: G.rtR.texture }, tMap: { value: null }, uRefl: { value: G.reflMat }, uIPV: { value: new THREE.Matrix4() }, uMapS: { value: 512 }, uAmp: { value: 1 }, uRings: { value: WATER.ringU }, uBoatInv: { value: new THREE.Matrix4() }, uRain: { value: 0 }, uFlow: { value: new THREE.Vector2() }, uScreen: { value: new THREE.Vector2() }, uWake: { value: new THREE.Vector4() }, uMotor: { value: new THREE.Vector3() }, uGlowW: { value: hex('#000') }, uIndoor: { value: 0 }, uIce: { value: 0 } };
  const wv = WAVES.map(w => `{ float p=dot(xz,vec2(${w[0].toFixed(3)},${w[1].toFixed(3)}))*${(TAU / w[3]).toFixed(5)}+uTime*${w[4].toFixed(3)}; y+=${w[2].toFixed(4)}*sin(p); s+=vec2(${w[0].toFixed(3)},${w[1].toFixed(3)})*${(w[2] * TAU / w[3]).toFixed(5)}*cos(p); }`).join('\n');
  const m = WATER.mat = new THREE.ShaderMaterial({
    uniforms: u, toneMapped: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vW; varying vec2 vS; varying float vClip; uniform float uTime,uAmp; 
void main(){ vec4 w=modelMatrix*vec4(position,1.); vec2 xz=w.xz; float y=0.; vec2 s=vec2(0.); ${wv}
 float far=1.-smoothstep(60.,220.,distance(w.xyz,cameraPosition)); w.y=y*uAmp*far; vS=s*uAmp*far; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; varying vec3 vW; varying vec2 vS;
uniform sampler2D tCol,tDep,tRef,tMap,uWaveTex,uNoise; uniform mat4 uRefl,uIPV,uBoatInv; uniform float uTime,uAmp,uRain,uMapS,uIndoor,uIce,uWind; uniform vec4 uRings[${RINGS}],uWake; uniform vec2 uFlow,uScreen; uniform vec3 uGlowW,uMotor;
${GLSL_FOG} ${SKY.glsl}
${G.HULL_GLSL}
vec3 worldAt(vec2 uv){ float d=texture2D(tDep,uv).r; vec4 p=uIPV*vec4(uv*2.-1.,d*2.-1.,1.); return p.xyz/p.w; }
void main(){
  vec3 bp=(uBoatInv*vec4(vW,1.)).xyz; if(inHull(bp)) discard;
  vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; vec2 suv=gl_FragCoord.xy/uScreen;
  vec4 mp=texture2D(tMap,vW.xz/uMapS+.5); float bed=mp.r; float depth=max(vW.y-bed,0.); float ice=mp.g*uIce;
  // slopes: small waves at three sizes, calmer far away and in shelter
  vec2 fl=uFlow*uTime; float calm=mix(.45,1.,smoothstep(.1,2.5,depth)); float gust=.45+1.1*texture2D(uNoise,vW.xz*.006+uTime*.004).r;
  vec2 a=texture2D(uWaveTex,(vW.xz-fl)*.085+vec2(uTime*.013,uTime*.021)).xy*2.-1.; vec2 b=texture2D(uWaveTex,(vW.zx-fl.yx)*.23+vec2(-uTime*.034,uTime*.027)).yx*2.-1.; vec2 c=texture2D(uWaveTex,(vW.xz-fl)*.021-vec2(uTime*.0051,uTime*.003)).xy*2.-1.;
  float fd=1./(1.+dist*.018); vec2 s=vS+(a*.17+b*.12*fd+c*.10)*calm*gust*(.35+.95*uWind)*uAmp;
  float foam=0.;
  for(int i=0;i<${RINGS};i++){ vec4 r=uRings[i]; float t=uTime-r.z; if(t<5.&&t>0.){ vec2 q=vW.xz-r.xy; float d=length(q); float R=t*.95*(.7+.3*min(r.w,2.)); if(d<R+.8){ float env=exp(-abs(d-R*.8)*(2.6/(.6+.35*r.w)))*exp(-t*.95)*smoothstep(0.,.12,t); float w=sin((d-R)*(13./(.6+.4*r.w))); s+=q/max(d,.05)*w*env*.55*min(r.w,2.2); foam+=env*smoothstep(1.4,3.,r.w)*exp(-t*2.)*1.5; } } }
  if(uRain>.01&&dist<45.){ for(int k=0;k<2;k++){ vec2 g=vW.xz*(1.7+float(k)*.9)+float(k)*7.3; vec2 id=floor(g); float h=h21(id); float t=fract(uTime*.8+h); vec2 q=fract(g)-.5-(vec2(h21(id+3.),h21(id+5.))-.5)*.5; float d=length(q); s+=q/max(d,.02)*sin((d-t*.45)*42.)*exp(-abs(d-t*.45)*16.)*(1.-t)*uRain*.5*step(h,.3+uRain*.6); } }
  // wake along the hull
  { float hx=hullX(bp.z); float o=abs(bp.x)-hx; float inZ=smoothstep(-3.6,-1.4,bp.z)*(1.-smoothstep(1.2,2.2,bp.z)); float wv=sin(o*14.-uTime*5.+bp.z*2.)*exp(-max(o,0.)*3.2)*inZ; s+=normalize(vW.xz-uWake.xy+.001)*wv*uWake.w*.16; foam+=exp(-max(o,0.)*16.)*inZ*uWake.w*.22; }
  if(uMotor.x>.01&&bp.z>-2.4&&bp.z<9.){ // the bow wave
    float z=bp.z+2.05, o=abs(bp.x)-hullX(min(bp.z,2.1))*(1.-smoothstep(1.6,6.,bp.z)), c=.05+.30*max(z,0.), v=o-c, wd=.012+.028*max(z,0.), e=exp(-v*v/wd)*smoothstep(-.2,.35,z)*exp(-max(z,0.)*.26)*uMotor.x; float n=texture2D(uNoise,vec2(bp.x*.9,z*.35-uMotor.z*1.6)).g, m=texture2D(uNoise,vec2(z*.8-uMotor.z*3.,bp.x*2.1)).r;
    foam+=e*(.35+1.5*smoothstep(.35,.7,n*.6+m*.45)); vec2 sd=normalize((vec4(sign(bp.x),0.,-.3,0.)*uBoatInv).xz); s+=sd*e*(sin(v*9.)*.7-.35); }
  if(uMotor.x>.01&&bp.z>1.9&&bp.z<34.){ // the white path behind a motor, bending with the turn
    float z=bp.z-2.1, x=bp.x-uMotor.y*z*z*.5, k=uMotor.x*smoothstep(-.2,.5,z)*exp(-z/(3.+9.*uMotor.x)); float w=.20+.055*z; float n1=texture2D(uNoise,vec2(x*.55,z*.16-uMotor.z)).r, n2=texture2D(uNoise,vec2(x*1.4+.3,z*.5-uMotor.z*2.7)).g;
    foam+=k*exp(-x*x/(w*w))*(.25+1.5*smoothstep(.35,.75,n1*.55+n2*.55)); float v=abs(x)-(.42+.30*z), e=exp(-v*v/(.05+.035*z)); foam+=k*e*.55*smoothstep(.4,.7,n2); float sg=sign(x); vec2 sd=normalize((vec4(sg,0.,.35,0.)*uBoatInv).xz); s+=sd*(k*(e*sin(v*7.)*.55+exp(-x*x/(w*w*2.5))*(n2-.5)*1.3)); }
  vec3 N=normalize(vec3(-s.x,1.,-s.y));
  if(cameraPosition.y<0.){ // the surface seen from below: a bright round window, silver mirror around it
    vec3 q0=worldAt(suv); if(distance(q0,cameraPosition)<dist-.02) discard;
    float ci=abs(dot(N,V)); float sinT=1.33*sqrt(max(0.,1.-ci*ci)); float win=1.-smoothstep(.86,1.02,sinT);
    vec2 au=clamp(suv+(viewMatrix*vec4(N.x,0.,N.z,0.)).xy*.22,.002,.998); if(distance(worldAt(au),cameraPosition)<dist-.05) au=suv; vec3 above=texture2D(tCol,au).rgb; float sh=pow(clamp(.5+.5*sin((s.x+s.y)*22.),0.,1.),3.);
    vec3 mir=uWaterTint*(uAmb*.9+vec3(.01,.05,.07))*(.75+1.3*sh); vec3 cc=mix(mir,above*1.15+uWaterTint*uAmb*.35+vec3(.02,.06,.075)*sh,win); cc+=foam*uAmb*.5;
    gl_FragColor=vec4(waterFog(cc,vec3(vW.x,-.001,vW.z)),1.); return; }
  float nv=max(dot(N,V),.02);
  // what is under the surface
  vec3 p0=worldAt(suv); float th0=distance(p0,vW); if(distance(p0,cameraPosition)<dist-.02) discard;
  vec2 off=(viewMatrix*vec4(N.x,0.,N.z,0.)).xy*vec2(.06,.09)*clamp(th0*.5,0.,1.)*(1.-uCat*.75); vec2 ruv=clamp(suv+off,.002,.998);
  vec3 p1=worldAt(ruv); if(p1.y>vW.y+.03||distance(p1,cameraPosition)<dist){ ruv=suv; p1=p0; } float th=distance(p1,vW);
  vec3 under=texture2D(tCol,ruv).rgb;
  float sss=pow(max(dot(V,-normalize(uSunDir+N*.5)),0.),3.); vec3 col=under+uGlowW+uWaterTint*uSunCol*sss*.08*(1.-exp(-th));
  // reflections
  float F=.022+.978*pow(1.-nv,5.); F*=mix(1.,.28,uCat); F=min(F,.93);
  vec4 rp=uRefl*vec4(vW.x,0.,vW.z,1.); vec2 rv=rp.xy/rp.w+(viewMatrix*vec4(N.x,0.,N.z,0.)).xy*vec2(.10,.26)*clamp(dist*.3,0.,1.); vec3 refl=texture2D(tRef,clamp(rv,.002,.998)).rgb;
  col=mix(col,refl,F);
  // sparkle
  vec3 H=normalize(V+uSunDir); vec2 ss=s*1.25+(texture2D(uWaveTex,vW.xz*.9+uTime*.05).xy*2.-1.)*.13+(texture2D(uWaveTex,vW.zx*2.7-uTime*.07).xy*2.-1.)*.07; vec3 Ns=normalize(vec3(-ss.x,1.,-ss.y)); float sp=pow(max(dot(Ns,H),0.),mix(520.,160.,clamp(dist/140.,0.,1.))); col+=uSunCol*sp*.85*(1.-uIndoor)*(1.-uCat*.8);
  // foam at the edge
  float ed=texture2D(uNoise,vW.xz*.22+vec2(uTime*.02,-uTime*.015)).g; float lap=.10+.06*sin(uTime*.9+vW.x*.3+vW.z*.25); foam+=smoothstep(lap+.12,0.,depth)*smoothstep(.35,.62,ed)*.75; float fn=texture2D(uNoise,vW.xz*1.6+uTime*.03).g; foam*=smoothstep(.30,.75,fn+foam*.18)*1.2; 
  col=mix(col,(uAmb*.55+uSunCol*.26),clamp(foam,0.,.7));
  if(ice>.001){ // sheets of ice with snow on top
    float n1=texture2D(uNoise,vW.xz*.05).r,n2=texture2D(uNoise,vW.xz*.31).g; float e=smoothstep(.46,.52,ice+(n2-.5)*.12);
    float cr=texture2D(uNoise,vW.xz*.028+n1*.04).b; float crack=smoothstep(.06,.0,cr)+.5*smoothstep(.04,.0,texture2D(uNoise,vW.zx*.09).b);
    float snow=smoothstep(.42,.62,n1*.6+n2*.4+(ice-.6)*.25); vec3 In=normalize(vec3((n2-.5)*.25,1.,(n1-.5)*.25)); float nl=max(dot(In,uSunDir),0.);
    vec3 lit=uAmb*.62+uSunCol*nl*.30; vec3 ic=mix(vec3(.36,.62,.70)*lit,refl,.18+F*.5); ic=mix(ic,vec3(.75,.9,.95)*lit,crack*.7); ic=mix(ic,vec3(.93,.96,1.)*lit,snow); 
    float rim=smoothstep(.46,.5,ice+(n2-.5)*.12)*(1.-smoothstep(.5,.56,ice+(n2-.5)*.12)); ic=mix(ic,vec3(.8,.95,1.)*lit*1.15,rim);
    float under2=smoothstep(.40,.47,ice+(n2-.5)*.12)*(1.-e); col=mix(col,vec3(.25,.55,.62)*lit*.55,under2*.55); col=mix(col,ic,e); }
  col=airFog(col,vec3(vW.x,max(vW.y,0.),vW.z)); gl_FragColor=vec4(col,1.);
}` });
  WATER.mesh = new THREE.Mesh(g, m); WATER.mesh.frustumCulled = false; WATER.mesh.layers.set(LAYER.CLEAR); WATER.mesh.renderOrder = -10; G.scene.add(WATER.mesh);
}

function updateWater() {
  const P = G.place, u = WATER.u, c = G.cam; if (!P) return;
  WATER.amp = damp(WATER.amp, (P.indoor ? .22 : P.id === 'ducky' ? .3 : P.id === 'frozen' ? .3 : P.id === 'guardian' ? .4 : .62) * (1 + G.rain * .5), .5, G.dt);
  u.uAmp.value = WATER.amp; u.uRain.value = G.rain * (P.snow || P.indoor ? 0 : 1); u.uScreen.value.set(G.W, G.H); u.uIndoor.value = P.indoor ? 1 : 0; u.uIce.value = P.snow ? 1 : 0;
  u.uIPV.value.multiplyMatrices(c.matrixWorld, c.projectionMatrixInverse); u.tDep.value = G.rtA.depthTexture;
  WATER.mesh.position.set(Math.round(c.position.x), 0, Math.round(c.position.z));
  if (G.boat) { u.uBoatInv.value.copy(G.boat.group.matrixWorld).invert(); u.uWake.value.set(G.boat.pos.x, G.boat.pos.z, 0, clamp(G.boat.speed / 1.6)); if (G.motor) { const v = G.boat.speed, k = G.motor.hold * clamp((v - .5) / 3.2); u.uMotor.value.set(k, damp(u.uMotor.value.y, clamp(-G.boat.yawV / Math.max(v, 1.2), -.16, .16), 3, .03), (u.uMotor.value.z + v * .0011) % 64); } }
}
