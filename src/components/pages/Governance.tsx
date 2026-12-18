"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BarChart3, CircleCheck, CircleDashed, CircleX, Eye, FileText, FolderOpen, Landmark, Scale, ShieldCheck, TriangleAlert, Users } from "lucide-react";
import { BankCard, DocLink, External, IdentityCard, Pending, SpendingChart, useOfficial } from "@/components/Official";
import { arNum } from "@/components/site/content";
import { Stats } from "@/components/site/blocks";
import { Empty, Page, PageHeader, Section, SectionHead, SubNav } from "@/components/site/ui";
import { useGovernance, type ComplianceStatus } from "@/lib/governance-context";
import { isLocalPath, linkHref } from "@/lib/official";
import s from "@/components/site/site.module.css";
import h from "@/components/site/hub.module.css";

const PRINCIPLES = [
  { title: "الشفافية", desc: "نُفصح عن قراراتنا وميزانياتنا للأعضاء والجمهور بشكل دوري ومنتظم.", Icon: Eye },
  { title: "المساءلة", desc: "كل مسؤول يُقدم تقاريره للهيئة المختصة بانتظام، ونتحمل مسؤولية قراراتنا.", Icon: Scale },
  { title: "النزاهة", desc: "لا تسامح مع أي شكل من أشكال الفساد أو تضارب المصالح في عمل الجمعية.", Icon: ShieldCheck },
];

const DOCS = [
  { title: "اللائحة الأساسية", desc: "الوثيقة التأسيسية التي تحدد هدف الجمعية وطريقة عملها.", key: "bylaws", held: true },
  { title: "اللائحة المالية", desc: "تنظيم الشؤون المالية للجمعية وصلاحيات الصرف.", key: "financialRules", held: true },
  { title: "دليل حوكمة مجلس الإدارة", desc: "مهام مجلس الإدارة وصلاحياته وآلية عمله.", key: "boardGuide", held: true },
  { title: "دليل حوكمة الجمعية العمومية", desc: "اختصاصات الجمعية العمومية وآلية انعقادها.", key: "assemblyGuide", held: true },
  { title: "سجل قرارات الحوكمة", desc: "توثيق قرارات الحوكمة الصادرة عن الجمعية.", key: "decisionsLog", held: true },
  { title: "سجل متابعة متطلبات الحوكمة", desc: "متابعة استيفاء متطلبات الحوكمة المعتمدة.", key: "complianceLog", held: true },
  { title: "سياسة الحوكمة", desc: "مبادئ الشفافية والمساءلة التي تلتزم بها الجمعية.", key: "governancePolicy" },
  { title: "سياسة مكافحة الفساد", desc: "إجراءات صارمة لضمان النزاهة في جميع أعمال الجمعية.", key: "antiCorruption" },
  { title: "لائحة العمل الداخلية", desc: "تنظيم أعمال الفريق القيادي والإجراءات الداخلية للجمعية.", key: "internalRules" },
  { title: "لائحة الأعضاء والمتطوعين", desc: "شروط العضوية وحقوق وواجبات المتطوعين والأعضاء.", key: "membersRules" },
  { title: "سياسة إدارة المخاطر", desc: "إطار متكامل لتحديد المخاطر والتعامل معها بفعالية.", key: "riskPolicy" },
];

const FACTS = [
  { label: "تكرار التدقيق المالي", value: "سنويًا" },
  { label: "نشر التقارير السنوية", value: "عام كامل" },
  { label: "مدة انتداب أعضاء الفريق", value: "سنتان قابلة للتجديد" },
];

