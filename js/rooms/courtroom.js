import * as THREE from 'three';
import { box, cyl, label, mat, hotspotMarker, photoSlot, PALETTE } from '../lib/kit.js';

// 展間：陳柏良「誰來審判？國民法官就是你」— 模擬國民法官法庭
// 內容來源：114-2 教學精進實驗計畫期末成果報告、教學成果海報內文（陳柏良）。
const W = 16, D = 22, H = 6.5;

export async function build(ctx) {
  const { scene, lite, course } = ctx;
  scene.background = new THREE.Color('#e9e0cf');
  scene.fog = new THREE.Fog('#e9e0cf', 22, 45);
  const interactives = [];
  const colliders = [];
  const markers = [];

  // ── 殼體 ──
  const floor = box(W, 0.2, D, '#b99a74', 0, -0.1, 0);
  scene.add(floor);
  for (let z = -D / 2 + 1; z < D / 2; z += 1.2) scene.add(box(W, 0.012, 0.03, '#a6875f', 0, 0.006, z));
  const aisle = box(1.6, 0.025, 9.5, '#7a2f35', 0, 0.012, 6); scene.add(aisle);
  const wallUpper = '#f1e8d8', panel = '#8a5a35';
  scene.add(box(W, H, 0.3, wallUpper, 0, H / 2, -D / 2));
  scene.add(box(W, H, 0.3, wallUpper, 0, H / 2, D / 2));
  scene.add(box(0.3, H, D, wallUpper, -W / 2, H / 2, 0));
  scene.add(box(0.3, H, D, wallUpper, W / 2, H / 2, 0));
  // 木質護牆板
  scene.add(box(W - 0.4, 2.2, 0.08, panel, 0, 1.1, D / 2 - 0.2));
  scene.add(box(0.08, 2.2, D - 0.4, panel, -W / 2 + 0.2, 1.1, 0));
  scene.add(box(0.08, 2.2, D - 0.4, panel, W / 2 - 0.2, 1.1, 0));
  scene.add(box(W - 0.4, 4.2, 0.08, '#6b4226', 0, 2.1, -D / 2 + 0.2));
  for (let x = -6; x <= 6; x += 3) scene.add(box(0.12, 4.2, 0.12, '#5a3620', x, 2.1, -D / 2 + 0.26));
  const ceil = box(W, 0.2, D, '#faf6ee', 0, H, 0); ceil.castShadow = false; scene.add(ceil);
  // 高窗
  for (const side of [-1, 1]) {
    for (let z = -7; z <= 7; z += 3.5) {
      const win = box(0.05, 1.3, 2.2, '#cfe8f0', side * (W / 2 - 0.17), 4.6, z, { emissive: '#d9f1ff', emissiveIntensity: 0.8 });
      win.castShadow = false; scene.add(win);
    }
  }
  // 後牆標誌
  const crest = label([{ text: '模擬國民法官法庭', size: 0.3, weight: 900, color: '#f6e7c6' }, { text: '校園模擬法庭展演・教學重現', size: 0.13, color: '#e9d7b0' }],
    { w: 4.2, h: 1.0, bg: '#4a2b18', border: '#c9a45c', radius: 0.08, emissive: 0.5 });
  crest.position.set(0, 5.0, -D / 2 + 0.26); scene.add(crest);

  // ── 法檯 ──
  const platform = box(14, 0.5, 3.6, '#7b4b2a', 0, 0.25, -8.9); scene.add(platform);
  scene.add(box(14, 0.06, 0.1, '#c9a45c', 0, 0.52, -7.12));
  const bench = box(13.4, 1.15, 0.6, '#8a5530', 0, 0.5 + 0.575, -7.5); scene.add(bench);
  scene.add(box(13.6, 0.08, 0.8, '#a8703f', 0, 1.7, -7.55));
  colliders.push({ minX: -7.2, maxX: 7.2, minZ: -11, maxZ: -6.9 });
  const seatX = [-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6];
  const citizenChairs = [];
  seatX.forEach((x, i) => {
    const pro = i >= 3 && i <= 5;
    const g = new THREE.Group();
    g.add(box(0.6, 0.1, 0.6, pro ? '#2b2b33' : PALETTE.teal, 0, 0.55, 0));
    g.add(box(0.6, pro ? 1.3 : 0.9, 0.1, pro ? '#2b2b33' : PALETTE.teal, 0, pro ? 1.2 : 1.0, -0.3));
    g.add(cyl(0.04, 0.04, 0.5, '#444', 0, 0.27, 0, 6));
    g.position.set(x, 0.5, -8.5);
    scene.add(g);
    if (!pro) citizenChairs.push(g);
    // 桌面名牌
    const tag = label([{ text: pro ? (i === 4 ? '審判長' : '法官') : `國民法官 ${i < 3 ? i + 1 : i - 2}`, size: 0.1, weight: 900, color: pro ? '#fff' : PALETTE.ink }],
      { w: 1.05, h: 0.26, bg: pro ? '#2b2b33' : '#e6fbf7', radius: 0.04 });
    tag.position.set(x, 1.38, -7.19); scene.add(tag);
  });
  const benchSign = label([
    { text: '國民法官 ×6', size: 0.13, weight: 900, color: PALETTE.ink },
  ], { w: 1.8, h: 0.34, bg: '#e6fbf7', radius: 0.05 });
  benchSign.position.set(-4.5, 0.85, -7.19); scene.add(benchSign);
  const benchSign2 = benchSign.clone(); benchSign2.position.x = 4.5; scene.add(benchSign2);
  const proSign = label([{ text: '職業法官 ×3', size: 0.13, weight: 900, color: '#fff' }], { w: 1.8, h: 0.34, bg: '#2b2b33', radius: 0.05 });
  proSign.position.set(0, 0.85, -7.19); scene.add(proSign);

  // 書記官席
  scene.add(box(4, 0.95, 0.6, '#9a6439', 0, 0.475, -6.1));
  const clerk = label([{ text: '書記官／通譯', size: 0.1, weight: 700, color: '#fff' }], { w: 1.4, h: 0.26, bg: '#5a3620' });
  clerk.position.set(0, 0.6, -5.79); scene.add(clerk);
  colliders.push({ minX: -2.1, maxX: 2.1, minZ: -6.5, maxZ: -5.7 });

  // ── 證人席 ──
  const witness = new THREE.Group();
  witness.add(box(1.2, 0.2, 1.2, '#7b4b2a', 0, 0.1, 0));
  witness.add(box(1.0, 1.05, 0.12, '#8a5530', 0, 0.72, -0.45));
  witness.add(box(0.12, 1.05, 0.9, '#8a5530', -0.45, 0.72, 0));
  witness.add(box(0.12, 1.05, 0.9, '#8a5530', 0.45, 0.72, 0));
  witness.add(box(1.05, 0.06, 0.25, '#a8703f', 0, 1.27, -0.45));
  witness.add(cyl(0.015, 0.015, 0.35, '#333', 0, 1.45, -0.45, 6));
  const wl = label([{ text: '證人席', size: 0.11, weight: 900, color: '#fff' }], { w: 0.8, h: 0.24, bg: '#5a3620' });
  wl.position.set(0, 0.9, -0.38); wl.rotation.y = Math.PI; witness.add(wl);
  witness.position.set(0, 0, -3.6); witness.rotation.y = Math.PI;
  scene.add(witness);
  colliders.push({ minX: -0.7, maxX: 0.7, minZ: -4.3, maxZ: -2.9 });

  // ── 檢辯席（左右相對）──
  const counsel = (side, title, color) => {
    const g = new THREE.Group();
    g.add(box(1.0, 0.85, 3.2, '#9a6439', 0, 0.425, 0));
    g.add(box(1.15, 0.06, 3.35, '#b07a47', 0, 0.88, 0));
    for (const z of [-0.9, 0.9]) {
      const ch = new THREE.Group();
      ch.add(box(0.55, 0.08, 0.55, color, 0, 0.48, 0));
      ch.add(box(0.08, 0.7, 0.55, color, 0.25, 0.85, 0));
      ch.add(cyl(0.035, 0.035, 0.45, '#444', 0, 0.24, 0, 6));
      ch.position.set(0.95, 0, z);
      g.add(ch);
      // 桌上卷宗
      g.add(box(0.32, 0.05, 0.42, '#f1ede2', -0.05, 0.94, z));
    }
    const tag = label([{ text: title, size: 0.13, weight: 900, color: '#fff' }], { w: 1.4, h: 0.32, bg: color, radius: 0.04 });
    tag.position.set(-0.51, 0.55, 0); tag.rotation.y = -Math.PI / 2; g.add(tag);
    g.position.set(side * 4.8, 0, -2.6);
    if (side < 0) g.rotation.y = Math.PI;
    scene.add(g);
    colliders.push({ minX: side * 4.8 - 1.6, maxX: side * 4.8 + 1.6, minZ: -4.4, maxZ: -0.8 });
    return g;
  };
  const prosecution = counsel(-1, '檢察官', '#3b4f8f');
  const defense = counsel(1, '辯護人・被告', '#8f3b46');

  // ── 欄杆與旁聽席 ──
  for (const side of [-1, 1]) {
    scene.add(box(6.4, 0.08, 0.1, '#a8703f', side * 4.4, 1.0, 1.4));
    scene.add(box(6.4, 0.1, 0.12, '#7b4b2a', side * 4.4, 0.05, 1.4));
    for (let x = 1.4; x <= 7.4; x += 0.5) scene.add(cyl(0.03, 0.03, 0.95, '#a8703f', side * x, 0.5, 1.4, 6));
    colliders.push({ minX: side > 0 ? 1.1 : -7.8, maxX: side > 0 ? 7.8 : -1.1, minZ: 1.25, maxZ: 1.55 });
  }
  for (let r = 0; r < 4; r++) {
    for (const side of [-1, 1]) {
      const z = 3.4 + r * 1.7;
      const g = new THREE.Group();
      g.add(box(5, 0.1, 0.55, '#9a6439', 0, 0.45, 0));
      g.add(box(5, 0.6, 0.08, '#8a5530', 0, 0.8, 0.27));
      g.add(box(0.1, 0.45, 0.5, '#5a3620', -2.3, 0.22, 0));
      g.add(box(0.1, 0.45, 0.5, '#5a3620', 2.3, 0.22, 0));
      g.position.set(side * 4.3, 0, z); scene.add(g);
      colliders.push({ minX: side * 4.3 - 2.55, maxX: side * 4.3 + 2.55, minZ: z - 0.35, maxZ: z + 0.35 });
    }
  }

  // ── 投票台 ──
  const ballot = new THREE.Group();
  ballot.add(box(0.9, 1.05, 0.6, PALETTE.ink, 0, 0.52, 0));
  ballot.add(box(0.95, 0.06, 0.65, PALETTE.gold, 0, 1.07, 0));
  ballot.add(box(0.5, 0.35, 0.4, '#f6efe2', 0, 1.27, 0));
  ballot.add(box(0.3, 0.02, 0.05, '#232a4d', 0, 1.45, 0));
  const bl = label([{ text: '換你當', size: 0.1, weight: 700, color: PALETTE.paper }, { text: '國民法官', size: 0.14, weight: 900, color: PALETTE.gold }], { w: 0.85, h: 0.5, bg: PALETTE.ink });
  bl.position.set(0, 0.6, 0.31); ballot.add(bl);
  ballot.position.set(-1.9, 0, 2.6);
  scene.add(ballot);
  colliders.push({ minX: -2.4, maxX: -1.4, minZ: 2.25, maxZ: 2.95 });

  // ── 公告牆（待授權照片）──
  const board = new THREE.Group();
  board.add(box(0.1, 2.4, 4.6, '#5a3620', 0, 2.3, 0));
  board.add(box(0.06, 2.2, 4.4, '#d9c7a3', 0.05, 2.3, 0));
  const bt = label([{ text: '課堂紀實', size: 0.16, weight: 900 }], { w: 1.6, h: 0.36, bg: PALETTE.paper });
  bt.position.set(0.1, 3.2, 0); bt.rotation.y = Math.PI / 2; board.add(bt);
  ['法院參訪', '模擬法庭 A', '模擬法庭 C', '量刑評議'].forEach((t, i) => {
    const s = photoSlot(1.0, 0.72, `待授權照片｜${t}`);
    s.position.set(0.1, 2.55 - Math.floor(i / 2) * 0.85, -1.05 + (i % 2) * 2.1);
    s.rotation.y = Math.PI / 2; board.add(s);
  });
  board.position.set(-W / 2 + 0.25, 0, 6);
  scene.add(board);

  // 出口
  const exit = new THREE.Group();
  exit.add(box(2.2, 3.0, 0.1, '#6b4226', 0, 1.5, 0));
  exit.add(box(1.9, 2.8, 0.06, '#ffe2a0', 0, 1.4, -0.06, { emissive: '#ffcf6a', emissiveIntensity: 0.7 }));
  const el = label([{ text: '← 返回大廳', size: 0.16, weight: 900, color: PALETTE.ink }], { w: 1.8, h: 0.4, bg: PALETTE.gold, radius: 0.1 });
  el.position.set(0, 3.35, -0.08); el.rotation.y = Math.PI; exit.add(el);
  exit.position.set(0, 0, D / 2 - 0.2);
  scene.add(exit);
  interactives.push({ object: exit, hint: '返回大廳', onClick: () => ctx.goTo('lobby') });

  // ── 熱點 ──
  const hs = (pos, color, title, html, extra = {}) => {
    const m = hotspotMarker(color);
    m.position.set(...pos);
    m.userData.baseY = pos[1];
    scene.add(m); markers.push(m);
    const open = () => ctx.openPanel(title, html, extra);
    interactives.push({ object: m, hint: title, onClick: open });
    return open;
  };
  const C = course;
  const openOverview = hs([-4.3, 2.1, 4.3], PALETTE.gold, '課程總覽：三階段、16 週', overviewHtml(C));
  hs([0, 3.2, -7.6], '#ffd36b', '職業法官擔任審判長', judgeHtml());
  const openVote = hs([-4.5, 2.7, -7.6], PALETTE.teal, '國民法官席：換你評議', voteHtml(), { onMount: wireVote, wide: true });
  hs([4.5, 2.7, -7.6], PALETTE.teal, '從怕法庭到願意擔任', feedbackHtml());
  hs([-4.8, 1.9, -2.6], '#8fb0ff', '檢察官席：教學化改編的卷證', dossierHtml());
  hs([4.8, 1.9, -2.6], '#ff9ca8', '辯護人席：多元評量', assessHtml());
  hs([0, 2.3, -3.6], '#ffd36b', '證人席：證據、偏誤與評議', evidenceHtml());
  hs([-W / 2 + 0.9, 3.8, 6], PALETTE.gold, '課堂紀實（照片待授權）', photosHtml());

  interactives.push({ object: ballot, hint: '投下你的一票', onClick: openVote });
  citizenChairs.forEach((c) => interactives.push({ object: c, hint: '坐上國民法官席：投下你的一票', onClick: openVote }));
  interactives.push({ object: prosecution, hint: '檢察官席', onClick: () => ctx.openPanel('檢察官席：教學化改編的卷證', dossierHtml()) });
  interactives.push({ object: defense, hint: '辯護人席', onClick: () => ctx.openPanel('辯護人席：多元評量', assessHtml()) });

  // ── 燈光 ──
  scene.add(new THREE.HemisphereLight('#fff6e6', '#8a6a4a', lite ? 1.5 : 1.05));
  const key = new THREE.DirectionalLight('#fff0d6', lite ? 1.1 : 1.5);
  key.position.set(-6, 12, 8); key.castShadow = !lite;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 13, bottom: -13, near: 1, far: 40 });
  key.shadow.bias = -0.0005;
  scene.add(key);
  if (!lite) {
    const spot = new THREE.SpotLight('#ffe6b0', 60, 18, 0.6, 0.5, 1.5);
    spot.position.set(0, 6.2, -4); spot.target.position.set(0, 1, -8.5);
    spot.castShadow = false; scene.add(spot, spot.target);
    for (let z = -6; z <= 8; z += 4.5) {
      const p = new THREE.PointLight('#ffe9c4', 10, 10, 2); p.position.set(0, 5.6, z); scene.add(p);
    }
  }
  for (let z = -6; z <= 8; z += 4.5) {
    const lamp = cyl(0.5, 0.6, 0.15, '#fff6dc', 0, H - 0.12, z, 12);
    lamp.material = mat('#fff6dc', { emissive: '#fff0c8', emissiveIntensity: 1 }); lamp.castShadow = false; scene.add(lamp);
  }

  // 第一次進入時自動打開總覽（深連結 #/room/xxx?panel=0 可略過）
  if (!ctx.params.get('nopanel')) setTimeout(openOverview, 700);

  return {
    spawn: { pos: [0, 1.6, 9.4], yaw: 0 },
    bounds: { minX: -W / 2 + 0.6, maxX: W / 2 - 0.6, minZ: -6.8, maxZ: D / 2 - 0.7 },
    colliders,
    interactives,
    floors: [floor, aisle, platform],
    update(t) {
      markers.forEach((m, i) => {
        m.position.y = m.userData.baseY + Math.sin(t * 2 + i) * 0.06;
        m.rotation.y = t * 0.8 + i;
      });
    },
  };
}

