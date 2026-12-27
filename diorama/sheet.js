// 完整介紹：版面和圖表。資料在 story.js。
import { COURSES, ZONE, syllabus, scholar, QUERY } from './data.js';
import { STORY } from './story.js';
import { ASK, MOVES } from './all.js';
const h = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; for (const x of k.flat(Infinity)) if (x != null) e.append(x); return e; };
/* 卡片上的小圖：一個小人是一位學生 */
export function mini(el, v) { el.replaceChildren(); el.hidden = !v; if (!v) return; let k = 0; const row = (on, n) => Array.from({ length: n }, (_, i) => { const e = kid(i < on ? 0 : 4, i); e.style.animationDelay = (k++ * Math.min(.05, 1.1 / n)).toFixed(2) + 's'; return e; });
  el.className = v.box ? 'box' : v.n > 40 ? 'dense' : v.n > 24 ? 'mid' : ''; el.append(...(v.pair ? v.pair.map(([t, on, n]) => h('div', 'pr', h('span', '', t), row(on, n))) : v.chips ? v.chips.map(t => h('b', '', t)) : v.box ? Array.from({ length: v.n }, (_, i) => h('i', i < v.on ? 'win' : '')) : v.tiles ? Array.from({ length: v.tiles }, (_, i) => h('i', i === 2 ? 'win' : '')) : row(v.on, v.n))); }
const NS = 'http://www.w3.org/2000/svg', svg = (html, w, hh, c = '') => { const e = document.createElementNS(NS, 'svg'); e.setAttribute('viewBox', `0 0 ${w} ${hh}`); if (c) e.setAttribute('class', c); e.innerHTML = html; return e; };
const HAIR = [0, 1, 2, 3], kid = (lv, i) => svg(`<path class="b" d="M4 30c0-6 3.500-9 8-9s8 3 8 9z"/><circle class="f" cx="12" cy="12" r="8.500"/><path class="h" d="${['M3 12C2 4 7 1.500 12 1.500S22 4 21 12c-2-4-4-5-9-5s-7 1-9 5z', 'M3 13C1 3 8 1 12 1.500S23 3 21 13l1 6-3-2c1-5 0-8-7-9-7 1-8 4-7 9l-3 2z', 'M3.500 11C3 4 8 2.500 12 2.500S21 4 20.500 11c-3-1-4-4-8.500-4s-6 3-8.500 4zM9 2a3 3 0 1 1 6 0z', 'M3 12c-1-5 1-8 3-8 1-3 5-3 6-1.500C14 1 17 1.500 18 4c3 0 4 4 3 8-2-3-4-5-9-5s-7 2-9 5z'][i % 4]}"/><circle cx="9" cy="13" r="1.200" fill="#232a4d"/><circle cx="15" cy="13" r="1.200" fill="#232a4d"/>`, 24, 30, 'kid l' + lv);
const fmt = n => String(Math.round(n * 100) / 100);
let tipEl; const tip = (e, text) => { e.tabIndex = 0; e.setAttribute('aria-label', text); const on = () => { tipEl ??= document.body.appendChild(h('div', 'tip')); tipEl.textContent = text; tipEl.hidden = false; const r = e.getBoundingClientRect(); tipEl.style.left = Math.min(innerWidth - 12 - tipEl.offsetWidth, Math.max(12, r.left + r.width / 2 - tipEl.offsetWidth / 2)) + 'px'; tipEl.style.top = Math.max(8, r.top - tipEl.offsetHeight - 8) + 'px'; }, off = () => { if (tipEl) tipEl.hidden = true; }; e.onpointerenter = on; e.onfocus = on; e.onpointerleave = off; e.onblur = off; return e; };
export const hideTip = () => { if (tipEl) tipEl.hidden = true; };

