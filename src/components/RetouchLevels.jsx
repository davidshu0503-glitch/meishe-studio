import { Link } from "react-router-dom";
import { imgUrl } from "../lib/supabase";
import Protect from "./Protect";

// 圖檔存在 Supabase 的 portfolio 儲存空間（原本是首頁輪播第一張）
const IMAGE = "b63cdfb1-12d6-49c7-8e54-c00c04c2b594.jpg";

/** 「證件照修片 4 個等級」對照圖：放在證件照方案旁，點圖前往線上預約 */
export default function RetouchLevels() {
  return (
    <Protect>
      <Link to="/booking" className="retouch-levels protect-target">
        <img src={imgUrl(IMAGE, "portfolio")} width="1200" height="900" loading="lazy"
          alt="證件照修片 4 個等級：素顏原片、韓式精修、AI 精修、AI 妝容。點圖前往線上預約" />
      </Link>
    </Protect>
  );
}
