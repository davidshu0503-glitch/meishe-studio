// 打包時預先產生每一頁的 HTML，讓 Google 不必執行 JavaScript 也讀得到標題、介紹、服務與價格。
// 網站載入後 React 會把這些內容換成正常畫面，客人看到的網站不變。
//
// At build time, write a real HTML file for each public page so search engines can read
// the title, intro, services and prices without running JavaScript. Once the page loads,
// React replaces this content with the normal site, so visitors see no difference.
import fs from "node:fs";
import path from "node:path";
import { SITE, BRAND, PAGES } from "../src/lib/seo-pages.js";
import { DEFAULT_STUDIO, DEFAULT_SERVICES } from "../src/lib/defaults.js";
import { WORK_CATEGORIES } from "../src/lib/works.js";
import { LANDING_TEXT } from "../src/lib/landing-text.js";

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const price = (s) => (s.price > 0 ? `NT$${s.price.toLocaleString("en-US")}${s.price_note || ""}` : s.price_note || "依需求報價");

const NAV = [
  ["/", "首頁"],
  ["/portfolio", "作品集"],
  ["/services", "服務與價格"],
  ["/booking", "線上預約"],
  ["/offers", "優惠活動"],
  ["/about", "關於我們"],
  ["/id-photo", "三重證件照"],
  ["/headshot", "三重形象照"],
];

const st = DEFAULT_STUDIO;
// 打包時先用內建預設值；closeBundle 會試著從資料庫抓最新的服務與價格（抓不到就沿用預設）
let services = [...DEFAULT_SERVICES].sort((a, b) => a.sort - b.sort);
async function loadLiveServices() {
  const url = process.env.VITE_SUPABASE_URL || "https://ysfutoqeuicjbjxvksso.supabase.co";
  const key = process.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_uG5c75iwwl_LbDlVwthu_Q_P3KZBG3-";
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(`${url}/rest/v1/services?select=*&active=eq.true&order=sort`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: ctrl.signal });
    clearTimeout(t);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const rows = await r.json();
    if (Array.isArray(rows) && rows.length) services = rows;
    console.log(`[prerender] 已讀取資料庫服務 ${rows.length} 項`);
  } catch (e) {
    console.warn(`[prerender] 讀不到資料庫服務，使用內建預設（${e.message}）`);
  }
}

function servicesList(full) {
  return `<ul>${services
    .map(
      (s) =>
        `<li><strong>${esc(s.name)}</strong>（${esc(s.subtitle)}）${price(s)}${
          full ? `：${esc(s.description)}${s.features?.length ? `（${s.features.map(esc).join("、")}）` : ""}` : ""
        }</li>`
    )
    .join("")}</ul>`;
}

const contact = `<h2>聯絡與預約</h2>
<p>${esc(st.name)} ${esc(st.name_en)}｜${esc(st.address)}｜電話 <a href="tel:+886289728189">${esc(st.phone)}</a>｜${esc(st.hours)}</p>
<p><a href="/booking">立即線上預約拍攝 →</a></p>`;

const landingBody = (id) => {
  const t = LANDING_TEXT[id];
  const svcs = t.serviceIds.map((sid) => services.find((s) => s.id === sid)).filter(Boolean);
  return `<h1>${esc(t.title)}</h1>
<p>${esc(t.sub)}</p>
<h2>${esc(t.h2)}</h2>
${t.intro.map((p) => `<p>${esc(p)}</p>`).join("\n")}
${svcs.length ? `<h2>方案與價格</h2><ul>${svcs.map((s) => `<li><strong>${esc(s.name)}</strong> ${price(s)}</li>`).join("")}</ul>` : ""}
<h2>拍攝流程</h2><ol>${t.steps.map(([a, b]) => `<li><strong>${esc(a)}</strong>：${esc(b)}</li>`).join("")}</ol>
<h2>常見問題</h2>${t.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("\n")}`;
};