const HOW = {
  steps: f => h('ol', 'steps n' + f.items.length, f.items.map(([a, b, c], i) => h('li', '', h('i', '', String(i + 1)), h('b', '', a), h('span', '', b), c ? h('em', '', c) : null))),
  cards: f => h('div', 'cases', f.items.map(([n, ...v]) => h('article', '', h('h4', '', n), h('dl', '', v.map((t, i) => [h('dt', '', f.labels[i]), h('dd', '', t)]))))),
  layers: f => h('ol', 'layers', f.items.map(([a, b]) => h('li', '', h('b', '', a), h('span', '', b)))),
  jars: f => h('ol', 'jars', f.items.map(([a, b, c]) => h('li', '', svg('<rect x="14" y="4" width="52" height="15" rx="6" class="lid"/><path d="M18 21h44c6 4 8 9 8 16v32c0 7-4 11-11 11H21c-7 0-11-4-11-11V37c0-7 2-12 8-16z" class="glass"/><path d="M13 48c9-5 18 5 27 0s18-4 27 0v20c0 6-3 9-9 9H22c-6 0-9-3-9-9z" class="fill"/>', 80, 84), h('b', '', a), h('span', '', b), h('em', '', c)))),
  cycle: f => { const n = f.items.length; return h('ol', 'cycle', svg('<path d="M60 40h480a40 40 0 0 1 40 40v40a40 40 0 0 1-40 40H60a40 40 0 0 1-40-40V80a40 40 0 0 1 40-40z" class="ring"/>', 600, 200), f.items.map((t, i) => { const e = h('li', '', h('i', '', String(i + 1)), h('b', '', t)); return e; })); },
  funnel: f => h('ol', 'funnel', f.items.map(([n, a, b]) => h('li', '', h('div', 'tiles', Array.from({ length: n }, (_, i) => h('i', n === 1 ? 'win' : ''))), h('strong', '', String(n)), h('b', '', a), h('em', '', b)))),
};
const PART = ['老師講課', '討論', '小組活動', '數位學習'];
const timebar = (c, big) => { const own = c.time.slice(1).reduce((a, v) => a + v, 0), parts = c.time.map((v, i) => [i === 4 ? c.other : PART[i], v]).filter(([, v]) => v);
  return h('div', 'time' + (big ? ' big' : ''), parts.map(([t, v]) => { const e = h('div', (t === PART[0] ? 'lec' : '') + (v < 15 ? ' nar' : '')); e.style.flexGrow = v; if (v >= 10) { e.append(h('b', '', `${v}%`)); if (big && v >= 15) e.append(h('span', '', t)); } return tip(e, `${t} ${v}%`); }), big ? null : h('em', '', `${own}%`)); };
