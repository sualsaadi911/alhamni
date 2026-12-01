"use client";
import { useState } from "react";
import Link from "next/link";
import { realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Cover, Empty, Filters, Page, PageHeader, Section, SectionHead, SubNav, plural } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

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
      <PageHeader title="الأخبار" lead="تابع آخر أخبار وفعاليات مبادرة ألهمني." />
      <SubNav />

      {!lead && <Section><Empty title="لا توجد أخبار منشورة حاليًا"><p>تُنشر المستجدات هنا أولًا بأول.</p></Empty></Section>}

      {lead && (
        <Section>
          <Link href={`/news/${lead.id}`} className={s.leadNews}>
            <Cover src={cover(lead)} tone={1} text={lead.category} />
            <div>
              <p className={s.meta}><span>{lead.category}</span><span>{lead.date}</span><span>{lead.readTime}</span></p>
              <h2 className={s.h2}>{lead.title}</h2>
              <p className={s.body}>{lead.summary}</p>
            </div>
          </Link>
        </Section>
      )}

      {rest.length > 0 && (
        <Section tone="mist" label="more">
          <SectionHead id="more" title="كل المستجدات" />
          <Filters label="تصفية الأخبار حسب التصنيف" options={categories} value={active} onChange={setFilter} count={plural(shown.length, COUNT)} />
          <ul className={s.newsList}>
            {shown.map((n, i) => {
              const img = cover(n);
              return (
                <li key={n.id}>
                  <Link href={`/news/${n.id}`}>
                    <Cover src={img} tone={i} text={n.category} />
                    <div>
                      <p className={s.meta}><span>{n.category}</span><span>{n.date}</span><span>{n.readTime}</span></p>
                      <h3>{n.title}</h3>
                      <p className={`${s.body} ${s.clamp}`}>{n.summary}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>
      )}
    </Page>
  );
}
