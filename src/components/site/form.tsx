"use client";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { formMessage } from "@/lib/client";
import { cleanPhone, validEmail, validName, validPhone } from "@/lib/validation";
import { useFormGuard } from "@/components/FormGuard";
import { Motif, motifFor } from "./Motif";
import { arNum } from "./content";
import { cx } from "./ui";
import s from "./site.module.css";

type Rule = (v: string) => string | undefined;
type Values = Record<string, string>;

/** القواعد نفسها في lib/validation، موزعة على الحقول لتظهر كل رسالة تحت حقلها. */
const name: Rule = v => validName(v) ? undefined : "اكتب الاسم بحروف فقط، ٣ أحرف على الأقل";
const email: Rule = v => validEmail(v) ? undefined : "اكتب بريدًا صحيحًا، مثل name@example.com";
const phone: Rule = v => validPhone(cleanPhone(v)) ? undefined : "اكتب رقم جوال صحيحًا، مثل 05XXXXXXXX";
const optional = (rule: Rule): Rule => v => v ? rule(v) : undefined;
const required = (msg: string): Rule => v => v ? undefined : msg;
const length = (min: number, max: number, what: string): Rule => v =>
  v.length < min ? `${what}: اكتب ${arNum(min)} أحرف على الأقل`
    : v.length > max ? `${what}: الحد الأقصى ${arNum(max)} حرف`
      : (v.match(/https?:\/\/|www\./gi) ?? []).length > 2 ? "الحد الأقصى رابطان في الرسالة" : undefined;
export const rules = { name, email, phone, optional, required, length };

export function useSiteForm(checks: Record<string, Rule>, send: (v: Values) => Promise<void>) {
  const guard = useFormGuard();
  const [errors, setErrors] = useState<Values>({});
  const [failure, setFailure] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const values: Values = {};
    new FormData(form).forEach((v, k) => { values[k] = String(v).trim(); });
    const found: Values = {};
    for (const [k, rule] of Object.entries(checks)) {
      const msg = rule(values[k] ?? "");
      if (msg) found[k] = msg;
    }
    setErrors(found);
    setFailure("");
    const first = Object.keys(found)[0];
    if (first) {
      const field = form.elements.namedItem(first);
      (field instanceof RadioNodeList ? field[0] as HTMLElement : field as HTMLElement | null)?.focus();
      return;
    }
    setStatus("sending");
    try {
      guard.check();
      await send(values);
      setStatus("done");
    } catch (err) {
      setFailure(formMessage(err));
      setStatus("idle");
    }
  };

  const onInput = (e: React.FormEvent<HTMLFormElement>) => {
    const field = (e.target as HTMLInputElement).name;
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  return {
    errors, failure, status, trap: guard.field,
    reset: () => setStatus("idle"),
    props: { onSubmit, onInput, noValidate: true, className: s.form, "aria-busy": status === "sending" } as const,
  };
}

interface FieldProps { name: string; label: string; error?: string; hint?: string; optional?: boolean; className?: string }

function Wrap({ id, label, error, hint, optional, className, children }: FieldProps & { id: string; children: React.ReactNode }) {
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={id}>{label}{optional && <span> (اختياري)</span>}</label>
      {children}
      {hint && !error && <p id={`${id}-note`} className={s.small}>{hint}</p>}
      {error && <p id={`${id}-note`} className={s.fieldError}>{error}</p>}
    </div>
  );
}

const aria = (id: string, p: FieldProps) => ({
  id, name: p.name, required: !p.optional, "aria-invalid": p.error ? true : undefined,
  "aria-describedby": p.error || p.hint ? `${id}-note` : undefined,
});

const AUTO: Record<string, string> = { name: "name", email: "email", phone: "tel" };

export function Field({ type = "text", placeholder, inputMode, ...p }: FieldProps & {
  type?: string; placeholder?: string; inputMode?: "decimal";
}) {
  const id = useId();
  return (
    <Wrap id={id} {...p}>
      <input {...aria(id, p)} type={type} dir={type === "email" || type === "tel" ? "ltr" : undefined}
        placeholder={placeholder} inputMode={inputMode} autoComplete={AUTO[p.name] ?? "off"} className={s.input} />
    </Wrap>
  );
}

export function TextArea({ rows = 5, placeholder, ...p }: FieldProps & { rows?: number; placeholder?: string }) {
  const id = useId();
  return <Wrap id={id} {...p}><textarea {...aria(id, p)} rows={rows} placeholder={placeholder} className={s.input} /></Wrap>;
}

export function Select({ options, value, onChange, ...p }: FieldProps & {
  options: { value: string; label: string }[]; value: string; onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <Wrap id={id} {...p}>
      <select {...aria(id, p)} value={value} onChange={e => onChange(e.target.value)} className={cx(s.input, s.select)}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Wrap>
  );
}

export const Failure = ({ text }: { text: string }) => (
  <p role="alert" className={text ? s.failure : s.srOnly}>{text}</p>
);

export function Submit({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" className={s.btn} aria-disabled={busy}>
      {busy ? <><span className={s.spinner} aria-hidden="true" /> جارٍ الإرسال</> : children}
    </button>
  );
}

/** حالة النجاح: ينتقل إليها التركيز ويقرؤها قارئ الشاشة. */
export function Done({ title, children }: { title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <div className={s.done}>
      <Motif kind={motifFor(usePathname() ?? "/")} paint draw />
      <h2 ref={ref} tabIndex={-1} className={s.h3}>{title}</h2>
      <div className={s.body}>{children}</div>
    </div>
  );
}
