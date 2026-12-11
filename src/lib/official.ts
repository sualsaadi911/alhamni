// البيانات الرسمية للجمعية. كل القيم فارغة افتراضياً عمداً: لا يُعرض رقم أو وثيقة قبل إدخالها واعتمادها.

export type OfficialItem = Record<string, string>;

export interface OfficialField { key: string; label: string; type?: "text" | "textarea" | "url" | "image" | "file" | "number" | "date" }

/** القوائم القابلة للتكرار. required = حقول لا يُنشر العنصر بدونها */
export const LISTS = {
  financials: {
    label: "القوائم المالية المدققة",
    required: ["year", "file", "auditor"],
    fields: [
      { key: "year", label: "السنة" }, { key: "auditor", label: "اسم المدقق الخارجي" },
      { key: "file", label: "القوائم المالية (PDF)", type: "file" },
    ],
  },
  partners: {
    label: "شعارات الشركاء والداعمين",
    required: ["name", "logo"],
    fields: [
      { key: "name", label: "اسم الشريك" }, { key: "type", label: "نوع الشراكة" },
      { key: "logo", label: "الشعار", type: "image" }, { key: "url", label: "الموقع", type: "url" },
    ],
  },
  gallery: {
    label: "صور الفعاليات والورش",
    required: ["title", "image"],
    fields: [
      { key: "title", label: "اسم الفعالية" }, { key: "date", label: "التاريخ", type: "date" },
      { key: "place", label: "المكان" }, { key: "image", label: "صورة حقيقية", type: "image" },
    ],
  },
  books: {
    label: "الكتب والكتيبات",
    required: ["title", "file"],
    fields: [
      { key: "title", label: "العنوان" }, { key: "year", label: "السنة" }, { key: "desc", label: "نبذة", type: "textarea" },
      { key: "cover", label: "الغلاف", type: "image" }, { key: "file", label: "ملف التحميل (PDF)", type: "file" },
    ],
  },
  stories: {
    label: "قصص نجاح المستفيدين",
    required: ["name", "text", "consent"],
    fields: [
      { key: "name", label: "الاسم (أو الاسم المختصر)" }, { key: "role", label: "الصفة / البرنامج" },
      { key: "text", label: "القصة", type: "textarea" }, { key: "image", label: "صورة (بموافقة)", type: "image" },
      { key: "consent", label: "هل توجد موافقة موثقة على النشر؟ اكتب: نعم" },
    ],
  },
  testimonials: {
    label: "الشهادات الموثقة",
    required: ["title", "issuer", "file"],
    fields: [
      { key: "title", label: "عنوان الشهادة" }, { key: "issuer", label: "الجهة المصدرة" },
      { key: "number", label: "رقم الشهادة" }, { key: "date", label: "تاريخ الإصدار", type: "date" },
      { key: "file", label: "ملف الشهادة (PDF)", type: "file" },
    ],
  },
  media: {
    label: "التغطيات الإعلامية",
    required: ["title", "source", "url"],
    fields: [
      { key: "title", label: "العنوان" }, { key: "source", label: "الوسيلة الإعلامية" },
      { key: "date", label: "التاريخ", type: "date" }, { key: "url", label: "الرابط", type: "url" },
    ],
  },
  awards: {
    label: "الجوائز",
    required: ["title", "issuer"],
    fields: [
      { key: "title", label: "الجائزة" }, { key: "issuer", label: "الجهة المانحة" },
      { key: "year", label: "السنة" }, { key: "image", label: "صورة", type: "image" },
    ],
  },
} satisfies Record<string, { label: string; required: string[]; fields: OfficialField[] }>;

export type ListKey = keyof typeof LISTS;

