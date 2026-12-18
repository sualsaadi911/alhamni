"use client";
import { useState } from "react";
import { useSite } from "@/components/site/data";
import { Megaphone } from "lucide-react";
import { DateBlock } from "@/components/site/blocks";
import { Filters, Page, PageHeader, Section, SubNav, TextLink, cx, plural } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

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
      <PageHeader title="الإعلانات" lead="ابقَ على اطلاع بأحدث أخبار وفعاليات جمعية ألهمني." />
      <SubNav />
      <Section>
        <h2 className={s.srOnly}>الإعلانات المنشورة</h2>
        {published.length ? (
          <>
            <Filters label="تصفية الإعلانات حسب التصنيف" options={categories} value={active} onChange={setFilter} count={plural(shown.length, COUNT)} />
            <div className={h.notices}>
              {shown.map((a, i) => (
                <article key={a.id} className={cx(h.card, h.notice)} data-first={i === 0 && active === ALL || undefined}>
                  <DateBlock date={a.date} />
                  <div>
                    <p className={h.noticeHead}>{i === 0 && active === ALL && <span className={h.newest}>الأحدث</span>}<span className={h.chip}>{a.category}</span></p>
                    <h3>{a.title}</h3>
                    {a.content && <p className={h.desc}>{a.content}</p>}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className={h.honest}>
            <span className={h.icon} aria-hidden="true"><Megaphone size={24} /></span>
            <div><h3>لا توجد إعلانات حاليًا</h3><p>تُنشر التعاميم والمواعيد هنا فور صدورها.</p></div>
          </div>
        )}
        <p className={h.links}><TextLink href="/news">تصفّح الأخبار</TextLink></p>
      </Section>
    </Page>
  );
}
