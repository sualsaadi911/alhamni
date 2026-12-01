"use client";
import { MISSION, VALUES, VISION, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Photo, TextLink, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

/** الرؤية نقشًا كبيرًا يكتمل حبره مع التمرير (CSS فقط، ويظهر كاملًا حيث لا يُدعم). */
export default function About() {
  const { settings } = useSite();
  const img = realImg(settings.aboutImageUrl);
  return (
    <section className={cx(s.section, s.white)} aria-labelledby="home-about">
      <div className={s.wrap}>
        <p className={h.statement}>{VISION.split(" ").map((w, i) => <span key={i} style={{ "--w": i } as React.CSSProperties}>{w} </span>)}</p>
        <div className={h.aboutGrid}>
          <div className={h.aboutText}>
            <h2 id="home-about" className={s.h2}>نحمل رسالة التأثير ونصنع قادة المستقبل</h2>
            <p className={s.lead}>{settings.aboutSummary}</p>
            <dl className={h.creed}>
              <div><dt>رسالتنا</dt><dd>{MISSION}</dd></div>
              {VALUES.map(v => <div key={v.title}><dt>{v.title}</dt><dd>{v.desc}</dd></div>)}
            </dl>
            <TextLink href="/about">اقرأ قصتنا كاملة</TextLink>
          </div>
          {img ? <Photo src={img} width={960} height={960} className={h.aboutPhoto} alt={settings.siteName} /> : (
            <img src="/images/home/riyadh-portrait.webp" width={900} height={1297} loading="lazy" decoding="async" className={h.aboutPhoto} alt="أحياء الرياض عند الفجر، صورة تعبيرية" />
          )}
        </div>
      </div>
    </section>
  );
}
