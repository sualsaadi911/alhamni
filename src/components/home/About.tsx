"use client";
import { realImg } from "@/components/site/content";
import { MISSION, ORG, VALUES, VISION, orOfficial } from "@/components/site/org";
import { useSite } from "@/components/site/data";
import { Photo, TextLink } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

export default function About() {
  const { settings } = useSite();
  const img = realImg(settings.aboutImageUrl);
  return (
    <section className={h.about} aria-labelledby="home-about">
      {img ? <Photo src={img} width={960} height={1280} alt={settings.siteName} />
        : <img src="/images/home/riyadh-1400.webp" srcSet="/images/site/riyadh-900.webp 900w, /images/home/riyadh-1400.webp 1400w" sizes="(min-width: 900px) 46vw, 100vw" width={2400} height={1371} loading="lazy" decoding="async" alt="أحياء الرياض عند الفجر، صورة تعبيرية" />}
      <div>
        <p className={h.visionLabel}>رؤيتنا</p>
        <p className={h.vision}>{VISION}</p>
        <h2 id="home-about" className={s.h2}>نحمل رسالة التأثير ونصنع قادة المستقبل</h2>
        <p className={h.aboutLead}>{orOfficial(settings.aboutSummary, ORG.brief)}</p>
        <dl className={h.creed}>
          <div><dt>رسالتنا</dt><dd>{MISSION}</dd></div>
          {VALUES.map(v => <div key={v.title}><dt>{v.title}</dt><dd>{v.desc}</dd></div>)}
        </dl>
        <TextLink href="/about">اقرأ قصتنا كاملة</TextLink>
      </div>
    </section>
  );
}
