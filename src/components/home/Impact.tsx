"use client";
import { useEffect, useRef, useState } from "react";
import { useOfficial } from "@/components/Official";
import { Mark } from "@/components/site/Bloom";
import { arNum } from "@/components/site/content";
import { BigFigure } from "@/components/pages/Org";
import { useOrg, useSite } from "@/components/site/data";
import { TextLink, cx } from "@/components/site/ui";
import s from "@/components/site/site.module.css";
import h from "./home.module.css";

/** يعدّ مرة واحدة عند الظهور. القارئ الآلي يسمع القيمة النهائية فقط. */
function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / 900));
        setShown(t === 1 ? value : Math.round(value * (1 - (1 - t) ** 4)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <span ref={ref}><span aria-hidden="true">{arNum(shown)}</span><span className={s.srOnly}>{arNum(value)}</span></span>;
}

/** ما وُثّق رقم، وما لم يوثَّق يُقال صراحة. */
export function Stats() {
  const { settings } = useSite();
  const o = useOfficial();
  const stats = [
    { val: o.stats.beneficiaries, label: settings.stat1Label, noun: "المستفيدون" },
    { val: o.stats.programs, label: settings.stat2Label, noun: "البرامج المنفّذة" },
    { val: o.stats.partners, label: settings.stat3Label, noun: "الشركاء" },
    { val: o.stats.volunteers, label: settings.stat4Label, noun: "المتطوعون" },
  ];
  const any = stats.some(x => x.val);
  return (
    <section className={cx(s.section, s.sky)} aria-labelledby="home-stats">
      <div className={cx(s.wrap, h.statsGrid)}>
        <div className={h.statsTop}>
          <h2 id="home-stats" className={s.h2}>أثرنا بالأرقام</h2>
          <p className={s.lead}>
            {any ? "أرقام اعتمدتها الجمعية رسميًا." : "لا ننشر رقمًا قبل توثيقه."}
            {any && o.stats.asOf && <> آخر تحديث <bdi dir="ltr">{o.stats.asOf}</bdi>.</>}
          </p>
          <BigFigure />
          <div className={s.statsLinks}>
            <TextLink href="/achievements">أثرنا وإنجازاتنا</TextLink>
            <TextLink href="/governance">الحوكمة والشفافية</TextLink>
            <TextLink href="/reports">التقارير السنوية</TextLink>
            <TextLink href="/policies">اللوائح والسياسات</TextLink>
          </div>
        </div>
        <div>
          <dl className={h.ledger}>
            {stats.map(x => (
              <div key={x.noun} data-set={!!x.val || undefined}>
                <dt>{x.val ? x.label : x.noun}</dt>
                <dd>{x.val ? <bdi dir="ltr"><Count key={x.val} value={x.val} /><span className={h.plus}>+</span></bdi> : "قيد التوثيق"}</dd>
              </div>
            ))}
            <div data-set={!!o.license || undefined} data-text="">
              <dt>رقم الترخيص</dt>
              <dd><bdi dir="ltr">{o.license}</bdi></dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

/** الانطلاق برعم، ثم بتلة لكل عام حتى تكتمل الزهرة. */
export function Journey() {
  const { timeline } = useOrg();
  const n = timeline.length;
  // يبدأ بآخر محطة، ويبقى داخل الحدود إن تغير عدد المحطات بعد التحميل
  const [pick, setAt] = useState<number | null>(null);
  const at = pick === null || pick >= n ? n - 1 : pick;
  const list = useRef<HTMLDivElement>(null);
  const t = timeline[at];
  const onKey = (e: React.KeyboardEvent) => {
    const next = { ArrowLeft: at + 1, ArrowRight: at - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + n) % n;
    setAt(i);
    (list.current?.children[i] as HTMLElement | undefined)?.focus();
  };
  return (
    <section className={cx(s.navy, h.journey)} aria-labelledby="home-journey">
      <div className={h.journeyMark}><Mark light /></div>
      <div className={h.journeyText}>
        <h2 id="home-journey" className={s.h2}>رحلة ألهمني</h2>
        <p className={s.lead}>من رحلة تطوعية عام {timeline[0].year} إلى جمعية مرخصة عام {timeline[n - 1].year}.</p>
        <div id="year-panel" role="tabpanel" aria-labelledby={`year-${at}`} tabIndex={0} className={h.station}>
          <div key={at}>
            <p className={h.stationYear} aria-hidden="true">{t.year}</p>
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
          </div>
        </div>
      </div>
      <div ref={list} role="tablist" aria-label="أعوام الرحلة" className={h.years} onKeyDown={onKey}>
        {timeline.map((x, i) => (
          <button key={i} id={`year-${i}`} type="button" role="tab" aria-selected={i === at} aria-controls="year-panel"
            tabIndex={i === at ? 0 : -1} data-past={i < at || undefined} onClick={() => setAt(i)}>{x.year}</button>
        ))}
      </div>
    </section>
  );
}