// ───────── 面板內容（取自成果報告與海報內文）─────────
const src = '<p class="src">資料來源：陳柏良〈誰來審判？國民法官就是你〉114-2 教學精進實驗計畫期末成果報告、教學成果海報內文。</p>';

function overviewHtml(c) {
  return `
  <p class="chip" style="background:#ffb627">學生怎麼走出教室</p>
  <p><strong>${c.course}</strong>｜授課教師 <strong>${c.teacher}</strong>｜${c.field}｜修課 <strong>${c.students} 人</strong></p>
  <p>課程目標是培養<strong>非法律背景學生</strong>的法治素養與思辨能力：把抽象的法律條文轉化為具體事件，透過法庭模擬與角色扮演，沉浸式體驗國民法官的審判核心。</p>
  <ol class="timeline">
    <li><b>基礎講授</b><span>第 1–5 週</span>國民法官制度的理念與審判程序，搭配《十二怒漢》等電影賞析。</li>
    <li><b>司法參訪</b><span>4/10、4/17</span>前往臺北地方法院、士林地方法院的國民法官法庭旁聽參訪，由職業法官親自講解與解答。</li>
    <li><b>模擬法庭</b><span>4/24、5/8、5/15、5/22</span>在政大校園舉辦<strong>四次模擬法庭</strong>（A–D 組），同學扮演國民法官、檢察官、辯護人等角色，<strong>審判長由真實的職業法官擔任</strong>，共同審理與量刑評議。</li>
    <li><b>期末發表</b><span>第 15–16 週</span>分組期末報告，提出對國民法官制度的觀察與建議。</li>
  </ol>
  <p>本次挑選兩個劇本模擬；不同組同學的展演，可能得到<strong>截然不同的罪刑結果</strong>，也促進更廣泛的討論。</p>
  <p class="muted">提示：點場景中的 <span class="kbd">i</span> 標記看更多；到國民法官席或旁聽席前的投票台，換你評議一次。</p>${src}`;
}
function judgeHtml() {
  return `
  <p>本課程發展出<strong>「法官協同指導」的模擬法庭教學模式</strong>：與地方法院合作，四次校園模擬法庭都邀請臺北、新北地方法院的法官或庭長擔任審判長，帶領宣誓、審前說明與量刑評議，並在演練後給予即時的實務點評。</p>
  <p>授課教師扮演「中介」：一邊顧及職業法官參與的實務嚴謹度，一邊注意非法律系同學在法庭高壓環境下的吸收狀況與心理負荷。</p>
  <div class="slot">待授權照片｜職業法官帶領國民法官宣誓</div>${src}`;
}
function dossierHtml() {
  return `
  <p>法學教育常以法條釋義與判決為核心，門檻高。本計畫把真實刑事卷證<strong>去識別化並「教學化改編」</strong>，發展出非法律專業學生也能吸收、可持續沿用的卷證教材。</p>
  <p>教師的反思：劇本選擇是成敗關鍵——要挑出兼具社會倫理反思與法律爭點、沒有法律門檻卻有思辨空間的案例，讓同學第一時間克服對未知領域的恐懼。</p>${src}`;
}
function assessHtml() {
  return `
  <p>課程不用單一紙筆測驗，改採多元評量，重視實作參與、團隊協作與反思表達：</p>
  <table class="tbl"><tr><td>模擬法庭實作參與</td><td>40%</td></tr><tr><td>期末書面報告</td><td>30%</td></tr><tr><td>期末口頭報告與成果發表</td><td>20%</td></tr><tr><td>出席與平時表現</td><td>10%</td></tr></table>
  <p>模擬法庭評量角色融入度、書狀或評議發言的準備品質，以及能否落實「爭點整理」與避免「認知偏誤」。</p>${src}`;
}
function evidenceHtml() {
  return `
  <p>課程結合國民法官制度的研究，帶學生練習在<strong>模糊情境</strong>下理性權衡證據：</p>
  <ul>
    <li><b>定錨效應</b>：討論不足時容易憑片段資料過早下定論；結構化的討論能降低影響。</li>
    <li><b>從眾效應</b>：評議時陳述意見的次序是<strong>由最年少者先、最年長者最後</strong>，避免依附權威。</li>
    <li><b>刺激性證據</b>：面對可能引發強烈情緒的證據，學會區分情感與證明力。</li>
  </ul>
  <p>報告指出，學生面對模糊情境或刺激性證據時，能進行客觀的證據力權衡與縝密推理。</p>${src}`;
}
function feedbackHtml() {
  return `
  <p>從修課同學的期末書面報告整理出的轉變（摘要改寫）：</p>
  <ul>
    <li><b>案件的重量</b>：過去看新聞很快下判斷；坐上國民法官席後，才發現每項證據、每位證人都可能改變理解，判決會影響一個人的人生。</li>
    <li><b>從抗拒到願意</b>：原本擔心沒有法律背景、責任太重；體驗後理解國民法官是和其他國民法官與職業法官一起討論，未來比較願意負責任地參與。</li>
    <li><b>跨專業觀點</b>：商管、社科、傳播等背景同學帶入不同生活經驗，讓評議不只從法律層面思考。</li>
    <li><b>帶回家</b>：不少同學把課程體驗帶回家庭，與家人交流國民法官制度。</li>
  </ul>
  <p>教師結語：未受法律專業訓練的同學，只要有適當教材與中介引導，也能在短期內展現優異的法律理解與審判參與能力。</p>${src}`;
}
function photosHtml() {
  return `
  <p>這面牆預留給課堂照片：法院參訪、四次模擬法庭、宣誓與量刑評議。</p>
  <div class="slots"><div class="slot">待授權照片｜4/24 模擬法庭 A 組</div><div class="slot">待授權照片｜5/8 模擬法庭 B 組</div><div class="slot">待授權照片｜5/15 模擬法庭 C 組</div><div class="slot">待授權照片｜5/22 模擬法庭 D 組</div></div>
  <p class="muted">照片含學生影像，需經授課教師與當事人同意後才會上架。</p>`;
}

