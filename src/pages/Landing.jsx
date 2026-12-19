import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../lib/site";
import { imgUrl } from "../lib/supabase";
import { priceNote, priceText } from "../lib/utils";
import { lineOaId } from "../components/LineBind";
import { PageHero, Reveal, useTitle } from "../components/ui";
import Protect, { Watermark } from "../components/Protect";
import RetouchLevels from "../components/RetouchLevels";
import MakeupEffect from "../components/MakeupEffect";
import { LANDING_TEXT as LANDINGS } from "../lib/landing-text";

/*
 * 在地搜尋專頁：「三重證件照」「三重形象照」。文字在 src/lib/landing-text.js。
 * 價格直接讀後台「服務」資料，後台改價格這兩頁會自動跟著變。
 */
function FaqJsonLd({ faq }) {
  useEffect(() => {
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.dataset.landing = "faq";
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [faq]);
  return null;
}

export default function Landing({ id }) {
  const page = LANDINGS[id];
  useTitle(page.title);
  const { services, portfolio, studio } = useSite();
  const list = page.serviceIds.map((sid) => services.find((s) => s.id === sid)).filter(Boolean);
  const works = portfolio.filter((p) => p.category === (id === "id-photo" ? "id_photo" : "portrait") && p.images?.[0]).slice(0, 6);
  const oa = lineOaId(studio) || "@222jfyho";
  const oaUrl = `https://line.me/R/ti/p/@${encodeURIComponent(oa.replace(/^@/, ""))}`;
  const tel = (studio.phone || "").replace(/[^\d+]/g, "");
  const other = id === "id-photo" ? LANDINGS.headshot : LANDINGS["id-photo"];

  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title} sub={page.sub} />

      <section className="section-tight">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <h2 className="title-lg center" style={{ marginBottom: 24 }}>{page.h2}</h2>
          {page.intro.map((p) => <p className="lead" key={p} style={{ marginBottom: 16 }}>{p}</p>)}
          <div className="flex flex-wrap" style={{ justifyContent: "center", marginTop: 28 }}>
            <Link to="/booking" className="btn">線上預約（可約當天）</Link>
            <a href={oaUrl} target="_blank" rel="noreferrer" className="btn btn-ghost">LINE 先問問</a>
          </div>
        </div>
      </section>

      {list.length > 0 && (
        <section className="section-tight bg-2">
          <div className="wrap">
            <div className="sec-head"><div className="eyebrow">Price</div><h2 className="title-lg">方案與價格</h2><div className="rule" /></div>
            {id === "id-photo" ? <RetouchLevels /> : <MakeupEffect />}
            <div className="svc-grid">
              {list.map((s, k) => (
                <Reveal key={s.id} delay={(k % 3) * 100} className="svc">
                  <h3>{s.name}</h3>
                  <div className="price">{priceText(s)}<small>{priceNote(s)}</small></div>
                  {s.description && <p className="small" style={{ color: "var(--ink-2)" }}>{s.description}</p>}
                  {s.features?.length > 0 && <ul>{s.features.map((f) => <li key={f}>{f}</li>)}</ul>}
                  <div className="spacer" />
                  {s.bookable
                    ? <Link to={`/booking?service=${s.id}`} className="btn btn-sm">預約此方案</Link>
                    : <a href={`tel:${tel}`} className="btn btn-ghost btn-sm">來電洽詢 {studio.phone}</a>}
                </Reveal>
              ))}
            </div>
            <p className="small muted center mt-3">價格為新台幣含稅價，實際內容以與工作室確認為準。<Link to="/services" className="btn-link">看全部服務與價格 →</Link></p>
          </div>
        </section>
      )}

      {works.length > 0 && (
        <section className="section-tight">
          <div className="wrap">
            <div className="sec-head"><div className="eyebrow">Works</div><h2 className="title-lg">作品</h2><div className="rule" /></div>
            <Protect>
              <div className="landing-works">
                {works.map((w) => (
                  <div className="pcard protect-target" key={w.id}>
                    <img className="on" src={imgUrl(w.images[0], "portfolio")} alt={`三重${id === "id-photo" ? "證件照" : "形象照"}作品・${w.title}`} loading="lazy" />
                    {studio.watermark && <Watermark text={studio.watermark} />}
                  </div>
                ))}
              </div>
            </Protect>
            <p className="center mt-3"><Link to="/portfolio" className="btn-link">看更多作品 →</Link></p>
          </div>
        </section>
      )}

      <section className="section-tight bg-2">
        <div className="wrap">
          <div className="sec-head"><div className="eyebrow">How it works</div><h2 className="title-lg">拍攝流程</h2><div className="rule" /></div>
          <ol className="landing-steps">
            {page.steps.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
          </ol>
        </div>
      </section>

      <section className="section-tight">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <div className="sec-head"><div className="eyebrow">FAQ</div><h2 className="title-lg">常見問題</h2><div className="rule" /></div>
          <div className="landing-faq">
            {page.faq.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
          <FaqJsonLd faq={page.faq} />
        </div>
      </section>

      <section className="section-tight bg-2">
        <div className="wrap center">
          <h2 className="title-md" style={{ marginBottom: 12 }}>即美創畫攝影｜三重照相館</h2>
          <p className="lead">{studio.address}・電話 <a href={`tel:${tel}`}>{studio.phone}</a></p>
          {studio.hours && <p className="small muted">{studio.hours}</p>}
          <div className="flex flex-wrap" style={{ justifyContent: "center", marginTop: 20 }}>
            <Link to="/booking" className="btn">線上預約</Link>
            <a href={oaUrl} target="_blank" rel="noreferrer" className="btn btn-ghost">LINE 詢問</a>
            <Link to={other.path} className="btn btn-ghost">{other.title.split("｜")[0]} →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
