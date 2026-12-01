"use client";
import { DocLink, External, useOfficial } from "@/components/Official";
import { Closing, Empty, Page, PageHeader, Photo, Section, SectionHead, SubNav } from "@/components/site/ui";
import { safeUrl, type ListKey, type OfficialItem } from "@/lib/official";
import Link from "next/link";
import s from "@/components/site/site.module.css";

const join = (...x: (string | undefined)[]) => x.filter(Boolean).map((v, i) => <span key={i}>{v}</span>);
const Img = ({ src, alt }: { src?: string; alt: string }) => {
  const url = safeUrl(src);
  return url ? <Photo src={url} alt={alt} width={640} height={480} /> : null;
};

/** أبواب الإثبات الستة. الباب الفارغ لا يُعرض كقسم، بل يُذكر في قائمة ما هو قيد التوثيق. */
const DOORS: { key: ListKey; id: string; title: string; wait: string; fit?: boolean; render: (x: OfficialItem) => React.ReactNode }[] = [
  { key: "gallery", id: "gallery", title: "صور الفعاليات والورش", wait: "صور حقيقية من لقاءات الجمعية وورشها.",
    render: x => <><Img src={x.image} alt={x.title} /><div><strong>{x.title}</strong><p className={s.meta}>{join(x.place, x.date)}</p></div></> },
  { key: "books", id: "books", title: "الكتب والكتيبات", wait: "إصدارات الجمعية للقراءة والتحميل.", fit: true,
    render: x => <><Img src={x.cover} alt={`غلاف ${x.title}`} /><div><strong>{x.title}{x.year && ` (${x.year})`}</strong><p className={s.body}>{x.desc}</p><DocLink href={safeUrl(x.file)} name={x.title} /></div></> },
  { key: "stories", id: "stories", title: "قصص نجاح المستفيدين", wait: "قصص بأصوات أصحابها وبموافقتهم.",
    render: x => <><Img src={x.image} alt={x.name} /><div><p className={s.body} style={{ whiteSpace: "pre-line" }}>{x.text}</p><strong>{x.name}</strong><p className={s.small}>{x.role}</p></div></> },
  { key: "testimonials", id: "certificates", title: "الشهادات الموثقة", wait: "شهادات صادرة عن جهات معتمدة مع ملفاتها.",
    render: x => <div><strong>{x.title}</strong><p className={s.meta}>{join(x.issuer, x.number, x.date)}</p><DocLink href={safeUrl(x.file)} name={x.title} /></div> },
  { key: "media", id: "media", title: "التغطيات الإعلامية", wait: "ما نشرته وسائل الإعلام عن المبادرة.",
    render: x => <div><p className={s.meta}>{join(x.source, x.date)}</p>{safeUrl(x.url) ? <External href={x.url}>{x.title}</External> : <strong>{x.title}</strong>}</div> },
  { key: "awards", id: "awards", title: "الجوائز", wait: "جوائز وتكريمات نالتها المبادرة.", fit: true,
    render: x => <><Img src={x.image} alt={x.title} /><div><strong>{x.title}</strong><p className={s.meta}>{join(x.issuer, x.year)}</p></div></> },
];

export default function Impact() {
  const o = useOfficial();
  const doors = DOORS.map(d => ({ ...d, items: o.list(d.key) }));
  const ready = doors.filter(d => d.items.length);
  const waiting = doors.filter(d => !d.items.length);
  return (
    <Page>
      <PageHeader title="إثبات الأثر" lead="محتوى موثق من فعاليات الجمعية وإصداراتها ومستفيديها." />
      <SubNav />

      {ready.map((d, i) => (
        <Section key={d.id} id={d.id} label={`${d.id}-t`} tone={i % 2 ? "mist" : "white"}>
          <SectionHead id={`${d.id}-t`} title={d.title} />
          <ul className={s.gallery}>{d.items.map((x, k) => <li key={k} data-fit={d.fit || undefined}>{d.render(x)}</li>)}</ul>
        </Section>
      ))}

      {waiting.length > 0 && (
        <Section label="waiting" tone={ready.length % 2 ? "mist" : "white"}>
          {ready.length
            ? <SectionHead id="waiting" title="قيد التوثيق" lead="أبواب تُفتح فور اكتمال توثيقها." />
            : <><h2 id="waiting" className={s.srOnly}>قيد التوثيق</h2><Empty title="التوثيق جارٍ"><p>لا ننشر صورة أو قصة أو شهادة قبل توثيقها. هذه الأبواب تُفتح فور اكتمال ما فيها.</p></Empty></>}
          <ul className={s.rows} data-cols="doc">
            {waiting.map(d => (
              <li key={d.id} id={d.id}>
                <div><h3 className={s.h3}>{d.title}</h3><p className={s.body}>{d.wait}</p></div>
                <span className={s.pending}>قيد التوثيق</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Closing title="هل لديك ما يوثّق الأثر؟" lead="إن شاركت في برنامج من برامجنا، فقصتك أو صورتك جزء من هذا السجل، ولا تُنشر إلا بموافقتك."
        action={<Link href="/contact" className={s.btnLight}>شاركنا قصتك</Link>}
        ways={[
          { href: "/reports", title: "التقارير السنوية", desc: "تقارير الأداء بالأعوام" },
          { href: "/governance", title: "الحوكمة والشفافية", desc: "المعايير والقوائم والوثائق" },
        ]} />
    </Page>
  );
}
