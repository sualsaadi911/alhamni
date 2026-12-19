"use client";
import { realImg } from "@/components/site/content";
import { orOfficial } from "@/components/site/org";
import { useOrg, useSite } from "@/components/site/data";
import { Mark } from "@/components/site/Bloom";
import { Photo, TextLink } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

/** من نحن: الرؤية والتعريف يمينًا، وبطاقة كحلية تجمع الرسالة والقيم يسارًا. */
export default function About() {
  const { settings } = useSite();
  const org = useOrg();
  const img = realImg(settings.aboutImageUrl);
  return (
    <section className={h.about} aria-labelledby="home-about">
      <div className={h.aboutText}>
        {img && <Photo src={img} width={960} height={640} alt={settings.siteName} className={h.aboutPhoto} />}
        <p className={h.visionLabel}>رؤيتنا</p>
        <p className={h.vision}>{org.statement.vision}</p>
        <h2 id="home-about" className={s.h2}>نحمل رسالة التأثير ونصنع قادة المستقبل</h2>
        <p className={h.aboutLead}>{orOfficial(settings.aboutSummary, org.identity.brief)}</p>
        <p className={h.aboutMore}><TextLink href="/about">اقرأ قصتنا كاملة</TextLink></p>
      </div>
      <div className={h.aboutCard}>
        <Mark light />
        <p className={h.cardLabel}>رسالتنا</p>
        <p className={h.mission}>{org.statement.mission}</p>
        <ul className={h.values} aria-label="قيمنا">
          {org.values.map((v, i) => (
            <li key={i}>
              <span aria-hidden="true">{(i + 1).toLocaleString("en-US")}</span>
              <strong>{v.title}</strong>
              <p>{v.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
