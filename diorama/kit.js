// 造型工具：圓角零件、材質、人物、植物。風格參數在最上面。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export const STYLE = {
  sun: '#fff0c4', sunPower: 2.55,                        // 暖色主光
  skyFill: '#ecd0f6', groundFill: '#d9b4f2', fill: 2.12, // 淡紫補光：陰影偏紫，不會變黑
  shade: [.80, .72, .93],                                // 物件底部往紫色壓一點
  round: .13, grass: '#c3e06c', path: '#fbeecb',
};
let seed = 7; export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const reseed = s => { seed = s; };
export const pick = a => a[Math.floor(rnd(a.length))];
const C = h => new THREE.Color(h);
export const FONT = '"Chiron GoRound TC","Huninn","PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC",sans-serif';

/* 材質：頂點色＋程序紋理（木紋、布紋、葉影），uT 控制「長出來」，uC 控制上色 */
const VTX = `attribute vec3 aP; attribute float aS; uniform float uT, uW; varying float vS; varying vec3 vW; varying vec3 vL; varying vec3 vNo;
float popk(){ float q = clamp((uT - aP.y) / .5, 0., 1.); if (q <= 0.) return 0.; q -= 1.; return 1. + 2.4*q*q*q + 1.4*q*q; }`;
const VPOS = `#include <begin_vertex>
float kk = popk(); vS = aS; vL = position; vNo = normal; vW = (modelMatrix * vec4(position, 1.)).xyz;
transformed = vec3(mix(aP.x, transformed.x, kk), transformed.y * kk, mix(aP.z, transformed.z, kk));
if (aS > 2.5 && aS < 3.5 && vW.z > -30.) { float w = sin(uW * 1.7 + vW.x * .55 + vW.z * .4) + .5 * sin(uW * 3.1 + vW.x * 1.3); transformed.x += w * .016 * clamp(vW.y, 0., 4.); transformed.z += w * .008 * clamp(vW.y, 0., 4.); }`; // 葉子隨風輕擺
export const WIND = { value: 0 };
export const DUSK = { value: 0 }; // 0 白天，1 傍晚：窗戶和燈會亮
/* 雲影：一大片柔柔的影子慢慢飄過小島 */
const CLOUD = `float cloudShade(vec2 p, float t){ return smoothstep(.5, .74, n3(vec3(p * .1 + vec2(t * .045, t * .012), t * .012)) * .72 + n3(vec3(p * .27 + vec2(t * .06, 0.), 4.)) * .28); }`;
export function clouded(m) { m.onBeforeCompile = s => { s.uniforms.uW = WIND; s.uniforms.uD = DUSK; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uW, uD;\nfloat h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }\nfloat n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }\n' + CLOUD).replace('#include <opaque_fragment>', 'outgoingLight *= mix(vec3(1.), vec3(.84, .84, .95), cloudShade(vW.xz, uW) * (1. - uD));\n#include <opaque_fragment>'); }; return m; }
export function soft(u = {}, shell = false) {
  u.uT ??= { value: 0 }; u.uC ??= { value: 1 }; u.uD = DUSK; u.uW = WIND; u.uWall ??= { value: new THREE.Color('#fff') };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VTX).replace('#include <begin_vertex>', VPOS);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uC, uD, uW; uniform vec3 uWall; varying float vS; varying vec3 vW; varying vec3 vL; varying vec3 vNo;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      ${CLOUD}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float n = n3(vW * 1.6); diffuseColor.rgb *= .965 + n * .07;
        if (vS > .5 && vS < 1.5) { float g = sin(vW.x * 22. + vW.y * 24. + n3(vW * vec3(1.6, 1.6, .45)) * 9.); diffuseColor.rgb *= 1. + g * .022; }
        else if (vS > 1.5 && vS < 2.5) { float g = sin(vW.x * 46.) * sin((vW.y + vW.z) * 46.); diffuseColor.rgb *= 1. + g * .03; }
        else if (vS > 2.5 && vS < 3.5) { diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1.1, .82), smoothstep(.45, .8, n3(vW * 2.6))); }
        ${shell ? `if (vL.x > -5.06 && vL.z > -3.98 && vL.x < 5.3 && vL.z < 4.3) { // 牆角和地板交界的柔和暗部＋牆色反光
          float fx = smoothstep(0., 1.5, vL.x + 5.03), fz = smoothstep(0., 1.5, vL.z + 3.95), fy = smoothstep(0., 1.5, vL.y);
          float up = step(.6, vNo.y) * step(vL.y, .3), ao = up > .5 ? mix(.55, 1., fx) * mix(.55, 1., fz) : mix(.62, 1., fy) * (vNo.x > .5 ? mix(.66, 1., fz) : 1.) * (vNo.z > .5 ? mix(.66, 1., fx) : 1.);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uWall * 1.25, up * (1. - min(fx, fz)) * .55); diffuseColor.rgb *= mix(vec3(.62, .5, .8), vec3(1.), ao); }` : ''}
        float l = dot(diffuseColor.rgb, vec3(.3, .58, .12)); diffuseColor.rgb = mix(vec3(l) * vec3(1.0, .96, .9) * .75 + vec3(.2, .185, .17), diffuseColor.rgb, uC); }`)
      .replace('#include <opaque_fragment>', `if (vW.y > -1.2 && vW.z > -24.) outgoingLight *= mix(vec3(1.), vec3(.84, .84, .95), cloudShade(vW.xz, uW) * (1. - uD));
        float rim = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 3.);
        outgoingLight += diffuseColor.rgb * rim * vec3(.34, .30, .38);
        { vec2 rp = vec2(mod(vW.x + 6.6, 13.2) - 6.6, mod(vW.z + 6.7, 11.4) - 5.7); float in_ = smoothstep(5.6, 4.6, abs(rp.x)) * smoothstep(4.75, 4., abs(rp.y)) * smoothstep(4.2, 2.6, vW.y) * step(.2, vW.y) * step(abs(vW.x), 19.) * step(vW.z, 15.); outgoingLight += diffuseColor.rgb * vec3(1.02, .66, .34) * uD * in_ * (.5 + .55 * exp(-dot(rp, rp) * .05)); }
        if (vS > 3.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb * vec3(1.5, 1.18, .72), uD);
        #include <opaque_fragment>`);
  };
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VTX).replace('#include <begin_vertex>', VPOS); };
  m.userData = { u, d }; return m;
}
export const plain = soft();
const geoCache = new Map();
export const cached = (k, f) => { if (!geoCache.has(k)) { let g = f(); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); geoCache.set(k, g); } return geoCache.get(k); };
export const W = 1, F = 2, L = 3, G = 4; // 木紋、布紋、葉影、會亮的燈

