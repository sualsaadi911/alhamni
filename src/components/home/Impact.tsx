"use client";
import { useEffect, useRef, useState } from "react";
import { useOfficial } from "@/components/Official";
import { Motif, type MotifKind } from "@/components/site/Motif";
import { TIMELINE, arNum } from "@/components/site/content";
import { useSite } from "@/components/site/data";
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

const ART: MotifKind[] = ["sun", "rain", "grape", "palm"];

/** الموثّق ملوّن، وما لم يوثَّق محزوز بلا لون. */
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
      <div className={s.wrap}>
        <div className={h.statsTop}>
          <h2 id="home-stats" className={s.h2}>أثرنا بالأرقام</h2>
          <p className={s.lead}>
            {any ? "أرقام اعتمدتها الجمعية رسميًا." : "لا ننشر رقمًا قبل توثيقه. الحشوة تُلوَّن حين يُعتمد رقمها، وتبقى محزوزة حتى ذلك الحين."}
            {any && o.stats.asOf && <> آخر تحديث <bdi dir="ltr">{o.stats.asOf}</bdi>.</>}
          </p>
        </div>
        <dl className={h.ledger}>
          {stats.map((x, i) => (
            <div key={x.noun} data-set={!!x.val || undefined}>
              <dt>{x.val ? x.label : x.noun}</dt>
              <dd>{x.val ? <Count key={x.val} value={x.val} /> : "قيد التوثيق"}</dd>
              <Motif kind={ART[i]} paint={!!x.val} className={h.ledgerArt} />
            </div>
          ))}
        </dl>
        <div className={h.statsFoot}>
          <p>رقم الترخيص: <strong>{o.license ?? "يُنشر بعد اعتماده"}</strong></p>
          <div className={s.statsLinks}>
            <TextLink href="/governance">الحوكمة والشفافية</TextLink>
            <TextLink href="/reports">التقارير السنوية</TextLink>
            <TextLink href="/policies">اللوائح والسياسات</TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}

const STATIONS: MotifKind[] = ["sun", "flower", "palm", "braid", "grape"];

/** عارضة بمسامير: كل مسمار عام. */
export function Journey() {
  const [at, setAt] = useState(TIMELINE.length - 1);
  const list = useRef<HTMLDivElement>(null);
  const t = TIMELINE[at];
  const onKey = (e: React.KeyboardEvent) => {
    const next = { ArrowLeft: at + 1, ArrowRight: at - 1, Home: 0, End: TIMELINE.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + TIMELINE.length) % TIMELINE.length;
    setAt(i);
    (list.current?.children[i] as HTMLElement | undefined)?.focus();
  };
  return (
    <section className={cx(s.section, s.navy, h.journey)} aria-labelledby="home-journey">
      <div className={s.wrap}>
        <div className={s.head}>
          <div>
            <h2 id="home-journey" className={s.h2}>رحلة ألهمني</h2>
            <p className={s.lead}>من مبادرة بين الطلاب إلى كتيبات وكتاب وفريق. اختر عامًا.</p>
          </div>
          <TextLink href="/impact">إثبات الأثر</TextLink>
        </div>
        <div ref={list} role="tablist" aria-label="أعوام الرحلة" className={h.years} onKeyDown={onKey}>
          {TIMELINE.map((x, i) => (
            <button key={x.year} id={`year-${i}`} type="button" role="tab" aria-selected={i === at} aria-controls="year-panel"
              tabIndex={i === at ? 0 : -1} data-past={i < at || undefined} onClick={() => setAt(i)}>{x.year}</button>
          ))}
        </div>
        <div id="year-panel" role="tabpanel" aria-labelledby={`year-${at}`} tabIndex={0} className={h.station}>
          <div key={at} className={h.stationText}>
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
          </div>
          <div className={h.stationArt} aria-hidden="true">
            {STATIONS.map((k, i) => <span key={k} data-on={i <= at || undefined}><Motif kind={k} paint={i <= at} /></span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
