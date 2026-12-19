"use client";
import { ArrowUpLeft, Megaphone } from "lucide-react";
import { useSite } from "@/components/site/data";
import { SOCIAL } from "@/components/site/content";
import { DateBlock } from "@/components/site/blocks";
import { PetalArt, useCategory } from "@/components/site/activity";
import type { Announcement } from "@/lib/cms-context";
import { Filters, Page, PageHeader, Section, SubNav, TextLink, plural } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";
import a from "@/components/site/activity.module.css";

const COUNT = { zero: "لا توجد إعلانات", one: "إعلان واحد", two: "إعلانان", few: "إعلانات", many: "إعلانًا" };

/** أحدث إعلان مثبّتًا في أعلى اللوحة. */
function Pinned({ n }: { n: Announcement }) {
  return (
    <article className={a.pinned} aria-labelledby="pinned">
      <PetalArt seed={n.id} whole />
      <h3 id="pinned">{n.title}</h3>
      {n.content && <p>{n.content}</p>}
      <dl className={a.when}>
        {n.date && <div><dt>تاريخ الإعلان</dt><dd>{n.date}</dd></div>}
        {n.category && <div><dt>التصنيف</dt><dd>{n.category}</dd></div>}
      </dl>
    </article>
  );
}

/** حساباتنا الرسمية: الباب الذي تصل منه الإعلانات خارج الموقع. */
function Follow() {
  return (
    <aside className={a.follow} aria-labelledby="follow">
      <h2 id="follow">لا يفوتك إعلان</h2>
      <p>تابع حساباتنا الرسمية ليصلك كل جديد.</p>
      <ul>
        {SOCIAL.map(x => (
          <li key={x.href}>
            <a href={x.href} target="_blank" rel="noopener noreferrer">
              <span><strong>{x.label}</strong><bdi dir="ltr">{x.handle}</bdi></span>
              <ArrowUpLeft size={20} aria-hidden="true" />
              <span className={s.srOnly}> (يفتح في نافذة جديدة)</span>
            </a>
          </li>
        ))}
      </ul>
      <p><TextLink href="/news">تصفّح الأخبار</TextLink></p>
    </aside>
  );
}

export default function Announcements() {
  const { announcements } = useSite();
  const published = announcements.filter(x => x.status === "منشور");
  const { options, active, setFilter, shown, useful, all } = useCategory(published);
  const first = all ? shown[0] : undefined;
  const rest = first ? shown.slice(1) : shown;

  return (
    <Page>
      <PageHeader title="الإعلانات" lead="التعاميم والمواعيد الرسمية من جمعية ألهمني، الأحدث أولًا." />
      <SubNav />
      <Section label="board">
        <h2 id="board" className={s.srOnly}>{published.length ? "أحدث إعلان" : "الإعلانات"}</h2>
        {useful && <Filters label="تصفية الإعلانات حسب التصنيف" options={options} value={active} onChange={setFilter} count={plural(shown.length, COUNT)} />}
        {all && (
          <div className={a.board}>
            {first ? <Pinned n={first} /> : (
              <div className={h.honest}>
                <span className={h.icon} aria-hidden="true"><Megaphone size={24} /></span>
                <div><h3>لا توجد إعلانات حاليًا</h3><p>تُنشر التعاميم والمواعيد هنا فور صدورها.</p></div>
              </div>
            )}
            <Follow />
          </div>
        )}

        {rest.length > 0 && (
          <section className={a.log} aria-labelledby="log">
            <div className={a.logHead}>
              <h2 id="log">{all ? "الإعلانات السابقة" : `إعلانات ${active}`}</h2>
              {!useful && <p className={a.count}>{plural(rest.length, COUNT)}</p>}
            </div>
            <ol className={a.logList}>
              {rest.map(n => (
                <li key={n.id}>
                  <DateBlock date={n.date} />
                  <div>
                    <h3>{n.title}</h3>
                    {n.content && <p className={a.desc}>{n.content}</p>}
                    {n.category && <p className={a.metaLine}><span className={a.cat}><span className={s.srOnly}>التصنيف: </span>{n.category}</span></p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
        {!all && <p className={h.links}><TextLink href="/news">تصفّح الأخبار</TextLink></p>}
      </Section>
    </Page>
  );
}
