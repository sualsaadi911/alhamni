/**
 * النصوص التعريفية القابلة للتعديل من لوحة التحكم.
 * القيم الافتراضية من org.ts، وما يحفظه مدير المحتوى يُخزَّن في settings.org (القسم المعدّل فقط) ويتقدم عليها.
 * الوصف (SECTIONS) يبني المحرر ويفحص المحفوظ معًا: قيمة بشكل غير متوقع تُستبدل بالافتراضية بدل أن تكسر الصفحة.
 */
import * as D from "./org";
import { isLocalPath, safeUrl, toLatinDigits } from "@/lib/official";

export type Spec =
  | { t: "text"; label: string; long?: boolean; optional?: boolean; ltr?: boolean; hint?: string }
  | { t: "number"; label: string; hint?: string }
  | { t: "choice"; label: string; options: readonly string[] }
  | { t: "check"; label: string }
  | { t: "image"; label: string; hint?: string }
  | { t: "lines"; label: string; hint?: string; min?: number }
  | { t: "list"; label: string; item: Fields; head: string; min?: number; fixed?: boolean; add?: string; hint?: string }
  | { t: "group"; label?: string; fields: Fields; when?: string; hint?: string }
  /** قيمة تُحفظ ولا تُعرض في المحرر (مثل معرّف صور المساحات القديمة). */
  | { t: "keep" };
export type Fields = Record<string, Spec>;

const KINDS = ["إدارة", "مجموعة", "قسم", "وحدة", "لجنة"] as const;

export interface OrgContent {
  identity: {
    name: string; slogan: string; brief: string; story: string; storyMore: string; direction: string;
    license: string; unified: string; founded: string; beneficiaries: number; designService: string;
  };
  statement: { vision: string; mission: string };
  why: string[];
  values: { title: string; desc: string }[];
  goals: { label: string; title: string; desc: string }[];
  timeline: { year: string; title: string; desc: string }[];
  figure: { value: string; label: string };
  achievements: string[];
  institutional: string[];
  volunteering: { hours: number; value: number; asOf: string };
  opportunities: { name: string; kind: string; period: string; desc: string; volunteers: number; hours: number; status: string }[];
  programs: D.Program[];
  spaces: { name: string; desc: string; href: string };
  sessions: D.SpaceSession[];
  courses: { name: string; scope: "داخلية" | "خارجية" }[];
  directors: D.Person[];
  departments: D.Unit[];
  future: { title: string; desc: string; year: string }[];
}

export const DEFAULT_ORG: OrgContent = {
  identity: {
    name: D.ORG.name, slogan: D.ORG.slogan, brief: D.ORG.brief, story: D.ORG.about[0], storyMore: D.ORG.about[1],
    direction: D.ORG.direction, license: D.ORG.license, unified: D.ORG.unified, founded: D.ORG.founded,
    beneficiaries: D.ORG.beneficiaries, designService: D.ORG.designService,
  },
  statement: { vision: D.VISION, mission: D.MISSION },
  why: [...D.WHY],
  values: D.VALUES,
  goals: D.GOALS.map(g => ({ ...g })),
  timeline: D.TIMELINE,
  figure: { ...D.FIGURE },
  achievements: [...D.ACHIEVEMENTS],
  institutional: [...D.INSTITUTIONAL],
  volunteering: { ...D.VOLUNTEERING },
  opportunities: D.OPPORTUNITIES.map(o => ({ ...o })),
  programs: D.PROGRAMS,
  spaces: { ...D.SPACES },
  sessions: D.SPACE_SESSIONS,
  courses: D.COURSES,
  directors: D.DIRECTORS,
  departments: D.DEPARTMENTS,
  future: D.FUTURE_PROJECTS,
};

const items = (label: string, item: Fields, head: string, extra: Partial<Extract<Spec, { t: "list" }>> = {}): Spec =>
  ({ t: "list", label, item, head, ...extra });

export interface Section { key: keyof OrgContent; group: string; label: string; where: string; spec: Spec }

