"use client";
import Link from "next/link";
import { realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Dash } from "@/components/site/Bloom";
import { MonthName, Poster, byMonth, splitDate, useCategory } from "@/components/site/activity";
import { Empty, Filters, Page, PageHeader, Section, SubNav, cx, plural } from "@/components/site/ui";
import type { NewsArticle } from "@/lib/data/news";
import s from "@/components/site/site.module.css";
import a from "@/components/site/activity.module.css";

const COUNT = { zero: "لا توجد أخبار", one: "خبر واحد", two: "خبران", few: "أخبار", many: "خبرًا" };
const cover = (n: { img: string; images?: string[] }) => realImg(n.images?.[0] || n.img);

/** الخبر الأبرز: غلاف عريض ولوح نص يتراكب على طرفه. */
function TopStory({ n }: { n: NewsArticle }) {
  return (
    <article className={cx(a.top, a.stretch)}>
      <Poster src={cover(n)} seed={n.id} word={n.category} wordAt="top" bloom />
      <div className={a.topText}>
        <h3><Link href={`/news/${n.id}`}>{n.title}</Link></h3>
        <p className={a.metaLine}>
          <span className={a.cat}>{n.category}</span>
          <span>{n.date}</span>
          {n.readTime && <span>{n.readTime}</span>}
        </p>
        {n.summary && <p>{n.summary}</p>}
        <span className={a.more} aria-hidden="true">اقرأ الخبر <Dash /></span>
      </div>
    </article>
  );
}

export default function News() {
  const { news } = useSite();
  const lead = news.find(n => n.featured) ?? news[0];
  const rest = news.filter(n => n !== lead);
  const { options, active, setFilter, shown, useful } = useCategory(rest);

  return (
    <Page>
      <PageHeader title="الأخبار" lead="تابع آخر أخبار وفعاليات جمعية ألهمني." />
      <SubNav />

      {!lead && <Section><Empty title="لا توجد أخبار منشورة حاليًا"><p>تُنشر المستجدات هنا أولًا بأول.</p></Empty></Section>}

      {lead && (
        <Section label="lead-news">
          <h2 id="lead-news" className={s.srOnly}>الخبر الأبرز</h2>
          <TopStory n={lead} />
        </Section>
      )}

      {rest.length > 0 && (
        <Section tone="mist" label="more">
          <div className={s.head}>
            <h2 id="more" className={s.h2}>كل المستجدات</h2>
            {!useful && <p className={a.count}>{plural(rest.length, COUNT)}</p>}
          </div>
          {useful && <Filters label="تصفية الأخبار حسب التصنيف" options={options} value={active} onChange={setFilter} count={plural(shown.length, COUNT)} />}
          <div className={a.archive}>
            {byMonth(shown).map((g, i) => (
              <section key={g.month} className={a.month} aria-labelledby={`m-${i}`}>
                <h3 id={`m-${i}`} className={a.monthName}><MonthName month={g.month} /></h3>
                <ol>
                  {g.items.map(n => {
                    const { day } = splitDate(n.date);
                    return (
                      <li key={n.id} className={cx(a.story, a.stretch)}>
                        <p className={a.day}>{day ? <><span className={s.srOnly}>{n.date}</span><span aria-hidden="true">{day}</span></> : null}</p>
                        <div>
                          <h4><Link href={`/news/${n.id}`}>{n.title}</Link></h4>
                          {n.summary && <p className={cx(a.desc, a.clamp2)}>{n.summary}</p>}
                          <p className={a.metaLine}>
                            <span className={a.cat}>{n.category}</span>
                            {!day && <span>{n.date}</span>}
                            {n.readTime && <span>{n.readTime}</span>}
                          </p>
                        </div>
                        <Poster src={cover(n)} seed={n.id} word={n.category} />
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        </Section>
      )}
    </Page>
  );
}
