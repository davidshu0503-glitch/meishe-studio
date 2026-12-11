import { useSite } from "../lib/site";
import { lineOaId } from "./LineBind";

/*
 * 每一頁右下角固定的 LINE 按鈕：
 * 「LINE 詢問」→ 官方帳號（客人詢問、預約）
 * 「傳檔案加洗」→ 店裡的 LINE（客人傳照片檔案、加洗）
 * ID 以後台「網站內容」設定為準；後台沒填時用下面的預設值。
 */
const FALLBACK_OA = "@222jfyho";
const FALLBACK_FILE_ID = "89728189";

const LineIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M12 3C6.48 3 2 6.6 2 11.04c0 3.98 3.55 7.31 8.35 7.94.33.07.77.22.88.5.1.25.07.65.03.9l-.14.85c-.04.25-.2.98.86.53 1.06-.45 5.72-3.37 7.8-5.77C21.2 14.4 22 12.8 22 11.04 22 6.6 17.52 3 12 3Zm-3.6 10.6H6.42a.52.52 0 0 1-.52-.52V9.1a.52.52 0 0 1 1.04 0v3.46H8.4a.52.52 0 0 1 0 1.04Zm2.06-.52a.52.52 0 0 1-1.04 0V9.1a.52.52 0 0 1 1.04 0v3.98Zm4.77 0a.52.52 0 0 1-.94.31l-2.03-2.77v2.46a.52.52 0 0 1-1.04 0V9.1a.52.52 0 0 1 .94-.31l2.03 2.77V9.1a.52.52 0 0 1 1.04 0v3.98Zm3.2-2.51a.52.52 0 0 1 0 1.04h-1.46v.95h1.46a.52.52 0 0 1 0 1.04h-1.98a.52.52 0 0 1-.52-.52V9.1c0-.29.23-.52.52-.52h1.98a.52.52 0 0 1 0 1.04h-1.46v.95h1.46Z" />
  </svg>
);

export default function FloatingLine() {
  const { studio } = useSite();
  const oa = lineOaId(studio) || FALLBACK_OA;
  const fileId = String(studio?.line_consult_id || "").trim().replace(/^~/, "") || FALLBACK_FILE_ID;
  const oaUrl = `https://line.me/R/ti/p/@${encodeURIComponent(oa.replace(/^@/, ""))}`;
  const fileUrl = `https://line.me/ti/p/~${encodeURIComponent(fileId)}`;

  return (
    <div className="float-line" role="complementary" aria-label="LINE 聯絡">
      <a className="float-line-main" href={oaUrl} target="_blank" rel="noreferrer" title={`LINE 官方帳號 ${oa}`}>
        <LineIcon />
        <span>LINE 詢問</span>
      </a>
      <a className="float-line-sub" href={fileUrl} target="_blank" rel="noreferrer" title={`傳檔案、加洗請加 LINE ID ${fileId}`}>
        傳檔案加洗 LINE
      </a>
    </div>
  );
}
