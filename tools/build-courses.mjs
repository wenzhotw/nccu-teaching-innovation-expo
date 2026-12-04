// 由 js/data/courses.js 產生靜態文字版 courses.html（SEO／手機／無 3D 備用）。
// 用法：node tools/build-courses.mjs
import { writeFileSync } from 'node:fs';
import { EXPO, ZONES, COURSES } from '../js/data/courses.js';

const BASE = 'https://wenzhotw.github.io/nccu-teaching-innovation-expo/';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const ld = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: `${EXPO.title}｜${EXPO.subtitle}（${EXPO.term}）`,
  itemListElement: COURSES.map((c, i) => ({
    '@type': 'ListItem', position: i + 1,
    item: {
      '@type': 'Course', name: c.course, description: c.summary,
      provider: { '@type': 'CollegeOrUniversity', name: '國立政治大學' },
      instructor: { '@type': 'Person', name: c.teacher },
      url: `${BASE}courses.html#${c.id}`,
    },
  })),
};

const zonesHtml = ZONES.map((z) => {
  const list = COURSES.filter((c) => c.zone === z.id);
  return `
  <section class="zone" style="--z:${z.color}">
    <h2>${esc(z.name)}</h2>
    <p class="blurb">${esc(z.blurb)}</p>
    ${list.map((c) => `
    <article id="${c.id}">
      <h3>${esc(c.course)}<small>${esc(c.teacher)} 老師</small></h3>
      <p class="meta">計畫：${esc(c.project)}｜${esc(c.field)}｜修課 ${c.students} 人</p>
      <p>${esc(c.summary)}</p>
      <p class="tags">${c.keywords.map((k) => `<span>${esc(k)}</span>`).join('')}</p>
      <p class="go">${c.status === 'open' ? `<a href="./#/room/${c.id}">進入 3D 展間 →</a>` : '<span class="soon">3D 展間即將開放</span>'}</p>
    </article>`).join('')}
  </section>`;
}).join('');

const html = `<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>課程列表｜${esc(EXPO.title)}・${esc(EXPO.subtitle)}（${EXPO.term}）</title>
<meta name="description" content="國立政治大學 ${EXPO.term} 教學精進實驗計畫九門課程：${COURSES.map((c) => `${c.course}（${c.teacher}）`).join('、')}。">
<link rel="canonical" href="${BASE}courses.html">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<style>
  body { margin: 0; font-family: "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif; color: #232a4d; background: #f6efe2; line-height: 1.75; }
  main { max-width: 860px; margin: 0 auto; padding: 24px 18px 60px; }
  header h1 { font-size: 30px; margin: 0; } header p { margin: 4px 0; color: #5d6380; }
  .cta a { display: inline-block; margin-top: 10px; background: #ffb627; color: #232a4d; font-weight: 900; padding: 8px 18px; border-radius: 999px; border: 2px solid #232a4d; text-decoration: none; }
  .zone { margin-top: 34px; border-top: 6px solid var(--z); padding-top: 8px; }
  .zone h2 { margin: 0; font-size: 22px; } .blurb { color: #5d6380; margin: 0 0 8px; }
  article { background: #fffaef; border: 2px solid #232a4d; border-radius: 14px; padding: 12px 16px; margin: 12px 0; }
  article h3 { margin: 0; font-size: 19px; } article h3 small { font-size: 14px; color: #5d6380; margin-left: 8px; }
  .meta { font-size: 13px; color: #5d6380; margin: 2px 0 6px; }
  .tags span { display: inline-block; background: #eef7f5; border: 1px solid #9fd9cf; border-radius: 6px; padding: 0 8px; margin: 0 6px 4px 0; font-size: 13px; }
  .go a { font-weight: 900; color: #0f7d6d; } .soon { color: #8d8a84; font-weight: 700; }
  footer { margin-top: 40px; font-size: 13px; color: #5d6380; }
</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<main>
  <header>
    <p>國立政治大學｜${EXPO.term} 教學精進實驗計畫</p>
    <h1>${esc(EXPO.title)}：${esc(EXPO.subtitle)}</h1>
    <p>九門課、三個展區。這是文字版，適合手機閱讀與搜尋；也可以進入 3D 展場一間間走進課堂。</p>
    <p class="cta"><a href="./">進入 3D 展場 →</a></p>
  </header>
  ${zonesHtml}
  <footer>${esc(EXPO.note)}。內容整理自各課程「教學精進實驗計畫期末成果報告」與「教學成果海報內文」。</footer>
</main>
</body>
</html>
`;
writeFileSync(new URL('../courses.html', import.meta.url), html);
console.log('courses.html written');
