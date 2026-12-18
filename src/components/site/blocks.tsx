/** لبنات مشتركة لصفحات «شاركنا» و«أنشطتنا» و«الأثر والشفافية»: خطوات وأرقام وتاريخ وشارة انتظار. */
import { arNum } from "./content";
import { cx } from "./ui";
import h from "./hub.module.css";

/** خطوات متتابعة على خط واحد، أفقية في الشاشات الواسعة. الترقيم هنا معلومة: ترتيب الخطوات. */
export function Steps({ items, label, vertical, onMist }: { items: { title: string; desc?: string }[]; label: string; vertical?: boolean; onMist?: boolean }) {
  return (
    <ol className={h.steps} data-vertical={vertical || undefined} data-mist={onMist || undefined} aria-label={label}>
      {items.map((x, i) => (
        <li key={x.title}>
          <span className={h.stepDot} aria-hidden="true">{arNum(i + 1)}</span>
          <div><strong>{x.title}</strong>{x.desc && <p>{x.desc}</p>}</div>
        </li>
      ))}
    </ol>
  );
}

/** أرقام حقيقية فقط: القيمة الغائبة تظهر شارة انتظار، ولا يُقدَّر رقم. */
export function Stats({ items, tone }: { items: { value?: React.ReactNode; label: string; pending?: string }[]; tone?: "navy" | "card" }) {
  return (
    <dl className={h.stats} data-tone={tone}>
      {items.map(x => (
        <div key={x.label} data-pending={x.value ? undefined : true}>
          <dt>{x.label}</dt>
          <dd>{x.value ?? <Wait text={x.pending ?? "قيد التوثيق"} />}</dd>
        </div>
      ))}
    </dl>
  );
}

/** شارة انتظار واضحة بدل الفراغ. */
export const Wait = ({ text = "قيد التوثيق", className }: { text?: string; className?: string }) => <span className={cx(h.wait, className)}>{text}</span>;

/** «28 مارس 2025» يصير يومًا كبيرًا وتحته الشهر والسنة. ما لا يبدأ بيوم يُعرض كما هو. */
export function DateBlock({ date }: { date: string }) {
  const [day, ...rest] = date.trim().split(/\s+/);
  const ok = /^[0-9٠-٩]{1,2}$/.test(day) && rest.length > 0;
  return (
    <p className={h.date}>
      {ok ? <><strong>{day}</strong><span>{rest.join(" ")}</span></> : <span>{date}</span>}
    </p>
  );
}
