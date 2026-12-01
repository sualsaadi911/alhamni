import s from "./site.module.css";

/**
 * زخارف الباب النجدي، مرسومة بالفرجار والمسطرة كما تُحز على الخشب.
 * الأسماء والمعاني من كتيّب «الأبواب النجدية»، المعهد الملكي للفنون التقليدية (ورث).
 * كل زخرفة طبقتان: cut الحز، وpaint اللون. ما لم يوثَّق يبقى حزًا بلا لون.
 */
export type MotifKind = "sun" | "palm" | "rain" | "flower" | "grape" | "braid" | "cardamom";

const r2 = (n: number) => Math.round(n * 100) / 100;
const at = (r: number, deg: number): [number, number] => {
  const a = (deg - 90) * Math.PI / 180;
  return [r2(60 + r * Math.cos(a)), r2(60 + r * Math.sin(a))];
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** بتلة عدسية بين نصفي قطرين */
const lens = (r0: number, r1: number, deg: number, bulge: number) => {
  const [x0, y0] = at(r0, deg), [x1, y1] = at(r1, deg);
  const R = r2((r1 - r0) * bulge);
  return `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}A${R} ${R} 0 0 1 ${x0} ${y0}Z`;
};
const drop = (x: number, y: number, k: number) => `M${x} ${r2(y - 9 * k)}C${r2(x + 6.5 * k)} ${r2(y - k)} ${r2(x + 5.5 * k)} ${r2(y + 7 * k)} ${x} ${r2(y + 7 * k)}C${r2(x - 5.5 * k)} ${r2(y + 7 * k)} ${r2(x - 6.5 * k)} ${r2(y - k)} ${x} ${r2(y - 9 * k)}Z`;

interface Art { cut: string[]; paint: string[]; rings?: [number, number, number][]; dots?: [number, number, number][] }

const sun: Art = {
  rings: [[60, 60, 55], [60, 60, 47], [60, 60, 15], [60, 60, 8]],
  paint: range(12).map(i => lens(17, 45, i * 30, 0.82)),
  cut: range(12).map(i => { const [x, y] = at(29, i * 30 + 15), [u, v] = at(45, i * 30 + 15); return `M${x} ${y}L${u} ${v}`; }),
  dots: range(24).map(i => [...at(51, i * 15), 1.7] as [number, number, number]),
};

const palm: Art = {
  cut: ["M60 5V115", "M60 5L113 60L60 115L7 60Z", ...range(5).flatMap(i => { const y = 100 - i * 17; return [`M60 ${y}L${84 - Math.abs(2 - i) * 4} ${y - 17}`, `M60 ${y}L${36 + Math.abs(2 - i) * 4} ${y - 17}`]; })],
  paint: range(5).flatMap(i => { const y = 100 - i * 17, w = 24 - Math.abs(2 - i) * 4; return [`M60 ${y}Q${60 + w * 0.35} ${y - 14} ${60 + w} ${y - 17}Q${60 + w * 0.75} ${y - 3} 60 ${y}Z`, `M60 ${y}Q${60 - w * 0.35} ${y - 14} ${60 - w} ${y - 17}Q${60 - w * 0.75} ${y - 3} 60 ${y}Z`]; }),
  dots: [[60, 12, 2.4], [18, 18, 3], [102, 18, 3], [18, 102, 3], [102, 102, 3]],
};

const rain: Art = {
  cut: range(5).map(i => `M${8 + i * 26} 4V116`),
  paint: range(4).flatMap(c => range(5).map(k => drop(21 + c * 26, 16 + k * 22 + (c % 2 ? 11 : 0), 0.95)).slice(0, c % 2 ? 4 : 5)),
};

const flower: Art = {
  rings: [[60, 60, 55], [60, 60, 49]],
  paint: range(6).map(i => lens(2, 48, i * 60, 1)),
  cut: range(6).map(i => { const [x0, y0] = at(48, i * 60), [x1, y1] = at(48, i * 60 + 60); return `M${x0} ${y0}A48 48 0 0 0 ${x1} ${y1}`; }),
  dots: range(6).map(i => [...at(37, i * 60 + 30), 3] as [number, number, number]),
};

const grape: Art = {
  cut: ["M60 4V20", "M60 14Q44 2 28 12Q40 24 60 18Q80 24 92 12Q76 2 60 14", "M8 24L60 118L112 24"],
  paint: ["M60 14Q44 2 28 12Q40 24 60 18Z", "M60 14Q76 2 92 12Q80 24 60 18Z"],
  dots: range(5).flatMap(row => range(5 - row).map(i => [60 + (i - (4 - row) / 2) * 16, 34 + row * 16, 6.6] as [number, number, number])),
};

const braid: Art = {
  cut: ["M10 4V116", "M18 4V116", "M102 4V116", "M110 4V116", ...range(4).flatMap(i => { const y = 4 + i * 28; return [`M24 ${y}L60 ${y + 14}L96 ${y}`, `M24 ${y + 28}L60 ${y + 14}L96 ${y + 28}`]; })],
  paint: range(4).map(i => { const y = 4 + i * 28; return `M34 ${y + 14}L60 ${y + 4}L86 ${y + 14}L60 ${y + 24}Z`; }),
  dots: range(8).flatMap(i => [[14, 11 + i * 14, 1.9], [106, 11 + i * 14, 1.9]] as [number, number, number][]),
};

const cardamom: Art = {
  rings: [[60, 60, 55], [60, 60, 36], [60, 60, 12]],
  paint: range(8).map(i => lens(14, 35, i * 45, 0.8)),
  cut: range(4).map(i => { const [x, y] = at(36, i * 90 + 45), [u, v] = at(55, i * 90 + 45); return `M${x} ${y}L${u} ${v}`; }),
  dots: range(16).map(i => [...at(45.5, i * 22.5 + 11.25), 2.6] as [number, number, number]),
};

const ART: Record<MotifKind, Art> = { sun, palm, rain, flower, grape, braid, cardamom };
export const MOTIF_KINDS = Object.keys(ART) as MotifKind[];

/** paint: ملوّنة. draw: تُحز مرة واحدة عند التحميل. */
export function Motif({ kind, paint = false, draw = false, className = "" }: { kind: MotifKind; paint?: boolean; draw?: boolean; className?: string }) {
  const a = ART[kind];
  return (
    <svg viewBox="0 0 120 120" className={`${s.motif} ${className}`} data-paint={paint || undefined} data-draw={draw || undefined} aria-hidden="true" focusable="false">
      <g className={s.motifPaint}>
        {a.paint.map(d => <path key={d} d={d} />)}
        {a.dots?.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
      </g>
      <g className={s.motifCut}>
        {a.rings?.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} pathLength={1} />)}
        {a.cut.map(d => <path key={d} d={d} pathLength={1} />)}
        {a.paint.map(d => <path key={d} d={d} pathLength={1} />)}
        {a.dots?.map(([x, y, r], i) => <circle key={`d${i}`} cx={x} cy={y} r={r} pathLength={1} />)}
      </g>
    </svg>
  );
}