/* 標題照語氣斷行，不把詞切成兩半 */
const cut = t => t.replace(/([，？！：])(?!$|\|)/g, '$1|').split('|').map(x => h('span', 'nb', x));
const EXTRA = {
  votes: f => h('div', 'votes', f.items.map(([t, k, r]) => h('div', '', h('b', '', t), h('div', 'nine', Array.from({ length: 9 }, (_, i) => kid(i < k ? 0 : 4, i))), h('span', '', `${k} 票，`, h('strong', '', r))))),
  asks: f => h('div', 'asks', f.items.map(([t, q], i) => h('div', 'lv' + i, h('h4', '', t), h('ol', '', q.map(([w, x]) => h('li', '', h('i', '', w), h('b', '', x))))))),
  talk: f => h('div', 'talk', f.items.map(([w, t, r]) => h('p', r ? 'r' : '', h('b', '', w), h('span', '', t))), f.end ? h('p', 'end', f.end) : null),
  table: f => h('div', 'tw', h('table', '', h('thead', '', h('tr', '', f.head.map(t => h('th', '', t)))), h('tbody', '', f.rows.map(r => h('tr', '', r.map((t, i) => h(i ? 'td' : 'th', '', t))))))),
  chips: f => h('ul', 'chips', f.items.map(t => h('li', '', t))),
  dates: f => h('ol', 'dates', f.items.map(([d, t]) => h('li', '', h('b', '', d), h('span', '', t)))),
};
const pct = (v, f) => (v - f.min) / (f.max - f.min) * 100;
const axis = f => h('div', 'axis', h('span', ''), h('div', '', Array.from({ length: f.max - f.min + 1 }, (_, i) => { const e = h('span', '', String(f.min + i)); e.style.left = pct(f.min + i, f) + '%'; return e; })));
const grid = f => Array.from({ length: f.max - f.min + 1 }, (_, i) => { const e = h('u', ''); e.style.left = pct(f.min + i, f) + '%'; return e; });
const CHART = {
  gap: f => h('div', 'plot gap', h('p', 'key', h('i', 'k0'), f.a, h('i', 'k1'), f.b), f.rows.map(([t, a, b]) => { const l = h('s', ''); l.style.left = pct(a, f) + '%'; l.style.width = pct(b, f) - pct(a, f) + '%'; const p = h('i', 'k0'), q = h('i', 'k1'); p.style.left = pct(a, f) + '%'; q.style.left = pct(b, f) + '%'; const v = h('em', '', fmt(b)); v.style.left = pct(b, f) + '%'; return tip(h('div', 'row', h('span', '', t), h('div', 'track', grid(f), l, p, q, v)), `${t.replace(' *', '')}：${f.a} ${fmt(a)}，${f.b} ${fmt(b)}`); }), axis(f)),
  dots: f => h('div', 'plot', f.rows.map(([t, v, low]) => { const b = h('s', low ? 'low' : ''); b.style.width = pct(v, f) + '%'; const e = h('em', '', v.toFixed(2)); e.style.left = pct(v, f) + '%'; return tip(h('div', 'row' + (low ? ' low' : ''), h('span', '', t), h('div', 'track', grid(f), b, e)), `${t}：${v.toFixed(2)}`); }), axis(f)),
  people: f => h('div', 'people n' + f.n, h('p', 'key', f.levels.map((t, i) => [kid(i, 0), t])), f.rows.map(([t, v]) => tip(h('div', 'prow', h('span', '', t), h('div', 'kids', v.flatMap((n, l) => Array.from({ length: n }, (_, i) => kid(l, i * 3 + l))))), `${t}：` + v.map((n, i) => n ? `${f.levels[i]} ${n} 人` : '').filter(Boolean).join('，')))),
  before: f => h('div', 'people ba', h('div', 'prow head', h('span', ''), h('div', '', '課前'), h('div', '', '課後')), f.rows.map(([t, a, n, b, m]) => tip(h('div', 'prow', h('span', '', t), h('div', 'kids', Array.from({ length: n }, (_, i) => kid(i < a ? 0 : 4, i))), h('div', 'kids', Array.from({ length: m }, (_, i) => kid(i < b ? 0 : 4, i + 1)))), `${t}：課前 ${n} 人中 ${a} 人優良，課後 ${m} 人中 ${b} 人優良`))),
  share: f => h('div', 'plot share', h('p', 'key', h('i', 'k1'), f.a, h('i', 'k0'), f.b), f.rows.map((v, i) => { const a = h('s', ''); a.style.width = v + '%'; return tip(h('div', 'srow', kid(0, i), h('div', 'bar', a), h('em', '', v + '%')), `一位學生：自己想的約 ${v}%，AI 補的約 ${100 - v}%`); })),
  tally: f => h('div', 'people n9', f.rows.map(([t, n]) => tip(h('div', 'prow', h('span', '', t), h('div', 'kids', Array.from({ length: f.n }, (_, i) => kid(i < n ? 0 : 4, i)), h('strong', '', `${n} 人`))), `${t}：${n} 人提到`))),
  mind: f => h('div', 'mind', h('div', '', kid(4, 1), h('p', '', h('b', '', f.a[0]), f.a[1])), h('div', 'on', kid(0, 1), h('p', '', h('b', '', f.b[0]), f.b[1]))),
};
const link = (t, u) => { const a = h('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; return a; };
const chart = f => h('figure', 'chart', h('figcaption', '', h('b', '', f.title), h('span', '', f.sub)), CHART[f.type](f), f.note ? h('p', 'src', f.note) : null);
export function fillSheet(el, c, slogan) {
  const s = STORY[c.id]; el.style.setProperty('--z', ZONE[c.z]); el.scrollTop = 0;
  const sec = (id, title, ...k) => { const e = h('section', '', title ? h('h3', '', cut(title)) : null, ...k); e.id = 'x-' + id; return e; };
  const body = h('div', 'sh',
    h('div', 'hero', h('p', 'cn', c.name), h('h2', '', slogan.split('|').map(t => h('span', '', t))), h('div', 'shift', h('p', '', h('b', '', '以前'), s.was), h('p', 'now', h('b', '', '這門課'), s.now)), h('div', 'stat', h('strong', '', s.stat[0]), h('p', '', s.stat[1]))),
    sec('great', '厲害在哪', h('ol', 'points', s.points.map(([a, b]) => h('li', '', h('b', '', a), h('p', '', b))))),
    sec('how', s.how.title, HOW[s.how.type](s.how)),
    [s.extra, ...(s.more || [])].filter(Boolean).map((x, i) => sec('extra' + i, x.title, x.note ? h('p', 'lead', x.note) : null, { ...HOW, ...EXTRA }[x.type](x))),
    s.chart ? sec('data', null, chart(s.chart), s.chart2 ? chart(s.chart2) : null, s.chart3 ? chart(s.chart3) : null) : null,
    sec('voice', s.voicesTitle || '學生怎麼說', h('ul', 'voices', s.voices.map((t, i) => h('li', '', kid(0, i + 1), h('p', '', t)))), s.expert ? h('div', 'expert', h('b', '', s.expert[0]), h('p', '', s.expert[1])) : null, h('div', 'lesson', h('b', '', '老師的反思'), h('p', '', s.lesson))),
    h('div', 'think', h('b', '', '換你想想'), h('p', '', cut(ASK[c.id][1]))),
    sec('teacher', '老師和課程', h('div', 'who', h('i', '', c.who[0]), h('div', '', h('b', '', c.title === '老師' ? `${c.who} 老師` : `${c.who} ${c.title}`), h('span', '', c.unit))), h('p', 'lead', c.why), h('dl', 'facts', [['專長', c.field], ['學歷', c.deg], ['教學獎項', c.award], ['開課', `${c.by}，課號 ${c.code}，修課 ${c.n} 人`]].filter(x => x[1]).map(([a, b]) => [h('dt', '', a), h('dd', '', b)])), h('h4', '', c.time[0] ? `上課時間怎麼分：老師講課 ${c.time[0] / 10} 成` : '上課時間怎麼分：全部留給討論和實作'), timebar(c, 1), c.time.some(v => v && v < 15) ? h('p', 'src', '比較窄的幾格：' + c.time.map((v, i) => v && v < 15 ? `${PART[i] || c.other} ${v}%` : '').filter(Boolean).join('、') + '。') : null, h('h4', '', '這學期怎麼上'), h('ol', 'plan', c.plan.map(([a, b]) => h('li', '', h('b', '', a), h('span', '', b)))), h('p', 'links', link('政大官方課綱', syllabus(c)), link('老師的學術頁', scholar(c)), link('政大課程查詢', QUERY)),
      h('p', 'src', '內容整理自期末成果報告、老師的海報稿和 114-2 教學大綱。老師資料取自政大學術集成。學生的話為匿名回饋改寫。')));
  el.querySelectorAll('[data-to]').forEach(b => { b.hidden = false; }); el.querySelector('[data-to=data]').hidden = !s.chart; el.querySelector('.sh')?.remove(); el.append(body);
}

/* 九門課一起看：人數、共同的做法、九句話 */
const crowd = c => { const W = 25, r = Math.ceil(c.n / W); return svg(Array.from({ length: c.n }, (_, i) => `<g transform="translate(${i % W * 12 + 6} ${Math.floor(i / W) * 17 + 5})"><circle r="3.700"/><path d="M-4.600 9.500c0-3.600 2-4.800 4.600-4.800s4.600 1.200 4.600 4.800z"/></g>`).join(''), W * 12, r * 17, 'crowd'); };
export function fillAll(el, enter) {
  el.style.setProperty('--z', '#c9b8f0'); el.scrollTop = 0; const sum = COURSES.reduce((a, c) => a + c.n, 0), nm = c => c.tag.replace('人工智慧', 'AI ').replace('誰來審判？', '').replace('就是你', '').replace('選讀', '').replace('人類學與', '');
  const sec = (title, sub, ...k) => h('section', '', h('h3', '', cut(title)), sub ? h('p', 'lead', sub) : null, ...k), dye = (e, c) => { e.style.setProperty('--z', ZONE[c.z]); return e; };
  const door = (c, t, cls) => { const b = dye(h('button', cls, t), c); b.onclick = () => enter(COURSES.indexOf(c)); return b; };
  const body = h('div', 'sh all',
    h('div', 'hero', h('p', 'cn', '政大教學精進實驗計畫 114-2'), h('h2', '', h('span', '', '九門課，'), h('span', '', '一起看')), h('ul', 'zones', [['ai', 'AI 怎麼進課堂'], ['out', '學生怎麼走出教室'], ['how', '教與學方法怎麼被重寫']].map(([z, t]) => { const e = h('li', '', t); e.style.setProperty('--z', ZONE[z]); return e; }))),
    sec('六門課，都讓同學互相給意見', '亮起來的圓點，代表期末成果報告或老師的海報稿有寫到。點圓點，看那門課怎麼做。',
      h('div', 'grid9', h('div', 'gh', h('span', ''), COURSES.map(c => h('div', '', door(c, nm(c), 'v')))), MOVES.map(([t, m]) => h('div', 'gr', h('span', '', t, h('em', '', `${Object.keys(m).length} 門`)), COURSES.map(c => m[c.id] ? tip(dye(h('i', 'y'), c), `${nm(c)}：${m[c.id]}`) : h('i', 'n'))))),
      h('p', 'src', '空格代表資料沒有寫到，不代表課堂上沒有做。')),
    sec('八門課，老師講課不超過四成', '彩色是學生討論、分組、實作和參訪的時間，灰色是老師講課。數字取自 114-2 教學大綱的規劃。', h('div', 'times', [...COURSES].sort((a, b) => a.time[0] - b.time[0]).map(c => dye(h('div', '', h('span', '', nm(c)), timebar(c)), c)))),
    sec('從 11 人的小班，到 80 人的大班', `每一個小人是一位修課學生，九門課合計 ${sum} 人次。`, h('div', 'rolls', [...COURSES].sort((a, b) => b.n - a.n).map(c => dye(h('div', '', h('span', '', nm(c)), h('strong', '', String(c.n)), crowd(c)), c)))),
    sec('想先走進哪一間？', null, h('ul', 'doors', COURSES.map(c => h('li', '', door(c, [h('b', '', c.slogan.split('|').map(t => h('span', 'nb', t))), h('span', '', `${c.tag}・${c.who}`)], ''))))));
  el.querySelectorAll('[data-to]').forEach(b => { b.hidden = true; }); el.querySelector('.sh')?.remove(); el.append(body);
}