export const SECTIONS: Section[] = [
  {
    key: "identity", group: "التعريف", label: "الهوية والنبذة", where: "الرئيسية، من نحن، رحلتنا، التذييل، بطاقة الهوية",
    spec: { t: "group", fields: {
      name: { t: "text", label: "الاسم الرسمي" },
      slogan: { t: "text", label: "العبارة التعريفية", hint: "تظهر تحت الاسم وفي خواتيم الصفحات" },
      brief: { t: "text", long: true, label: "النبذة المختصرة", hint: "الرئيسية والتذييل ووصف الموقع في محركات البحث" },
      story: { t: "text", long: true, label: "النبذة التعريفية: الفقرة الأولى", hint: "صفحة من نحن" },
      storyMore: { t: "text", long: true, label: "النبذة التعريفية: الفقرة الثانية" },
      direction: { t: "text", long: true, label: "التوجه العام" },
      license: { t: "text", ltr: true, label: "رقم التسجيل" },
      unified: { t: "text", ltr: true, label: "الرقم الوطني الموحد" },
      founded: { t: "text", label: "تاريخ التأسيس الرسمي", hint: "مثال: 4 نوفمبر 2025م" },
      beneficiaries: { t: "number", label: "عدد المستفيدين", hint: "يُعرض «+536» ما لم تعتمد رقمًا آخر في البيانات الرسمية" },
      designService: { t: "text", label: "وصف خدمة التصميم", hint: "صفحتا تواصل معنا وخدماتنا" },
    } },
  },
  {
    key: "statement", group: "التعريف", label: "الرؤية والرسالة", where: "الرئيسية، من نحن",
    spec: { t: "group", fields: {
      vision: { t: "text", long: true, label: "الرؤية" },
      mission: { t: "text", long: true, label: "الرسالة" },
    } },
  },
  {
    key: "values", group: "التعريف", label: "القيم", where: "الرئيسية، من نحن",
    spec: items("القيم", { title: { t: "text", label: "القيمة" }, desc: { t: "text", long: true, label: "الوصف" } }, "title", { min: 1, add: "إضافة قيمة" }),
  },
  {
    key: "goals", group: "التعريف", label: "الأهداف", where: "من نحن",
    spec: items("الأهداف", {
      label: { t: "text", label: "الترتيب", hint: "مثال: الهدف الأول" }, title: { t: "text", label: "الهدف" },
      desc: { t: "text", long: true, label: "الوصف" },
    }, "title", { min: 1, add: "إضافة هدف" }),
  },
  {
    key: "why", group: "التعريف", label: "لماذا ألهمني؟", where: "من نحن",
    spec: { t: "lines", label: "الأسباب", hint: "كل سطر سبب مستقل", min: 1 },
  },
  {
    key: "timeline", group: "الرحلة والأثر", label: "رحلتنا", where: "الرئيسية، من نحن، رحلتنا",
    spec: items("محطات الرحلة", {
      year: { t: "text", ltr: true, label: "العام" }, title: { t: "text", label: "عنوان المحطة" },
      desc: { t: "text", long: true, label: "الوصف" },
    }, "year", { min: 1, add: "إضافة محطة", hint: "رتّبها من الأقدم إلى الأحدث. آخر محطة تعرض رقم التسجيل وتاريخ التأسيس." }),
  },
  {
    key: "figure", group: "الرحلة والأثر", label: "الرقم البارز", where: "الرئيسية، الأثر والإنجازات",
    spec: { t: "group", fields: {
      value: { t: "text", ltr: true, label: "الرقم", hint: "كما يُعرض، مثال: 44,000+" },
      label: { t: "text", label: "ما يدل عليه" },
    } },
  },
  {
    key: "achievements", group: "الرحلة والأثر", label: "الإنجازات", where: "الأثر والإنجازات",
    spec: { t: "lines", label: "الإنجازات", hint: "كل سطر إنجاز مستقل", min: 1 },
  },
  {
    key: "institutional", group: "الرحلة والأثر", label: "الإنجازات المؤسسية", where: "الأثر والإنجازات",
    spec: { t: "lines", label: "الإنجازات المؤسسية", hint: "كل سطر إنجاز مستقل", min: 1 },
  },
  {
    key: "volunteering", group: "الرحلة والأثر", label: "الساعات التطوعية", where: "الأثر والإنجازات، بطاقة الهوية",
    spec: { t: "group", fields: {
      hours: { t: "number", label: "الساعات المعتمدة في المنصة الوطنية" },
      value: { t: "number", label: "العائد الاقتصادي التقديري (ر.س)" },
      asOf: { t: "text", label: "حتى تاريخ", hint: "مثال: نوفمبر 2025" },
    } },
  },
  {
    key: "opportunities", group: "الرحلة والأثر", label: "الفرص التطوعية", where: "الأثر والإنجازات",
    spec: items("الفرص", {
      name: { t: "text", label: "الاسم" }, kind: { t: "text", label: "النوع", hint: "مثال: مبادرة، فرصة تطوعية" },
      status: { t: "choice", label: "الحالة", options: ["جارية", "مكتملة"] },
      period: { t: "text", label: "الفترة", hint: "مثال: فبراير – مايو 2025" },
      desc: { t: "text", long: true, label: "الوصف" },
      volunteers: { t: "number", label: "عدد المتطوعين" }, hours: { t: "number", label: "الساعات التطوعية" },
    }, "name", { add: "إضافة فرصة" }),
  },
  {
    key: "programs", group: "البرامج", label: "البرامج الثلاثة", where: "برامجنا وصفحة كل برنامج، الرئيسية، القائمة",
    spec: items("البرامج", {
      name: { t: "text", label: "الاسم المختصر", hint: "يظهر على غلاف البرنامج" },
      title: { t: "text", label: "الاسم الكامل" },
      desc: { t: "text", long: true, label: "الوصف المختصر" },
      axesTitle: { t: "text", label: "عنوان قسم المحاور", hint: "مثال: محاور البرنامج الأربعة" },
      axes: items("المحاور", { title: { t: "text", long: true, label: "المحور" }, desc: { t: "text", long: true, optional: true, label: "الشرح (اختياري)" } }, "title", { min: 1, add: "إضافة محور" }),
      plan: { t: "group", label: "خطة البرنامج التفصيلية (اختيارية)", when: "idea", hint: "اترك «فكرة البرنامج» فارغة ليُخفى هذا الجزء كله.", fields: {
        idea: { t: "text", long: true, optional: true, label: "فكرة البرنامج" },
        goal: { t: "text", long: true, optional: true, label: "الهدف العام" },
        alignment: { t: "text", long: true, optional: true, label: "التوافق مع رؤية 2030" },
        facts: items("بيانات سريعة", { label: { t: "text", label: "البند" }, value: { t: "text", label: "القيمة" } }, "label", { add: "إضافة بند" }),
        skills: items("المهارات المستهدفة", { title: { t: "text", label: "المحور" }, items: { t: "lines", label: "المهارات", hint: "كل سطر مهارة", min: 1 } }, "title", { add: "إضافة محور مهارات" }),
        lists: items("قوائم إضافية", { title: { t: "text", label: "العنوان" }, items: { t: "lines", label: "البنود", hint: "كل سطر بند", min: 1 } }, "title", { add: "إضافة قائمة" }),
      } },
    }, "title", { fixed: true, hint: "البرامج ثلاثة بروابط ثابتة، فلا تُضاف ولا تُحذف هنا." }),
  },
  {
    key: "spaces", group: "البرامج", label: "مساحات ألهمني", where: "برامجنا، صفحة المساحات، الرئيسية",
    spec: { t: "group", fields: { name: { t: "text", label: "الاسم" }, desc: { t: "text", long: true, label: "الوصف" } } },
  },
  {
    key: "sessions", group: "البرامج", label: "المساحات الحوارية", where: "صفحة المساحات، الرئيسية",
    spec: items("المساحات", {
      title: { t: "text", label: "عنوان المساحة" },
      date: { t: "text", optional: true, label: "التاريخ", hint: "مثال: 1 ديسمبر 2026" },
      time: { t: "text", optional: true, label: "الوقت", hint: "مثال: 8:00 – 9:00 مساءً" },
      certificate: { t: "check", label: "تُمنح شهادة حضور" },
      image: { t: "image", label: "صورة الإعلان (طولية)", hint: "المساحات السابقة تحتفظ بإعلاناتها ما لم ترفع صورة جديدة." },
      slug: { t: "keep" }, speaker: { t: "keep" },
    }, "title", { add: "إضافة مساحة", hint: "الأحدث أولًا. اسم الضيف يظهر في صورة الإعلان." }),
  },
  {
    key: "courses", group: "البرامج", label: "الدورات والمبادرات المساندة", where: "برامجنا",
    spec: items("الدورات", {
      name: { t: "text", label: "الاسم" }, scope: { t: "choice", label: "لمن", options: ["خارجية", "داخلية"] },
    }, "name", { add: "إضافة دورة", hint: "«خارجية» للجمهور، و«داخلية» لفريق الجمعية." }),
  },
  {
    key: "directors", group: "الفريق", label: "مجلس الإدارة", where: "مجلس الإدارة، الهيكل التنظيمي",
    spec: items("الأعضاء", { name: { t: "text", label: "الاسم" }, title: { t: "text", label: "المنصب" } }, "name",
      { min: 2, add: "إضافة عضو", hint: "الأول رئيس المجلس والثاني نائبه. الصورة والنبذة من «بطاقات الإدارة»." }),
  },
  {
    key: "departments", group: "الفريق", label: "الهيكل التنظيمي", where: "الهيكل التنظيمي",
    spec: items("الكيانات", {
      name: { t: "text", label: "الاسم" }, kind: { t: "choice", label: "النوع", options: KINDS },
      desc: { t: "text", long: true, label: "المهام" },
      size: { t: "number", label: "عدد الأعضاء", hint: "يُذكر العدد دون الأسماء" },
      people: items("القيادة", { title: { t: "text", label: "المنصب" }, name: { t: "text", label: "الاسم" } }, "name",
        { add: "إضافة قائد أو نائب", hint: "يُنشر القائد والنائب فقط. اتركها فارغة إن لم تُسند القيادة بعد." }),
    }, "name", { min: 1, add: "إضافة كيان", hint: "الأول هو الإدارة التنفيذية، ويتصدر الخريطة." }),
  },
  {
    key: "future", group: "المشاريع", label: "المشاريع المستقبلية", where: "المشاريع",
    spec: items("المشاريع", {
      title: { t: "text", label: "اسم المشروع" }, year: { t: "text", ltr: true, label: "العام المستهدف" },
      desc: { t: "text", long: true, label: "الوصف" },
    }, "title", { add: "إضافة مشروع", hint: "تُجمَّع على الصفحة بالعام المستهدف. احذفها كلها ليختفي القسم." }),
  },
];