export class Batch { // 很多小零件烘成一個 mesh；Batch.lo 打開時用較少的面
  static lo = false;
  constructor(pop = false) { this.p = []; this.i = []; this.n = []; this.c = []; this.v = []; this.s = []; this.m = new THREE.Matrix4(); this.pop = pop; this.k = 0; this.lead = 0; }
  kind(k) { this.k = k; return this; }
  at(x, y, z, ry, f, s = 1) { const o = this.m.clone(); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s))); const e = new THREE.Vector3().setFromMatrixPosition(this.m), q = this.piv; this.piv ??= [e.x, e.z]; f(this); this.piv = q; this.m = o; return this; }
  add(g, col, x, y, z, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, g: grad = .6, k = this.k, nc } = {}) {
    const nq = nc && new THREE.Vector3(...nc).applyMatrix4(this.m); // nc：法線改從樹冠中心往外，葉片才會連成一團柔和的明暗
    const m = this.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
    const nm = new THREE.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), e = new THREE.Vector3().setFromMatrixPosition(m);
    const px = this.piv ? this.piv[0] : e.x, pz = this.piv ? this.piv[1] : e.z, dl = this.pop ? this.lead + (px + 5) * .055 + (pz + 4) * .02 : -9;
    let top, bot; if (Array.isArray(col)) { bot = C(col[0]); top = C(col[1]); grad = 1; } else { top = C(col); bot = top.clone(); bot.r *= STYLE.shade[0]; bot.g *= STYLE.shade[1]; bot.b *= STYLE.shade[2]; }
    const ys = [], b0 = this.p.length / 3, I = g.index; if (I) for (let i = 0; i < I.count; i++) this.i.push(b0 + I.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(b0 + i); let lo = 1e9, hi = -1e9;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); ys.push(v.y); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); if (nq) v.sub(nq).normalize(); else v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.v.push(px, dl, pz); this.s.push(k); }
    for (const y of ys) { const t = hi - lo < 1e-4 ? 1 : (y - lo) / (hi - lo), q = 1 - (1 - t) * grad; this.c.push(bot.r + (top.r - bot.r) * q, bot.g + (top.g - bot.g) * q, bot.b + (top.b - bot.b) * q); }
    return this;
  }
  box(w, h, d, col, x = 0, y = 0, z = 0, o = {}) { const r = Math.min(o.r ?? STYLE.round, w / 2.05, h / 2.05, d / 2.05); return this.add(cached(`b${w},${h},${d},${r},${Batch.lo}`, () => new RoundedBoxGeometry(w, h, d, Batch.lo || Math.max(w, h, d) < .3 ? 1 : 2, r)), col, x, y + h / 2, z, o); }
  cyl(rt, rb, h, col, x = 0, y = 0, z = 0, o = {}) { return this.add(cached(`c${rt},${rb},${h},${Batch.lo}`, () => { const e = Math.min(.09, h / 3, Math.max(rt, .02) / 2); return new THREE.LatheGeometry([[0, -h / 2], [rb - e, -h / 2], [rb, -h / 2 + e], [rt, h / 2 - e], [rt - e, h / 2], [0, h / 2]].map(p => new THREE.Vector2(Math.max(p[0], 0), p[1])), Batch.lo || rb < .1 ? 9 : rb > .9 ? 48 : 20); }), col, x, y + h / 2, z, o); }
  sph(r, col, x = 0, y = 0, z = 0, o = {}) { return this.add(cached(`s${o.lo || 0},${Batch.lo}`, () => o.lo === 2 || Batch.lo && o.lo ? new THREE.SphereGeometry(1, 6, 4) : Batch.lo ? new THREE.SphereGeometry(1, 10, 7) : o.lo === 2 ? new THREE.SphereGeometry(1, 7, 5) : new THREE.SphereGeometry(1, o.lo ? 10 : 18, o.lo ? 7 : 13)), col, x, y, z, { ...o, sx: r * (o.sx ?? 1), sy: r * (o.sy ?? 1), sz: r * (o.sz ?? 1) }); }
  cap(r, l, col, x, y, z, o) { return this.add(cached(`k${r},${l},${Batch.lo}`, () => Batch.lo || r < .06 ? new THREE.CapsuleGeometry(r, l, 2, 6) : new THREE.CapsuleGeometry(r, l, 4, 10)), col, x, y, z, o); }
  tor(r, t, col, x, y, z, o) { return this.add(cached(`t${r},${t}`, () => new THREE.TorusGeometry(r, t, 8, 22)), col, x, y, z, o); }
  geo() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aP', this.v, 3], ['aS', this.s, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(this.i); return g; }
  mesh(mat = plain, cast = true) { return meshOf(this.geo(), mat, cast); }
}
export function meshOf(geo, mat = plain, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; m.customDepthMaterial = mat.userData.d; if (cast) geo.computeBoundingSphere(); m.frustumCulled = true; return m; }

