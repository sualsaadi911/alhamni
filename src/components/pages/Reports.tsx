"use client";
import { DocLink, useOfficial } from "@/components/Official";
import { arNum } from "@/components/site/content";
import { Page, PageHeader, Section, SectionHead, SubNav, TextLink } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

const REPORTS = [
  { key: "report2025", year: "٢٠٢٥", desc: "يُضاف عند توفره." },
  { key: "report2024", year: "٢٠٢٤", desc: "ملخص شامل لأنشطة المبادرة وإنجازاتها المالية والبرامجية." },
  { key: "report2023", year: "٢٠٢٣", desc: "استعراض تفصيلي لمشاريع وبرامج المبادرة." },
  { key: "report2022", year: "٢٠٢٢", desc: "نتائج ومؤشرات الأداء للعام الثالث من تأسيس المبادرة." },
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
        <ul className={s.rows}>
          {REPORTS.map(r => (
            <li key={r.key}>
              <p className={s.rowKey}>{r.year}</p>
              <div><h3 className={s.h3}>التقرير السنوي {r.year}</h3><p className={s.body}>{r.desc}</p></div>
              <DocLink docKey={r.key} name={`التقرير السنوي ${r.year}`} />
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="mist" label="figures">
        <div className={s.stats}>
          <div>
            <h2 id="figures" className={s.h2}>مؤشرات الأداء</h2>
            <p className={s.lead}>تُنشر القوائم المالية المدققة واسم المدقق الخارجي في صفحة الحوكمة بعد اعتمادها. نلتزم بأعلى معايير الشفافية في إدارة الأموال والموارد.</p>
            <div className={s.statsLinks}><TextLink href="/governance#financial">القوائم المالية</TextLink><TextLink href="/impact">إثبات الأثر</TextLink></div>
          </div>
          <dl className={s.figures}>
            {figures.map(f => (
              <div key={f.noun} className={f.value ? undefined : s.figurePending}>
                <dt>{f.value ? f.label : f.noun}</dt>
                <dd>{f.value ? `${arNum(f.value)}${f.unit ?? ""}` : "قيد التوثيق"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
    </Page>
  );
}