/* ── الفحص والدمج ── */
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** قيمة فارغة بشكل الوصف، لعنصر جديد في قائمة. */
export function blank(spec: Spec): unknown {
  switch (spec.t) {
    case "number": return 0;
    case "choice": return spec.options[0];
    case "check": return false;
    case "lines": case "list": return [];
    // المجموعة الاختيارية (when) غائبة حتى يُملأ حقلها الأساسي
    case "group": return spec.when ? undefined : Object.fromEntries(Object.entries(spec.fields).map(([k, f]) => [k, blank(f)]));
    default: return "";
  }
}

export const toNumber = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(toLatinDigits(v).replace(/[,،\s]/g, "")) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** الحقول النصية المطلوبة في العنصر ممتلئة. */
const complete = (fields: Fields, v: Obj) =>
  Object.entries(fields).every(([k, f]) => f.t !== "text" || f.optional || (typeof v[k] === "string" && !!(v[k] as string).trim()));

function cleanFields(fields: Fields, v: unknown, fb: unknown): Obj {
  const src = isObj(v) ? v : {}, base = isObj(fb) ? fb : {};
  const out: Obj = { ...base };
  for (const [k, f] of Object.entries(fields)) out[k] = clean(f, src[k], k in base ? base[k] : blank(f));
  return out;
}