export function sticker(w, h, draw, { glow = 0, ppm = 110 } = {}) {
  const c = document.createElement('canvas'); c.width = w * ppm; c.height = h * ppm; const x = c.getContext('2d'); x.scale(ppm, ppm); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .9, emissive: '#fff', emissiveMap: t, emissiveIntensity: glow }));
  m.receiveShadow = !glow; return m;
}
export const words = (lines, bg, r = .16) => (x, w, h) => {
  x.fillStyle = bg; x.beginPath(); x.roundRect(.02, .02, w - .04, h - .04, r); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle';
  const tot = lines.reduce((a, l) => a + l[1] * 1.25, 0); let y = (h - tot) / 2;
  for (const [t, s, col] of lines) { x.fillStyle = col; x.font = `900 ${s}px ${FONT}`; x.fillText(t, w / 2, y + s * .66); y += s * 1.25; }
};

/* ───────── 小人：身體、頭、兩隻手臂分開，才能做動作 ───────── */
const SKIN = ['#ffdfc4', '#fbd2ac', '#efbd93', '#cf9a72'], HAIR = ['#5a3b4a', '#3a3558', '#8a5640', '#6b4638', '#b87148', '#454468', '#7a5a86'];
const TOPS = ['#ff9d8a', '#6cc6e8', '#ffd05e', '#8fd694', '#c6a2f0', '#ff8fb0', '#5fa8e8', '#fff3dc'], LEGS = ['#4a5688', '#6b5a8e', '#8a6a5a', '#3f4a78', '#b0607a'];
const STYLES = ['short', 'bob', 'bun', 'long', 'curly', 'side', 'pony'];
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(92,58,120,.55)'); g.addColorStop(.55, 'rgba(92,58,120,.34)'); g.addColorStop(1, 'rgba(92,58,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }), blobGeo = new THREE.PlaneGeometry(1, 1);

