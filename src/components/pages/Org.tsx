"use client";
import Link from "next/link";
import { Flag, Sparkles, Target, Users } from "lucide-react";
import { IdentityCard } from "@/components/Official";
import { Dash } from "@/components/site/Bloom";
import { arNum, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { ACHIEVEMENTS, COURSES, DEPARTMENTS, INSTITUTIONAL, OPPORTUNITIES, SPACES, VOLUNTEERING, DIRECTORS, FIGURE, GOALS, MISSION, ORG, PROGRAMS, TIMELINE, VALUES, VISION, WHY, type Person, type Program } from "@/components/site/org";
import { Closing, Facts, Page, PageHeader, Photo, Section, SectionHead, SubNav, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import g from "@/components/site/org.module.css";

/* ── عناصر مشتركة بين الرئيسية وصفحات التعريف ── */
/** منظر تعبيري مربع لكل برنامج. */
const Scene = ({ photo }: { photo: string }) => (
  <img className={g.scene} src={`/images/site/scene-${photo}-780.webp`} alt="" width={780} height={780} loading="lazy" decoding="async" />
);

function ProgramDoors() {
  return (
    <ul className={g.programs}>
      {PROGRAMS.map(p => (
        <li key={p.slug}>
          <Link href={p.href}>
            <Scene photo={p.photo} />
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

/** مساحات ألهمني والدورات المساندة، مقسومة داخلية وخارجية. */
function MoreActivities() {
  return (
    <>
      <a className={g.spaces} href={SPACES.href} target="_blank" rel="noopener noreferrer">
        <span><strong>{SPACES.name}</strong><span>{SPACES.desc}</span></span><Dash />
        <span className={s.srOnly}>(يفتح في نافذة جديدة)</span>
      </a>
      <div className={g.courses}>
        {(["خارجية", "داخلية"] as const).map(scope => (
          <section key={scope} aria-labelledby={`courses-${scope}`}>
            <h3 id={`courses-${scope}`}>{scope === "خارجية" ? "برامج ومبادرات للجمهور" : "دورات داخلية لفريق الجمعية"}</h3>
            <ul>{COURSES.filter(c => c.scope === scope).map(c => <li key={c.name}>{c.name}</li>)}</ul>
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
        <SectionHead id="journey" title="رحلة ألهمني" lead="من رحلة تطوعية عام ٢٠٢٠ إلى جمعية مرخصة عام ٢٠٢٥." href="/journey" link="اقرأ رحلتنا كاملة" />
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
      <PageHeader title="رحلتنا" tone="navy" lead="رحلة جمعية ألهمني من ٢٠٢٠ إلى ٢٠٢٥." />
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
  return (
    <Page>
      <PageHeader title={p.title} tone={slug === "daab" ? "navy" : slug === "baseerah" ? "sky" : "mist"} lead={p.desc} crumbs={[{ href: "/programs", label: "كل البرامج" }]}>
        <Link href="/contact" className={slug === "raam" ? s.btn : s.btnLight}>تواصل معنا</Link>
      </PageHeader>
      <SubNav />
      <Section label="axes" tone={slug === "raam" ? "mist" : "white"}>
        <SectionHead id="axes" title={p.axesTitle} />
        <div className={g.axesWrap} data-p={slug}>
          {slug === "daab" && <Scene photo={p.photo} />}
          <ul className={g.axes} data-p={slug}>
            {p.axes.map(a => a.desc ? <li key={a.title}><h3>{a.title}</h3><p>{a.desc}</p></li> : <li key={a.title}>{a.title}</li>)}
          </ul>
        </div>
      </Section>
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
        <SectionHead id="institutional" title="الإنجازات المؤسسية" lead={`أكثر من ${ORG.beneficiaries.toLocaleString("ar-SA")} مستفيدًا من برامج الجمعية.`} />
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

function Member({ name, title, big }: Person & { big?: boolean }) {
  const known = useSite().board.find(m => bare(m.name) === bare(name) && m.status === "نشط");
  const src = realImg(known?.img);
  return (
    <li className={big ? s.leader : s.person}>
      <span className={s.avatar} aria-hidden="true">{src ? <Photo src={src} alt="" width={96} height={96} /> : name.replace(/^(أ|د|م)\.\s*/, "").charAt(0)}</span>
      <div className={s.who}><strong>{name}</strong>{title && <span className={s.small}>{title}</span>}{big && known?.bio && <p className={s.body}>{known.bio}</p>}</div>
    </li>
  );
}

export function BoardView() {
  return (
    <Page>
      <PageHeader tone="navy" title="مجلس الإدارة" lead={`أعضاء مجلس إدارة ${ORG.name}.`} />
      <SubNav />
      <Section label="directors">
        <SectionHead id="directors" title="أعضاء المجلس" href="/structure" link="الهيكل التنظيمي واللجان" />
        <ul className={s.roles}>{DIRECTORS.slice(0, 2).map(m => <Member key={m.name} {...m} big />)}</ul>
        <ul className={g.members}>{DIRECTORS.slice(2).map(m => <Member key={m.name} {...m} />)}</ul>
      </Section>
      <Closing title="انضم إلى الفريق" lead="الباب مفتوح لمن يريد أن يشارك بوقته وخبرته في تنمية القدرات البشرية."
        action={<Link href="/volunteer" className={s.btn}>تطوع معنا</Link>}
        ways={[{ href: "/structure", title: "الهيكل التنظيمي", desc: "الأقسام واللجان ومسؤولوها" }, { href: "/governance", title: "الحوكمة والشفافية", desc: "كيف نعمل وما نلتزم به" }, { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" }]} />
    </Page>
  );
}

export function StructureView() {
  return (
    <Page>
      <PageHeader title="الهيكل التنظيمي واللجان" lead="الإدارات والأقسام والوحدات واللجان، وقياداتها بحسب الهيكل المعتمد." />
      <SubNav />
      <Section label="tree">
        <h2 id="tree" className={s.srOnly}>الهيكل التنظيمي</h2>
        <ul className={g.top}>{DIRECTORS.slice(0, 2).map(m => <Member key={m.name} {...m} />)}</ul>
        <div className={s.depts}>
          {DEPARTMENTS.map(d => (
            <section key={d.name} className={s.dept}>
              <h3>{d.name}</h3>
              <p className={g.unitMeta}>{d.kind}{d.size > 0 && <> · {d.size === 1 ? "عضو واحد" : d.size === 2 ? "عضوان" : `${arNum(d.size)} ${d.size <= 10 ? "أعضاء" : "عضوًا"}`}</>}</p>
              <p className={g.unitDesc}>{d.desc}</p>
              {d.people.length ? <ul>{d.people.map(p => <Member key={p.name} {...p} />)}</ul> : <p className={s.pending}>{d.size ? "لم تُسند القيادة بعد" : "تُضاف القيادة والأعضاء لاحقًا"}</p>}
            </section>
          ))}
        </div>
      </Section>
      <Closing title="انضم إلى الفريق" lead="شارك بوقتك وخبرتك في برامجنا."
        action={<Link href="/volunteer" className={s.btn}>تطوع معنا</Link>}
        ways={[{ href: "/board", title: "مجلس الإدارة", desc: "أعضاء المجلس ومناصبهم" }, { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" }]} />
    </Page>
  );
}