export const DOCUMENTS = [
  { key: "license", label: "شهادة التسجيل / الترخيص" },
  { key: "bylaws", label: "اللائحة الأساسية" },
  { key: "minutes", label: "وثيقة التأسيس" },
  { key: "financialRules", label: "اللائحة المالية" },
  { key: "boardGuide", label: "دليل حوكمة مجلس الإدارة" },
  { key: "assemblyGuide", label: "دليل حوكمة الجمعية العمومية" },
  { key: "decisionsLog", label: "سجل قرارات الحوكمة" },
  { key: "complianceLog", label: "سجل متابعة متطلبات الحوكمة" },
  { key: "governancePolicy", label: "سياسة الحوكمة" },
  { key: "antiCorruption", label: "سياسة مكافحة الفساد" },
  { key: "internalRules", label: "لائحة العمل الداخلية" },
  { key: "membersRules", label: "لائحة الأعضاء والمتطوعين" },
  { key: "riskPolicy", label: "سياسة إدارة المخاطر" },
  { key: "conflictPolicy", label: "سياسة تضارب المصالح" },
  { key: "privacyPolicy", label: "سياسة الخصوصية وحماية البيانات" },
  { key: "report2022", label: "التقرير السنوي 2022" },
  { key: "report2023", label: "التقرير السنوي 2023" },
  { key: "report2024", label: "التقرير السنوي 2024" },
  { key: "report2025", label: "التقرير السنوي 2025" },
] as const;

export const GROUPS: { id: string; label: string; fields: OfficialField[]; approve?: string }[] = [
  { id: "identity", label: "الهوية الرسمية", fields: [
    { key: "licenseNumber", label: "رقم ترخيص الجمعية" }, { key: "licenseIssuer", label: "جهة الترخيص" },
    { key: "ncnpUrl", label: "رابط الجمعية في بوابة المركز الوطني (https)", type: "url" },
    { key: "city", label: "المدينة" }, { key: "nationalAddress", label: "العنوان الوطني" },
    { key: "email", label: "البريد الرسمي على نطاق الجمعية" }, { key: "phone", label: "الهاتف الرسمي" },
  ] },
  { id: "stats", label: "أرقام الأثر", approve: "اعتُمدت الأرقام رسمياً", fields: [
    { key: "beneficiaries", label: "إجمالي المستفيدين (رقم واحد موحد)", type: "number" },
    { key: "programs", label: "عدد البرامج المنفذة", type: "number" },
    { key: "partnersCount", label: "عدد الشركاء", type: "number" },
    { key: "volunteers", label: "عدد المتطوعين", type: "number" },
    { key: "asOf", label: "الأرقام حتى تاريخ", type: "date" },
  ] },
  { id: "bank", label: "الحساب البنكي", approve: "اعتُمد نشر الحساب رسمياً", fields: [
    { key: "bankName", label: "البنك" }, { key: "accountName", label: "اسم الحساب (باسم الجمعية)" }, { key: "iban", label: "الآيبان" },
  ] },
  { id: "spending", label: "نسبة الصرف على البرامج", approve: "اعتُمدت النسبة رسمياً", fields: [
    { key: "spendingRatio", label: "النسبة ٪", type: "number" }, { key: "spendingYear", label: "السنة المالية" },
    { key: "spendingSource", label: "المصدر المعتمد (مثال: القوائم المدققة)" },
  ] },
  { id: "payment", label: "وسيلة الدفع", approve: "توجد موافقة رسمية على تفعيل الدفع", fields: [
    { key: "paymentProvider", label: "مزود الدفع المعتمد" }, { key: "paymentUrl", label: "رابط صفحة الدفع الرسمية (https)", type: "url" },
  ] },
  { id: "volunteering", label: "المنصة الوطنية للعمل التطوعي", approve: "تحققت الجمعية من الساعات في المنصة", fields: [
    { key: "nvgUrl", label: "رابط الجمعية في المنصة (https)", type: "url" },
    { key: "nvgHours", label: "الساعات الموثقة", type: "number" }, { key: "nvgAsOf", label: "حتى تاريخ", type: "date" },
  ] },
];

export interface OfficialData {
  fields: Record<string, string>;
  approved: Record<string, boolean>;
  docs: Record<string, string>;
  lists: Partial<Record<ListKey, OfficialItem[]>>;
}

export const DEFAULT_OFFICIAL: OfficialData = { fields: {}, approved: {}, docs: {}, lists: {} };

export const mergeOfficial = (o?: Partial<OfficialData>): OfficialData => ({ ...DEFAULT_OFFICIAL, ...o });

export const toLatinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

export const safeUrl = (u?: string) => {
  try { return u && new URL(u).protocol === "https:" ? u : undefined; } catch { return undefined; }
};

/** مسار داخل الموقع نفسه: يبدأ بـ / وليس // أو /\ (اللذان يقودان لنطاق آخر) */
export const isLocalPath = (u?: string) => !!u && /^\/(?![/\\])/.test(u);

