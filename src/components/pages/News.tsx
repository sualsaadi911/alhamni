"use client";
import { useState } from "react";
import Link from "next/link";
import { realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Dash } from "@/components/site/Bloom";
import { DateBlock } from "@/components/site/blocks";
import { Cover, Empty, Filters, Page, PageHeader, Section, SectionHead, SubNav, plural } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

const ALL = "الكل";
const COUNT = { zero: "لا توجد أخبار", one: "خبر واحد", two: "خبران", few: "أخبار", many: "خبرًا" };
const cover = (n: { img: string; images?: string[] }) => realImg(n.images?.[0] || n.img);

export default function News() {
  const { news } = useSite();
  const [filter, setFilter] = useState(ALL);
  const lead = news.find(n => n.featured) ?? news[0];
  const rest = news.filter(n => n !== lead);
  const categories = [ALL, ...new Set(rest.map(n => n.category))];
  const active = categories.includes(filter) ? filter : ALL;
  const shown = active === ALL ? rest : rest.filter(n => n.category === active);

  return (
    <Page>
      <PageHeader title="الأخبار" lead="تابع آخر أخبار وفعاليات جمعية ألهمني." />
      <SubNav />

      {!lead && <Section><Empty title="لا توجد أخبار منشورة حاليًا"><p>تُنشر المستجدات هنا أولًا بأول.</p></Empty></Section>}

      {lead && (
        <Section label="lead-news">
          <h2 id="lead-news" className={s.srOnly}>الخبر الأبرز</h2>
          <article className={`${h.lead} ${h.leadWrap}`}>
            <Cover src={cover(lead)} tone={1} text={lead.category} />
            <div className={h.leadText}>
              <p className={h.meta}><span className={h.chip}>{lead.category}</span><span>{lead.date}</span>{lead.readTime && <span>{lead.readTime}</span>}</p>
              <h3><Link href={`/news/${lead.id}`}>{lead.title}</Link></h3>
              <p className={h.desc}>{lead.summary}</p>
              <span className={h.more}>اقرأ الخبر <Dash /></span>
            </div>
          </article>
        </Section>
      )}

      {rest.length > 0 && (
        <Section tone="mist" label="more">
          <SectionHead id="more" title="كل المستجدات" />
          <Filters label="تصفية الأخبار حسب التصنيف" options={categories} value={active} onChange={setFilter} count={plural(shown.length, COUNT)} />
          <ul className={h.newsRows}>
            {shown.map((n, i) => (
              <li key={n.id} className={h.newsRow}>
                <DateBlock date={n.date} />
                <div>
                  <p className={h.meta}><span className={h.chip}>{n.category}</span>{n.readTime && <span>{n.readTime}</span>}</p>
                  <h3><Link href={`/news/${n.id}`}>{n.title}</Link></h3>
                  <p className={h.desc}>{n.summary}</p>
                </div>
                <Cover src={cover(n)} tone={i} text={n.category} className={h.thumb} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Page>
  );
}
