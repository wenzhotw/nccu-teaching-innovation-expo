// 換你想想：每一站最後，場景裡的人轉過來問觀眾的一句話。[說話的人, 問題（| 是換行）]
export const ASK = {
  'chen-chaoling': ['v1', '給你一段歌詞，|你想做成什麼？'],
  'wu-chihhsun': ['t1', '你身邊，|誰正需要幫忙？'],
  'chen-shengchih': ['s2', '看不懂一件作品時，|你會先看哪裡？'],
  'chen-fuhsuan': ['o1', 'AI 篩履歷篩錯了，|該找誰負責？'],
  'chen-boliang': ['p', '收到通知當國民法官，|你願意嗎？'],
  'ou-tzuchi': ['g', '校外教學讓你決定，|你想帶大家去哪？'],
  'liu-tzukai': ['v', '今天走過的路，|輪椅過得去嗎？'],
  'lin-chinshan': ['chef', '你最難忘的一堂課，|有哪幾味？'],
  'li-tienchun': ['p1', '上次別人給你意見，|你改了什麼？'],
};
// 九門課一起看。每一格都對得到期末成果報告或老師的海報稿；空格是「沒有寫到」，不代表沒有做。
export const MOVES = [
  ['同學互相給意見', { 'li-tienchun': '全班替每一組寫書面審查意見', 'wu-chihhsun': '每週報告進度，聽同學意見再改', 'chen-chaoling': '期末報告有同儕互評', 'chen-fuhsuan': '專題發表有同儕互評', 'ou-tzuchi': '全班訂標準、投票選方案', 'lin-chinshan': '各組分享教案，互相學' }],
  ['走出教室', { 'chen-boliang': '到臺北、士林地方法院旁聽', 'ou-tzuchi': '全班去忠泰美術館', 'liu-tzukai': '參觀伊甸活泉之家', 'lin-chinshan': '參訪學校，訪問第一線老師', 'li-tienchun': '參觀《文學力》行動展' }],
  ['請外面的人來', { 'chen-boliang': '四位地方法院法官或庭長', 'chen-fuhsuan': '京都大學學者等講座', 'liu-tzukai': '障礙團體幹部參加論壇', 'lin-chinshan': '校長、主任來分享，校外專家講評', 'li-tienchun': '孫大川、林怡岑老師演講' }],
  ['和 AI 一起做', { 'chen-chaoling': '用生成式工具做出一支 MV', 'wu-chihhsun': '三組各做出一個 AI 系統', 'chen-shengchih': '跟著 AI 的提問寫藝術評論', 'lin-chinshan': '和 AI 討論教案，再修正', 'li-tienchun': '和 AI 一起寫詩' }],
  ['換一個身分', { 'chen-boliang': '當國民法官、檢察官、辯護人', 'chen-fuhsuan': '當政府、企業、公民團體', 'ou-tzuchi': '當參訪的策劃人', 'liu-tzukai': '當策展人', 'li-tienchun': '當審查委員' }],
  ['作品給外面的人看', { 'liu-tzukai': '在薪傳九五展出一週', 'wu-chihhsun': '期末聯合海報展', 'lin-chinshan': '校外專家看海報、給講評' }],
];