export function look(o) { return { ...o, skin: o.skin || pick(SKIN), hair: o.hair || pick(HAIR), top: o.top || pick(TOPS), leg: o.leg || pick(LEGS), style: o.style || pick(STYLES), skirt: o.skirt ?? rnd() < .3 }; }
export function body(b, o) {
  const sit = o.sit, by = sit ? .42 : .68; b.kind(F);
  if (!o.robe) for (const s of [-1, 1]) {
    if (sit) { b.cap(.135, .2, o.leg, s * .17, .36, .24, { rx: Math.PI / 2 }); b.sph(.165, '#fff8ea', s * .17, .24, .48, { sy: .75, lo: 1, k: 0 }); b.sph(.17, '#ff9d8a', s * .17, .19, .48, { sy: .35, lo: 1, k: 0 }); }
    else { b.cap(.13, .22, o.leg, s * .17, .34, 0); b.sph(.115, '#fff8ea', s * .17, .22, 0, { sy: .6, lo: 1 }); b.sph(.17, o.shoe || '#fff8ea', s * .17, .13, .06, { sz: 1.4, sy: .7, lo: 1, k: 0 }); b.sph(.175, '#e9a48e', s * .17, .07, .06, { sz: 1.4, sy: .32, lo: 1, k: 0 }); }
  }
  const long = o.robe && !sit;
  b.cyl(.22, o.robe ? .46 : .34, long ? 1.04 : .62, o.top, 0, long ? .08 : by - .2, 0);
  if (!o.robe && o.skirt && !sit) b.cyl(.3, .45, .3, o.leg, 0, by - .3, 0); else if (!o.robe) b.tor(.315, .035, o.leg, 0, by - .12, 0, { rx: Math.PI / 2 });
  b.tor(.17, .055, o.robe ? o.robe : '#fff8ea', 0, by + .4, .02, { rx: Math.PI / 2 - .15, k: 0 });
  if (o.robe) { b.box(.14, .52, .05, o.robe, 0, by - .12, .29, { r: .02, rx: -.16 }); }
  else if (o.apron) { b.box(.5, .5, .08, '#fff8ea', 0, by - .12, .28, { r: .05, rx: -.12 }); b.box(.2, .13, .05, '#f0776a', 0, by - .02, .35, { r: .03, rx: -.12, k: 0 }); }
  else if (rnd() < .5) for (const y of [.12, .24]) b.tor(.27 - y * .1, .022, '#fff8ea', 0, by + y - .04, 0, { rx: Math.PI / 2 }); else for (const y of [.05, .17]) b.sph(.028, '#fff8ea', 0, by + y, .285 - y * .1, { lo: 2, k: 0 });
  if (o.sash) b.box(.62, .13, .54, o.sash, 0, by + .02, 0, { r: .06, rz: .55 });
  if (o.pack) { b.box(.52, .58, .27, '#ffcf3f', 0, by - .16, -.37, { r: .12 }); b.box(.36, .24, .1, '#f3b21f', 0, by - .1, -.52, { r: .05 }); b.box(.3, .03, .05, '#fff8ea', 0, by + .16, -.51, { r: .01 }); for (const s of [-1, 1]) b.cap(.04, .3, '#f3b21f', s * .2, by + .2, .2, { rx: .3 }); }
  if (o.wheel) { b.kind(0); for (const s of [-1, 1]) { b.tor(.44, .055, '#4a5688', s * .47, .42, -.02, { ry: Math.PI / 2 }); b.tor(.36, .02, '#c9d2f4', s * .5, .42, -.02, { ry: Math.PI / 2 }); for (let i = 0; i < 3; i++) b.box(.02, .8, .025, '#c9d2f4', s * .47, .02, -.02, { r: .005, rx: 0 }); b.cyl(.08, .08, .07, '#ffd05e', s * .48, .385, -.02, { rz: Math.PI / 2 }); b.tor(.12, .035, '#4a5688', s * .3, .13, .5, { ry: Math.PI / 2 }); b.cap(.035, .5, '#8f9bd0', s * .42, .72, .02, { rx: Math.PI / 2 }); } b.box(.74, .12, .66, '#5fa8e8', 0, .28, .02, { r: .05 }); b.box(.74, .62, .1, '#5fa8e8', 0, .36, -.36, { r: .05 }); b.cap(.04, .18, '#4a5688', -.34, 1.0, -.46, { rx: 1.2 }); b.cap(.04, .18, '#4a5688', .34, 1.0, -.46, { rx: 1.2 }); }
  b.kind(0); return by;
}
export function head(b, o) { // 原點在脖子
  const H = .62; b.kind(0);
  b.sph(.6, o.skin, 0, H, 0, { sx: 1.06, sy: .94, g: .26 });
  for (const s of [-1, 1]) {
    b.sph(.115, o.skin, s * .62, H - .06, -.02, { sx: .6, lo: 1 });
    b.sph(.078, '#40304f', s * .215, H - .05, .565, { sy: 1.5, sz: .5, g: 0, lo: 1 }); b.sph(.027, '#fff', s * .215 + .026, H + .01, .605, { g: 0, lo: 2 }); b.sph(.014, '#fff', s * .215 - .02, H - .09, .603, { g: 0, lo: 2 });
    b.cap(.017, .07, o.hair, s * .225, H + .135, .575, { rz: Math.PI / 2 + s * .18, g: 0 });
    b.sph(.1, '#ff9f98', s * .375, H - .18, .465, { sy: .6, sz: .4, g: 0, lo: 1 });
  }
  if (o.mouth === 'o') b.sph(.05, '#a34a58', 0, H - .19, .57, { sy: 1.2, sz: .4, g: 0, lo: 1 }); else b.add(cached('smile', () => new THREE.TorusGeometry(.08, .018, 6, 10, Math.PI)), '#8a4552', 0, H - .15, .575, { rz: Math.PI, rx: .1, g: 0 });
  const h = o.hair, capG = cached('cap' + Batch.lo, () => new THREE.SphereGeometry(.66, Batch.lo ? 12 : 24, Batch.lo ? 6 : 12, 0, Math.PI * 2, 0, Math.PI * .5)); b.kind(F);
  b.add(capG, h, 0, H + .05, -.05, { rx: -.44, sx: 1.05, g: .4 }); b.sph(.6, h, 0, H - .02, -.13, { sx: 1.07, sy: .95, g: .5 });
  const fr = o.fringe ?? pick([0, 1, 2]);
  for (let i = -2; i <= 2; i++) { const a = i * .36 + (fr === 1 ? .16 : fr === 2 ? -.16 : 0); b.sph(.21, h, Math.sin(a) * .5, H + .37 - Math.abs(i) * .035, Math.cos(a) * .47, { sx: .82, sy: 1.02 - Math.abs(i) * .08, sz: .5, rz: -a * .7, g: .22, lo: 1 }); }
  b.sph(.1, h, .05, H + .68, -.05, { sy: .7, rz: .4, lo: 1 });
  const st = o.style;
  if (st === 'bob') for (const s of [-1, 1]) b.sph(.28, h, s * .5, H - .2, .0, { sy: 1.45, sx: .66 });
  if (st === 'bun') { b.sph(.27, h, 0, H + .76, -.14); b.tor(.17, .045, '#ff8a7a', 0, H + .58, -.12, { rx: Math.PI / 2, k: 0 }); }
  if (st === 'long') { for (const [x, l, y] of [[-.42, .6, -.36], [-.15, .74, -.44], [.15, .74, -.44], [.42, .6, -.36]]) b.cap(.21, l, h, x, H + y, -.44 + Math.abs(x) * .3, { rz: -x * .16, sz: .92, g: .34 }); b.sph(.44, h, 0, H - .3, -.34, { sx: 1.2, sy: .9, sz: .62 }); for (const s of [-1, 1]) b.sph(.2, h, s * .55, H - .28, -.02, { sy: 1.9, sx: .6 }); }
  if (st === 'side') for (const s of [-1, 1]) { b.sph(.23, h, s * .72, H - .2, -.12, { sy: 1.6 }); b.sph(.09, '#ffd05e', s * .63, H + .08, -.1, { lo: 1, k: 0 }); }
  if (st === 'pony') { b.sph(.24, h, 0, H + .25, -.72, { sy: 1.2 }); b.sph(.2, h, 0, H - .12, -.86, { sy: 1.5 }); b.sph(.09, '#6cc6e8', 0, H + .4, -.62, { lo: 1, k: 0 }); }
  if (st === 'curly') for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; b.sph(.21, h, Math.cos(a) * .5, H + .34 + Math.sin(i * 2.1) * .1, Math.sin(a) * .42 - .12, { lo: 1 }); }
  if (st === 'spiky') for (const [x, y, z, rz, rx] of [[0, .72, 0, 0, 0], [-.38, .6, 0, .6, 0], [.38, .6, 0, -.6, 0], [-.68, .2, -.05, 1.35, 0], [.68, .2, -.05, -1.35, 0], [0, .5, -.45, 0, -.8], [-.25, .68, .2, .3, .4], [.25, .68, .2, -.3, .4]]) b.add(cached('spike', () => new THREE.ConeGeometry(.24, .48, 10)), h, x, H + y, z, { rz, rx, g: .2 });
  b.kind(0);
  if (o.glasses) { for (const s of [-1, 1]) b.tor(.135, .02, '#5a4a6a', s * .215, H - .05, .61, { g: 0 }); b.cap(.014, .1, '#5a4a6a', 0, H - .04, .64, { rz: Math.PI / 2 }); }
  if (o.hat === 'chef') { b.cyl(.44, .4, .26, '#fffdf6', 0, H + .5, -.06); b.sph(.5, '#fffdf6', 0, H + .92, -.06, { sy: .62 }); }
}
export function arm(b, o, s) { // 原點在肩膀，手往下
  b.kind(F).cap(.105, .16, o.top, 0, -.11, 0); b.kind(0).cap(.082, .12, o.robe ? o.top : o.skin, 0, -.3, 0); b.sph(.115, o.skin, 0, -.44, 0, { lo: 1 }); b.sph(.045, o.skin, -s * .08, -.4, .05, { lo: 2 });
  if (o.hold && s === 1) o.hold(b); if (o.holdL && s === -1) o.holdL(b);
}
const faceCache = new Map(), faceGeo = (key, f) => { if (!faceCache.has(key)) { const b = new Batch(); f(b); faceCache.set(key, b.geo()); } return faceCache.get(key); };
function lids(o, happy) { return faceGeo(`${o.skin}${o.hair}${happy}`, b => { for (const s of [-1, 1]) { b.sph(.105, o.skin, s * .215, .57, .56, { sy: 1.4, sz: .56, g: 0, lo: 1 }); b.add(cached('lid', () => new THREE.TorusGeometry(.07, .017, 5, 9, Math.PI)), '#40304f', s * .215, happy ? .535 : .575, .612, { rz: happy ? 0 : Math.PI, sy: happy ? 1.1 : .6, g: 0 }); } }); }
const mouthGeo = () => faceGeo('mouth', b => { b.sph(.088, '#8a3f50', 0, 0, 0, { sz: .45, g: 0, lo: 1 }); b.sph(.052, '#ff9aa0', 0, -.035, .018, { sz: .5, sy: .7, g: 0, lo: 1 }); });
export class Person {
  constructor(o) {
    o = this.o = look(o); const g = this.g = new THREE.Group(); this.k = o.s || .92;
    const mk = (f, cast) => { const b = new Batch(); const r = f(b); const m = b.mesh(plain, false); g.add(m); return [m, r]; };
    const [bm, by] = mk(b => body(b, o)); this.body = bm; this.by = by;
    this.head = mk(b => head(b, o))[0]; this.head.position.y = by + .32;
    this.arms = [-1, 1].map(s => { const m = mk(b => arm(b, o, s))[0]; m.position.set(s * .28, by + .3, .03); return m; });
    if (!(this instanceof Bot)) { const add = (g, y = 0, z = 0) => { const m = new THREE.Mesh(g, plain); m.visible = false; m.position.set(0, y, z); this.head.add(m); return m; }; this.lid = add(lids(o, 0)); this.joy = add(lids(o, 1)); this.mouth = add(mouthGeo(), .435, .572); }
    this.blink = rnd(1, 5); this.joyT = 0; this.lookT = 0; this.look = null; this.hy = 0; this.lag = rnd(.05, .4);
    this.sh = new THREE.Mesh(blobGeo, blobMat); this.sh.rotation.x = -Math.PI / 2; this.sh.position.set(-.18, .025, -.16); this.sh.scale.set(1.5, 1.35, 1); this.sh.renderOrder = 1; g.add(this.sh);
    this.rest = o.arm || [.32, .32]; this.cur = [...this.rest]; this.vel = [0, 0]; this.az = [...this.rest]; this.ax = [0, 0]; this.goal = [...this.rest];
    this.home = [o.x || 0, o.z || 0, o.ry || 0]; this.y = o.y || 0; this.p = [this.home[0], this.home[1]]; this.ry = this.fy = this.home[2]; this.to = null;
    this.ph = rnd(6.28); this.hopN = 0; this.hopT = 0; this.nodT = 0; this.armT = 0; this.talk = 0; this.pop = 1; this.sp = 1;
    g.position.set(this.p[0], this.y, this.p[1]); g.rotation.y = this.ry; g.scale.setScalar(this.k); this.writeT = this.clapT = 0; this.sync(0);
  }
  far(v) { // 遠看時改用一整塊的簡化版，手機才跑得動
    if (v === !!this.isFar || this instanceof Bot) return; this.isFar = v; if (!this.low) { const o = this.o, q = Batch.lo; Batch.lo = true; const b = new Batch(), by = body(b, o); b.at(0, by + .32, 0, 0, b => head(b, o)); for (const s of [-1, 1]) b.at(s * .28, by + .3, .03, 0, b => { b.m.multiply(new THREE.Matrix4().makeRotationZ(s * this.rest[s > 0 ? 1 : 0])); arm(b, o, s); }); Batch.lo = q; this.low = b.mesh(plain, false); this.g.add(this.low); }
    this.low.visible = v; this.body.visible = this.head.visible = this.sh.visible = !v; for (const m of this.arms) m.visible = !v; }
  watch(target, d) { this.look = target; this.lookT = d + this.lag; } // 頭轉向說話的人，每個人慢一點點不同步
  write(d) { this.writeT = d; } clap(d) { this.clapT = d; this.joyT = d; }
  raise(a, d) { this.goal = [this.rest[0], a]; this.armT = d; }
  sync(t = 0) { const w = this.to ? Math.sin(t * 11) * .75 : 0; this.arms.forEach((m, i) => { const s = i ? 1 : -1; let z = this.cur[i], x = -Math.min(z, 1.2) * .25 + s * w;
      if (this.clapT > 0) { x = -1.3; z = -.12 - Math.abs(Math.sin(t * 12 + this.ph)) * .3; } else if (this.writeT > 0 && i) { x = -1.05 + Math.sin(t * 15 + this.ph) * .07; z = .1 + Math.sin(t * 6 + this.ph) * .12; }
      this.az[i] += (z - this.az[i]) * .45; this.ax[i] += (x - this.ax[i]) * .45; m.rotation.z = s * this.az[i]; m.rotation.x = this.ax[i]; }); }
  step(dt, t, still) {
    const e = 1 - Math.exp(-dt * 9), g = this.g;
    if (this.armT > 0 && (this.armT -= dt) <= 0) this.goal = [...this.rest];
    for (const i of [0, 1]) { this.vel[i] += ((this.goal[i] - this.cur[i]) * 190 - this.vel[i] * 14) * dt; this.cur[i] += this.vel[i] * dt; } // 彈簧：手舉起來會微微過頭再回彈
    let y = this.y, tilt = 0;
    if (this.to) { const dx = this.to[0] - this.p[0], dz = this.to[1] - this.p[1], l = Math.hypot(dx, dz), v = 1.9 * dt; if (l <= v) { this.p = [this.to[0], this.to[1]]; this.fy = this.to[2] ?? this.fy; this.to = null; } else { this.p[0] += dx / l * v; this.p[1] += dz / l * v; this.fy = Math.atan2(dx, dz); y += Math.abs(Math.sin(t * 11)) * .09; tilt = Math.sin(t * 11) * .09; } }
    let d = this.fy - this.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); this.ry += d * (1 - Math.exp(-dt * 7));
    let sq = 0; if (this.hopN > 0) { this.hopT += dt * 1.95; if (this.hopT >= 1) { this.hopT = 0; this.hopN--; } const h = this.hopT; if (h < .2) sq = -Math.sin(h / .2 * Math.PI) * .13; else if (h < .82) { const u = (h - .2) / .62; y += Math.sin(u * Math.PI) * .38; sq = Math.cos(u * Math.PI * 2) * .05 + .03; } else sq = -Math.sin((h - .82) / .18 * Math.PI) * .1; } // 先蹲、伸展、落地壓扁
    const br = still ? 0 : Math.sin(t * 2.3 + this.ph), w = this.k * this.pop; if (this.talk > 0) this.talk -= dt; if (this.nodT > 0) this.nodT -= dt;
    g.position.set(this.p[0], y, this.p[1]); g.rotation.set(0, this.ry, tilt); g.scale.set(w * (1 - br * .008 - sq * .6), w * (1 + br * .016 + sq), w * (1 - br * .008 - sq * .6)); g.visible = this.pop > .02;
    let hy = still ? 0 : Math.sin(t * .7 + this.ph * 2) * .13; if (this.lookT > 0) { this.lookT -= dt; const q = this.look?.p; if (q && !this.to) { let a = Math.atan2(q[0] - this.p[0], q[1] - this.p[1]) - this.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); hy = Math.max(-1, Math.min(1, a)) + hy * .3; } }
    this.hy += (hy - this.hy) * (1 - Math.exp(-dt * 6)); const lean = this.talk > 0 ? Math.sin(t * 5 + this.ph) * .05 : 0;
    this.head.rotation.set((this.nodT > 0 ? Math.max(0, Math.sin(this.nodT * 9)) * .24 : 0) + (this.talk > 0 ? Math.sin(t * 13) * .05 : 0), this.hy, (still ? 0 : Math.sin(t * .9 + this.ph) * .035) + lean);
    if (this.lid) { if (!still) this.blink -= dt; if (this.blink < -.11) this.blink = 1.6 + Math.abs(Math.sin(t * 7 + this.ph)) * 3.6; if (this.hopN > 0) this.joyT = .9; if (this.joyT > 0) this.joyT -= dt; this.joy.visible = this.joyT > 0; this.lid.visible = !this.joy.visible && this.blink < 0; const m = this.talk > 0 ? Math.abs(Math.sin(t * 11 + Math.sin(t * 4.3) * 2)) : 0; this.mouth.visible = m > .12; this.mouth.scale.set(.75 + m * .3, .35 + m * .85, 1); }
    this.sh.position.y = .025 - (y - this.y) / w; if (this.writeT > 0) this.writeT -= dt; if (this.clapT > 0) this.clapT -= dt; this.sync(t);
  }
  say() { return [0, this.by + (this.o?.hat === 'chef' ? 2.45 : 1.75), 0]; }
}
/* 機器人也用同一套介面 */
export class Bot extends Person {
  constructor(o) { super({ ...o, skin: '#fff', hair: '#fff', top: '#fff', leg: '#fff', style: 'short' }); this.g.children.filter(m => m !== this.sh).forEach(m => this.g.remove(m)); const c = o.tone || '#f0776a', g = this.g;
    const mk = f => { const b = new Batch(); f(b); const m = b.mesh(plain, false); g.add(m); return m; };
    this.body = mk(b => { b.cyl(.44, .56, .72, '#fff8ea'); b.tor(.5, .05, c, 0, .16, 0, { rx: Math.PI / 2 }); b.box(.34, .24, .06, '#e6defa', 0, .32, .45, { r: .05 }); b.sph(.05, c, -.07, .44, .5, { lo: 1 }); b.sph(.05, '#6cd6c4', .08, .44, .5, { lo: 1 }); });
    this.head = mk(b => { b.box(1.2, .88, .92, '#fff8ea', 0, 0, 0, { r: .3 }); b.box(.94, .56, .1, '#4a3f86', 0, .16, .43, { r: .05, g: 0 }); for (const s of [-1, 1]) { b.sph(.085, '#8ff0dc', s * .21, .47, .49, { g: 0, lo: 1, sy: 1.25 }); b.cyl(.14, .14, .12, c, s * .62, .36, 0, { rz: Math.PI / 2 }); } b.add(cached('smile', () => new THREE.TorusGeometry(.08, .018, 6, 10, Math.PI)), '#8ff0dc', 0, .32, .49, { rz: Math.PI, g: 0 }); b.cyl(.035, .035, .24, c, 0, .86, 0); b.sph(.11, c, 0, 1.16, 0, { lo: 1 }); }); this.head.position.y = .76;
    this.arms = [-1, 1].map(s => { const m = mk(b => { b.cap(.09, .22, '#d8cff6', 0, -.16, 0); b.sph(.12, '#fff8ea', 0, -.36, 0, { lo: 1 }); }); m.position.set(s * .5, .6, .03); return m; }); }
  say() { return [0, 2.35, 0]; }
}

