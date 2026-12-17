import { Link } from "react-router-dom";
import { useSite } from "../lib/site";
import { imgUrl } from "../lib/supabase";
import { money } from "../lib/utils";

// 圖檔存在 Supabase 的 portfolio 儲存空間（原本是首頁輪播的「妝容效果」）
const IMAGE = "d5febc4e-ecd5-44b3-90fd-abb0c3fe76f4.jpg";
const PLAN = "korean_id_photo_headshot_ai";
const BASE = "korean_id_photo_headshot";

/** 「AI 妝髮效果」：放在形象照方案旁。加購價＝後台兩個方案的差價，改價會自動跟著變 */
export default function MakeupEffect() {
  const { services } = useSite();
  const plan = services.find((s) => s.id === PLAN);
  const base = services.find((s) => s.id === BASE);
  const extra = plan && base ? Number(plan.price) - Number(base.price) : 0;
  return (
    <Link to={plan ? `/booking?service=${PLAN}` : "/booking"} className="retouch-levels makeup-effect">
      <img src={imgUrl(IMAGE, "portfolio")} width="2000" height="1299" loading="lazy"
        alt="AI 妝髮效果：同一個人的五種妝容、髮型與髮色" />
      <span className="makeup-cap">
        <b>AI 妝髮・素顏來拍也可以</b>
        <span>同一個人，換妝容、髮型、髮色（AI 後製效果示意）</span>
        {extra > 0 && <span className="makeup-price">形象照加購 +{money(extra)}　預約 →</span>}
      </span>
    </Link>
  );
}
