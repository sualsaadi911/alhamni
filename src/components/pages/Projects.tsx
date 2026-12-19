"use client";
import Link from "next/link";
import { CalendarDays, Heart, MapPin, Users } from "lucide-react";
import { useOfficial } from "@/components/Official";
import { arNum, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Dash, PETAL_SHAPE } from "@/components/site/Bloom";
import { Poster, useCategory } from "@/components/site/activity";
import { Closing, Empty, Filters, Page, PageHeader, Section, SectionHead, SubNav, cx, plural } from "@/components/site/ui";
import type { Project } from "@/lib/data/projects";
import s from "@/components/site/site.module.css";
import a from "@/components/site/activity.module.css";

const FUTURE = [
  { title: "مركز إلهامي للتطوير المهني", desc: "مركز متخصص يوفر دورات احترافية وفرص توظيف للشباب في مختلف المجالات.", year: "2025" },
  { title: "منصة التطوع الرقمي", desc: "منصة تربط المتطوعين بالمشاريع المجتمعية بشكل سهل وفعّال عبر الإنترنت.", year: "2025" },
  { title: "مشروع الصندوق التكافلي", desc: "صندوق دائم لدعم الحالات الطارئة والأسر ذات الدخل المحدود بآليات شفافة.", year: "2026" },
  { title: "برنامج الإرشاد والمرافقة", desc: "ربط الشباب الطموح بمرشدين متخصصين لمساعدتهم في مساراتهم المهنية والأكاديمية.", year: "2026" },
];

const COUNT = { zero: "لا توجد مشاريع", one: "مشروع واحد", two: "مشروعان", few: "مشاريع", many: "مشروعًا" };
const STATUS: Record<string, string> = { active: "جارٍ", completed: "مكتمل", upcoming: "قادم" };

/** المجال والمكان والسنة والمستفيدون كما أُدخلت في لوحة التحكم، وما غاب لا يُعرض. الحالة تظهر حين لا يكون المشروع جاريًا. */
function Where({ p }: { p: Project }) {
  return (
    <p className={a.metaLine}>
      <span className={a.cat}><span className={s.srOnly}>المجال: </span>{p.category}</span>
      {p.status !== "active" && STATUS[p.status] && <span className={a.state} data-s={p.status}>{STATUS[p.status]}</span>}
      {p.location && <span><MapPin size={16} aria-hidden="true" /><span className={s.srOnly}>المكان: </span>{p.location}</span>}
      {p.year && <span><CalendarDays size={16} aria-hidden="true" /><span className={s.srOnly}>السنة: </span>{p.year}</span>}
      {p.beneficiaries && <span><Users size={16} aria-hidden="true" /><span className={s.srOnly}>المستفيدون: </span>{p.beneficiaries}</span>}
    </p>
  );
}

/** المشروع الأول ممدودًا: ملصقه يتفتح عند فتح الصفحة، ومعه بطاقة حقائقه وفعلان. المجال مكتوب على الملصق، فيُقرأ هنا لقارئ الشاشة فقط. */
function Feature({ p }: { p: Project }) {
  const facts = [
    { label: "الحالة", value: STATUS[p.status] && <span className={a.state} data-s={p.status}>{STATUS[p.status]}</span> },
    { label: "المكان", value: p.location },
    { label: "السنة", value: p.year },
    { label: "المستفيدون", value: p.beneficiaries },
  ].filter(f => f.value);
  return (
    <article className={a.feature} aria-labelledby={`p-${p.id}`}>
      <Poster src={realImg(p.img)} seed={p.id} word={p.category} tone={0} bloom />
      <div className={a.featureText}>
        <h3 id={`p-${p.id}`}><Link href={`/projects/${p.id}`}>{p.title}</Link></h3>
        <p>{p.desc}</p>
        {facts.length > 0 && (
          <dl className={a.figs}>
            <div className={s.srOnly}><dt>المجال</dt><dd>{p.category}</dd></div>
            {facts.map(f => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
          </dl>
        )}
        <div className={a.acts}>
          <Link href={`/projects/${p.id}`} className={s.btn}>تفاصيل المشروع <Dash /></Link>
          <Link href="/donate" className={s.textLink}><Heart size={18} aria-hidden="true" /><span>ادعم المشروع</span></Link>
        </div>
      </div>
    </article>
  );
}

/** بتلة متقطعة: مشروع لم يبدأ بعد. */
const Bud = () => (
  <svg className={a.bud} viewBox="-50 -140 100 130" aria-hidden="true" focusable="false"><path d={PETAL_SHAPE} /></svg>
);

export default function Projects() {
  const { projects } = useSite();
  const { stats } = useOfficial();
  const { options, active, setFilter, shown, useful } = useCategory(projects);
  const [first, ...rest] = shown;
  const count = plural(shown.length, COUNT);

  return (
    <Page>
      <PageHeader title="المشاريع" lead="مشاريع حالية ومستقبلية تُحدث أثرًا حقيقيًا في حياة الأفراد والمجتمعات."
        meta={stats.beneficiaries && <p className={s.meta}><span>{arNum(stats.beneficiaries)} مستفيد</span></p>} />
      <SubNav />

      <Section label="current">
        <div className={s.head}>
          <h2 id="current" className={s.h2}>المشاريع الحالية</h2>
          {!useful && projects.length > 0 && <p className={a.count}>{count}</p>}
        </div>
        {useful && <Filters label="تصفية المشاريع حسب المجال" options={options} value={active} onChange={setFilter} count={count} />}
        {first ? (
          <>
            <Feature key={first.id} p={first} />
            {rest.length > 0 && (
              <ul className={a.shelf}>
                {rest.map((p, i) => (
                  <li key={p.id} className={cx(a.item, a.stretch)}>
                    <Poster src={realImg(p.img)} seed={p.id} word={p.category} tone={[2, 1, 0][i % 3]} />
                    <h3><Link href={`/projects/${p.id}`}>{p.title}</Link></h3>
                    <p className={cx(a.desc, a.clamp2)}>{p.desc}</p>
                    <Where p={p} />
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : <Empty title="لا توجد مشاريع منشورة حاليًا"><p>تُضاف المشاريع هنا فور إطلاقها.</p></Empty>}
      </Section>

      <Section tone="navy" label="future">
        <SectionHead id="future" title="المشاريع المستقبلية" lead="خططنا وطموحاتنا القادمة، مع العام المستهدف لكل مشروع." />
        <div className={a.plans}>
          {[...new Set(FUTURE.map(f => f.year))].map(y => (
            <section key={y} aria-labelledby={`y-${y}`}>
              <p className={a.planYear} id={`y-${y}`}><strong>{y}</strong><span>العام المستهدف</span></p>
              <ul className={a.buds}>
                {FUTURE.filter(f => f.year === y).map(f => (
                  <li key={f.title}><Bud /><h3>{f.title}</h3><p>{f.desc}</p></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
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
