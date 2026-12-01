"use client";
import { useState } from "react";
import { useSite } from "@/components/site/data";
import { Empty, Filters, Page, PageHeader, Section, SubNav, TextLink, plural } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

const ALL = "الكل";
const COUNT = { zero: "لا توجد إعلانات", one: "إعلان واحد", two: "إعلانان", few: "إعلانات", many: "إعلانًا" };

export default function Announcements() {
  const { announcements } = useSite();
  const [filter, setFilter] = useState(ALL);
  const published = announcements.filter(a => a.status === "منشور");
  const categories = [ALL, ...new Set(published.map(a => a.category))];
  const active = categories.includes(filter) ? filter : ALL;
  const shown = active === ALL ? published : published.filter(a => a.category === active);

  return (
    <Page>
      <PageHeader title="الإعلانات" lead="ابقَ على اطلاع بأحدث أخبار وفعاليات مبادرة ألهمني." />
      <SubNav />
      <Section>
        {published.length ? (
          <>
            <Filters label="تصفية الإعلانات حسب التصنيف" options={categories} value={active} onChange={setFilter} count={plural(shown.length, COUNT)} />
            {shown.map((a, i) => (
              <article key={a.id} className={s.notice} data-first={i === 0 || undefined}>
                <p className={s.meta}><span>{a.category}</span><span>{a.date}</span></p>
                <h2 className={i === 0 ? s.h2 : s.h3}>{a.title}</h2>
                {a.content && <p className={s.body}>{a.content}</p>}
              </article>
            ))}
          </>
        ) : <Empty title="لا توجد إعلانات حاليًا"><p>تُنشر التعاميم والمواعيد هنا فور صدورها.</p></Empty>}
        <TextLink href="/news">تصفّح الأخبار</TextLink>
      </Section>
    </Page>
  );
}
