// 展覽資料：新增展間只要改這個檔案＋在 js/rooms/ 放一個場景模組（見 README）。
// 內容來源：教發中心「教學精進實驗計畫」114-2 各課成果報告與海報內文。

export const EXPO = {
  title: '走進課堂',
  subtitle: '政大教學精進實驗計畫成果線上展',
  term: '114-2',
  note: '工作版雛形｜內容整理自各課程成果報告，照片待授權後補上',
};

export const ZONES = [
  { id: 'ai',      name: 'AI 怎麼進課堂',       color: '#2fc4ae', blurb: '把生成式 AI 變成學習夥伴與創作工具。' },
  { id: 'outside', name: '學生怎麼走出教室',     color: '#ffb627', blurb: '從法庭、美術館到社福機構，把課堂搬到真實場域。' },
  { id: 'method',  name: '教與學方法怎麼被重寫', color: '#e86a5c', blurb: '學習食譜、全員評審，讓學生參與設計與評量。' },
];

// status: 'open' 展間已開放；'soon' 即將開放
// room: js/rooms/ 底下的模組檔名（不含 .js）
export const COURSES = [
  {
    id: 'chen-boliang', zone: 'outside', status: 'open', room: 'courtroom',
    course: '誰來審判？國民法官就是你', teacher: '陳柏良', students: 80, field: '通識',
    project: '誰來審判？國民法官就是你',
    summary: '把抽象法條變成具體案件：基礎講授 → 地方法院參訪 → 四次校園模擬法庭，由真實職業法官擔任審判長，非法律系學生親身擔任國民法官。',
    keywords: ['模擬法庭', '國民法官', '司法參訪', '職業法官協同指導'],
  },
  {
    id: 'liu-tzukai', zone: 'outside', status: 'soon', room: null,
    course: '人類學與障礙研究', teacher: '劉子愷', students: 13, field: '社會',
    project: '障礙研究的跨領域教學實踐',
    summary: '整合人類學、社會學、社福政策與全球健康研究；參訪伊甸活泉之家，學生自辦「走入障礙世界：跨領域對話」成果展，並在台北市身心障礙活動中心舉辦論壇。',
    keywords: ['跨領域', '機構參訪', '學生策展', '公共論壇'],
  },
  {
    id: 'ou-tzuchi', zone: 'outside', status: 'soon', room: null,
    course: '全球議題在亞洲（EMI）', teacher: '歐子綺', students: 22, field: '群修',
    project: '從參與者到策劃者：學生主導式校外參訪教學設計',
    summary: '由學生策劃小組主導校外參訪，師生共建評分量表，全班兩輪投票選定忠泰美術館《燼光之城》特展，參訪後以白板工作坊交流。',
    keywords: ['學生共創', '共建 Rubrics', '美術館參訪', 'EMI'],
  },
  {
    id: 'wu-chihhsun', zone: 'ai', status: 'soon', room: null,
    course: '人工智慧實務專題', teacher: '吳致勳', students: 11, field: '工程、大學社會責任',
    project: '當永續發展教育與AI相遇：從永續數據出發的AI實務專題',
    summary: '以 PBL 與設計思考結合 SDGs／USR，學生從真實問題出發，完成「孩有AI」「木境傳說」「AgriCarbon」三個專題，並舉辦期末聯合海報展。',
    keywords: ['PBL', '設計思考', 'SDGs', 'AI 專題'],
  },
  {
    id: 'chen-chaoling', zone: 'ai', status: 'soon', room: null,
    course: '人工智慧方法與工具（EMI）', teacher: '陳昭伶', students: 56, field: '工程',
    project: '生成式平台輔助人工智慧方法自主學習',
    summary: '以生成式平台作為 AI 方法的實作者：學生串接文字、影像、動畫與音樂生成，從歌詞、IG 文案一路做到個人歌曲 MV。',
    keywords: ['生成式 AI', '多模態創作', '個人 MV', 'EMI'],
  },
  {
    id: 'chen-shengchih', zone: 'ai', status: 'soon', room: null,
    course: '美學概論', teacher: '陳聖智', students: 16, field: '社會（含法政）',
    project: '生成式 AI 聊天機器人與 RAG 之藝術評論美學實驗',
    summary: '導入結合 RAG 的聊天機器人，以「主觀鑑賞、客觀思考、反思重整」三階段引導藝術評論寫作，讓 AI 成為思考夥伴而非代筆。',
    keywords: ['GenAI', 'RAG', '藝術評論', '自我效能'],
  },
  {
    id: 'chen-fuhsuan', zone: 'ai', status: 'soon', room: null,
    course: 'AI、性別與勞動', teacher: '陳芙萱', students: 50, field: '通識',
    project: 'AI、性別與勞動教學精進計畫',
    summary: '以「AI × 性別 × 勞動」為架構，透過案例分析、情境模擬與角色扮演，讓學生從政府、企業、公民團體視角提出治理建議。',
    keywords: ['案例教學', '情境模擬', '角色扮演', 'AI 治理'],
  },
  {
    id: 'lin-chinshan', zone: 'method', status: 'soon', room: null,
    course: '教學原理', teacher: '林進山', students: 57, field: '教育',
    project: 'KTAV 學習食譜對提升學生學習效能之研究',
    summary: '以知識、技術、能力、價值（KTAV）學習食譜結合 USR 食農教育，協同教學邀請校長與專家分享，期末小組課程方案海報由專家點評。',
    keywords: ['KTAV 學習食譜', '食農教育', '協同教學', 'USR'],
  },
  {
    id: 'li-tienchun', zone: 'method', status: 'soon', room: null,
    course: '國文－臺灣語言與文化選讀', teacher: '李天群', students: 34, field: '通識',
    project: '閱讀中理解他者，寫作中看見自我：原住民語言與文化的閱讀與寫作教學',
    summary: '階梯式學術閱讀與寫作，書藝工作坊以筆墨並置漢字、羅馬拼音與圖像；後半學期「全員評審制」模擬期刊審查，攜回同儕意見滾動修正。',
    keywords: ['閱讀寫作', '書藝工作坊', '全員評審制', '原住民文化'],
  },
];

export const courseById = (id) => COURSES.find((c) => c.id === id);
export const zoneById = (id) => ZONES.find((z) => z.id === id);