export function validIban(raw?: string) {
  const s = toLatinDigits(raw ?? "").replace(/\s/g, "").toUpperCase();
  if (!/^SA\d{2}[0-9A-Z]{20}$/.test(s)) return undefined;
  const digits = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55));
  let r = 0;
  for (const d of digits) r = (r * 10 + Number(d)) % 97;
  return r === 1 ? s : undefined;
}

const num = (v?: string) => {
  const s = toLatinDigits(v ?? "").replace(/[,,\s]/g, "");
  return /^\d+(\.\d+)?$/.test(s) && Number(s) > 0 ? Number(s) : undefined;
};

/** ما يُسمح بعرضه للعامة فقط */
export function published(o: OfficialData) {
  const f = o.fields, ok = o.approved;
  const ratio = ok.spending ? num(f.spendingRatio) : undefined;
  const iban = ok.bank && f.bankName && f.accountName ? validIban(f.iban) : undefined;
  return {
    license: f.licenseNumber?.trim() || undefined,
    licenseIssuer: f.licenseIssuer,
    ncnpUrl: safeUrl(f.ncnpUrl),
    city: f.city, nationalAddress: f.nationalAddress,
    email: f.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) ? f.email : undefined,
    phone: f.phone,
    stats: ok.stats
      ? { beneficiaries: num(f.beneficiaries), programs: num(f.programs), partners: num(f.partnersCount), volunteers: num(f.volunteers), asOf: f.asOf }
      : {} as { beneficiaries?: number; programs?: number; partners?: number; volunteers?: number; asOf?: string },
    bank: iban ? { bankName: f.bankName, accountName: f.accountName, iban } : undefined,
    spending: ratio && ratio <= 100 && f.spendingYear && f.spendingSource
      ? { ratio, year: f.spendingYear, source: f.spendingSource } : undefined,
    payment: ok.payment && f.paymentProvider && safeUrl(f.paymentUrl)
      ? { provider: f.paymentProvider, url: f.paymentUrl } : undefined,
    nvgUrl: safeUrl(f.nvgUrl),
    nvgHours: ok.volunteering && safeUrl(f.nvgUrl) ? num(f.nvgHours) : undefined,
    nvgAsOf: f.nvgAsOf,
    doc: (key: string) => safeUrl(o.docs[key]),
    list: (key: ListKey): OfficialItem[] => (o.lists[key] ?? []).filter(item =>
      item.published === "yes" && LISTS[key].required.every(k => item[k]?.trim()) &&
      LISTS[key].fields.every((fd: OfficialField) => fd.type !== "file" || !item[fd.key] || safeUrl(item[fd.key]))),
  };
}

export const FALLBACK_EMAIL = "Alhamni.team@gmail.com";
export const FALLBACK_PHONE = "+966 56 066 2474";

/** صور المصادر العشوائية تُستبدل بإطار محايد حتى تُرفع صور حقيقية */
export const PLACEHOLDER_IMG = "/images/placeholder.svg";
export const safeImg = (src?: string) => (!src || /picsum\.photos/.test(src) ? PLACEHOLDER_IMG : src);

export const FAQS = [
  { q: "هل يمكنني التبرع إلكترونياً عبر الموقع؟", a: "لا يُحصّل الموقع أي مبالغ ما لم تظهر وسيلة دفع معتمدة في صفحة التبرع. نموذج الصفحة يسجل رغبتك في التبرع فقط، ولا يُطلب منك فيه أي بيانات بطاقة." },
  { q: "كيف أتأكد من الحساب البنكي؟", a: "لا تحوّل إلا إلى الحساب المنشور في صفحة التبرع باسم الجمعية بعد اعتماده. إن لم يكن منشوراً فتواصل معنا قبل أي تحويل." },
  { q: "كيف أحصل على إيصال بالتبرع؟", a: "آلية إصدار الإيصالات ومدتها ستُنشر بعد اعتمادها من الجمعية. للاستفسار عن تبرع محدد تواصل معنا." },
  { q: "هل يمكن تخصيص التبرع لبرنامج معين؟", a: "سياسة تخصيص التبرعات ستُنشر بعد اعتمادها. يمكنك ذكر رغبتك عند التواصل معنا، ولا يُعد التخصيص مؤكداً إلا بتأكيد من الجمعية." },
];

/** رابط وثيقة يكتبه الموظفون: مسار داخلي أو https فقط */
export const linkHref = (u?: string) => (isLocalPath(u) ? u : safeUrl(u));
