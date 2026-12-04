import * as THREE from 'three';

export const FONT = '"PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", "Noto Sans TC", sans-serif';
export const PALETTE = {
  ink: '#232a4d', paper: '#fffaef', gold: '#ffb627', teal: '#2fc4ae', coral: '#e86a5c',
  wood: '#a8774a', woodDark: '#6e4a2c', woodLight: '#c9a073', wall: '#efe6d6', floor: '#d9cbb3',
};

const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.02, flatShading: true, ...opts }));
  }
  return matCache.get(key);
}
export function clearMatCache() { matCache.forEach((m) => m.dispose()); matCache.clear(); }

export function box(w, h, d, color, x = 0, y = 0, z = 0, opts) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'string' ? mat(color, opts) : color);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

export function cyl(rt, rb, h, color, x = 0, y = 0, z = 0, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

function wrapLines(ctx, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const ch of para) {
      if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch;
    }
    out.push(line);
  }
  return out;
}

/**
 * 畫布文字面板。lines: [{text, size, weight, color}]
 */
export function label(lines, { w = 2, h = 0.6, bg = PALETTE.paper, border = null, radius = 0.06, pad = 0.08, align = 'center', ppm = 400, emissive = 0.35 } = {}) {
  const cw = Math.round(w * ppm), ch = Math.round(h * ppm);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const ctx = c.getContext('2d');
  const r = radius * ppm;
  ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, r);
  if (bg) { ctx.fillStyle = bg; ctx.fill(); }
  if (border) { ctx.lineWidth = 0.025 * ppm; ctx.strokeStyle = border; ctx.stroke(); }
  const padPx = pad * ppm;
  const blocks = [];
  let total = 0;
  for (const l of lines) {
    const size = (l.size || 0.12) * ppm;
    ctx.font = `${l.weight || 500} ${size}px ${FONT}`;
    const wrapped = wrapLines(ctx, l.text, cw - padPx * 2);
    for (const t of wrapped) { blocks.push({ ...l, t, size }); total += size * 1.3; }
  }
  let y = (ch - total) / 2;
  ctx.textBaseline = 'top';
  for (const b of blocks) {
    ctx.font = `${b.weight || 500} ${b.size}px ${FONT}`;
    ctx.fillStyle = b.color || PALETTE.ink;
    ctx.textAlign = align;
    const x = align === 'center' ? cw / 2 : padPx;
    ctx.fillText(b.t, x, y + b.size * 0.12);
    y += b.size * 1.3;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, transparent: !bg, roughness: 0.9, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissive }),
  );
  return m;
}

/** 漂浮的「i」熱點標記 */
export function hotspotMarker(color = PALETTE.gold) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 24), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6 }));
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = color; x.beginPath(); x.arc(64, 64, 60, 0, Math.PI * 2); x.fill();
  x.fillStyle = PALETTE.ink; x.font = `900 84px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('i', 64, 70);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  g.add(ring, disc);
  g.userData.isMarker = true;
  return g;
}

export function photoSlot(w = 1.2, h = 0.8, caption = '待授權照片') {
  return label([{ text: '▢', size: 0.18, color: '#9aa0b4' }, { text: caption, size: 0.085, weight: 700, color: '#6b7088' }],
    { w, h, bg: '#f3efe6', border: '#b9b3a6', radius: 0.03 });
}

export function disposeScene(scene) {
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    }
  });
  clearMatCache();
}