function voteHtml() {
  return `
  <div class="vote">
    <p class="chip warn">範例案件・純屬虛構，非課程劇本或真實案件</p>
    <h3>深夜巷口的推擠</h3>
    <p>深夜，被告阿明與鄰居小華在巷口起口角。小華倒地、頭部撞到路緣而受傷送醫。檢察官以<strong>傷害罪</strong>起訴阿明。</p>
    <ul>
      <li><b>阿明</b>：「是他先揮拳，我只是把他推開。」</li>
      <li><b>監視器</b>：只拍到兩人拉扯的後半段，看不出誰先動手。</li>
      <li><b>路人證人</b>：聽到小華先大聲辱罵，但當時背對兩人。</li>
    </ul>
    <p><strong>你是 6 位國民法官之一。</strong>檢察官是否已證明阿明成立傷害罪，且<strong>排除合理懷疑</strong>？</p>
    <div class="vote-btns"><button data-v="guilty">有罪</button><button data-v="notguilty">無罪</button></div>
    <div class="vote-result" hidden></div>
  </div>`;
}

function wireVote(root) {
  const res = root.querySelector('.vote-result');
  root.querySelectorAll('.vote-btns button').forEach((b) => b.addEventListener('click', () => {
    const mine = b.dataset.v === 'guilty';
    // 其他 8 席（5 位國民法官＋3 位法官）為隨機示意票
    const others = [];
    for (let i = 0; i < 5; i++) others.push({ who: '國民法官', g: Math.random() < 0.5 });
    for (let i = 0; i < 3; i++) others.push({ who: '法官', g: Math.random() < 0.45 });
    const seats = [{ who: '你', g: mine }, ...others];
    const guilty = seats.filter((s) => s.g);
    const citizenYes = guilty.filter((s) => s.who !== '法官').length;
    const judgeYes = guilty.filter((s) => s.who === '法官').length;
    const pass = guilty.length >= 6 && citizenYes >= 1 && judgeYes >= 1;
    res.hidden = false;
    res.innerHTML = `
      <p class="chip warn">以下其他 8 票為隨機示意，不是課程真實結果</p>
      <div class="seats">${seats.map((s) => `<span class="seat ${s.g ? 'g' : 'n'} ${s.who === '法官' ? 'pro' : ''}">${s.who}<br>${s.g ? '有罪' : '無罪'}</span>`).join('')}</div>
      <p>有罪 <strong>${guilty.length}</strong> 票（國民法官 ${citizenYes}、法官 ${judgeYes}）／無罪 <strong>${9 - guilty.length}</strong> 票</p>
      <p class="verdict ${pass ? 'g' : 'n'}">${pass ? '評議結果：有罪' : '評議結果：無罪（未達有罪門檻）'}</p>
      <p class="muted">國民法官法庭由 3 位法官與 6 位國民法官組成。有罪的認定，須<strong>包含國民法官及法官雙方意見在內，達三分之二以上（6 票）</strong>同意；達不到就不能判有罪。這也是課堂上同學與職業法官一起評議時，最常被提醒的「無罪推定」精神。</p>
      <p class="muted">在課程中，同學真的坐在這些位置上，由職業法官帶領評議與量刑說明；不同組別就算演同一個劇本，結果也可能不同。</p>
      <button class="again">再評議一次</button>`;
    res.querySelector('.again').addEventListener('click', () => { res.hidden = true; });
  }));
}
