// 每一頁的搜尋標題與描述（網站執行時與打包預先產生 HTML 時共用同一份）
// Search titles and descriptions for each page, shared by the live site and the build-time prerender.
export const SITE = "https://www.gime160.com";
export const BRAND = "即美創畫攝影 GIME STUDIO";
export const DEFAULT_IMAGE = `${SITE}/og-image.jpg`;

export const PAGES = {
  "/": {
    title: "即美創畫攝影 照相館｜GIME STUDIO • PHOTO × AI｜新北預約制攝影工作室",
    description: "即美創畫攝影照相館（GIME STUDIO）是新北市預約制照相館與攝影工作室，結合專業人像攝影與 AI 影像創畫。證件照、個人寫真、全家福、商業形象照、一拍多風格藝術肖像，線上預約・線上選片・雲端交件。",
  },
  "/portfolio": {
    title: `作品集｜${BRAND}`,
    description: "即美創畫攝影作品集：人像寫真、全家福、孕期、商業形象，以及水彩、油畫、金箔、水墨等一拍多風格 AI 藝術肖像作品。",
  },
  "/services": {
    title: `服務與價格｜新北照相館 證件照・形象照・全家福｜${BRAND}`,
    description: "證件照 NT$400 起、商業形象照、個人寫真、全家福、婚紗與商業方案價格一覽，另有一拍多風格加購與典藏藝術掛畫。所有方案皆含線上選片與雲端交件。",
  },
  "/booking": {
    title: `線上預約｜${BRAND}`,
    description: "線上選擇拍攝項目與時段，即時查看空檔，送出後立即取得預約編號。新北市預約制攝影工作室，電話 02-8972-8189。",
  },
  "/offers": {
    title: `優惠活動｜${BRAND}`,
    description: "即美創畫攝影最新檔期與優惠方案，線上預約時自動帶入優惠。",
  },
  "/about": {
    title: `關於我們｜${BRAND}`,
    description: "認識即美創畫攝影照相館 GIME STUDIO：以光影記錄真實，以 AI 延展想像。新北市預約制照相館，電話 02-8972-8189。",
  },
};

// 不希望被搜尋引擎收錄的頁面（客人個人資料）
export const NOINDEX = ["/gallery", "/member"];
