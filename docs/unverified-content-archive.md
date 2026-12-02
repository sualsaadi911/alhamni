# أرشيف محتوى غير موثق

سُحب من العرض العام إلى أن تعتمده الجمعية بمستندات. لم يُحذف. لا يُعاد نشره دون توثيق.

## src/app/page.tsx

```tsx
const testimonials = [
    { name: "سارة المطيري", role: "مستفيدة من البرامج تدريبية", text: "التجربة غيّرت منظوري تجاه المستقبل. حصلت على أدوات حقيقية للنجاح بفضل الورش العملية والتوجيه المستمر.", avatar: "س" },
    { name: "عمر الغامدي", role: "متطوع ومدرب", text: "التطوع مع ألهمني كان نقطة تحول. البيئة محفزة جداً والاحترافية في العمل الإداري تجعل كل دقيقة تقضيها هنا ذات قيمة عالية.", avatar: "ع" },
    { name: "أحمد الدوسري", role: "شريك استراتيجي", text: "منظمات غير ربحية قليلة تعمل بهذه الدرجة من الكفاءة والتأثير المباشر على حياة الشباب.", avatar: "أ" },
  ];
```

## src/app/about/page.tsx

```tsx
استفاد منه أكثر من ٤٤ ألف طالب
```

## src/app/reports/page.tsx

```tsx
const reports = [
  { year: "٢٠٢٤", title: "التقرير السنوي ٢٠٢٤", desc: "ملخص شامل لأنشطة المبادرة وإنجازاتها المالية والبرامجية.", pages: "٤٨ صفحة", size: "٣.٢ ميغابايت" },
  { year: "٢٠٢٣", title: "التقرير السنوي ٢٠٢٣", desc: "استعراض تفصيلي لمشاريع وبرامج المبادرة والتقرير المالي المدقق.", pages: "٤٢ صفحة", size: "٢.٨ ميغابايت" },
  { year: "٢٠٢٢", title: "التقرير السنوي ٢٠٢٢", desc: "نتائج ومؤشرات الأداء للعام الثالث من تأسيس المبادرة.", pages: "٣٦ صفحة", size: "٢.١ ميغابايت" },
];

const highlights = [
  { icon: Users,       value: "+٤٤K", label: "طالب مستفيد",   color: "#3B5BA0" },
  { icon: TrendingUp,  value: "٤٥",   label: "لقاء تدريبي",    color: "#059669" },
  { icon: DollarSign,  value: "٩٢٪",  label: "تذهب للبرامج",  color: "#D97706" },
  { icon: CheckSquare, value: "+٥٠٠", label: "ساعة تطوعية",    color: "#7C3AED" },
];
```

## src/app/governance/page.tsx

```tsx
const financialStatements = [
  {
    year: "٢٠٢٤",
    quarter: "Q4",
    title: "القوائم المالية السنوية ٢٠٢٤",
    type: "سنوي",
    audited: true,
    summary: "إجمالي الإيرادات: ١٢٠,٠٠٠ ريال | الإنفاق البرامجي: ١٠٨,٠٠٠ ريال (٩٠٪)",
    items: [
      { label: "إجمالي الإيرادات",     value: "١٢٠,٠٠٠ ريا",  color: "#3B5BA0" },
      { label: "الإنفاق البرامجي",     value: "١٠٨,٠٠٠ ريا",  color: "#2E4B88" },
      { label: "المصاريف الإدارية",    value: "١٢,٠٠٠ ريا",   color: "#D97706" },
      { label: "رصيد الاحتياطي",      value: "٨,٥٠٠ ريا",    color: "#5072C0" },
    ],
  },
  {
    year: "٢٠٢٣",
    quarter: "Q4",
    title: "القوائم المالية السنوية ٢٠٢٣",
    type: "سنوي",
    audited: true,
    summary: "إجمالي الإيرادات: ٩٥,٠٠٠ ريال | الإنفاق البرامجي: ٨٥,٠٠٠ ريال (٨٩٪)",
    items: [
      { label: "إجمالي الإيرادات",     value: "٩٥,٠٠٠ ريا",   color: "#3B5BA0" },
      { label: "الإنفاق البرامجي",     value: "٨٥,٠٠٠ ريا",   color: "#2E4B88" },
      { label: "المصاريف الإدارية",    value: "١٠,٠٠٠ ريا",   color: "#D97706" },
      { label: "رصيد الاحتياطي",      value: "٦,٢٠٠ ريا",    color: "#5072C0" },
    ],
  },
];

const complianceCerts = [
  { title: "شهادة التسجيل الرسمي", issuer: "وزارة الموارد البشرية والتنمية الاجتماعية", date: "٢٠٢٠", status: "سارية", number: "١٢٣٤٥٦", color: "#3B5BA0", icon: Award },
  { title: "شهادة الامتثال الضريبي", issuer: "هيئة الزكاة والضريبة والجمارك", date: "٢٠٢٤", status: "سارية", number: "ZT-٢٠٢٤-٧٨٩", color: "#2E4B88", icon: CheckCircle2 },
  { title: "شهادة حوكمة المنظمات", issuer: "مركز الملك عبدالعزيز للحوار الوطني", date: "٢٠٢٣", status: "سارية", number: "GOV-٢٠٢٣-٢٢١", color: "#5072C0", icon: Building2 },
];
```

