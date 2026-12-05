import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView } from "../lib/analytics";

/*
 * 每一頁各自的搜尋描述與分享預覽。
 * Google 搜尋結果、LINE / FB 分享卡片會讀這些內容。
 * 想改文字請改 src/lib/seo-pages.js。
 */
import { SITE, DEFAULT_IMAGE, PAGES, NOINDEX } from "../lib/seo-pages";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

export default function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const page = PAGES[path];
    const url = `${SITE}${path === "/" ? "/" : path}`;

    if (page) {
      // 頁面元件裡的 useTitle 會先設定標題，這裡用更適合搜尋的版本覆蓋
      document.title = page.title;
      setMeta("name", "description", page.description);
      setMeta("property", "og:title", page.title);
      setMeta("property", "og:description", page.description);
    }
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", DEFAULT_IMAGE);
    setCanonical(url);
    setMeta("name", "robots", NOINDEX.some((p) => path.startsWith(p)) ? "noindex, nofollow" : "index, follow");

    trackPageView(path);
  }, [pathname]);

  return null;
}
