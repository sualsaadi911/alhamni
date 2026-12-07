"use client";
import Link from "next/link";
import { realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Cover, SectionHead, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

export default function News() {
  const { news } = useSite();
  const recent = (news || []).slice(0, 3);
  if (!recent.length) return null;
  return (
    <section className={cx(s.section, s.white)} aria-labelledby="home-news">
      <div className={s.wrap}>
        <SectionHead id="home-news" title="أحدث الأخبار" lead="آخر المستجدات والفعاليات." href="/news" link="كل الأخبار" />
        <div className={h.news}>
          {recent.map((n, i) => (
            <article key={n.id}>
              <Link href={`/news/${n.id}`} data-lead={i === 0 || undefined}>
                {i === 0 && <Cover src={realImg(n.images?.[0] || n.img)} tone={1} text={n.category} className={h.newsCover} />}
                <div>
                  <p className={h.newsMeta}>{n.category && <span>{n.category}</span>}<span>{n.date}</span></p>
                  <h3>{n.title}</h3>
                  <p className={cx(s.body, s.clamp)}>{n.summary}</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
