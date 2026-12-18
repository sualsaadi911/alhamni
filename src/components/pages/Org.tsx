"use client";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Flag, Sparkles, Target, Users } from "lucide-react";
import { IdentityCard } from "@/components/Official";
import { Dash, PETAL_SHAPE } from "@/components/site/Bloom";
import { arNum, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { ACHIEVEMENTS, COURSES, DEPARTMENTS, INSTITUTIONAL, OPPORTUNITIES, SPACES, SPACE_SESSIONS, VOLUNTEERING, DIRECTORS, FIGURE, GOALS, MISSION, ORG, PROGRAMS, TIMELINE, VALUES, VISION, WHY, type Person, type Program, type Unit } from "@/components/site/org";
import { Closing, Facts, Page, PageHeader, Photo, Section, SectionHead, SubNav, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import g from "@/components/site/org.module.css";

/* ── عناصر مشتركة بين الرئيسية وصفحات التعريف ── */
/** منظر تعبيري مربع لكل برنامج. */
/** غلاف موحّد للبرامج: إطار أبيض وزخرفة بتلة الشعار نفسها، ولا يختلف إلا الاسم. */
function ProgramArt({ name }: { name: string }) {
  const rose = (k: number) => <path key={k} d={PETAL_SHAPE} transform={`rotate(${k * 72})`} />;
  return (
    <div className={g.programArt} aria-hidden="true">
      <svg viewBox="0 0 300 300" focusable="false">
        <rect x="10" y="10" width="280" height="280" rx="4" />
        <g className={g.courseRose} transform="translate(300 0) scale(0.95) rotate(18)">{[0, 1, 2, 3, 4].map(rose)}</g>
        <g className={g.courseRose} transform="translate(0 300) scale(0.5) rotate(-12)">{[0, 1, 2, 3, 4].map(rose)}</g>
        <g className={g.courseFlourish} transform="translate(150 196)">
          <line x1="-52" x2="-14" /><line x1="14" x2="52" />
          <circle r="3" />
        </g>
      </svg>
      <span>{name}</span>
    </div>
  );
}

function ProgramDoors() {
  return (
    <ul className={g.programs}>
      {PROGRAMS.map(p => (
        <li key={p.slug}>
          <Link href={p.href}>
            <ProgramArt name={p.name} />
            <div>
              <h3><span>{p.kind} </span>{p.name}</h3>
              <p>{p.desc}</p>
            </div>
            <Dash />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Programs() {
  return (
    <Section label="programs" tone="mist">
      <SectionHead id="programs" title="برامجنا" lead="ثلاثة برامج رئيسية، ومساحات ألهمني الحوارية، ودورات ومبادرات مساندة." href="/programs" link="كل البرامج" />
      <ProgramDoors />
    </Section>
  );
}

/** أيقونة لكل سبب بترتيب WHY: الرحلة، البيئة المحفزة، المجتمع، الرؤية الوطنية. */
const WHY_ICONS = [Sparkles, Target, Users, Flag];

/** غلاف أبيض بزخرفة من بتلة الشعار: وردة في زاوية تتبدل من بطاقة لأخرى، وإطار مزدوج رفيع. */
function CourseArt({ i }: { i: number }) {
  const [x, y] = [[300, 0], [0, 200], [300, 200], [0, 0]][i % 4];
  const rose = (k: number) => <path key={k} d={PETAL_SHAPE} transform={`rotate(${k * 72})`} />;
  return (
    <svg className={g.courseArt} viewBox="0 0 300 200" aria-hidden="true" focusable="false">
      <rect x="9" y="9" width="282" height="182" rx="3" />
      <g className={g.courseRose} transform={`translate(${x} ${y}) scale(0.78) rotate(${i * 23})`}>{[0, 1, 2, 3, 4].map(rose)}</g>
      <g className={g.courseRose} transform={`translate(${300 - x} ${200 - y}) scale(0.34) rotate(${i * 41})`}>{[0, 1, 2, 3, 4].map(rose)}</g>
      <g className={g.courseFlourish} transform="translate(150 152)">
        <line x1="-46" x2="-14" /><line x1="14" x2="46" />
        <path d={PETAL_SHAPE} transform="scale(0.075) rotate(90) translate(0 75)" />
        <path d={PETAL_SHAPE} transform="scale(0.075) rotate(-90) translate(0 75)" />
        <circle r="2.6" />
      </g>
    </svg>
  );
}

/** مساحات ألهمني والدورات المساندة، مقسومة داخلية وخارجية. */
function MoreActivities() {
  return (
    <>
      <Link className={g.spaces} href={SPACES.href}>
        <span><strong>{SPACES.name}</strong><span>{SPACES.desc}</span></span><Dash />
      </Link>
      <div className={g.courses}>
        {(["خارجية", "داخلية"] as const).map(scope => (
          <section key={scope} aria-labelledby={`courses-${scope}`}>
            <h3 id={`courses-${scope}`}>{scope === "خارجية" ? "برامج ومبادرات للجمهور" : "دورات داخلية لفريق الجمعية"}</h3>
            <ul>{COURSES.filter(c => c.scope === scope).map((c, i) => <li key={c.name}><CourseArt i={i} /><span>{c.name}</span></li>)}</ul>
          </section>
        ))}
      </div>
    </>
  );
}

export function Why() {
  return (
    <section className={cx(s.section, s.navy, g.whyWrap)} aria-labelledby="why-us">
      <div className={cx(s.wrap, g.whyGrid)}>
        <h2 id="why-us" className={s.h2}>لماذا ألهمني؟</h2>
        <ul className={g.why}>{WHY.map((w, i) => { const Icon = WHY_ICONS[i % WHY_ICONS.length]; return <li key={w}><span aria-hidden="true"><Icon size={22} /></span><p>{w}</p></li>; })}</ul>
      </div>
    </section>
  );
}

export function BigFigure() {
  return (
    <div className={g.figure}>
      <p><bdi dir="ltr">{FIGURE.value}</bdi> <span>{FIGURE.label}</span></p>
    </div>
  );
}

/* ── من نحن ── */
export function AboutView() {
  const { settings } = useSite();
  const img = realImg(settings.aboutImageUrl);
  return (
    <Page>
      <PageHeader title="من نحن" lead={ORG.name} meta={<p className={g.slogan}>{ORG.slogan}</p>} />
      <SubNav />
      <Section label="story" className={s.storyGrid}>
        {img && <Photo src={img} width={1280} height={548} alt={ORG.name} />}
        <div>
          <h2 id="story" className={s.blockTitle}>النبذة التعريفية</h2>
          <p className={s.story}>{ORG.about[0]}</p>
        </div>
        <div className={s.prose}>
          <p>{ORG.about[1]}</p>
          <Facts items={[
            { label: "التوجه العام", value: ORG.direction },
            { label: "رقم التسجيل", value: <bdi dir="ltr">{ORG.license}</bdi> },
            { label: "تاريخ التأسيس الرسمي", value: ORG.founded },
            { label: "الرقم الوطني الموحد", value: <bdi dir="ltr">{ORG.unified}</bdi> },
          ]} />
        </div>
      </Section>

      <section className={s.creedPair} aria-label="الرؤية والرسالة">
        <div><h2>رؤيتنا</h2><p>{VISION}</p></div>
        <div><h2>رسالتنا</h2><p>{MISSION}</p></div>
      </section>

      <Section label="goals">
        <SectionHead id="goals" title="أهداف الجمعية" />
        <ol className={s.goals}>
          {GOALS.map(x => <li key={x.title}><div><p className={s.small}>{x.label}</p><h3 className={s.h3}>{x.title}</h3></div><p className={s.body}>{x.desc}</p></li>)}
        </ol>
      </Section>
      <Section tone="mist" label="values">
        <SectionHead id="values" title="قيمنا المؤسسية" />
        <ul className={s.values}>{VALUES.map(v => <li key={v.title}><h3>{v.title}</h3><p className={s.body}>{v.desc}</p></li>)}</ul>
      </Section>
      <Why />
      <Section label="journey">
        <SectionHead id="journey" title="رحلة ألهمني" lead="من رحلة تطوعية عام 2020 إلى جمعية مرخصة عام 2025." href="/journey" link="اقرأ رحلتنا كاملة" />
        <ol className={g.teaser}>{TIMELINE.map(t => <li key={t.year}><strong>{t.year}</strong><span>{t.title}</span></li>)}</ol>
      </Section>
      <Section tone="mist"><IdentityCard /></Section>
      <Closing title="أنت جزء من هذه الرسالة" lead="انضم إلينا كمتطوع أو تابعنا على منصات التواصل."
        action={<Link href="/volunteer" className={s.btn}>تطوع معنا</Link>}
        ways={[
          { href: "/programs", title: "برامجنا", desc: "دَأْب وبصيرة ورام ومساحات ألهمني" },
          { href: "/board", title: "مجلس الإدارة", desc: "أعضاء المجلس ومناصبهم" },
          { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" },
        ]} />
    </Page>
  );
}

export function JourneyView() {
  return (
    <Page>
      <PageHeader title="رحلتنا" tone="navy" lead="رحلة جمعية ألهمني من 2020 إلى 2025." />
      <SubNav />
      <Section label="stations">
        <h2 id="stations" className={s.srOnly}>رحلة ألهمني</h2>
        <ol className={g.stations}>
          {TIMELINE.map(t => <li key={t.year}><p>{t.year}</p><div><h3>{t.title}</h3><p className={s.lead}>{t.desc}</p></div></li>)}
        </ol>
      </Section>
      <Closing title="الرحلة مستمرة" lead={ORG.slogan}
        action={<Link href="/achievements" className={s.btn}>أثرنا وإنجازاتنا</Link>}
        ways={[{ href: "/programs", title: "برامجنا", desc: "منظومة برامج ألهمني" }, { href: "/volunteer", title: "تطوع معنا", desc: "شارك بوقتك وخبرتك" }]} />
    </Page>
  );
}

/* ── برامجنا ── */
export function ProgramsView() {
  return (
    <Page>
      <PageHeader title="برامجنا" lead="ثلاثة برامج رئيسية، ومساحات ألهمني الحوارية، ودورات ومبادرات مساندة." />
      <SubNav />
      <Section label="list"><h2 id="list" className={s.srOnly}>البرامج</h2><ProgramDoors /></Section>
      <Section label="more" tone="mist">
        <SectionHead id="more" title="مبادرات ودورات أخرى" lead="إلى جانب دَأْب وبصيرة ورام." />
        <MoreActivities />
      </Section>
      <Closing title="أنت جزء من هذه الرسالة" lead={ORG.slogan} action={<Link href="/contact" className={s.btn}>تواصل معنا</Link>}
        ways={[{ href: "/projects", title: "المشاريع", desc: "ما ننفّذه وما نخطط له" }, { href: "/achievements", title: "أثرنا وإنجازاتنا", desc: "ما تحقق حتى اليوم" }]} />
    </Page>
  );
}

export function ProgramView({ slug }: { slug: Program["slug"] }) {
  const p = PROGRAMS.find(x => x.slug === slug)!;
  const plan = p.plan;
  return (
    <Page>
      <PageHeader title={p.title} tone={slug === "daab" ? "navy" : slug === "baseerah" ? "sky" : "mist"} lead={plan?.idea ?? p.desc} crumbs={[{ href: "/programs", label: "كل البرامج" }]}>
        <Link href="/contact" className={slug === "raam" ? s.btn : s.btnLight}>تواصل معنا</Link>
      </PageHeader>
      <SubNav />
      {plan && (
        <Section label="plan-goal">
          <div className={g.planGoal}>
            <div>
              <h2 id="plan-goal" className={s.h2}>الهدف العام</h2>
              <p className={g.planGoalText}>{plan.goal}</p>
              <p className={s.lead}>{plan.alignment}</p>
            </div>
            <Facts items={plan.facts} />
          </div>
        </Section>
      )}
      <Section label="axes" tone={slug === "raam" || plan ? "mist" : "white"}>
        <SectionHead id="axes" title={p.axesTitle} />
        <div className={g.axesWrap} data-p={slug}>
          {slug === "daab" && <ProgramArt name={p.name} />}
          <ul className={g.axes} data-p={slug}>
            {p.axes.map(a => a.desc ? <li key={a.title}><h3>{a.title}</h3><p>{a.desc}</p></li> : <li key={a.title}>{a.title}</li>)}
          </ul>
        </div>
      </Section>
      {plan && (
        <>
          <Section label="skills">
            <SectionHead id="skills" title="المهارات المستهدفة" lead="خمسة محاور متكاملة من المهارات الحياتية تسهم في بناء شخصية متوازنة." />
            <ol className={g.skills}>
              {plan.skills.map((k, i) => (
                <li key={k.title}>
                  <span className={g.skillNum} aria-hidden="true">{arNum(i + 1)}</span>
                  <h3><span className={s.srOnly}>المحور {arNum(i + 1)}: </span>{k.title}</h3>
                  <ul>{k.items.map(x => <li key={x}>{x}</li>)}</ul>
                </li>
              ))}
            </ol>
          </Section>
          <Section label="plan-more" tone="mist">
            <h2 id="plan-more" className={s.srOnly}>تفاصيل البرنامج</h2>
            <div className={g.planLists}>
              {plan.lists.map(l => (
                <section key={l.title} aria-label={l.title}>
                  <h3>{l.title}</h3>
                  <ul>{l.items.map(x => <li key={x}>{x}</li>)}</ul>
                </section>
              ))}
            </div>
          </Section>
        </>
      )}
      <Closing title="برامج أخرى" lead="ثلاثة برامج تكوّن منظومة الأثر في الجمعية."
        action={<Link href="/programs" className={s.btn}>كل البرامج</Link>}
        ways={PROGRAMS.filter(x => x !== p).map(x => ({ href: x.href, title: x.title, desc: x.desc }))} />
    </Page>
  );
}

/* ── أثرنا وإنجازاتنا ── */
export function AchievementsView() {
  return (
    <Page>
      <PageHeader title="أثرنا وإنجازاتنا" lead={ORG.slogan} />
      <SubNav />
      <section className={g.figureBand} aria-label="الإحصائية الرئيسية"><div className={s.wrap}><BigFigure /></div></section>
      <Section label="done">
        <SectionHead id="done" title="الإنجازات" href="/journey" link="رحلتنا بالأعوام" />
        <ul className={g.achievements}>{ACHIEVEMENTS.map(a => <li key={a}>{a}</li>)}</ul>
      </Section>
      <Section label="institutional" tone="mist">
        <SectionHead id="institutional" title="الإنجازات المؤسسية" lead={`أكثر من ${ORG.beneficiaries.toLocaleString("en-US")} مستفيدًا من برامج الجمعية.`} />
        <ul className={g.achievements}>{INSTITUTIONAL.map(a => <li key={a}>{a}</li>)}</ul>
      </Section>
      <Section label="volunteering">
        <SectionHead id="volunteering" title="العمل التطوعي"
          lead={`${arNum(VOLUNTEERING.hours)} ساعة تطوعية معتمدة في المنصة الوطنية للعمل التطوعي حتى ${VOLUNTEERING.asOf}، بعائد اقتصادي تقديري ${arNum(VOLUNTEERING.value)} ر.س (قيمة غير نقدية).`} />
        <ul className={g.opps}>
          {OPPORTUNITIES.map(o => (
            <li key={o.name}>
              <p className={s.small}>{o.kind} · {o.period} · <span data-s={o.status}>{o.status}</span></p>
              <h3>{o.name}</h3>
              <p className={s.body}>{o.desc}</p>
              <dl><div><dt>متطوعًا</dt><dd>{arNum(o.volunteers)}</dd></div><div><dt>ساعة</dt><dd>{arNum(o.hours)}</dd></div></dl>
            </li>
          ))}
        </ul>
      </Section>
      <Closing title="إثبات الأثر" lead="محتوى موثق من فعاليات الجمعية وإصداراتها ومستفيديها."
        action={<Link href="/impact" className={s.btn}>اطّلع على الموثّق</Link>}
        ways={[{ href: "/programs", title: "برامجنا", desc: "منظومة برامج ألهمني" }, { href: "/reports", title: "التقارير السنوية", desc: "تقارير الأداء بالأعوام" }]} />
    </Page>
  );
}

/* ── مجلس الإدارة والهيكل ── */
/** صورة العضو ونبذته من لوحة التحكم إن وُجدتا، والاسم والمنصب من النص الرسمي. */
/** «أ. رهف هزازي» و«رهف هزازي» شخص واحد: يُطابق الاسم دون اللقب. */
const bare = (n: string) => n.trim().replace(/^(أ|د|م)\.\s*/, "");

/** وردة الشعار الخماسية زخرفةً في ركن البطاقة. */
const Rose = ({ className }: { className: string }) => (
  <svg className={className} viewBox="-150 -150 300 300" aria-hidden="true" focusable="false">
    {[0, 72, 144, 216, 288].map(r => <path key={r} d={PETAL_SHAPE} transform={`rotate(${r})`} />)}
  </svg>
);

const MEMBER_TITLE = "عضو مجلس الإدارة";

/** مقعد في المجلس: صورة العضو أو حرفه داخل بتلة، ثم الاسم والمنصب. */
function Seat({ person, rank, n, i = 0 }: { person: Person; rank?: "chair" | "vice"; n?: number; i?: number }) {
  const known = useSite().board.find(m => bare(m.name) === bare(person.name) && m.status === "نشط");
  const src = realImg(known?.img);
  const Tag = rank ? "article" : "li";
  return (
    <Tag className={g.seat} data-rank={rank} style={{ "--i": i } as CSSProperties}>
      {rank && <Rose className={g.seatRose} />}
      <span className={g.leaf} aria-hidden="true">
        {src ? <Photo src={src} alt="" width={160} height={160} /> : <span>{bare(person.name).charAt(0)}</span>}
      </span>
      <div className={g.seatText}>
        {rank ? <p className={g.seatRank}>{person.title}</p> : n !== undefined && <p className={g.seatNum} aria-hidden="true">{String(n).padStart(2, "0")}</p>}
        <h3 className={g.seatName}>{person.name}</h3>
        {!rank && person.title !== MEMBER_TITLE && <p className={g.seatTitle}>{person.title}</p>}
        {rank && known?.bio && <p className={g.seatBio}>{known.bio}</p>}
      </div>
    </Tag>
  );
}

export function BoardView() {
  const [chair, vice, ...rest] = DIRECTORS;
  return (
    <Page>
      <PageHeader tone="navy" title="مجلس الإدارة" lead={`أعضاء مجلس إدارة ${ORG.name}.`} />
      <SubNav />
      <Section label="directors">
        <SectionHead id="directors" title="تشكيل المجلس" lead={`${arNum(DIRECTORS.length)} أعضاء يرسمون توجه الجمعية ويتابعون أداءها.`} href="/structure" link="الهيكل التنظيمي واللجان" />
        <div className={g.council}>
          <div className={g.heads}>
            <Seat person={chair} rank="chair" />
            <Seat person={vice} rank="vice" i={1} />
          </div>
          <section aria-labelledby="board-members">
            <h3 id="board-members" className={g.councilLabel}><span>أعضاء المجلس</span><span>{arNum(rest.length)} أعضاء</span></h3>
            <ol className={g.seats}>{rest.map((m, k) => <Seat key={m.name} person={m} n={k + 1} i={k + 2} />)}</ol>
          </section>
        </div>
      </Section>
      <Closing title="انضم إلى الفريق" lead="الباب مفتوح لمن يريد أن يشارك بوقته وخبرته في تنمية القدرات البشرية."
        action={<Link href="/volunteer" className={s.btn}>تطوع معنا</Link>}
        ways={[{ href: "/structure", title: "الهيكل التنظيمي", desc: "الأقسام واللجان ومسؤولوها" }, { href: "/governance", title: "الحوكمة والشفافية", desc: "كيف نعمل وما نلتزم به" }, { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" }]} />
    </Page>
  );
}

const size = (n: number) => n === 1 ? "عضو واحد" : n === 2 ? "عضوان" : `${arNum(n)} ${n <= 10 ? "أعضاء" : "عضوًا"}`;

/** القائد والنائب بصيغة مدمجة: المنصب ثم الاسم، بلا صورة رمزية. */
function Leads({ people }: { people: Person[] }) {
  return (
    <dl className={g.leads}>
      {people.map(p => <div key={p.name + p.title}><dt>{p.title}</dt><dd>{p.name}</dd></div>)}
    </dl>
  );
}

/** بطاقة كيان موحدة الارتفاع: النوع والحجم، الاسم، الوصف، ثم القيادة في الأسفل. */
function UnitCard({ unit, compact }: { unit: Unit; compact?: boolean }) {
  return (
    <article className={g.unitCard} data-kind={unit.kind} data-compact={compact || undefined}>
      <p className={g.unitMeta}><span className={g.unitTag}>{unit.kind}</span>{unit.size > 0 && <span>{size(unit.size)}</span>}</p>
      <h3 className={g.unitName}>{unit.name}</h3>
      <p className={g.unitDesc}>{unit.desc}</p>
      <div className={g.unitFoot}>
        {unit.people.length
          ? <Leads people={unit.people} />
          : <p className={s.pending}>{unit.size ? "لم تُسند القيادة بعد" : "تُضاف القيادة والأعضاء لاحقًا"}</p>}
      </div>
    </article>
  );
}

/** ترتيب الكيانات بحسب نوعها، دون افتراض تبعية لم ترد في الهيكل المعتمد. */
const ORDER: Unit["kind"][] = ["إدارة", "قسم", "وحدة", "لجنة"];
const KIND_LABEL: Record<string, [string, string]> = { "إدارة": ["إدارة", "إدارات"], "قسم": ["قسم", "أقسام"], "وحدة": ["وحدة", "وحدات"], "لجنة": ["لجنة", "لجان"] };
const ATTACHED = ["أمانة الإدارة التنفيذية", "نخبة القادة"];

export function StructureView() {
  const [exec, ...units] = DEPARTMENTS;
  const attached = units.filter(u => ATTACHED.includes(u.name));
  const rest = units.filter(u => !ATTACHED.includes(u.name)).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const counts = ORDER.map(k => [k, rest.filter(u => u.kind === k).length] as const).filter(([, n]) => n > 0);
  return (
    <Page>
      <PageHeader title="الهيكل التنظيمي واللجان" lead="الإدارات والأقسام والوحدات واللجان، وقياداتها بحسب الهيكل المعتمد." />
      <SubNav />
      <Section label="leadership">
        <SectionHead id="leadership" title="القيادة" lead="مجلس الإدارة يرسم التوجه، والإدارة التنفيذية تقود العمل اليومي." />
        <div className={g.orgTop}>
          <Link href="/board" className={g.boardLink}>
            <span className={g.unitTag}>مجلس الإدارة</span>
            <strong>{DIRECTORS[0].name.replace(/^(أ|د|م)\.\s*/, "")}</strong>
            <span>{DIRECTORS[0].title} · {arNum(DIRECTORS.length)} أعضاء</span>
            <Dash />
          </Link>
          <span className={g.stem} aria-hidden="true" />
          <section className={g.execCard} aria-labelledby="exec">
            <div className={g.execHead}>
              <p className={g.unitMeta}><span className={g.unitTag}>{exec.kind}</span><span>{size(exec.size)}</span></p>
              <h3 id="exec" className={g.unitName}>{exec.name}</h3>
              <p className={g.unitDesc}>{exec.desc}</p>
            </div>
            <Leads people={exec.people} />
          </section>
          {attached.length > 0 && (
            <>
              <span className={g.stem} aria-hidden="true" />
              <div className={g.attachedRow}>{attached.map(u => <UnitCard key={u.name} unit={u} compact />)}</div>
            </>
          )}
        </div>
      </Section>
      <Section label="units" tone="mist">
        <SectionHead id="units" title="الأقسام والوحدات واللجان"
          lead={counts.map(([k, n]) => `${arNum(n)} ${n === 1 ? KIND_LABEL[k][0] : KIND_LABEL[k][1]}`).join(" · ")} />
        <ul className={g.unitGrid}>{rest.map(u => <li key={u.name}><UnitCard unit={u} /></li>)}</ul>
      </Section>
      <Closing title="انضم إلى الفريق" lead="شارك بوقتك وخبرتك في برامجنا."
        action={<Link href="/volunteer" className={s.btn}>تطوع معنا</Link>}
        ways={[{ href: "/board", title: "مجلس الإدارة", desc: "أعضاء المجلس ومناصبهم" }, { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" }]} />
    </Page>
  );
}

export function SpacesView() {
  return (
    <Page>
      <PageHeader title={SPACES.name} tone="navy" lead={SPACES.desc} crumbs={[{ href: "/programs", label: "كل البرامج" }]}>
        <Link href="/announcements" className={s.btnLight}>مواعيد المساحات القادمة</Link>
      </PageHeader>
      <SubNav />
      <Section label="gallery">
        <SectionHead id="gallery" title="من مساحاتنا" lead="المساحات الحوارية التي أقامتها الجمعية على منصة X." />
        <ul className={g.gallery}>
          {SPACE_SESSIONS.map(m => {
            const src = `/images/spaces/${m.slug}.webp`;
            return (
              <li key={m.slug}>
                <a href={src} target="_blank" rel="noopener noreferrer" className={g.poster}>
                  <img src={`/images/spaces/${m.slug}-720.webp`} srcSet={`/images/spaces/${m.slug}-480.webp 480w, /images/spaces/${m.slug}-720.webp 720w, ${src} 1100w`} sizes="(max-width: 40rem) 100vw, 24rem" alt={`إعلان مساحة «${m.title}»`} width={1100} height={1366} loading="lazy" decoding="async" />
                  <span className={s.srOnly}>(عرض الإعلان كاملًا في نافذة جديدة)</span>
                </a>
                <h3>{m.title}</h3>
                {(m.date || m.certificate) && (
                  <p className={g.when}>
                    {m.date && <span>{m.date}</span>}
                    {m.time && <span>{m.time}</span>}
                    {m.certificate && <span className={g.cert}>شهادة حضور</span>}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Section>
      <Closing title="برامج أخرى" lead="مساحات ألهمني جزء من منظومة برامج الجمعية."
        action={<Link href="/programs" className={s.btn}>كل البرامج</Link>}
        ways={PROGRAMS.map(x => ({ href: x.href, title: x.title, desc: x.desc }))} />
    </Page>
  );
}