## أرقام مستفيدين متضاربة

- الرئيسية: +٥٠٠٠
- المشاريع: +١٢٠٠
- عن المبادرة والتقارير: أكثر من ٤٤ ألف
- عدادات: +٣٠ برنامج، +٢٠ شريك، +٢٠٠ متطوع
- نسبة الصرف: ٩٠٪ أو أكثر / ٩٢٪ / ٨٩٪

---

# دفعة 2026-12-01 (إعادة تطوير الموقع العام)

سُحب من العرض لأنه بيانات تجريبية أو غير موثقة. لم يُحذف، ونسخته الأصلية في فرع `backup/before-public-redesign`.
لإعادة الشركاء: تُضاف الأسماء والشعارات من لوحة التحكم (البيانات الرسمية ← شعارات الشركاء) فتظهر تلقائيًا. والخدمات من (لوحة التحكم ← الخدمات).

## src/app/partners/page.tsx: شركاء ورعاة بأسماء غير موثقة

```tsx
const corporatePartners = [
  { name: "مؤسسة مسك",               type: "شريك استراتيجي", field: "التنمية الشبابية" },
  { name: "شركة الأفق للتطوير",       type: "راعي ذهبي",      field: "قطاع التقنية" },
  { name: "مجموعة النور التجارية",    type: "راعي فضي",       field: "قطاع الأعمال" },
  { name: "مؤسسة الريادة",            type: "شريك استراتيجي", field: "ريادة الأعمال" },
  { name: "مركز التدريب المتقدم",     type: "شريك تعليمي",   field: "التدريب والتطوير" },
  { name: "جمعية رجال الأعمال",       type: "شريك مجتمعي",   field: "القطاع التجاري" },
];

const individualPartners = [
  { name: "أ. محمد العمري",  role: "داعم مؤسس" },
  { name: "د. سارة الزهراني", role: "مرشدة متطوعة" },
  { name: "م. خالد الحربي",  role: "داعم استراتيجي" },
  { name: "أ. نورة العتيبي", role: "سفيرة المبادرة" },
];
```

## src/app/donate/page.tsx: معادلات المبالغ

```tsx
const impacts = [
  { icon: Users,     amount: "٥٠ ريال",   text: "وجبة غذائية لأسرة", color: "#059669", bg: "rgba(5,150,105,0.08)",   border: "rgba(5,150,105,0.15)" },
  { icon: TrendingUp, amount: "١٠٠ ريال", text: "حصة تدريبية لشاب",   color: "#3B5BA0", bg: "rgba(59,91,160,0.08)", border: "rgba(59,91,160,0.15)" },
  { icon: Heart,     amount: "٢٥٠ ريال",  text: "دعم طالب لمدة شهر",  color: "#DC2626", bg: "rgba(220,38,38,0.07)",  border: "rgba(220,38,38,0.15)" },
  { icon: Star,      amount: "١٠٠٠ ريال", text: "تمويل مشروع مجتمعي", color: "#D97706", bg: "rgba(217,119,6,0.08)",  border: "rgba(217,119,6,0.18)" },
];
```

## src/app/services/page.tsx: خدمات تجريبية بصور مخزون (اسمها في الكود DUMMY_SERVICES)

