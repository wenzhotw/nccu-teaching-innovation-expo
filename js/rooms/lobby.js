import * as THREE from 'three';
import { box, cyl, label, mat, PALETTE } from '../lib/kit.js';
import { EXPO, ZONES, COURSES } from '../data/courses.js';

const W = 30, D = 24, H = 7;

export async function build(ctx) {
  const { scene, lite } = ctx;
  scene.background = new THREE.Color('#f6efe2');
  scene.fog = new THREE.Fog('#f6efe2', 26, 60);

  const interactives = [];
  const colliders = [];

  // 地板＋地毯
  const floor = box(W, 0.2, D, PALETTE.floor, 0, -0.1, 0);
  scene.add(floor);
  const tiles = new THREE.Group();
  for (let i = -W / 2 + 1.5; i < W / 2; i += 3) tiles.add(box(0.04, 0.01, D, '#cbbb9f', i, 0.005, 0));
  scene.add(tiles);
  const rug = box(6, 0.03, 16, PALETTE.ink, 0, 0.015, 1);
  scene.add(rug);
  scene.add(box(5.4, 0.035, 15.4, '#2e3766', 0, 0.02, 1));

  // 牆
  const wallC = PALETTE.wall;
  scene.add(box(W, H, 0.3, wallC, 0, H / 2, -D / 2));
  scene.add(box(W, H, 0.3, wallC, 0, H / 2, D / 2));
  scene.add(box(0.3, H, D, wallC, -W / 2, H / 2, 0));
  scene.add(box(0.3, H, D, wallC, W / 2, H / 2, 0));
  // 踢腳板與腰帶
  for (const [w, d, x, z] of [[W, 0.32, 0, -D / 2], [W, 0.32, 0, D / 2], [0.32, D, -W / 2, 0], [0.32, D, W / 2, 0]]) {
    scene.add(box(w, 0.25, d, PALETTE.woodDark, x, 0.12, z));
    scene.add(box(w, 0.08, d, PALETTE.woodLight, x, 3.6, z));
  }
  // 天花板
  const ceil = box(W, 0.2, D, '#fbf7ef', 0, H, 0); ceil.castShadow = false; scene.add(ceil);
  for (let x = -12; x <= 12; x += 6) {
    const lamp = box(4, 0.08, 0.5, '#fff6dc', x, H - 0.15, 0, { emissive: '#fff1c8', emissiveIntensity: 1 });
    lamp.castShadow = false; scene.add(lamp);
  }

  // 主標題（入口正對面上方懸掛）
  const title = label([
    { text: EXPO.term + '｜教學精進實驗計畫', size: 0.22, weight: 700, color: PALETTE.teal },
    { text: EXPO.title, size: 0.75, weight: 900, color: PALETTE.ink },
    { text: EXPO.subtitle, size: 0.26, weight: 700, color: PALETTE.ink },
  ], { w: 7.6, h: 2.3, bg: PALETTE.paper, border: PALETTE.ink, radius: 0.12 });
  title.position.set(0, 4.6, -3.2);
  scene.add(title);
  for (const x of [-3.4, 3.4]) {
    const wire = cyl(0.015, 0.015, 1.3, '#555', x, 6.4, -3.2, 4); wire.castShadow = false; scene.add(wire);
  }
  // 中央導覽台
  const kiosk = new THREE.Group();
  kiosk.add(box(1.8, 1.0, 0.9, PALETTE.wood, 0, 0.5, 0));
  kiosk.add(box(1.9, 0.08, 1.0, PALETTE.woodLight, 0, 1.04, 0));
  const kLabel = label([{ text: '展覽導覽', size: 0.16, weight: 900 }, { text: '點我看說明', size: 0.1, color: '#555' }], { w: 1.2, h: 0.5 });
  kLabel.position.set(0, 0.55, 0.46); kiosk.add(kLabel);
  kiosk.position.set(0, 0, 4.2);
  scene.add(kiosk);
  colliders.push({ minX: -1.1, maxX: 1.1, minZ: 3.6, maxZ: 4.8 });
  interactives.push({ object: kiosk, hint: '展覽導覽', onClick: () => ctx.openPanel('歡迎走進課堂', introHtml()) });

  // 三個展區：左牆 AI、後牆 走出教室、右牆 方法
  const zoneWalls = {
    ai: { axis: 'x', pos: -W / 2 + 0.16, rotY: Math.PI / 2 },
    outside: { axis: 'z', pos: -D / 2 + 0.16, rotY: 0 },
    method: { axis: 'x', pos: W / 2 - 0.16, rotY: -Math.PI / 2 },
  };
  for (const zone of ZONES) {
    const list = COURSES.filter((c) => c.zone === zone.id);
    const wall = zoneWalls[zone.id];
    const spacing = 4.6;
    const span = (list.length - 1) * spacing;
    // 展區標頭
    const header = label([
      { text: zone.name, size: 0.42, weight: 900, color: PALETTE.ink },
      { text: zone.blurb, size: 0.17, color: '#444a66' },
    ], { w: Math.max(6, span + 3.4), h: 1.15, bg: PALETTE.paper, border: zone.color, radius: 0.1 });
    placeOnWall(header, wall, 0, 5.4, 0.02);
    scene.add(header);
    const stripe = box(span + 4.5, 0.14, 0.06, zone.color);
    placeOnWall(stripe, wall, 0, 4.45, 0.04, true);
    scene.add(stripe);

    list.forEach((course, i) => {
      const offset = -span / 2 + i * spacing;
      const door = makeDoor(course, zone);
      placeOnWall(door, wall, offset, 0, 0, true);
      scene.add(door);
      interactives.push({
        object: door,
        hint: course.status === 'open' ? `進入展間：${course.course}` : `${course.course}（即將開放）`,
        onClick: () => {
          if (course.status === 'open' && course.room) ctx.goTo(`room/${course.id}`);
          else ctx.openPanel(`${course.course}｜${course.teacher} 老師`, soonHtml(course, zone));
        },
      });
    });
  }

  // 植栽與長椅
  const deco = (x, z) => {
    const g = new THREE.Group();
    g.add(cyl(0.35, 0.28, 0.6, '#c96f4a', 0, 0.3, 0, 8));
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), mat('#5f9a5a'));
    leaf.position.y = 1.2; leaf.castShadow = true; g.add(leaf);
    g.position.set(x, 0, z); scene.add(g);
    colliders.push({ minX: x - 0.5, maxX: x + 0.5, minZ: z - 0.5, maxZ: z + 0.5 });
  };
  deco(-13.5, 10.5); deco(13.5, 10.5); deco(-13.5, -10.5); deco(13.5, -10.5);
  for (const x of [-6, 6]) {
    const bench = new THREE.Group();
    bench.add(box(2.4, 0.12, 0.6, PALETTE.woodLight, 0, 0.45, 0));
    bench.add(box(0.1, 0.45, 0.5, PALETTE.ink, -1, 0.22, 0));
    bench.add(box(0.1, 0.45, 0.5, PALETTE.ink, 1, 0.22, 0));
    bench.position.set(x, 0, 2); scene.add(bench);
    colliders.push({ minX: x - 1.3, maxX: x + 1.3, minZ: 1.6, maxZ: 2.4 });
  }
  // 入口標示
  const entry = label([{ text: '入口', size: 0.2, weight: 900, color: PALETTE.paper }], { w: 1.4, h: 0.45, bg: PALETTE.ink });
  entry.position.set(0, 3.2, D / 2 - 0.17); entry.rotation.y = Math.PI; scene.add(entry);

  // 燈光
  scene.add(new THREE.HemisphereLight('#fff8ea', '#b9a98f', lite ? 1.4 : 1.0));
  const sun = new THREE.DirectionalLight('#fff3dc', lite ? 1.2 : 1.6);
  sun.position.set(8, 14, 10);
  sun.castShadow = !lite;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 16, bottom: -16, near: 1, far: 40 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  if (!lite) {
    for (const [x, z, c] of [[-12, 0, '#9ff0e3'], [0, -9, '#ffd98a'], [12, 0, '#ffb1a6']]) {
      const p = new THREE.PointLight(c, 18, 14, 2); p.position.set(x, 4.5, z); scene.add(p);
    }
  }

  return {
    spawn: { pos: [0, 1.6, 8], yaw: 0 },
    bounds: { minX: -W / 2 + 0.7, maxX: W / 2 - 0.7, minZ: -D / 2 + 0.7, maxZ: D / 2 - 0.7 },
    colliders,
    interactives,
    floors: [floor, rug],
  };
}