const TABS = [
  { id: "overview", label: "نظرة عامة" },
  { id: "transparency", label: "معيار الشفافية" },
  { id: "documents", label: "اللوائح والوثائق" },
  { id: "financial", label: "القوائم المالية" },
  { id: "compliance", label: "شهادات الامتثال" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const STATUS: Record<ComplianceStatus, { label: string; Icon: typeof CircleCheck }> = {
  yes: { label: "متحقق", Icon: CircleCheck },
  partial: { label: "جزئي", Icon: CircleDashed },
  no: { label: "غير متحقق", Icon: CircleX },
};

const cxDoc = `${h.card} ${h.doc}`;

/** بطاقة انتقال: أيقونة وعنوان ووصف وسهم. */
const Goto = ({ Icon, title, desc }: { Icon: typeof Eye; title: string; desc: string }) => (
  <>
    <span className={h.icon}><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
    <div><strong>{title}</strong><span>{desc}</span></div>
    <ArrowLeft size={20} aria-hidden="true" className={h.gotoArrow} />
  </>
);

const fromHash = () => TABS.find(t => t.id === location.hash.slice(1))?.id;

export default function Governance() {
  const { state, getSummary } = useGovernance();
  const o = useOfficial();
  const financials = o.list("financials"), certs = o.list("testimonials");
  const compliance = state.isApproved ? `${arNum(Math.round(getSummary().percentage))}٪` : "قيد الاعتماد";
  const [tab, setTab] = useState<TabId>("overview");
  const bar = useRef<HTMLDivElement>(null);

  // كل تبويب له رابط مستقل، وزر الرجوع يعمل بينها
  useEffect(() => {
    const sync = () => setTab(fromHash() ?? "overview");
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener("popstate", sync); };
  }, []);

  useEffect(() => {
    const list = bar.current, el = list?.querySelector<HTMLElement>("[aria-selected=true]");
    if (!list || !el) return;
    list.scrollLeft += el.getBoundingClientRect().left + el.offsetWidth / 2 - list.getBoundingClientRect().left - list.clientWidth / 2;
  }, [tab]);

  const go = (id: TabId) => {
    setTab(id);
    history.pushState(null, "", `#${id}`);
    const top = bar.current?.parentElement;
    if (top && top.getBoundingClientRect().top <= 80) top.nextElementSibling?.scrollIntoView({ block: "start", behavior: "instant" });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex(t => t.id === tab);
    const next = { ArrowLeft: i + 1, ArrowRight: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const t = TABS[(next + TABS.length) % TABS.length];
    go(t.id);
    document.getElementById(`tab-${t.id}`)?.focus();
  };

  return (
    <Page>
      <PageHeader tone="navy" title="الحوكمة والشفافية"
        lead="نلتزم بأعلى معايير الحوكمة المؤسسية والشفافية المطلقة. تعكس أرقامنا ووثائقنا مسؤوليتنا تجاه شركائنا والمجتمع." />
      <SubNav />

      <div className={s.tabs}>
        <div ref={bar} role="tablist" aria-label="أقسام الحوكمة" className={s.wrap} onKeyDown={onKey}>
          {TABS.map(t => (
            <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1} onClick={() => go(t.id)}>{t.label}</button>
          ))}
        </div>
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className={s.tabPanel}>
        {tab === "overview" && (
          <Section>
            <div className={h.govStack}>
              <SectionHead id="g-principles" title="ركائز الحوكمة المؤسسية" />
              <ul className={h.pillars}>
                {PRINCIPLES.map(({ title, desc, Icon }) => (
                  <li key={title} className={h.card}>
                    <span className={h.icon}><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                    <h3 className={h.title}>{title}</h3>
                    <p className={h.desc}>{desc}</p>
                  </li>
                ))}
              </ul>
              <div className={h.govFacts}>
                <Stats items={[{ label: "مستوى الامتثال العام", value: compliance }, ...FACTS]} />
              </div>
              <nav aria-label="روابط الحوكمة" className={h.gotoGrid}>
                <a href="#documents" className={h.card} onClick={e => { e.preventDefault(); go("documents"); }}><Goto Icon={FolderOpen} title="مكتبة اللوائح والوثائق" desc="دليل السياسات التشغيلية والتأسيسية" /></a>
                <a href="#financial" className={h.card} onClick={e => { e.preventDefault(); go("financial"); }}><Goto Icon={Landmark} title="التدقيق المالي" desc="القوائم المالية الربعية والسنوية" /></a>
                <Link href="/board" className={h.card}><Goto Icon={Users} title="مجلس الإدارة" desc="أعضاء المجلس ومناصبهم" /></Link>
                <Link href="/reports" className={h.card}><Goto Icon={BarChart3} title="تقارير الأداء" desc="تقارير الأثر وحوكمة المشاريع" /></Link>
              </nav>
            </div>
          </Section>
        )}

        {tab === "transparency" && (
          <Section>
            <SectionHead id="g-transparency" title="معيار الشفافية والإفصاح"
              lead={`${state.isApproved ? "نتائج التقييم الذاتي المعتمدة" : "تقييم ذاتي قيد المراجعة ولم يُعتمد بعد،"} وفق مؤشرات المركز الوطني لتنمية القطاع غير الربحي. مستوى الامتثال: ${compliance}.`} />
            <ul className={s.indicators}>
              {state.questions.map(q => {
                const st = STATUS[q.status] ?? STATUS.no;
                return (
                  <li key={q.id}>
                    <div><p><strong>{q.questionText}</strong></p><p className={s.small}>{q.mechanism}</p></div>
                    <span className={s.status} data-s={q.status}><st.Icon size={18} aria-hidden="true" /> {st.label}</span>
                    {!linkHref(q.proofUrl) ? <Pending text="بانتظار النشر" />
                      : isLocalPath(q.proofUrl) ? <Link href={q.proofUrl} className={s.docLink}><span>{q.proofName}</span></Link>
                        : <External href={q.proofUrl}>{q.proofName}</External>}
                  </li>
                );
              })}
            </ul>
            <div className={s.stack} style={{ marginTop: "2rem" }}>
              <div className={s.callout}>
                <strong>حول معايير الحوكمة</strong>
                <p>يعد معيار الشفافية والإفصاح أحد المعايير الثلاثة المعتمدة في «دليل حوكمة الجمعيات الأهلية» من المركز الوطني لتنمية القطاع غير الربحي. نهدف من خلال هذا التقييم إلى تعزيز ثقة المجتمع والشركاء من خلال إتاحة الوصول المباشر للمعلومات والسياسات المالية والإدارية للجمعية.</p>
              </div>
              <div><Link href="/governance/report" className={s.btnLine}><TriangleAlert size={18} aria-hidden="true" /> الإبلاغ عن مخالفة</Link></div>
            </div>
          </Section>
        )}

        {tab === "documents" && (
          <Section>
            <SectionHead id="g-docs" title="الوثائق والسياسات الرسمية" href="/policies" link="ملخصات السياسات" />
            <ul className={h.docs}>
              {DOCS.map(d => (
                <li key={d.key} className={cxDoc}>
                  <span className={h.icon}><FileText size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                  <div>
                    <h3>{d.title}</h3>
                    <p className={h.desc}>{d.desc}</p>
                    <DocLink docKey={d.key} name={d.title} held={"held" in d && d.held} />
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {tab === "financial" && (
          <Section>
            <SectionHead id="g-fin" title="القوائم والتقارير المالية" href="/reports" link="التقارير السنوية" />
            <div className={s.stack}>
              {financials.length ? (
                <ul className={s.rows}>
                  {financials.map((f, i) => (
                    <li key={i}>
                      <p className={s.rowKey}>{f.year}</p>
                      <div><h3 className={s.h3}>القوائم المالية المدققة {f.year}</h3><p className={s.body}>المدقق الخارجي: {f.auditor}</p></div>
                      <DocLink href={linkHref(f.file)} name={`القوائم المالية ${f.year}`} />
                    </li>
                  ))}
                </ul>
              ) : <Empty title="القوائم المالية قيد الاعتماد"><p>تُنشر القوائم المدققة واسم المدقق بعد اعتمادها.</p></Empty>}
              <div className={s.split} data-even><SpendingChart /><BankCard /></div>
            </div>
          </Section>
        )}

        {tab === "compliance" && (
          <Section>
            <SectionHead id="g-comp" title="الرخص والشهادات" />
            <div className={s.stack}>
              <IdentityCard />
              {certs.length ? (
                <ul className={s.rows} data-cols="doc">
                  {certs.map((c, i) => (
                    <li key={i}>
                      <div><h3 className={s.h3}>{c.title}</h3><p className={s.meta}>{[c.issuer, c.number, c.date].filter(Boolean).map(x => <span key={x}>{x}</span>)}</p></div>
                      <DocLink href={linkHref(c.file)} name={c.title} />
                    </li>
                  ))}
                </ul>
              ) : <Empty title="الشهادات قيد التوثيق"><p>تُنشر الشهادات بعد توثيقها.</p></Empty>}
            </div>
          </Section>
        )}
      </div>
    </Page>
  );
}
