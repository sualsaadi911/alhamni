"use client";
import { useEffect, useId, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import ImageUpload from "@/components/ImageUpload";
import { DEFAULT_ORG, SECTIONS, blank, isDefault, problems, resolveOrg, toStored, type Fields, type OrgContent, type Section, type Spec } from "@/components/site/org-content";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

/** حقل واحد: نص أو رقم أو اختيار أو صورة أو أسطر. */
function Field({ spec, value, onChange }: { spec: Exclude<Spec, { t: "list" | "group" | "keep" }>; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  const hint = "hint" in spec ? spec.hint : undefined;
  const described = hint ? `${id}-hint` : undefined;
  if (spec.t === "check") return (
    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 self-end py-2">
      <input type="checkbox" checked={value === true} onChange={e => onChange(e.target.checked)} /> {spec.label}
    </label>
  );
  const wide = (spec.t === "text" && spec.long) || spec.t === "lines" || spec.t === "image";
  const lines = Array.isArray(value) ? value.map(str) : [];
  return (
    <div className={wide ? "md:col-span-2" : undefined}>
      {spec.t === "image"
        ? <p className="block text-xs font-bold text-gray-600 mb-1.5">{spec.label}</p>
        : <label htmlFor={id} className="block text-xs font-bold text-gray-600 mb-1.5">{spec.label}</label>}
      {spec.t === "text" && (spec.long
        ? <textarea id={id} rows={3} value={str(value)} onChange={e => onChange(e.target.value)} className="input" aria-describedby={described} />
        : <input id={id} type="text" dir={spec.ltr ? "ltr" : undefined} value={str(value)} onChange={e => onChange(e.target.value)} className="input" aria-describedby={described} />)}
      {spec.t === "number" && <input id={id} type="text" inputMode="decimal" dir="ltr" value={str(value)} onChange={e => onChange(e.target.value)} className="input" aria-describedby={described} />}
      {spec.t === "choice" && (
        <select id={id} value={str(value)} onChange={e => onChange(e.target.value)} className="input" aria-describedby={described}>
          {spec.options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      )}
      {spec.t === "lines" && <textarea id={id} rows={Math.max(3, lines.length + 1)} value={lines.join("\n")} onChange={e => onChange(e.target.value.split("\n"))} className="input" aria-describedby={described} />}
      {spec.t === "image" && <ImageUpload value={str(value)} onChange={onChange} />}
      {hint && <p id={described} className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

function Editor({ spec, value, onChange }: { spec: Spec; value: unknown; onChange: (v: unknown) => void }) {
  if (spec.t === "keep") return null;
  if (spec.t === "group") return <Group fields={spec.fields} label={spec.label} hint={spec.hint} value={value} onChange={onChange} />;
  if (spec.t === "list") return <List spec={spec} value={value} onChange={onChange} />;
  return <Field spec={spec} value={value} onChange={onChange} />;
}

function Group({ fields, label, hint, value, onChange }: { fields: Fields; label?: string; hint?: string; value: unknown; onChange: (v: unknown) => void }) {
  const obj = isObj(value) ? value : {};
  const body = (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Object.entries(fields).map(([k, f]) => {
        const set = (v: unknown) => onChange({ ...obj, [k]: v });
        if (f.t === "keep") return null;
        return f.t === "list" || f.t === "group"
          ? <div key={k} className="md:col-span-2"><Editor spec={f} value={obj[k]} onChange={set} /></div>
          : <Field key={k} spec={f} value={obj[k]} onChange={set} />;
      })}
    </div>
  );
  if (!label) return body;
  return (
    <fieldset className="border-t border-gray-100 pt-4">
      <legend className="font-bold text-sm text-gray-800 pe-2">{label}</legend>
      {hint && <p className="text-xs text-gray-500 mb-3">{hint}</p>}
      {body}
    </fieldset>
  );
}

/** عناصر قصيرة (حقلان أو ثلاثة قصيرة) تُحرَّر في صف واحد، والأطول في بطاقة تُفتح وتُطوى. */
const inline = (fields: Fields) => {
  const shown = Object.values(fields).filter(f => f.t !== "keep");
  return shown.length <= 3 && shown.every(f => (f.t === "text" && !f.long) || f.t === "choice" || f.t === "number");
};

function List({ spec, value, onChange }: { spec: Extract<Spec, { t: "list" }>; value: unknown; onChange: (v: unknown) => void }) {
  const list = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const row = inline(spec.item);
  const update = (i: number, v: unknown) => onChange(list.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: number) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
    setOpen(o => { const n = new Set(o); const a = n.has(i), b = n.has(i + d); n.delete(i); n.delete(i + d); if (a) n.add(i + d); if (b) n.add(i); return n; });
  };
  const remove = (i: number) => {
    onChange(list.filter((_, j) => j !== i));
    setOpen(o => new Set([...o].filter(x => x !== i).map(x => (x > i ? x - 1 : x))));
  };
  const add = () => {
    onChange([...list, blank({ t: "group", fields: spec.item })]);
    setOpen(o => new Set(o).add(list.length));
  };
  const canDelete = !spec.fixed && list.length > (spec.min ?? 0);
  const head = (x: unknown, i: number) => (isObj(x) && str(x[spec.head]).trim()) || (spec.fixed ? `العنصر ${i + 1}` : "عنصر جديد");

  const controls = (i: number, x: unknown) => !spec.fixed && (
    <div className="flex items-center gap-1 shrink-0">
      <button type="button" className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-50 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`نقل «${head(x, i)}» لأعلى`}><ChevronUp size={16} /></button>
      <button type="button" className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-50 disabled:opacity-30" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label={`نقل «${head(x, i)}» لأسفل`}><ChevronDown size={16} /></button>
      <button type="button" className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30" disabled={!canDelete} onClick={() => remove(i)} aria-label={`حذف «${head(x, i)}»`}><Trash2 size={16} /></button>
    </div>
  );

  return (
    <div>
      <p className="font-bold text-sm text-gray-800">{spec.label} <span className="font-normal text-gray-400">({list.length})</span></p>
      {spec.hint && <p className="text-xs text-gray-500 mt-1">{spec.hint}</p>}
      {list.length > 0 && (
        <ol className="mt-3 space-y-2">
          {list.map((x, i) => row ? (
            <li key={i} className="flex flex-wrap items-end gap-2 border border-gray-100 rounded-xl p-3">
              <div className="flex-1 min-w-0"><Group fields={spec.item} value={x} onChange={v => update(i, v)} /></div>
              {controls(i, x)}
            </li>
          ) : (
            <li key={i} className="border border-gray-100 rounded-xl">
              <div className="flex items-center gap-2 ps-2 pe-1">
                <button type="button" aria-expanded={open.has(i)} onClick={() => setOpen(o => { const n = new Set(o); if (!n.delete(i)) n.add(i); return n; })}
                  className="flex-1 min-w-0 flex items-center gap-3 py-3 px-2 text-start">
                  <ChevronDown size={16} className={`shrink-0 text-gray-400 transition-transform ${open.has(i) ? "rotate-180" : ""}`} aria-hidden="true" />
                  <span className="font-bold text-sm text-gray-800 truncate">{head(x, i)}</span>
                </button>
                {controls(i, x)}
              </div>
              {open.has(i) && <div className="px-4 pb-4 pt-1"><Group fields={spec.item} value={x} onChange={v => update(i, v)} /></div>}
            </li>
          ))}
        </ol>
      )}
      {!spec.fixed && (
        <button type="button" className="btn-outline text-sm mt-3 inline-flex items-center gap-1.5" onClick={add}>
          <Plus size={16} aria-hidden="true" /> {spec.add ?? "إضافة"}
        </button>
      )}
    </div>
  );
}

/** محرر النصوص التعريفية: يعرض المحفوظ (أو النص الرسمي) ويحفظ الأقسام المعدّلة فقط عبر onSave. */
export default function OrgContentEditor({ stored, onSave }: { stored?: unknown; onSave: (org: Partial<OrgContent>) => Promise<boolean> }) {
  const base = useMemo(() => resolveOrg(stored), [stored]);
  // null = لا تعديل، فيتبع المحرر المحفوظ أولًا بأول
  const [edits, setEdits] = useState<OrgContent | null>(null);
  const draft = edits ?? base, dirty = edits !== null;
  const [active, setActive] = useState<Section["key"]>("identity");
  const [state, setState] = useState<"" | "saving" | "saved">("");
  const [errors, setErrors] = useState<{ key: Section["key"]; text: string }[]>([]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const sec = SECTIONS.find(s => s.key === active)!;
  const groups = [...new Set(SECTIONS.map(s => s.group))];
  const set = (key: Section["key"], v: unknown) => {
    setEdits(d => ({ ...(d ?? base), [key]: v }));
    setState(""); setErrors([]);
  };

  const save = async () => {
    const found = SECTIONS.flatMap(s => problems(s.spec, draft[s.key], s.label).map(text => ({ key: s.key, text })));
    setErrors(found);
    if (found.length) return;
    setState("saving");
    const ok = await onSave(toStored(draft));
    setState(ok ? "saved" : "");
    if (ok) setEdits(null);
  };
  const discard = () => { setEdits(null); setErrors([]); setState(""); };

  return (
    <div className="max-w-6xl pb-24">
      <h1 className="text-3xl font-black text-primary-700 mb-2">النصوص التعريفية</h1>
      <p className="text-sm text-gray-500 mb-6 max-w-3xl">
        نصوص الجمعية الثابتة في الموقع العام: الهوية والرؤية والبرامج والرحلة والفريق والمشاريع المستقبلية.
        ما لا تعدّله يبقى على النص الرسمي المعتمد، ويظهر المحفوظ للزوار خلال دقيقة.
      </p>

      <label className="lg:hidden block mb-4">
        <span className="block text-xs font-bold text-gray-600 mb-1.5">القسم</span>
        <select className="input" value={active} onChange={e => setActive(e.target.value as Section["key"])}>
          {groups.map(g => (
            <optgroup key={g} label={g}>
              {SECTIONS.filter(s => s.group === g).map(s => <option key={s.key} value={s.key}>{s.label}{isDefault(s, draft[s.key]) ? "" : " (معدّل)"}</option>)}
            </optgroup>
          ))}
        </select>
      </label>

      <div className="grid lg:grid-cols-[15rem_1fr] gap-6 items-start">
        <nav aria-label="أقسام النصوص" className="hidden lg:block lg:sticky lg:top-4 bg-white rounded-2xl border border-gray-100 p-2">
          {groups.map(g => (
            <div key={g} className="mb-1">
              <p className="text-xs font-bold text-gray-400 px-3 pt-3 pb-1">{g}</p>
              <ul>
                {SECTIONS.filter(s => s.group === g).map(s => (
                  <li key={s.key}>
                    <button type="button" onClick={() => setActive(s.key)} aria-current={active === s.key ? "true" : undefined}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm text-start transition-colors ${active === s.key ? "bg-primary-50 text-primary-700 font-bold" : "text-gray-600 hover:bg-gray-50"}`}>
                      <span>{s.label}</span>
                      {!isDefault(s, draft[s.key]) && <span className="text-[11px] font-bold text-amber-700 bg-amber-50 rounded-full px-2 py-0.5">معدّل</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <section className="bg-white rounded-2xl p-6 border border-gray-100 min-w-0" aria-labelledby="sec-title">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-6">
            <div>
              <h2 id="sec-title" className="text-xl font-bold text-gray-800">{sec.label}</h2>
              <p className="text-sm text-gray-500 mt-1">يظهر في: {sec.where}</p>
            </div>
            {!isDefault(sec, draft[sec.key]) && (
              <button type="button" className="text-sm font-bold text-gray-500 hover:text-primary-700" onClick={() => set(sec.key, DEFAULT_ORG[sec.key])}>
                استعادة النص الرسمي
              </button>
            )}
          </header>
          <Editor key={sec.key} spec={sec.spec} value={draft[sec.key]} onChange={v => set(sec.key, v)} />
        </section>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-4">
          <p className="font-bold text-sm text-red-700 mb-2">لم يُحفظ: أكمل ما يلي أو احذف العنصر الناقص</p>
          <ul className="space-y-1">
            {errors.slice(0, 12).map((e, i) => (
              <li key={i}><button type="button" className="text-sm text-red-700 underline underline-offset-4 text-start" onClick={() => setActive(e.key)}>{e.text}</button></li>
            ))}
            {errors.length > 12 && <li className="text-sm text-red-700">و{errors.length - 12} ملاحظات أخرى</li>}
          </ul>
        </div>
      )}

      <div className="sticky bottom-4 mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-gray-100 bg-white/95 p-3 shadow-lg backdrop-blur">
        <button type="button" onClick={save} disabled={!dirty || state === "saving"} className="btn-primary disabled:opacity-50">
          {state === "saving" ? "جاري الحفظ..." : "حفظ التغييرات"}
        </button>
        {dirty && <button type="button" onClick={discard} className="btn-outline text-sm">تجاهل التغييرات</button>}
        <span className="text-sm text-gray-500" aria-live="polite">
          {dirty ? "تغييرات غير محفوظة" : state === "saved" ? "حُفظت التغييرات، وتظهر للزوار خلال دقيقة" : ""}
        </span>
      </div>
    </div>
  );
}