/* ───────── 植物與戶外 ───────── */
const leafG = () => cached('leaf', () => { const g = new THREE.BufferGeometry(), p = [[0, -1, 0], [.62, -.25, .12], [.5, .45, .1], [0, 1, 0], [-.5, .45, .1], [-.62, -.25, .12]], t = [0, 1, 5, 1, 2, 5, 2, 4, 5, 2, 3, 4], a = t.flatMap(i => p[i]); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; });
const Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), V = new THREE.Vector3(), E = new THREE.Euler();
export function crown(b, x, y, z, r, pal, hi, n, c = [x, y, z], size = .3) { // 一團樹冠：裡面一顆深色核心，外面貼滿朝外的小葉片
  b.kind(L).sph(r * .9, pal, x, y, z, { sy: .92, nc: c });
  for (let i = 0; i < n; i++) { const u = rnd(-.75, 1), a = rnd(6.283), s = Math.sqrt(1 - u * u); V.set(Math.cos(a) * s, u, Math.sin(a) * s); const px = x + V.x * r * .95, py = y + V.y * r * .88, pz = z + V.z * r * .95; V.x += rnd(-.5, .5); V.y += rnd(-.35, .5); V.z += rnd(-.5, .5); Q.setFromUnitVectors(Z, V.normalize()); E.setFromQuaternion(Q); const t = (u + 1) / 2 + rnd(-.25, .25); b.add(leafG(), t > .82 ? [pal[1], hi] : t > .4 ? [pal[1], pal[1]] : pal, px, py, pz, { rx: E.x, ry: E.y, rz: E.z + rnd(-.8, .8), sx: size, sy: size * 1.15, sz: size, nc: c }); }
  b.kind(0); }
