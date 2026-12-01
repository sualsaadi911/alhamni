"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Cover, Empty, Facts, Loading, Page, PageHeader, Photo, Progress, Section, SectionHead, ShareButton } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

const STATUS = { active: "جارٍ", completed: "مكتمل", upcoming: "قادم" };

export default function Project({ id }: { id: string }) {
  const { projects, loaded } = useSite();
  const p = projects.find(x => x.id === id);
  if (!p) return (
    <Page>
      {loaded
        ? <><PageHeader title="المشروع غير موجود" crumbs={[{ href: "/projects", label: "المشاريع" }]}><Link href="/projects" className={s.btn}>كل المشاريع</Link></PageHeader><Section><Empty title="ربما أُزيل المشروع أو تغيّر رابطه" /></Section></>
        : <Loading />}
    </Page>
  );
  const img = realImg(p.img);
  const related = projects.filter(x => x.id !== p.id && x.category === p.category).slice(0, 3);
  const others = related.length ? related : projects.filter(x => x.id !== p.id).slice(0, 3);

  return (
    <Page>
      <PageHeader title={p.title} tone="navy" lead={p.desc} crumbs={[{ href: "/projects", label: "المشاريع" }]}
        meta={<p className={s.meta}><span>{p.category}</span><span>{p.location}</span><span>{p.year}</span></p>} />

      <Section>
        <div className={s.split} data-wide>
          <div className={s.stack}>
            {img && <Photo src={img} alt={p.title} className={s.articleImg} eager />}
            <section aria-labelledby="p-about">
              <h2 id="p-about" className={s.blockTitle}>عن المشروع</h2>
              <div className={s.prose}><p>{p.fullDesc || p.desc}</p></div>
            </section>
            {p.goals?.length > 0 && (
              <section aria-labelledby="p-goals">
                <h2 id="p-goals" className={s.blockTitle}>أهداف المشروع</h2>
                <ul className={s.ticks}>{p.goals.map(g => <li key={g}>{g}</li>)}</ul>
              </section>
            )}
            {p.team?.length > 0 && (
              <section aria-labelledby="p-team">
                <h2 id="p-team" className={s.blockTitle}>الفريق</h2>
                <ul className={s.team}>{p.team.map(t => <li key={t}>{t}</li>)}</ul>
              </section>
            )}
            <ShareButton title={p.title} />
          </div>

          <aside className={s.sticky} aria-label="بطاقة المشروع">
            <div className={s.panel}>
              <h2 className={s.h3}>بطاقة المشروع</h2>
              <Facts items={[
                { label: "الحالة", value: STATUS[p.status] ?? p.status },
                { label: "الموقع", value: p.location },
                { label: "المستفيدون", value: p.beneficiaries },
                !!p.startDate && { label: "تاريخ البدء", value: p.startDate },
                !!p.endDate && { label: "تاريخ الانتهاء", value: p.endDate },
                !!p.budget && { label: "الميزانية", value: p.budget },
              ]} />
              <Progress value={p.progress} />
              <p className={s.small}>سجّل رغبتك في دعم المشروع عبر صفحة التبرع، ولا يُخصم أي مبلغ من هذه الصفحة.</p>
              <Link href="/donate" className={s.btn}><Heart size={18} fill="currentColor" aria-hidden="true" /> دعم المشروع</Link>
            </div>
          </aside>
        </div>
      </Section>

      {others.length > 0 && (
        <Section tone="mist" label="related">
          <SectionHead id="related" title={related.length ? "مشاريع ذات صلة" : "مشاريع أخرى"} href="/projects" link="كل المشاريع" />
          <ul className={s.newsList}>
            {others.map((x, i) => (
              <li key={x.id}>
                <Link href={`/projects/${x.id}`}>
                  <Cover src={realImg(x.img)} tone={i} text={x.category} />
                  <div><p className={s.meta}><span>{x.category}</span><span>{x.location}</span></p><h3>{x.title}</h3><p className={s.body}>{x.desc}</p></div>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Page>
  );
}
