"use client";
import { realImg } from "@/components/site/content";
import { MISSION, ORG, VALUES, VISION, orOfficial } from "@/components/site/org";
import { useSite } from "@/components/site/data";
import { Mark } from "@/components/site/Bloom";
import { Photo, TextLink } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

/** من نحن: الرؤية والتعريف يمينًا، وبطاقة كحلية تجمع الرسالة والقيم يسارًا. */
export default function About() {
  const { settings } = useSite();
  const img = realImg(settings.aboutImageUrl);
  return (
    <section className={h.about} aria-labelledby="home-about">
      <div className={h.aboutText}>
        {img && <Photo src={img} width={960} height={640} alt={settings.siteName} className={h.aboutPhoto} />}
        <p className={h.visionLabel}>رؤيتنا</p>
        <p className={h.vision}>{VISION}</p>
        <h2 id="home-about" className={s.h2}>نحمل رسالة التأثير ونصنع قادة المستقبل</h2>
        <p className={h.aboutLead}>{orOfficial(settings.aboutSummary, ORG.brief)}</p>
        <p className={h.aboutMore}><TextLink href="/about">اقرأ قصتنا كاملة</TextLink></p>
      </div>
      <div className={h.aboutCard}>
        <Mark light />
        <p className={h.cardLabel}>رسالتنا</p>
        <p className={h.mission}>{MISSION}</p>
        <ul className={h.values} aria-label="قيمنا">
          {VALUES.map((v, i) => (
            <li key={v.title}>
              <span aria-hidden="true">{(i + 1).toLocaleString("ar-SA")}</span>
              <strong>{v.title}</strong>
              <p>{v.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