```tsx
const DUMMY_SERVICES = [
  {
    id: "dummy-1",
    title: "تصميم موقع إلكتروني",
    description: "تصميم وتطوير مواقع احترافية متجاوبة مع جميع الأجهزة بأحدث التقنيات.",
    category: "برمجة وتقنية",
    icon: "💻",
    image: "https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&q=80",
    isActive: true,
  },
  {
    id: "dummy-2",
    title: "استشارة قانونية",
    description: "استشارات قانونية متخصصة في قانون الأعمال والعقود والنزاعات التجارية.",
    category: "قانوني",
    icon: "⚖️",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80",
    isActive: true,
  },
  {
    id: "dummy-3",
    title: "تصميم هوية بصرية",
    description: "تصميم شعار وهوية بصرية متكاملة تعكس قيم علامتك التجارية.",
    category: "تصميم",
    icon: "🎨",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80",
    isActive: true,
  },
  {
    id: "dummy-4",
    title: "استشارة مالية ومحاسبة",
    description: "خدمات محاسبية واستشارات مالية للأفراد والشركات الصغيرة والمتوسطة.",
    category: "استشارات",
    icon: "💰",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80",
    isActive: true,
  },
  {
    id: "dummy-5",
    title: "دورات تدريبية",
    description: "برامج تدريبية متخصصة في مهارات القيادة والتطوير الذاتي وريادة الأعمال.",
    category: "تعليم",
    icon: "📚",
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80",
    isActive: true,
  },
  {
    id: "dummy-6",
    title: "إدارة التواصل الاجتماعي",
    description: "إدارة احترافية لحساباتك على منصات التواصل الاجتماعي وإنتاج محتوى مميز.",
    category: "تصميم",
    icon: "📱",
    image: "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=800&q=80",
    isActive: true,
  },
  {
    id: "dummy-7",
    title: "تطوير تطبيق جوال",
    description: "تطوير تطبيقات الجوال لنظامي iOS وAndroid بتصميم عصري وأداء عالٍ.",
    category: "برمجة وتقنية",
    icon: "📲",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80",
    isActive: true,
  },
  {
    id: "dummy-8",
    title: "تصوير احترافي",
    description: "خدمات التصوير الاحترافي للمنتجات والفعاليات والتصوير المعماري.",
    category: "أخرى",
    icon: "📷",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80",
    isActive: true,
  },
  {
    id: "dummy-9",
    title: "كتابة المحتوى",
    description: "كتابة محتوى إبداعي واحترافي للمواقع والمدونات وحملات التسويق.",
    category: "أخرى",
    icon: "✍️",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80",
    isActive: true,
  },
];
```

## src/app/governance/page.tsx: أسئلة كانت في الكود ولا تُعرض

```tsx
const faqs = [
  { q: "كيف يتم اختيار أعضاء فريق القيادة؟",  a: "يتم اختيار أعضاء الفريق القيادي وفق معايير موضوعية شفافة تعتمد على الكفاءة والخبرة، مع مراعاة التنوع والتمثيل." },
  { q: "كم مرة يجتمع الفريق القيادي؟",         a: "يجتمع الفريق القيادي دورياً كل ثلاثة أشهر على الأقل، وعند الحاجة لاجتماعات طارئة." },
  { q: "كيف يتم ضمان الشفافية المالية؟",       a: "تُراجَع حسابات المبادرة دورياً وتُنشر التقارير للداعمين والأعضاء. تُعرض نسبة الصرف على البرامج بعد اعتمادها رسمياً." },
  { q: "هل يمكن الاطلاع على محاضر الاجتماعات؟", a: "نعم، محاضر الجمعيات العمومية متاحة للأعضاء المسجلين والجهات الرقابية المعنية عند الطلب." },
];
```

## نصوص سابقة في صفحة «عن المبادرة» (قبل النص الرسمي)

