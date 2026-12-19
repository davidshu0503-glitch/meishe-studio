import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../lib/site";
import { imgUrl } from "../lib/supabase";
import { Reveal } from "./ui";
import Protect, { Watermark } from "./Protect";
import { setFrames } from "./StyleShowcase";

/**
 * 首頁「攝影服務類型」區塊：一排 6 張方形圓角照片卡片，下方是服務名稱。
 * 要換照片、名稱或連結，直接改下面這份清單即可。
 *   name  卡片下方的服務名稱
 *   image 照片（放在 public/works/ 的檔案，或完整網址）
 *   to    點卡片後前往的頁面（找不到對應作品分類時才用）
 *   hideDefault  true＝不顯示 image 這張預設圖，只輪播作品集裡的照片（作品集沒照片時才用它）
 *   ai    true＝在 AI 藝術作品間輪播（一拍多風格的風格圖；沒有時改用典藏藝術肖像／風格加購分類的作品）
 *   cat   對應的作品集分類：先比對分類代號（slug），再比對分類名稱裡的關鍵字。
 *         找到分類後，卡片會在該分類作品間自動淡入淡出換圖，點擊進入作品集該分類。
 *         後台「作品」新增或下架照片，這裡會自動跟著變。
 */
export const SERVICE_TYPES = [
  { name: "證件照", image: "/works/portrait-03.jpg", hideDefault: true, to: "/id-photo", cat: { slugs: ["id_photo", "korean_id", "id"], words: ["證件"] } },
  { name: "形象照", image: "/works/portrait-05.jpg", hideDefault: true, to: "/headshot", cat: { slugs: ["portrait", "headshot"], words: ["形象"] } },
  { name: "全家福", image: "/works/family-01.jpg", to: "/booking?service=family", cat: { slugs: ["family"], words: ["全家福", "親子"] } },
  { name: "孕婦寫真", image: "/works/maternity-02.jpg", to: "/portfolio?cat=maternity", cat: { slugs: ["maternity"], words: ["孕"] } },
  { name: "黑白人像", image: "/works/bw-02.jpg", to: "/portfolio?cat=bw_studio", cat: { slugs: ["bw_studio"], words: ["黑白"] } },
  { name: "AI 藝術肖像", image: "/works/gold-01.jpg", to: "/portfolio?tier=oneshot", ai: true },
];

const ROTATE_MS = 6000; // 每張卡片換圖間隔
const MAX_IMAGES = 6; // 每張卡片最多輪播幾張

/** 依 cat 設定找出對應的作品分類代號 */
function findCat(categories, cat) {
  if (!cat) return null;
  const hit = cat.slugs.map((s) => categories.find((c) => c.slug === s)).find(Boolean)
    || categories.find((c) => cat.words.some((w) => (c.name || "").includes(w)));
  return hit?.slug || null;
}

/** 單張服務卡：在多張照片間淡入淡出 */
function ServiceCard({ s, images, to, index, watermark }) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    setCur(0);
    if (images.length < 2) return;
    let iv;
    const start = setTimeout(() => {
      setCur((c) => (c + 1) % images.length);
      iv = setInterval(() => setCur((c) => (c + 1) % images.length), ROTATE_MS);
    }, 2500 + index * 900); // 各卡片錯開，不會同時跳
    return () => { clearTimeout(start); clearInterval(iv); };
  }, [images.length, index]);

  return (
    <Link to={to} className="svc-type">
      <div className="svc-type-img protect-target">
        {images.map((src, i) => (
          <img key={src + i} src={imgUrl(src, "portfolio")} alt={i === 0 ? s.name : ""} className={i === cur ? "on" : ""}
            loading={i === 0 ? "lazy" : "eager"} decoding="async" draggable={false} />
        ))}
        {watermark && <Watermark text={watermark} />}
      </div>
      <h3 className="svc-type-name">{s.name}</h3>
    </Link>
  );
}

export default function ServiceTypes() {
  const { studio, categories = [], portfolio = [], styleSets = [] } = useSite();
  const cards = useMemo(() => SERVICE_TYPES.map((s) => {
    const slug = findCat(categories, s.cat);
    let pics = slug ? portfolio.filter((p) => p.category === slug && p.images?.[0]).map((p) => p.images[0]) : [];
    if (s.ai) {
      // 一拍多風格：每組取第一張風格圖，各組輪流
      pics = styleSets.map((set) => setFrames(set).find((f) => !f.original)?.image).filter(Boolean);
      if (pics.length < 2) {
        const artCats = new Set(categories.filter((c) => c.tier === "main" || c.tier === "addon").map((c) => c.slug));
        pics = [...pics, ...portfolio.filter((p) => artCats.has(p.category) && p.images?.[0]).map((p) => p.images[0])];
      }
    }
    const hidden = s.hideDefault ? pics.filter((x) => x !== s.image) : pics;
    const base = s.hideDefault ? hidden : [s.image, ...hidden];
    const images = [...new Set(base.length ? base : [s.image])].slice(0, MAX_IMAGES);
    return { s, images, to: slug ? `/portfolio?cat=${encodeURIComponent(slug)}` : s.to };
  }), [categories, portfolio, styleSets]);
  return (
    <section className="svc-types" id="service-types" aria-labelledby="svc-types-title">
      <div className="wrap">
        <Reveal className="svc-types-head">
          <div className="svc-types-kicker">我們的攝影服務</div>
          <h2 id="svc-types-title" className="svc-types-title"><span>為每個人生階段，</span><span>留下最好的樣子</span></h2>
          <p className="svc-types-sub">從證件照、形象照到全家福與孕期紀念，也能把照片延伸成獨一無二的藝術肖像。</p>
        </Reveal>
        <Protect>
          <ul className="svc-types-grid">
            {cards.map(({ s, images, to }, k) => (
              <Reveal as="li" key={s.name} delay={k * 80}>
                <ServiceCard s={s} images={images} to={to} index={k} watermark={studio.watermark} />
              </Reveal>
            ))}
          </ul>
        </Protect>
      </div>
    </section>
  );
}