/** العارضة: خشبة أفقية تثبّتها مسامير أبو طبعة. */
export const Batten = ({ className = "" }: { className?: string }) => <div className={`${s.batten} ${className}`} aria-hidden="true" />;

/** صف التيجان أعلى الباب. */
export const Crown = ({ className = "" }: { className?: string }) => <div className={`${s.crown} ${className}`} aria-hidden="true" />;

/** زخرفة كل قسم بمعناها، وتُعاد هي نفسها أينما ظهر القسم. */
const BY_PATH: [string, MotifKind][] = [
  ["/projects", "sun"], ["/about", "sun"],
  ["/news", "sun"], ["/announcements", "sun"],
  ["/volunteer", "palm"], ["/donate", "palm"],
  ["/partners", "grape"],
  ["/services", "rain"], ["/impact", "flower"],
  ["/reports", "braid"], ["/governance", "braid"], ["/board", "braid"], ["/policies", "braid"],
  ["/contact", "cardamom"],
];
export const motifFor = (path: string): MotifKind => BY_PATH.find(([p]) => path === p || path.startsWith(`${p}/`))?.[1] ?? "sun";

/** زخرفة التصنيف بمعناها. ما لا يُعرف معناه يأخذ زخرفة ثابتة لا تتبدل بترتيب القائمة. */
const BY_CATEGORY: Record<string, MotifKind> = {
  "تدريب": "sun", "برامج": "sun", "تعليم": "sun",
  "دعم اجتماعي": "rain", "مبادرات": "palm", "تطوع": "palm",
  "بيئة": "flower", "فعاليات": "flower",
  "شراكات": "grape", "توثيق": "braid", "قانوني": "braid", "أخبار": "cardamom", "تصميم": "cardamom",
};
export const motifOf = (text: string): MotifKind => {
  const known = BY_CATEGORY[text];
  if (known) return known;
  let n = 0;
  for (const ch of text) n = (n * 31 + ch.codePointAt(0)!) >>> 0;
  return MOTIF_KINDS[n % MOTIF_KINDS.length];
};
