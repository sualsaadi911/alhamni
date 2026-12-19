"use client";
/** لبنات «أنشطتنا»: الملصق، وتجميع الأخبار بالشهر، ومرشح التصنيف الذي لا يظهر إلا حين يفرز فعلًا. */
import { useState } from "react";
import { PETAL_SHAPE } from "./Bloom";
import { cx } from "./ui";
import a from "./activity.module.css";

const hash = (text: string) => {
  let n = 0;
  for (const c of text) n = (n * 31 + c.codePointAt(0)!) >>> 0;
  return n;
};

/**
 * زهرة الشعار مكبّرة خلف الملصق، وبتلة واحدة مضيئة. الموضع والدوران ثابتان لكل اسم.
 * مركز الزهرة هو أصل الإحداثيات، فتتفتح البتلات حوله عند bloom.
 */
export function PetalArt({ seed, bloom, whole, className }: { seed: string; bloom?: boolean; whole?: boolean; className?: string }) {
  const n = hash(seed);
  const scale = whole ? 1 : 1.25 + ((n >>> 3) % 4) * 0.2;
  const cx0 = whole ? 200 : 90 + ((n >>> 5) % 5) * 55, cy0 = whole ? 150 : 70 + ((n >>> 8) % 4) * 45;
  const turn = (n >>> 11) % 72, lit = (n >>> 2) % 5;
  const view = [-cx0 / scale, -cy0 / scale, 400 / scale, 300 / scale].map(v => v.toFixed(1)).join(" ");
  return (
    <svg className={cx(a.art, className)} viewBox={view} preserveAspectRatio="xMidYMid slice" data-bloom={bloom || undefined} aria-hidden="true" focusable="false">
      <g transform={`rotate(${turn})`}>
        {[0, 1, 2, 3, 4].map(i => (
          <g key={i} style={{ "--i": i } as React.CSSProperties} data-lit={i === lit || undefined}>
            <path d={PETAL_SHAPE} transform={`rotate(${i * 72})`} />
            <circle cx="0" cy="-92" r="3" transform={`rotate(${i * 72 + 36})`} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** صورة حقيقية في إطار البتلة، وإلا ملصق من اسم التصنيف. لا صورة وهمية تُنسب للجمعية. tone يفرض اللون لتتناوب الملصقات المتجاورة. */
export function Poster({ src, seed, word, wordAt, tone, bloom, className }: {
  src?: string; seed: string; word?: string; wordAt?: "top"; tone?: number; bloom?: boolean; className?: string;
}) {
  return (
    <div className={cx(a.poster, className)} data-tone={(tone ?? hash(word || seed)) % 3} data-photo={src ? "" : undefined}>
      {src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt="" width={960} height={720} loading={bloom ? "eager" : "lazy"} decoding="async" />
        : <>
            <PetalArt seed={seed} bloom={bloom} />
            {word && <span className={a.word} data-at={wordAt} aria-hidden="true">{word}</span>}
          </>}
    </div>
  );
}

/** «28 مارس 2025» ← اليوم «28» والشهر «مارس 2025». ما لا يبدأ بيوم يبقى كما هو شهرًا بلا يوم. */
export function splitDate(date: string) {
  const [day, ...rest] = (date ?? "").trim().split(/\s+/);
  return /^[0-9٠-٩]{1,2}$/.test(day) && rest.length ? { day, month: rest.join(" ") } : { day: "", month: date };
}

/** يجمع المتتالي من الشهر نفسه دون إعادة ترتيب: ترتيب لوحة التحكم هو ترتيب العرض. */
export function byMonth<T extends { date: string }>(items: T[]) {
  const groups: { month: string; items: T[] }[] = [];
  for (const x of items) {
    const { month } = splitDate(x.date);
    const last = groups.at(-1);
    if (last?.month === month) last.items.push(x);
    else groups.push({ month, items: [x] });
  }
  return groups;
}

/** «مارس 2025» ← الاسم والسنة منفصلين للطباعة. */
export function MonthName({ month }: { month: string }) {
  const m = month.match(/^(.*\S)\s+([0-9٠-٩]{4})$/);
  return m ? <>{m[1]} <span>{m[2]}</span></> : <>{month}</>;
}

export const ALL = "الكل";

/** مرشح التصنيف. يظهر فقط حين يفرز فعلًا: تصنيفان أو أكثر، وأحدها يضم أكثر من عنصر. */
export function useCategory<T extends { category: string }>(items: T[]) {
  const [filter, setFilter] = useState(ALL);
  const counts = new Map<string, number>();
  for (const x of items) counts.set(x.category, (counts.get(x.category) ?? 0) + 1);
  const options = [ALL, ...counts.keys()];
  const active = options.includes(filter) ? filter : ALL;
  return {
    options, active, setFilter,
    all: active === ALL,
    useful: counts.size > 1 && [...counts.values()].some(v => v > 1),
    shown: active === ALL ? items : items.filter(x => x.category === active),
  };
}
