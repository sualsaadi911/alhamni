import s from "./site.module.css";

/** هندسة رمز ألهمني الرسمي، مأخوذة من public/logo-wide-blue.png. */
export const PETAL = "M14 -17 C-27 -47 -38 -91 0 -124 C30 -97 32 -63 3 -31";
export const FILL = "M-1 -28 C-28 -52 -36 -92 0 -124 C30 -97 32 -63 3 -31 Z";

interface Props {
  className?: string;
  /** عدد البتلات المكتملة */
  lit?: number;
  /** يُرسم مرة واحدة عند التحميل */
  draw?: boolean;
  /** البتلات الممتلئة: لكل قسم من الموقع بتلته */
  fill?: readonly number[];
}

export function Emblem({ className = "", lit = 5, draw = false, fill = [] }: Props) {
  return (
    <svg viewBox="-138 -142 276 268" className={`${s.emblem} ${draw ? s.draw : ""} ${className}`} aria-hidden="true" focusable="false">
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i} transform={`rotate(${i * 72})`} className={i < lit ? s.petal : s.petalDim} data-petal={i} data-fill={fill.includes(i) || undefined}>
          <path d={FILL} className={s.petalFill} />
          <path d={PETAL} pathLength={1} className={s.petalLine} />
          <circle cx="0" cy="-88.7" r="12.8" transform="rotate(36)" />
        </g>
      ))}
    </svg>
  );
}