function placeOnWall(obj, wall, along, y, out, keepY = false) {
  if (wall.axis === 'z') obj.position.set(along, keepY ? obj.position.y + y : y, wall.pos + out);
  else obj.position.set(wall.pos + (wall.pos < 0 ? out : -out), keepY ? obj.position.y + y : y, along * (wall.pos < 0 ? 1 : -1));
  obj.rotation.y = wall.rotY;
}

function makeDoor(course, zone) {
  const open = course.status === 'open';
  const g = new THREE.Group();
  const frameC = open ? PALETTE.woodDark : '#8d8a84';
  g.add(box(2.3, 0.18, 0.3, frameC, 0, 3.0, 0.1));
  g.add(box(0.16, 3.0, 0.3, frameC, -1.07, 1.5, 0.1));
  g.add(box(0.16, 3.0, 0.3, frameC, 1.07, 1.5, 0.1));
  // 門板
  const leaf = box(1.95, 2.9, 0.08, open ? PALETTE.wood : '#c9c4ba', 0, 1.45, open ? 0.05 : 0.08);
  g.add(leaf);
  if (open) {
    // 微開的門＋門內暖光
    leaf.geometry.translate(0.975, 0, 0);
    leaf.position.x = -0.975; leaf.rotation.y = -0.6;
    const glow = box(1.95, 2.9, 0.02, '#ffe2a0', 0, 1.45, -0.02, { emissive: '#ffcf6a', emissiveIntensity: 0.9 });
    g.add(glow);
  } else {
    g.add(box(0.08, 0.08, 0.1, '#777', 0.75, 1.4, 0.15));
  }
  // 門牌
  const plate = label([
    { text: course.course, size: 0.17, weight: 900, color: PALETTE.ink },
    { text: `${course.teacher} 老師`, size: 0.13, weight: 700, color: '#4a5070' },
  ], { w: 2.6, h: 0.9, bg: PALETTE.paper, border: zone.color, radius: 0.08 });
  plate.position.set(0, 3.65, 0.27);
  g.add(plate);
  // 狀態標籤
  const chip = label([{ text: open ? '開放中・點擊進入' : '即將開放', size: 0.12, weight: 900, color: open ? PALETTE.ink : '#fff' }],
    { w: 1.6, h: 0.32, bg: open ? PALETTE.gold : '#8d8a84', radius: 0.16 });
  chip.position.set(0, 2.3, 0.3);
  g.add(chip);
  g.userData.course = course.id;
  return g;
}

function introHtml() {
  return `
  <p><strong>${EXPO.term} 政大教學精進實驗計畫</strong>共九門課，各自把課堂變成一個可以走進去的展間。</p>
  <ul>${ZONES.map((z) => `<li><span class="dot" style="background:${z.color}"></span><strong>${z.name}</strong>：${z.blurb}</li>`).join('')}</ul>
  <p><strong>操作：</strong>WASD／方向鍵移動、拖曳滑鼠轉視角、點地板走過去、點門或<span class="kbd">i</span>標記看內容。手機：單指拖曳轉頭、點一下走過去。</p>
  <p>目前開放：<strong>誰來審判？國民法官就是你</strong>（後牆中央的門）。其他展間陸續開放。</p>
  <p class="muted">${EXPO.note}。也可以看<a href="courses.html">文字版課程列表</a>。</p>`;
}

function soonHtml(c, zone) {
  return `
  <p class="chip" style="background:${zone.color}">${zone.name}</p>
  <p><strong>計畫：</strong>${c.project}</p>
  <p>${c.summary}</p>
  <p class="tags">${c.keywords.map((k) => `<span>${k}</span>`).join('')}</p>
  <p class="muted">修課人數 ${c.students} 人｜展間建置中，即將開放。</p>`;
}
