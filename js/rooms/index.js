// 展間註冊表：key 對應 courses.js 的 room 欄位，值為動態載入函式。
// 新增展間：在這裡加一行，並把該課程的 status 改成 'open'。
export const ROOM_MODULES = {
  lobby: () => import('./lobby.js'),
  courtroom: () => import('./courtroom.js'),
  // gallery:   () => import('./gallery.js'),     // 歐子綺：學生策劃的美術館參訪
  // studio:    () => import('./studio.js'),      // 陳昭伶／吳致勳：AI 創作工作室
};