/** يعيد v بعد تنظيفه إن طابق الوصف، وإلا القيمة الاحتياطية fb. */
export function clean(spec: Spec, v: unknown, fb: unknown): unknown {
  switch (spec.t) {
    case "text": {
      if (typeof v !== "string") return fb;
      const s = v.trim();
      return s || spec.optional ? s : fb;
    }
    case "number": return toNumber(v) ?? fb;
    case "choice": return typeof v === "string" && spec.options.includes(v) ? v : fb;
    case "check": return typeof v === "boolean" ? v : fb;
    case "image": return typeof v === "string" && (!v || safeUrl(v) || isLocalPath(v)) ? v : fb;
    case "keep": return typeof v === "string" ? v : fb;
    case "lines": {
      if (!Array.isArray(v)) return fb;
      const out = v.filter((x): x is string => typeof x === "string").map(x => x.trim()).filter(Boolean);
      return out.length >= (spec.min ?? 0) ? out : fb;
    }
    case "list": {
      if (!Array.isArray(v)) return fb;
      const defaults = Array.isArray(fb) ? fb : [];
      if (spec.fixed) return defaults.map((d, i) => cleanFields(spec.item, v[i], d));
      const out = v.map(x => cleanFields(spec.item, x, blank({ t: "group", fields: spec.item }))).filter(x => complete(spec.item, x));
      return out.length >= (spec.min ?? 0) ? out : fb;
    }
    case "group": {
      if (!isObj(v)) return fb;
      const out = cleanFields(spec.fields, v, fb);
      return spec.when && !out[spec.when] ? undefined : out;
    }
  }
}

