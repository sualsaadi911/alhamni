"use client";
import { DocLink, useOfficial } from "@/components/Official";
import { arNum } from "@/components/site/content";
import { PETAL_SHAPE } from "@/components/site/Bloom";
import { Stats } from "@/components/site/blocks";
import { Page, PageHeader, Section, SectionHead, SubNav, TextLink } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

const REPORTS = [
  { key: "report2025", year: "2025", desc: "يُضاف عند توفره." },
  { key: "report2024", year: "2024", desc: "ملخص شامل لأنشطة المبادرة وإنجازاتها المالية والبرامجية." },
  { key: "report2023", year: "2023", desc: "استعراض تفصيلي لمشاريع وبرامج المبادرة." },
  { key: "report2022", year: "2022", desc: "نتائج ومؤشرات الأداء للعام الثالث من تأسيس المبادرة." },
];

export default function Reports() {
  const o = useOfficial();
  const figures = [
    { value: o.stats.beneficiaries, label: "مستفيد", noun: "عدد المستفيدين" },
    { value: o.stats.programs, label: "برنامج منفذ", noun: "البرامج المنفّذة" },
    { value: o.spending?.ratio, label: "تذهب للبرامج", noun: "نسبة الصرف على البرامج", unit: "٪" },
    { value: o.nvgHours, label: "ساعة تطوعية", noun: "الساعات التطوعية" },
  ];
  return (
    <Page>
      <PageHeader tone="navy" title="التقارير السنوية" lead="نُفصح بشكل كامل عن أنشطتنا وإدارتنا للموارد. ثقتكم أمانة عندنا." />
      <SubNav />

      <Section label="list">
        <SectionHead id="list" title="تحميل التقارير" lead="تُتاح التقارير للتحميل المجاني بعد اعتمادها." />
        <ul className={h.shelf}>
          {REPORTS.map((r, i) => (
            <li key={r.key}>
              <div className={h.reportCover} data-first={i === 0 || undefined} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/site/emblem-${i === 0 ? "light" : "blue"}.png`} alt="" width={258} height={245} />
                <div><span>التقرير السنوي</span><strong>{r.year}</strong></div>
                <svg viewBox="-150 -150 300 300" focusable="false">{[0, 72, 144, 216, 288].map(k => <path key={k} d={PETAL_SHAPE} transform={`rotate(${k})`} />)}</svg>
              </div>
              <h3>التقرير السنوي {r.year}</h3>
              <p className={h.desc}>{r.desc}</p>
              <DocLink docKey={r.key} name={`التقرير السنوي ${r.year}`} />
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="mist" label="figures">
        <div className={h.kpiWrap}>
          <div>
            <h2 id="figures" className={s.h2}>مؤشرات الأداء</h2>
            <p className={s.lead}>تُنشر القوائم المالية المدققة واسم المدقق الخارجي في صفحة الحوكمة بعد اعتمادها. نلتزم بأعلى معايير الشفافية في إدارة الأموال والموارد.</p>
            <div className={h.links}><TextLink href="/governance#financial">القوائم المالية</TextLink><TextLink href="/impact">إثبات الأثر</TextLink></div>
          </div>
          <Stats items={figures.map(f => ({ label: f.value ? f.label : f.noun, value: f.value ? `${arNum(f.value)}${f.unit ?? ""}` : undefined }))} />
        </div>
      </Section>
    </Page>
  );
}
