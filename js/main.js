import * as THREE from 'three';
import { ROOM_MODULES } from './rooms/index.js';
import { courseById, EXPO } from './data/courses.js';
import { disposeScene } from './lib/kit.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#c');
const LITE_KEY = 'tie-lite';
let lite = localStorage.getItem(LITE_KEY) === '1' || new URLSearchParams(location.search).has('lite');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  showNoWebGL(); throw e;
}
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
function applyQuality() {
  renderer.setPixelRatio(lite ? 1 : Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  $('#lite').setAttribute('aria-pressed', lite ? 'true' : 'false');
  $('#lite').textContent = lite ? '流暢模式：開' : '流暢模式：關';
}

const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 120);
camera.rotation.order = 'YXZ';
let scene = new THREE.Scene();
let room = null;
let yaw = 0, pitch = -0.05;
const keys = new Set();
let moveTarget = null;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(9, 9); // 滑鼠移入前不顯示提示
let hovered = null;
let panelOpen = false;

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ───── 路由 ─────
function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '') || 'lobby';
  const [path, query = ''] = raw.split('?');
  return { path, params: new URLSearchParams(query) };
}
function goTo(path) { location.hash = '#/' + path; }
addEventListener('hashchange', () => load());

async function load() {
  const { path, params } = parseRoute();
  let moduleKey = 'lobby', course = null;
  if (path.startsWith('room/')) {
    course = courseById(path.slice(5));
    if (course && course.status === 'open' && ROOM_MODULES[course.room]) moduleKey = course.room;
    else { toast('這個展間即將開放'); goTo('lobby'); return; }
  }
  fade(true);
  closePanel();
  const mod = await ROOM_MODULES[moduleKey]();
  if (room) disposeScene(scene);
  scene = new THREE.Scene();
  room = await mod.build({ scene, lite, course, params, openPanel, toast, goTo });
  room.interactives.forEach((it) => it.object.traverse((o) => { o.userData.interactive = it; }));
  const [x, y, z] = room.spawn.pos;
  camera.position.set(x, y, z); yaw = room.spawn.yaw; pitch = -0.05; moveTarget = null;
  if (params.has('x')) camera.position.x = +params.get('x');
  if (params.has('z')) camera.position.z = +params.get('z');
  if (params.has('yaw')) yaw = +params.get('yaw');
  if (params.has('pitch')) pitch = +params.get('pitch');
  $('#where').textContent = course ? `${course.course}｜${course.teacher} 老師` : '大廳';
  $('#back').hidden = !course;
  document.title = course ? `${course.course}｜${EXPO.title}・${EXPO.subtitle}` : `${EXPO.title}｜${EXPO.subtitle}（${EXPO.term}）`;
  renderer.compile(scene, camera);
  fade(false);
  $('#loading').hidden = true;
  window.__ready = path;
  window.__tie = { room, camera, get lite() { return lite; } }; // 測試與除錯用
}

function fade(on) { $('#fade').classList.toggle('on', on); }

// ───── 面板／提示 ─────
function openPanel(title, html, opts = {}) {
  const p = $('#panel');
  $('#panel-title').textContent = title;
  const body = $('#panel-body'); body.innerHTML = html; body.scrollTop = 0;
  p.classList.toggle('wide', !!opts.wide);
  p.hidden = false; panelOpen = true; keys.clear(); moveTarget = null;
  opts.onMount?.(body);
  $('#panel-close').focus({ preventScroll: true });
}
function closePanel() { $('#panel').hidden = true; panelOpen = false; }
$('#panel-close').addEventListener('click', closePanel);
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2200);
}

// ───── 輸入 ─────
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closePanel(); return; }
  if (panelOpen || e.target.closest?.('input,textarea')) return;
  keys.add(e.key.toLowerCase()); moveTarget = null;
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

let drag = null;
canvas.addEventListener('pointerdown', (e) => {
  drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  setPointer(e);
  if (drag && drag.id === e.pointerId) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    const k = e.pointerType === 'touch' ? 0.006 : 0.004;
    yaw -= dx * k; pitch = Math.max(-1.2, Math.min(1.0, pitch - dy * k));
    drag.x = e.clientX; drag.y = e.clientY;
  }
});
canvas.addEventListener('pointerup', (e) => {
  if (drag && drag.moved < 8) click(e);
  drag = null;
});
canvas.addEventListener('pointerleave', () => { hovered = null; canvas.style.cursor = ''; $('#hint').hidden = true; });