/** المحتوى النهائي للعرض: المحفوظ في لوحة التحكم إن صح، وإلا النص الرسمي من org.ts. */
export function resolveOrg(stored?: unknown): OrgContent {
  if (!isObj(stored)) return DEFAULT_ORG;
  const out = { ...DEFAULT_ORG } as Record<keyof OrgContent, unknown>;
  for (const s of SECTIONS) if (s.key in stored) out[s.key] = clean(s.spec, stored[s.key], DEFAULT_ORG[s.key]);
  return out as OrgContent;
}

/** مساواة بالقيمة لا بترتيب المفاتيح؛ والحقل الغائب يساوي الفارغ (""، false، []). */
function equal(a: unknown, b: unknown): boolean {
  const empty = (v: unknown) => v === undefined || v === "" || v === false || (Array.isArray(v) && !v.length);
  if (empty(a) && empty(b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => equal(x, b[i]));
  if (isObj(a) && isObj(b)) return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(k => equal(a[k], b[k]));
  return a === b;
}

/** القسم مطابق للنص الرسمي بعد تنظيف الطرفين بالقواعد نفسها. */
export const isDefault = (s: Section, v: unknown) =>
  equal(clean(s.spec, v, DEFAULT_ORG[s.key]), clean(s.spec, DEFAULT_ORG[s.key], DEFAULT_ORG[s.key]));

/** ما يُخزَّن فعلًا: الأقسام التي تختلف عن النص الرسمي فقط، فتبقى البقية تتبع org.ts. */
export function toStored(draft: OrgContent): Partial<OrgContent> {
  const out: Obj = {};
  for (const s of SECTIONS) if (!isDefault(s, draft[s.key])) out[s.key] = clean(s.spec, draft[s.key], DEFAULT_ORG[s.key]);
  return out as Partial<OrgContent>;
}

/** ملاحظات تمنع الحفظ: حقل مطلوب فارغ، أو رقم غير صالح، أو عدد عناصر أقل من المطلوب. */
export function problems(spec: Spec, v: unknown, where: string): string[] {
  switch (spec.t) {
    case "text": return !spec.optional && !(typeof v === "string" && v.trim()) ? [`${where}: «${spec.label}» فارغ`] : [];
    case "number": return toNumber(v) === undefined ? [`${where}: «${spec.label}» يجب أن يكون رقمًا`] : [];
    case "lines": {
      const n = Array.isArray(v) ? v.filter(x => typeof x === "string" && x.trim()).length : 0;
      return n < (spec.min ?? 0) ? [`${where}: أضف سطرًا واحدًا على الأقل في «${spec.label}»`] : [];
    }
    case "list": {
      const list = Array.isArray(v) ? v : [];
      const out = list.length < (spec.min ?? 0) ? [`${where}: «${spec.label}» يحتاج ${spec.min === 1 ? "عنصرًا واحدًا" : spec.min === 2 ? "عنصرين" : `${spec.min} عناصر`} على الأقل`] : [];
      list.forEach((x, i) => {
        const name = isObj(x) && typeof x[spec.head] === "string" && (x[spec.head] as string).trim() ? `«${(x[spec.head] as string).trim()}»` : `العنصر ${i + 1}`;
        for (const [k, f] of Object.entries(spec.item)) out.push(...problems(f, isObj(x) ? x[k] : undefined, `${where} ← ${name}`));
      });
      return out;
    }
    case "group": {
      if (spec.when && !(isObj(v) && typeof v[spec.when] === "string" && (v[spec.when] as string).trim())) return [];
      return Object.entries(spec.fields).flatMap(([k, f]) => problems(f, isObj(v) ? v[k] : undefined, spec.label ? `${where} ← ${spec.label}` : where));
    }
    default: return [];
  }
}

/** إعلان المساحة: الصورة المرفوعة من لوحة التحكم، وإلا إعلانها المحفوظ في الموقع باسمها، وإلا لا صورة. */
export function sessionPoster(m: D.SpaceSession): { src: string; srcSet?: string; full: string } | undefined {
  const own = m.image && (safeUrl(m.image) || isLocalPath(m.image)) ? m.image : undefined;
  if (own) return { src: own, full: own };
  if (!m.slug) return undefined;
  const base = `/images/spaces/${m.slug}`;
  return { src: `${base}-720.webp`, srcSet: `${base}-480.webp 480w, ${base}-720.webp 720w, ${base}.webp 1100w`, full: `${base}.webp` };
}