```tsx
"use client";
import Link from "next/link";
import { IdentityCard, useOfficial } from "@/components/Official";
import { MISSION, VISION, arNum, realImg } from "@/components/site/content";
import { useSite } from "@/components/site/data";
import { Closing, Page, PageHeader, Photo, Section, SectionHead } from "@/components/site/ui";
import s from "@/components/site/site.module.css";

const TIMELINE = [
  { year: "٢٠٢٠", title: "انطلاق المبادرة", desc: "انطلقت رحلة التطوع ضمن إمكانيات محدودة في مجالات الإرشاد والتوجيه، بهدف حل التحديات المشتركة بين الطلاب." },
  { year: "٢٠٢١", title: "أول كتيب للطلاب الملهمين", desc: "إطلاق أول كتيب يتضمن أفضل الطرق والممارسات الدراسية لرفع الأداء الأكاديمي، مع إضافة مقالات تنموية توجيهية." },
  { year: "٢٠٢٢", title: "الكتيب الثاني: المذاكرة الاحترافية", desc: "إطلاق الكتيب الثاني الذي يتناول أفضل طرق المذاكرة وفق أنماط الشخصيات، مع لقاءات وجلسات حوارية ملهمة." },
  { year: "٢٠٢٣", title: "كتاب سنة الامتياز", desc: "إطلاق أول كتاب لتجارب الطلاب خلال سنة الامتياز، وتم تبنيه في جامعة الملك سعود للعلوم الصحية." },
  { year: "٢٠٢٤", title: "انطلاقة جديدة بدعم مؤسسة مسك", desc: "بدعم كبير من مؤسسة مسك، انطلقت ألهمني مجددًا مع فريق عمل مبدع وأهداف راسخة، بتركيز على تنمية القدرات البشرية لدى الشباب." },
];

const GOALS = [
  { title: "التوجيه المعرفي", desc: "نشارك تجارب ناجحة وقصص إلهام لتوجه الأفراد في رحلتهم وفق بروتوكولات والنماذج المعرفية." },
  { title: "خلق بيئة داعمة", desc: "توفير بيئة تحفز وتشجع فئة الشباب وتدعمهم في رحلة السعي لتحقيق أهدافهم." },
  { title: "تنمية المهارات", desc: "تقديم برامج تدريبية وورش عمل تهدف إلى تطوير المهارات الأساسية والمهنية لدى الشباب." },
];

const VALUES = [
  { title: "التعليم", desc: "نسعى لتمكين الأفراد عبر توفير فرص التعلم والتطوير المستمر." },
  { title: "الإلهام", desc: "نسعى لإلهام الأفراد وتشجيعهم على تحقيق أهدافهم الشخصية والمهنية." },
  { title: "التوجيه والإرشاد", desc: "تقديم التوجيه للأفراد لمساعدتهم على تطوير مهاراتهم واتخاذ قرارات فعالة." },
  { title: "التمكين", desc: "نهدف إلى تمكين الشباب وزيادة المعرفة لديهم لبناء مستقبلهم المهني وبلوغ طموحاتهم." },
];

export default function About() {
  const { stats } = useOfficial();
  const { settings } = useSite();
  const img = realImg(settings.aboutImageUrl);
  return (
    <Page>
      <PageHeader title="عن مبادرة ألهمني"
        lead="مبادرة تطوعية تهدف لتنمية القدرات البشرية. نُلهم الشباب ونُمكّنهم من صنع التغيير." />

      <Section label="story" className={s.storyGrid}>
        {img && <Photo src={img} width={1280} height={548} alt={settings.siteName} />}
        <div><h2 id="story" className={s.srOnly}>نبذة عن المبادرة</h2><p className={s.story}>مبادرة ألهمني هي مبادرة تطوعية تهدف لتنمية القدرات البشرية، انطلقت عام ٢٠٢٠ بفكرة تهدف إلى حل بعض التحديات المشتركة بين الطلاب.</p></div>
        <div className={s.prose}>
            <p>نحن لا نقدم حلولًا نظرية فقط، بل نخلق بيئة تحفز الشباب على التطور وتحقيق طموحاتهم، من مشاركة تجارب النجاح إلى بناء مجتمعات داعمة. في ٢٠٢٤ توسعنا بدعم من مؤسسة مسك مع فريق عمل مبدع وأهداف راسخة لدعم الشباب.</p>
          </div>
      </Section>

      <section className={s.creedPair} aria-label="الرؤية والرسالة">
        <div><h2>رؤيتنا</h2><p>{VISION}</p></div>
        <div><h2>رسالتنا</h2><p>{MISSION}</p></div>
      </section>

      <Section label="goals">
        <SectionHead id="goals" title="الأهداف الاستراتيجية" />
        <ul className={s.goals}>
          {GOALS.map(g => <li key={g.title}><h3 className={s.h3}>{g.title}</h3><p className={s.body}>{g.desc}</p></li>)}
        </ul>
      </Section>

      <Section tone="mist" label="values">
        <SectionHead id="values" title="قيمنا" lead="أربع قيم تحكم ما نقدّمه وكيف نقدّمه." />
        <ul className={s.values}>
          {VALUES.map(v => <li key={v.title}><h3>{v.title}</h3><p className={s.body}>{v.desc}</p></li>)}
        </ul>
      </Section>

      <Section label="journey" className={s.split}>
        <div className={s.sticky}>
          <h2 id="journey" className={s.h2}>رحلة ألهمني</h2>
          <p className={s.lead}>
            {stats.beneficiaries ? `من فكرة صغيرة إلى مبادرة استفاد منها ${arNum(stats.beneficiaries)} مستفيد` : "من فكرة صغيرة إلى مبادرة يمتد أثرها"}
          </p>
        </div>
        <ol className={s.timeline}>
          {TIMELINE.map(t => (
            <li key={t.year}>
              <div><p className={s.year}>{t.year}</p><h3 className={s.h3}>{t.title}</h3><p className={s.body}>{t.desc}</p></div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="mist"><IdentityCard /></Section>

      <Closing title="أنت جزء من هذه الرسالة" lead="انضم إلينا كمتطوع أو تابعنا على منصات التواصل."
        action={<Link href="/volunteer" className={s.btn}>تطوع معنا</Link>}
        ways={[
          { href: "/contact", title: "تواصل معنا", desc: "نسعد بأسئلتك ومقترحاتك" },
          { href: "/board", title: "فريق ألهمني", desc: "تعرّف على القيادة واللجان" },
          { href: "/governance", title: "الحوكمة والشفافية", desc: "كيف نعمل وما نلتزم به" },
        ]} />
    </Page>
  );
}
```