export function tree(b, x, z, s = 1, kind = 0) {
  const pal = [['#3f9a78', '#9fd85a'], ['#3a9088', '#86cf7c'], ['#d9729e', '#ffbccf']][kind], hi = ['#d2f07c', '#bdeb95', '#ffe3ec'][kind], n = b.constructor.lo ? 26 : 74;
  b.at(x, 0, z, rnd(6), b => { b.kind(W).cyl(.2, .36, 1.55, '#b07a5a', 0, 0, 0); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; b.cap(.1, .32, '#b07a5a', Math.cos(a) * .32, .1, Math.sin(a) * .32, { rz: Math.cos(a) * 1.1, rx: -Math.sin(a) * 1.1 }); } b.cap(.08, .5, '#b07a5a', .34, 1.55, 0, { rz: -.8 }); b.cap(.08, .5, '#b07a5a', -.34, 1.45, .1, { rz: .8 });
    const c = [0, 2.1, 0]; for (const [px, py, pz, r] of [[0, 2.55, 0, 1.2], [-.8, 2.05, .35, .85], [.85, 2.1, .1, .9], [.1, 2, -.8, .85], [.15, 1.95, .85, .78], [-.15, 3.35, 0, .78]]) crown(b, px, py, pz, r, pal, hi, Math.round(n * r * r), c);
    if (!kind) for (let i = 0; i < 6; i++) { const a = i * 1.7; b.sph(.17, '#ff8a6b', Math.cos(a) * 1.32, 2.15 + (i % 3) * .42, Math.sin(a) * 1.32, { lo: 1 }); b.sph(.04, '#8a5a3a', Math.cos(a) * 1.32, 2.33 + (i % 3) * .42, Math.sin(a) * 1.32, { lo: 2 }); } }, s);
}
const blade = () => cached('blade', () => new THREE.ConeGeometry(.13, .75, 5));
export function tuft(b, x, z, s = 1) { b.kind(L); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + rnd(.6), l = rnd(.8, 1.15) * s; b.add(blade(), ['#5fae74', '#d3ec86'], x + Math.cos(a) * .2 * s, .32 * l, z + Math.sin(a) * .2 * s, { rx: Math.sin(a) * .5, rz: -Math.cos(a) * .5, sx: s, sz: s * .6, sy: l }); } b.kind(0); }
export function sprout(b, x, y, z, s = .7) { for (let k = 0; k < 3; k++) b.add(blade(), ['#5fae74', '#b9e070'], x + (k - 1) * .09, y, z, { rz: (1 - k) * .4, sx: .6, sz: .6, sy: s }); }
export function flower(b, x, z, col) { b.cyl(.03, .03, .32, '#6fb768', x, 0, z); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; b.sph(.115, col, x + Math.cos(a) * .125, .36, z + Math.sin(a) * .125, { sy: .5, g: 0, lo: 2 }); } b.sph(.085, '#ffd75e', x, .4, z, { g: 0, lo: 2 }); }
export const bush = (b, x, z, s = 1) => { const p = ['#4c9f74', '#abdc62'], c = [x + .2 * s, .1, z]; crown(b, x, .42 * s, z, .62 * s, p, '#daf28c', 46, c, .2 * s); crown(b, x + .55 * s, .32 * s, z + .15, .46 * s, p, '#daf28c', 30, c, .19 * s); };
export const pot = (b, x, z, s = 1, c = '#f0a07a') => b.at(x, 0, z, rnd(6), b => { b.cyl(.34, .24, .5, c); b.tor(.32, .05, c, 0, .48, 0, { rx: Math.PI / 2 }); b.kind(L); for (let i = 0; i < 7; i++) { const a = i * .9; b.sph(.2, ['#3f8f78', '#a9d95e'], Math.cos(a) * .24, .82 + (i % 3) * .16, Math.sin(a) * .24, { sy: 1.7, sx: .6, rz: -Math.cos(a) * .6, rx: Math.sin(a) * .6, lo: 1 }); } b.kind(0); }, s);
