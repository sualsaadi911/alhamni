"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Heart, MapPin, Users } from "lucide-react";
import { useOfficial } from "@/components/Official";
import { arNum, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Closing, Cover, Empty, Filters, Page, PageHeader, Section, SectionHead, SubNav, cx, plural } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

const FUTURE = [
  { title: "مركز إلهامي للتطوير المهني", desc: "مركز متخصص يوفر دورات احترافية وفرص توظيف للشباب في مختلف المجالات.", year: "2025" },
  { title: "منصة التطوع الرقمي", desc: "منصة تربط المتطوعين بالمشاريع المجتمعية بشكل سهل وفعّال عبر الإنترنت.", year: "2025" },
  { title: "مشروع الصندوق التكافلي", desc: "صندوق دائم لدعم الحالات الطارئة والأسر ذات الدخل المحدود بآليات شفافة.", year: "2026" },
  { title: "برنامج الإرشاد والمرافقة", desc: "ربط الشباب الطموح بمرشدين متخصصين لمساعدتهم في مساراتهم المهنية والأكاديمية.", year: "2026" },
];

const ALL = "الكل";
const COUNT = { zero: "لا توجد مشاريع", one: "مشروع واحد", two: "مشروعان", few: "مشاريع", many: "مشروعًا" };

export default function Projects() {
  const { projects } = useSite();
  const { stats } = useOfficial();
  const [filter, setFilter] = useState(ALL);
  const categories = [ALL, ...new Set(projects.map(p => p.category))];
  const active = categories.includes(filter) ? filter : ALL;
  const shown = active === ALL ? projects : projects.filter(p => p.category === active);

  return (
    <Page>
      <PageHeader title="المشاريع" lead="مشاريع حالية ومستقبلية تُحدث أثرًا حقيقيًا في حياة الأفراد والمجتمعات."
        meta={stats.beneficiaries && <p className={s.meta}><span>{arNum(stats.beneficiaries)} مستفيد</span></p>} />
      <SubNav />

      <Section label="current">
        <SectionHead id="current" title="المشاريع الحالية" />
        <Filters label="تصفية المشاريع حسب المجال" options={categories} value={active} onChange={setFilter} count={plural(shown.length, COUNT)} />
        {shown.length ? (
          <ul className={h.projects}>
            {shown.map((p, i) => (
              <li key={p.id} className={cx(h.card, h.project)}>
                <Cover src={realImg(p.img)} tone={i} text={p.category} />
                <div className={h.projectBody}>
                  <p><span className={h.chip}>{p.category}</span></p>
                  <h3 className={h.title}><Link href={`/projects/${p.id}`}>{p.title}</Link></h3>
                  <p className={h.desc}>{p.desc}</p>
                  {(p.location || p.year || p.beneficiaries) && (
                    <ul className={h.facts}>
                      {p.location && <li><MapPin size={17} aria-hidden="true" /><span className={s.srOnly}>المكان: </span>{p.location}</li>}
                      {p.year && <li><CalendarDays size={17} aria-hidden="true" /><span className={s.srOnly}>السنة: </span>{p.year}</li>}
                      {p.beneficiaries && <li><Users size={17} aria-hidden="true" /><span className={s.srOnly}>المستفيدون: </span>{p.beneficiaries}</li>}
                    </ul>
                  )}
                  <div className={h.acts}>
                    <Link href={`/projects/${p.id}`} className={s.btn} tabIndex={-1} aria-hidden="true">تفاصيل المشروع</Link>
                    <Link href="/donate" className={s.btnLine}><Heart size={17} aria-hidden="true" /> دعم المشروع</Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : <Empty title="لا توجد مشاريع منشورة حاليًا"><p>تُضاف المشاريع هنا فور إطلاقها.</p></Empty>}
      </Section>

      <Section tone="mist" label="future">
        <SectionHead id="future" title="المشاريع المستقبلية" lead="خططنا وطموحاتنا القادمة، مع العام المستهدف لكل مشروع." />
        <ol className={h.road}>
          {[...new Set(FUTURE.map(f => f.year))].map(y => (
            <li key={y}>
              <p className={h.roadYear}>{y}</p>
              <ul>{FUTURE.filter(f => f.year === y).map(f => <li key={f.title} className={h.card}><h3 className={h.title}>{f.title}</h3><p className={h.desc}>{f.desc}</p></li>)}</ul>
            </li>
          ))}
        </ol>
      </Section>

      <Closing title="ادعم مشاريعنا" lead="تبرعك يُحدث فرقًا مباشرًا في حياة المستفيدين."
        action={<Link href="/donate" className={s.btn}><Heart size={18} fill="currentColor" aria-hidden="true" /> تبرع الآن</Link>}
        ways={[
          { href: "/volunteer", title: "تطوع معنا", desc: "شارك بوقتك وخبرتك في برامجنا" },
          { href: "/partners", title: "كن شريكًا", desc: "للجهات التي تشاركنا الغاية" },
        ]} />
    </Page>
  );
}