const bodies = () => ({
  "/id-photo": landingBody("id-photo"),
  "/headshot": landingBody("headshot"),
  "/": `<h1>三重照相館｜${esc(st.name)} ${esc(st.name_en)}</h1>
<p>即美創畫攝影是新北市三重區35年老字號照相館，位於三重區集美街160號（康是美對面），提供韓式證件照、專業形象照、全家福。</p>
<p>${esc(st.slogan)}</p>
<p>${esc(st.intro)}</p>
<h2>攝影服務</h2>${servicesList(false)}
<h2>作品風格</h2>
<p>${WORK_CATEGORIES.map((c) => esc(c.name)).join("・")}</p>
<h2>線上預約・線上選片・雲端交件</h2>
<p>選擇拍攝項目與時段即可線上預約，拍攝後透過網站選片，修圖完成後雲端交件。</p>`,
  "/portfolio": `<h1>作品集｜${esc(BRAND)}</h1>
<p>人像寫真、全家福、孕婦寫真、商業形象照，以及同一次拍攝延伸出的多種藝術風格肖像。</p>
${WORK_CATEGORIES.map((c) => `<h2>${esc(c.name)}（${esc(c.name_en)}）</h2><p>${esc(c.description || "")}</p>`).join("\n")}`,
  "/services": `<h1>服務與價格｜${esc(BRAND)}</h1>
<p>所有方案皆含線上選片與雲端交件。</p>
${servicesList(true)}`,
  "/booking": `<h1>線上預約｜${esc(BRAND)}</h1>
<p>線上選擇拍攝項目、日期與時段，送出後立即取得預約編號。可預約項目：${services
    .filter((s) => s.bookable)
    .map((s) => esc(s.name))
    .join("、")}。</p>`,
  "/offers": `<h1>優惠活動｜${esc(BRAND)}</h1>
<p>即美創畫攝影最新檔期與優惠方案，線上預約時自動帶入優惠。</p>`,
  "/about": `<h1>關於即美創畫攝影 照相館</h1>
<p>${esc(st.intro)}</p>
<p>${esc(st.slogan)}</p>`,
});

let BODIES = {};

function renderBody(route) {
  const nav = `<nav>${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join("｜")}</nav>`;
  return `<div style="max-width:880px;margin:0 auto;padding:48px 20px;font-family:'Noto Sans TC',sans-serif;line-height:1.8;color:#161513">
${nav}
${BODIES[route]}
${["/", "/about", "/booking", "/id-photo", "/headshot"].includes(route) ? contact : `<p><a href="/booking">線上預約拍攝 →</a>｜電話 ${esc(st.phone)}</p>`}
</div>`;
}

function setTag(html, re, replacement) {
  return re.test(html) ? html.replace(re, replacement) : html;
}

function pageHtml(template, route, verification) {
  const page = PAGES[route];
  const url = route === "/" ? `${SITE}/` : `${SITE}${route}`;
  let html = template;
  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`);
  html = setTag(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(page.description)}" />`);
  html = setTag(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`);
  html = setTag(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  html = setTag(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(page.title)}" />`);
  html = setTag(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(page.description)}" />`);
  if (verification && !html.includes("google-site-verification")) {
    html = html.replace("</head>", `  <meta name="google-site-verification" content="${esc(verification)}" />\n  </head>`);
  }
  html = html.replace('<div id="root"></div>', `<div id="root">${renderBody(route)}</div>`);
  return html;
}

function sitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const meta = {
    "/": ["weekly", "1.0"],
    "/portfolio": ["weekly", "0.9"],
    "/services": ["monthly", "0.9"],
    "/booking": ["monthly", "0.8"],
    "/offers": ["weekly", "0.7"],
    "/about": ["monthly", "0.6"],
    "/id-photo": ["weekly", "0.9"],
    "/headshot": ["weekly", "0.9"],
  };
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(PAGES)
  .map((r) => {
    const [freq, pri] = meta[r] || ["monthly", "0.5"];
    return `  <url><loc>${r === "/" ? `${SITE}/` : `${SITE}${r}`}</loc><lastmod>${today}</lastmod><changefreq>${freq}</changefreq><priority>${pri}</priority></url>`;
  })
  .join("\n")}
</urlset>
`;
}

export default function prerender() {
  let outDir = "dist";
  let enabled = true;
  return {
    name: "gime-prerender",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      // 示範版（VITE_DEMO=1）不需要
      enabled = process.env.VITE_DEMO !== "1";
    },
    async closeBundle() {
      if (!enabled) return;
      await loadLiveServices();
      BODIES = bodies();
      const indexPath = path.join(outDir, "index.html");
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, "utf8");
      // Google Search Console 的「HTML 標記」驗證碼（選用）：在 Vercel 環境變數設定 GOOGLE_SITE_VERIFICATION
      const verification = process.env.GOOGLE_SITE_VERIFICATION || "";
      for (const route of Object.keys(PAGES)) {
        const html = pageHtml(template, route, verification);
        const file = route === "/" ? indexPath : path.join(outDir, route.slice(1), "index.html");
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, html);
      }
      // 給其他網址（會員、選片、後台、404）用的空白版本，避免它們顯示首頁的預先內容
      fs.writeFileSync(path.join(outDir, "app.html"), template);
      fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemap());
    },
  };
}