function setPointer(e) {
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / innerHeight) * 2 + 1;
}
function pick() {
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(scene.children, true);
  for (const h of hits) {
    if (h.distance > 40) break;
    if (h.object.userData.interactive) return { it: h.object.userData.interactive, hit: h };
    if (room.floors.includes(h.object) || h.point.y < 0.08) return { floor: h.point, hit: h };
    return { hit: h };
  }
  return {};
}
function click(e) {
  if (panelOpen || !room) return;
  setPointer(e);
  const r = pick();
  if (r.it) { r.it.onClick(); return; }
  if (r.floor) { moveTarget = new THREE.Vector3(r.floor.x, 0, r.floor.z); showRipple(r.floor); }
}
const ripple = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.25, 24), new THREE.MeshBasicMaterial({ color: 0xffb627, transparent: true }));
ripple.rotation.x = -Math.PI / 2;
let rippleT = 0;
function showRipple(p) { ripple.position.set(p.x, 0.03, p.z); scene.add(ripple); rippleT = 1; }

$('#lite').addEventListener('click', () => {
  lite = !lite; localStorage.setItem(LITE_KEY, lite ? '1' : '0'); applyQuality(); load();
});
$('#help').addEventListener('click', () => openPanel('怎麼逛', `
  <ul>
    <li><b>電腦</b>：WASD／方向鍵移動，按住滑鼠拖曳轉視角，點地板走過去。</li>
    <li><b>手機／平板</b>：單指拖曳轉頭，點一下地板走過去。</li>
    <li>點<b>門</b>進入展間，點黃色 <span class="kbd">i</span> 標記看課程亮點。</li>
    <li>卡卡的話開<b>流暢模式</b>（關閉陰影、降低解析度）。</li>
    <li>看不了 3D？<a href="courses.html">文字版課程列表</a>。</li>
  </ul>`));
$('#back').addEventListener('click', () => goTo('lobby'));

// ───── 移動與碰撞 ─────
const SPEED = 3.2;
function blocked(x, z) {
  const b = room.bounds;
  if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return true;
  const r = 0.3;
  return room.colliders.some((c) => x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r);
}
function step(dt) {
  let f = 0, s = 0;
  if (keys.has('w') || keys.has('arrowup')) f += 1;
  if (keys.has('s') || keys.has('arrowdown')) f -= 1;
  if (keys.has('a') || keys.has('arrowleft')) s -= 1;
  if (keys.has('d') || keys.has('arrowright')) s += 1;
  if (keys.has('q')) yaw += dt * 1.8;
  if (keys.has('e')) yaw -= dt * 1.8;
  let dx = 0, dz = 0;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  if (f || s) {
    dx = (-sin * f + cos * s); dz = (-cos * f - sin * s);
    const l = Math.hypot(dx, dz); dx /= l; dz /= l;
  } else if (moveTarget) {
    const vx = moveTarget.x - camera.position.x, vz = moveTarget.z - camera.position.z;
    const l = Math.hypot(vx, vz);
    if (l < 0.15) moveTarget = null;
    else {
      dx = vx / l; dz = vz / l;
      // 讓視角慢慢轉向行進方向
      const targetYaw = Math.atan2(-vx, -vz);
      let d = targetYaw - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      yaw += d * Math.min(1, dt * 3);
    }
  }
  if (dx || dz) {
    const nx = camera.position.x + dx * SPEED * dt, nz = camera.position.z + dz * SPEED * dt;
    let moved = false;
    if (!blocked(nx, camera.position.z)) { camera.position.x = nx; moved = true; }
    if (!blocked(camera.position.x, nz)) { camera.position.z = nz; moved = true; }
    if (!moved) moveTarget = null;
  }
  camera.rotation.set(pitch, yaw, 0);
}

function updateHover() {
  if (!room || panelOpen || drag) return;
  const r = pick();
  const it = r.it || null;
  if (it !== hovered) {
    hovered = it;
    canvas.style.cursor = it ? 'pointer' : (r.floor ? 'crosshair' : '');
    const h = $('#hint');
    if (it) { h.textContent = it.hint; h.hidden = false; } else h.hidden = true;
  }
}

const clock = new THREE.Clock();
let hoverTick = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (room) {
    step(dt);
    room.update?.(t);
    if ((hoverTick += dt) > 0.08) { hoverTick = 0; updateHover(); }
  }
  if (rippleT > 0) {
    rippleT -= dt * 1.5; ripple.scale.setScalar(1 + (1 - rippleT) * 1.5); ripple.material.opacity = Math.max(0, rippleT);
    if (rippleT <= 0) scene.remove(ripple);
  }
  renderer.render(scene, camera);
}

function showNoWebGL() {
  const l = document.getElementById('loading');
  l.innerHTML = '<p>你的瀏覽器無法顯示 3D 展間。</p><p><a href="courses.html">改看文字版課程列表 →</a></p>';
}

// 先載入字型，讓畫布文字正確
async function boot() {
  applyQuality(); resize();
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('900 40px "Noto Sans TC"', '走進課堂誰來審判國民法官'),
        document.fonts.load('500 40px "Noto Sans TC"', '政大教學精進實驗計畫成果線上展'),
      ]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch {}
  await load();
  frame();
}
boot();
