"use client";
import Link from "next/link";
import { BadgeCheck, CalendarDays, CircleCheck, Flag, Sparkles, Target, Users } from "lucide-react";
import { Stats } from "@/components/site/blocks";
import { IdentityCard } from "@/components/Official";
import { Dash, PETAL_SHAPE } from "@/components/site/Bloom";
import { arNum, realImg } from "@/components/site/content";
import { useOrg, useSite } from "@/components/site/data";
import type { Person, Program, Unit } from "@/components/site/org";
import { sessionPoster } from "@/components/site/org-content";
import { Poster } from "@/components/site/activity";
import { Closing, Facts, Page, PageHeader, Photo, Section, SectionHead, SubNav, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import g from "@/components/site/org.module.css";
import h from "@/components/site/hub.module.css";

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
  const { programs } = useOrg();
  return (
    <ul className={g.programs}>
      {programs.map(p => (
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
  const { spaces, courses } = useOrg();
  return (
    <>
      <Link className={g.spaces} href={spaces.href}>
        <span><strong>{spaces.name}</strong><span>{spaces.desc}</span></span><Dash />
      </Link>
      <div className={g.courses}>
        {(["خارجية", "داخلية"] as const).map(scope => (
          <section key={scope} aria-labelledby={`courses-${scope}`}>
            <h3 id={`courses-${scope}`}>{scope === "خارجية" ? "برامج ومبادرات للجمهور" : "دورات داخلية لفريق الجمعية"}</h3>
            <ul>{courses.filter(c => c.scope === scope).map((c, i) => <li key={i}><CourseArt i={i} /><span>{c.name}</span></li>)}</ul>
          </section>
        ))}
      </div>
    </>
  );
}

export function Why() {
  const { why } = useOrg();
  return (
    <section className={cx(s.section, s.navy, g.whyWrap)} aria-labelledby="why-us">
      <div className={cx(s.wrap, g.whyGrid)}>
        <h2 id="why-us" className={s.h2}>لماذا ألهمني؟</h2>
        <ul className={g.why}>{why.map((w, i) => { const Icon = WHY_ICONS[i % WHY_ICONS.length]; return <li key={i}><span aria-hidden="true"><Icon size={22} /></span><p>{w}</p></li>; })}</ul>
      </div>
    </section>
  );
}

export function BigFigure() {
  const { figure } = useOrg();
  return (
    <div className={g.figure}>
      <p><bdi dir="ltr">{figure.value}</bdi> <span>{figure.label}</span></p>
    </div>
  );
}

/* ── من نحن ── */
export function AboutView() {
  const { settings } = useSite();
  const { identity: o, statement, goals, values, timeline } = useOrg();
  const img = realImg(settings.aboutImageUrl);
  return (
    <Page>
      <PageHeader title="من نحن" lead={o.name} meta={<p className={g.slogan}>{o.slogan}</p>} />
      <SubNav />
      <Section label="story" className={s.storyGrid}>
        {img && <Photo src={img} width={1280} height={548} alt={o.name} />}
        <div>
          <h2 id="story" className={s.blockTitle}>النبذة التعريفية</h2>
          <p className={s.story}>{o.story}</p>
        </div>
        <div className={s.prose}>
          <p>{o.storyMore}</p>
          <Facts items={[
            { label: "التوجه العام", value: o.direction },
            { label: "رقم التسجيل", value: <bdi dir="ltr">{o.license}</bdi> },
            { label: "تاريخ التأسيس الرسمي", value: o.founded },
            { label: "الرقم الوطني الموحد", value: <bdi dir="ltr">{o.unified}</bdi> },
          ]} />
        </div>
      </Section>

      <section className={s.creedPair} aria-label="الرؤية والرسالة">
        <div><h2>رؤيتنا</h2><p>{statement.vision}</p></div>
        <div><h2>رسالتنا</h2><p>{statement.mission}</p></div>
      </section>

      <Section label="goals">
        <SectionHead id="goals" title="أهداف الجمعية" />
        <ol className={s.goals}>
          {goals.map((x, i) => <li key={i}><div><p className={s.small}>{x.label}</p><h3 className={s.h3}>{x.title}</h3></div><p className={s.body}>{x.desc}</p></li>)}
        </ol>
      </Section>
      <Section tone="mist" label="values">
        <SectionHead id="values" title="قيمنا المؤسسية" />
        <ul className={s.values}>{values.map((v, i) => <li key={i}><h3>{v.title}</h3><p className={s.body}>{v.desc}</p></li>)}</ul>
      </Section>
      <Why />
      <Section label="journey">
        <SectionHead id="journey" title="رحلة ألهمني" lead={`من رحلة تطوعية عام ${timeline[0].year} إلى جمعية مرخصة عام ${timeline[timeline.length - 1].year}.`} href="/journey" link="اقرأ رحلتنا كاملة" />
        <ol className={g.teaser}>{timeline.map((t, i) => <li key={i}><strong>{t.year}</strong><span>{t.title}</span></li>)}</ol>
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
  const { identity: o, timeline } = useOrg();
  const last = timeline.length - 1;
  return (
    <Page>
      <PageHeader title="رحلتنا" tone="navy" lead={`رحلة جمعية ألهمني من ${timeline[0].year} إلى ${timeline[last].year}.`} />
      <SubNav />
      <Section label="stations">
        <h2 id="stations" className={s.srOnly}>رحلة ألهمني</h2>
        <nav className={g.rail} aria-label="سنوات الرحلة">
          <ol>{timeline.map((t, i) => <li key={i}><a href={`#y${i}`}><span aria-hidden="true" /><bdi>{t.year}</bdi></a></li>)}</ol>
        </nav>
        <ol className={g.path}>
          {timeline.map((t, i) => (
            <li key={i} id={`y${i}`} className={g.stop} data-last={i === last || undefined}>
              <p className={g.stopYear}><bdi>{t.year}</bdi></p>
              <span className={g.stopDot} aria-hidden="true" />
              <div className={g.stopBody}>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
                {i === last && (
                  <dl className={g.stopFacts}>
                    <div><dt>رقم التسجيل</dt><dd><bdi dir="ltr">{o.license}</bdi></dd></div>
                    <div><dt>تاريخ التأسيس الرسمي</dt><dd>{o.founded}</dd></div>
                  </dl>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Closing title="الرحلة مستمرة" lead={o.slogan}
        action={<Link href="/achievements" className={s.btn}>أثرنا وإنجازاتنا</Link>}
        ways={[{ href: "/programs", title: "برامجنا", desc: "منظومة برامج ألهمني" }, { href: "/volunteer", title: "تطوع معنا", desc: "شارك بوقتك وخبرتك" }]} />
    </Page>
  );
}

/* ── برامجنا ── */
export function ProgramsView() {
  const { identity: o } = useOrg();
  return (
    <Page>
      <PageHeader title="برامجنا" lead="ثلاثة برامج رئيسية، ومساحات ألهمني الحوارية، ودورات ومبادرات مساندة." />
      <SubNav />
      <Section label="list"><h2 id="list" className={s.srOnly}>البرامج</h2><ProgramDoors /></Section>
      <Section label="more" tone="mist">
        <SectionHead id="more" title="مبادرات ودورات أخرى" lead="إلى جانب دَأْب وبصيرة ورام." />
        <MoreActivities />
      </Section>
      <Closing title="أنت جزء من هذه الرسالة" lead={o.slogan} action={<Link href="/contact" className={s.btn}>تواصل معنا</Link>}
        ways={[{ href: "/projects", title: "المشاريع", desc: "ما ننفّذه وما نخطط له" }, { href: "/achievements", title: "أثرنا وإنجازاتنا", desc: "ما تحقق حتى اليوم" }]} />
    </Page>
  );
}

export function ProgramView({ slug }: { slug: Program["slug"] }) {
  const { programs } = useOrg();
  const p = programs.find(x => x.slug === slug)!;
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
            {p.axes.map((a, i) => a.desc ? <li key={i}><h3>{a.title}</h3><p>{a.desc}</p></li> : <li key={i}>{a.title}</li>)}
          </ul>
        </div>
      </Section>
      {plan && (
        <>
          <Section label="skills">
            <SectionHead id="skills" title="المهارات المستهدفة" lead="محاور متكاملة من المهارات الحياتية تسهم في بناء شخصية متوازنة." />
            <ol className={g.skills}>
              {plan.skills.map((k, i) => (
                <li key={i}>
                  <span className={g.skillNum} aria-hidden="true">{arNum(i + 1)}</span>
                  <h3><span className={s.srOnly}>المحور {arNum(i + 1)}: </span>{k.title}</h3>
                  <ul>{k.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
                </li>
              ))}
            </ol>
          </Section>
          <Section label="plan-more" tone="mist">
            <h2 id="plan-more" className={s.srOnly}>تفاصيل البرنامج</h2>
            <div className={g.planLists}>
              {plan.lists.map((l, i) => (
                <section key={i} aria-label={l.title}>
                  <h3>{l.title}</h3>
                  <ul>{l.items.map((x, j) => <li key={j}>{x}</li>)}</ul>
                </section>
              ))}
            </div>
          </Section>
        </>
      )}
      <Closing title="برامج أخرى" lead="ثلاثة برامج تكوّن منظومة الأثر في الجمعية."
        action={<Link href="/programs" className={s.btn}>كل البرامج</Link>}
        ways={programs.filter(x => x !== p).map(x => ({ href: x.href, title: x.title, desc: x.desc }))} />
    </Page>
  );
}

/* ── أثرنا وإنجازاتنا ── */
export function AchievementsView() {
  const { identity, figure, volunteering, achievements, institutional, opportunities } = useOrg();
  return (
    <Page>
      <PageHeader title="أثرنا وإنجازاتنا" lead={identity.slogan} />
      <SubNav />
      <section className={h.band} aria-label="أرقام موثقة">
        <div className={s.wrap}>
          <Stats tone="navy" items={[
            { value: <bdi dir="ltr">{figure.value}</bdi>, label: figure.label },
            { value: <bdi dir="ltr">{identity.beneficiaries.toLocaleString("en-US")}+</bdi>, label: "مستفيدًا من برامج الجمعية" },
            { value: arNum(volunteering.hours), label: `ساعة تطوعية معتمدة حتى ${volunteering.asOf}` },
          ]} />
        </div>
      </section>
      <Section label="done">
        <SectionHead id="done" title="الإنجازات" href="/journey" link="رحلتنا بالأعوام" />
        <ul className={h.checks}>{achievements.map((a, i) => <li key={i}><CircleCheck size={22} aria-hidden="true" /><span>{a}</span></li>)}</ul>
      </Section>
      <Section label="institutional" tone="mist">
        <SectionHead id="institutional" title="الإنجازات المؤسسية" lead="خطوات التحول من مبادرة تطوعية إلى جمعية مرخصة." />
        <ul className={h.checks}>{institutional.map((a, i) => <li key={i}><BadgeCheck size={22} aria-hidden="true" /><span>{a}</span></li>)}</ul>
      </Section>
      <Section label="volunteering">
        <SectionHead id="volunteering" title="العمل التطوعي"
          lead={`${arNum(volunteering.hours)} ساعة تطوعية معتمدة في المنصة الوطنية للعمل التطوعي حتى ${volunteering.asOf}، بعائد اقتصادي تقديري ${arNum(volunteering.value)} ر.س (قيمة غير نقدية).`} />
        <ul className={h.opps}>
          {opportunities.map((o, i) => (
            <li key={i} className={h.card}>
              <p className={h.oppHead}><span className={h.chip}>{o.kind}</span><span className={h.status} data-s={o.status}>{o.status}</span></p>
              <h3 className={h.title}>{o.name}</h3>
              <p className={h.meta}><CalendarDays size={16} aria-hidden="true" /> {o.period}</p>
              <p className={h.desc}>{o.desc}</p>
              <dl className={h.oppNums}><div><dt>متطوعًا</dt><dd>{arNum(o.volunteers)}</dd></div><div><dt>ساعة تطوعية</dt><dd>{arNum(o.hours)}</dd></div></dl>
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

/** عقدة في شجرة المجلس: الصورة أو الحرف داخل دائرة، ثم الاسم والمنصب. */
function OrgNode({ person, level }: { person: Person; level: 1 | 2 | 3 }) {
  const known = useSite().board.find(m => bare(m.name) === bare(person.name) && m.status === "نشط");
  const src = realImg(known?.img);
  return (
    <div className={g.ocNode} data-level={level}>
      <span className={g.ocAvatar} aria-hidden="true">
        {src ? <Photo src={src} alt="" width={160} height={160} /> : <span>{bare(person.name).charAt(0)}</span>}
      </span>
      <div className={g.ocText}>
        <h3 className={g.ocName}>{person.name}</h3>
        <p className={g.ocTitle}>{person.title}</p>
      </div>
    </div>
  );
}

/** نبذة الرئيس ونائبه من لوحة التحكم، خارج الشجرة كي لا تقطع خطوطها. */
function LeadBios({ people }: { people: Person[] }) {
  const board = useSite().board;
  const bios = people
    .map(p => ({ p, bio: board.find(m => bare(m.name) === bare(p.name) && m.status === "نشط")?.bio }))
    .filter(x => x.bio);
  if (!bios.length) return null;
  return (
    <ul className={g.ocBios}>
      {bios.map(({ p, bio }) => <li key={p.name}><p className={g.ocBiosWho}><strong>{p.name}</strong><span>{p.title}</span></p><p>{bio}</p></li>)}
    </ul>
  );
}

export function BoardView() {
  const { identity: o, directors } = useOrg();
  const [chair, vice, ...rest] = directors;
  return (
    <Page>
      <PageHeader tone="navy" title="مجلس الإدارة" lead={`أعضاء مجلس إدارة ${o.name}.`} />
      <SubNav />
      <Section label="directors">
        <SectionHead id="directors" title="تشكيل المجلس" lead={`${arNum(directors.length)} أعضاء يرسمون توجه الجمعية ويتابعون أداءها.`} href="/structure" link="الهيكل التنظيمي واللجان" />
        <div className={g.oc}>
          <div className={g.ocLevel}><OrgNode person={chair} level={1} /></div>
          <div className={g.ocLevel}><OrgNode person={vice} level={2} /></div>
          <ol className={g.ocRow} aria-label={`أعضاء المجلس: ${arNum(rest.length)} أعضاء`}>
            {rest.map((m, i) => <li key={i}><OrgNode person={m} level={3} /></li>)}
          </ol>
        </div>
        <LeadBios people={[chair, vice]} />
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

/** ترتيب الكيانات بحسب نوعها، دون افتراض تبعية لم ترد في الهيكل المعتمد. */
const ORDER: Unit["kind"][] = ["إدارة", "قسم", "وحدة", "لجنة"];
const KIND_LABEL: Record<Unit["kind"], [string, string]> = { "إدارة": ["إدارة", "الإدارات"], "مجموعة": ["مجموعة", "المجموعات"], "قسم": ["قسم", "الأقسام"], "وحدة": ["وحدة", "الوحدات"], "لجنة": ["لجنة", "اللجان"] };
const ATTACHED = ["أمانة الإدارة التنفيذية", "نخبة القادة"];
/** معرّف الكيان من ترتيبه في الهيكل، فلا يتأثر بالاسم. */
const unitId = (all: Unit[], u: Unit) => `u-${all.indexOf(u)}`;

/** صف في دليل الكيانات: الاسم والوصف، ثم القيادة، ثم الحجم. */
function Entry({ id, unit, withKind }: { id: string; unit: Unit; withKind?: boolean }) {
  const meta = [withKind && KIND_LABEL[unit.kind][0], unit.size > 0 && size(unit.size)].filter(Boolean).join(" · ");
  return (
    <li id={id} className={g.entry}>
      <div className={g.entryHead}>
        <h4>{unit.name}</h4>
        {meta && <p className={g.entryMeta}>{meta}</p>}
        <p className={g.entryDesc}>{unit.desc}</p>
      </div>
      <div className={g.entryLeads}>
        {unit.people.length
          ? <Leads people={unit.people} />
          : <p className={g.entryPending}>{unit.size ? "لم تُسند القيادة بعد" : "تُضاف القيادة والأعضاء لاحقًا"}</p>}
      </div>
    </li>
  );
}

function EntryGroup({ id, title, units, all, withKind }: { id: string; title: string; units: Unit[]; all: Unit[]; withKind?: boolean }) {
  return (
    <section className={g.entryGroup} aria-labelledby={id}>
      <h3 id={id} className={g.entryGroupTitle}>{title} <span>{arNum(units.length)}</span></h3>
      <ul>{units.map(u => <Entry key={unitId(all, u)} id={unitId(all, u)} unit={u} withKind={withKind} />)}</ul>
    </section>
  );
}

export function StructureView() {
  const { departments, directors } = useOrg();
  const [exec, ...units] = departments;
  const idOf = (u: Unit) => unitId(departments, u);
  const attached = units.filter(u => ATTACHED.includes(u.name));
  const rest = units.filter(u => !ATTACHED.includes(u.name));
  const groups = ORDER.map(kind => ({ kind, units: rest.filter(u => u.kind === kind) })).filter(x => x.units.length > 0);
  return (
    <Page>
      <PageHeader title="الهيكل التنظيمي واللجان" lead="الإدارات والأقسام والوحدات واللجان، وقياداتها بحسب الهيكل المعتمد." />
      <SubNav />
      <Section label="map">
        <SectionHead id="map" title="الخريطة التنظيمية" lead="مجلس الإدارة يرسم التوجه، والإدارة التنفيذية تقود العمل اليومي." />
        <div className={g.chart}>
          <Link href="/board" className={cx(g.cNode, g.cBoard)}>
            <strong>مجلس الإدارة</strong>
            <span>{arNum(directors.length)} أعضاء · برئاسة {bare(directors[0].name)}</span>
            <Dash />
          </Link>
          <div className={g.cExecRow}>
            <a href={`#${idOf(exec)}`} className={cx(g.cNode, g.cExec)}><strong>{exec.name}</strong><span>{size(exec.size)}</span></a>
            {attached.map(u => (
              <a key={idOf(u)} href={`#${idOf(u)}`} className={cx(g.cNode, g.cSide)}>
                <strong>{u.name}</strong><span>{KIND_LABEL[u.kind][0]} ملحقة · {size(u.size)}</span>
              </a>
            ))}
          </div>
          <ul className={g.cGroups}>
            {groups.map(gr => (
              <li key={gr.kind}>
                <div className={g.cGroup}>
                  <p className={g.cGroupHead}>{KIND_LABEL[gr.kind][1]} <span>{arNum(gr.units.length)}</span></p>
                  <ul>{gr.units.map(u => <li key={idOf(u)}><a href={`#${idOf(u)}`}>{u.name}</a></li>)}</ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <Section label="units" tone="mist">
        <SectionHead id="units" title="الأقسام والوحدات واللجان"
          lead={groups.map(({ kind, units: us }) => `${arNum(us.length)} ${us.length === 1 ? KIND_LABEL[kind][0] : KIND_LABEL[kind][1].replace(/^ال/, "")}`).join(" · ")} />
        <div className={g.entries}>
          <EntryGroup id="g-exec" title="الإدارة التنفيذية وما يتبعها" units={[exec, ...attached]} all={departments} withKind />
          {groups.map(gr => <EntryGroup key={gr.kind} id={`g-${gr.kind}`} title={KIND_LABEL[gr.kind][1]} units={gr.units} all={departments} />)}
        </div>
      </Section>
      <Closing title="انضم إلى الفريق" lead="شارك بوقتك وخبرتك في برامجنا."
        action={<Link href="/volunteer" className={s.btn}>تطوع معنا</Link>}
        ways={[{ href: "/board", title: "مجلس الإدارة", desc: "أعضاء المجلس ومناصبهم" }, { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" }]} />
    </Page>
  );
}

export function SpacesView() {
  const { spaces, sessions, programs } = useOrg();
  return (
    <Page>
      <PageHeader title={spaces.name} tone="navy" lead={spaces.desc} crumbs={[{ href: "/programs", label: "كل البرامج" }]}>
        <Link href="/announcements" className={s.btnLight}>مواعيد المساحات القادمة</Link>
      </PageHeader>
      <SubNav />
      <Section label="gallery">
        <SectionHead id="gallery" title="من مساحاتنا" lead="المساحات الحوارية التي أقامتها الجمعية على منصة X." />
        <ul className={g.gallery}>
          {sessions.map((m, i) => {
            const poster = sessionPoster(m);
            return (
              <li key={i}>
                {poster
                  ? <a href={poster.full} target="_blank" rel="noopener noreferrer" className={g.poster}>
                      <img src={poster.src} srcSet={poster.srcSet} sizes="(max-width: 40rem) 100vw, 24rem" alt={`إعلان مساحة «${m.title}»`} width={1100} height={1366} loading="lazy" decoding="async" />
                      <span className={s.srOnly}>(عرض الإعلان كاملًا في نافذة جديدة)</span>
                    </a>
                  : <Poster seed={m.title} word={m.title} wordAt="top" className={g.posterArt} />}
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
        ways={programs.map(x => ({ href: x.href, title: x.title, desc: x.desc }))} />
    </Page>
  );
}
