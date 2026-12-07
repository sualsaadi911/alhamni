"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import s from "./site.module.css";

/** بتلة الشعار مملوءة: وحدة القص في الموقع كله. */
export const PETAL_SHAPE = "M0 -15C-43 -50 -47 -98 0 -134C47 -98 43 -50 0 -15Z";

export interface BloomDoor { href: string; label: string; desc: string; photo: string }

/** زهرة الشعار نوافذَ على معالم الرياض من صورة واحدة: كل بتلة باب. الروابط النصية المقابلة في القائمة المجاورة، فالرسم للمؤشر واللمس. */
export function Bloom({ doors, at, onAt }: { doors: readonly BloomDoor[]; at: number | null; onAt: (i: number | null) => void }) {
  const router = useRouter();
  return (
    <svg className={s.bloom} viewBox="-142 -142 284 264" data-at={at ?? undefined} aria-hidden="true" focusable="false" onPointerLeave={() => onAt(null)}>
      <defs>{doors.map((d, i) => <clipPath key={d.href} id={`petal-${i}`}><path d={PETAL_SHAPE} transform={`rotate(${i * 72})`} /></clipPath>)}</defs>
      {doors.map((d, i) => {
        const a = (i * 72 - 90) * Math.PI / 180;
        const x = Math.round(Math.cos(a) * 74), y = Math.round(Math.sin(a) * 74);
        return (
          <g key={d.href} className={s.bloomPetal} data-on={at === i || undefined} style={{ "--i": i } as React.CSSProperties}
            onPointerEnter={() => onAt(i)} onClick={() => router.push(d.href)}>
            <g clipPath={`url(#petal-${i})`}><image href={`/images/site/bloom-${d.photo}.webp`} x={x - 64} y={y - 70} width="128" height="140" preserveAspectRatio="xMidYMid slice" /></g>
            <circle cx="0" cy="-92" r="6.5" transform={`rotate(${i * 72 + 36})`} />
          </g>
        );
      })}
    </svg>
  );
}

export const Dash = () => <ArrowLeft className={s.dash} size={20} aria-hidden="true" />;

/** ضوء وبتلة مكبرة: الغلاف حين لا توجد صورة حقيقية، ثابت لكل اسم. */
export function Light({ text }: { text: string }) {
  let n = 0;
  for (const c of text) n = (n * 31 + c.codePointAt(0)!) >>> 0;
  return (
    <svg className={s.light} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g transform={`translate(${((n >>> 4) % 9) * 50} ${((n >>> 9) % 7) * 50}) rotate(${(n >>> 2) % 72}) scale(${2.2 + ((n >>> 6) % 4) * 0.45})`}>
        {[0, 72, 144, 216, 288].map(r => <path key={r} d={PETAL_SHAPE} transform={`rotate(${r})`} />)}
      </g>
    </svg>
  );
}

/** زهرة الشعار الرسمي كما هي من ملف الهوية، لا رسمًا بديلًا. light للخلفيات الداكنة. */
export const Mark = ({ light }: { light?: boolean; lit?: number }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img className={s.mark} src={`/images/site/emblem-${light ? "light" : "blue"}.png`} alt="" width={258} height={245} decoding="async" />
);
