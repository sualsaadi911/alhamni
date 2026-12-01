"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import { useOfficial } from "@/components/Official";
import { arNum, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Closing, Cover, Empty, Filters, Page, PageHeader, Progress, Section, SectionHead, SubNav, plural } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

const FUTURE = [
  { title: "مركز إلهامي للتطوير المهني", desc: "مركز متخصص يوفر دورات احترافية وفرص توظيف للشباب في مختلف المجالات.", year: "٢٠٢٥" },
  { title: "منصة التطوع الرقمي", desc: "منصة تربط المتطوعين بالمشاريع المجتمعية بشكل سهل وفعّال عبر الإنترنت.", year: "٢٠٢٥" },
  { title: "مشروع الصندوق التكافلي", desc: "صندوق دائم لدعم الحالات الطارئة والأسر ذات الدخل المحدود بآليات شفافة.", year: "٢٠٢٦" },
  { title: "برنامج الإرشاد والمرافقة", desc: "ربط الشباب الطموح بمرشدين متخصصين لمساعدتهم في مساراتهم المهنية والأكاديمية.", year: "٢٠٢٦" },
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
          <ul className={s.projects}>
            {shown.map((p, i) => (
              <li key={p.id} className={s.project}>
                <Cover src={realImg(p.img)} tone={i} text={p.category} />
                <div className={s.projectBody}>
                  <p className={s.meta}><span>{p.category}</span><span>{p.location}</span><span>{p.year}</span><span>{p.beneficiaries}</span></p>
                  <h3 className={s.cardTitle}><Link href={`/projects/${p.id}`}>{p.title}</Link></h3>
                  <p className={s.body}>{p.desc}</p>
                  <Progress value={p.progress} />
                  <div className={s.projectActs}>
                    <Link href={`/projects/${p.id}`} className={s.btn}>تفاصيل المشروع <ArrowLeft size={18} aria-hidden="true" /></Link>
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
        <ul className={s.rows} data-cols="2">
          {FUTURE.map(f => (
            <li key={f.title}>
              <p className={s.rowKey}>{f.year}</p>
              <div><h3 className={s.h3}>{f.title}</h3><p className={s.body}>{f.desc}</p></div>
            </li>
          ))}
        </ul>
      </Section>

      <Closing title="ادعم مشاريعنا" lead="تبرعك يُحدث فرقًا مباشرًا في حياة المستفيدين."
        action={<Link href="/donate" className={s.btnLight}><Heart size={18} fill="currentColor" aria-hidden="true" /> تبرع الآن</Link>}
        ways={[
          { href: "/volunteer", title: "تطوع معنا", desc: "شارك بوقتك وخبرتك في برامجنا" },
          { href: "/partners", title: "كن شريكًا", desc: "للجهات التي تشاركنا الغاية" },
        ]} />
    </Page>
  );
}
