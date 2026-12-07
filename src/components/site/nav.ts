import { PROGRAMS, SPACES } from "./org";

/** خريطة الموقع العام: مصدر واحد للقائمة والتذييل وروابط القسم وخريطة محركات البحث. */
export interface NavLink { href: string; label: string; desc?: string }
export interface NavGroup { id: string; label: string; links: NavLink[] }

const ABOUT: NavGroup = {
  id: "about", label: "من نحن",
  links: [
    { href: "/about", label: "عن الجمعية", desc: "الرؤية والرسالة والقيم والأهداف" },
    { href: "/journey", label: "رحلتنا", desc: "من ٢٠٢٠ إلى ٢٠٢٥" },
    { href: "/board", label: "مجلس الإدارة", desc: "أعضاء المجلس ومناصبهم" },
    { href: "/structure", label: "الهيكل التنظيمي", desc: "الأقسام واللجان الداخلية" },
  ],
};

const PROGRAM_GROUP: NavGroup = {
  id: "programs", label: "برامجنا",
  links: [
    { href: "/programs", label: "كل البرامج", desc: "منظومة برامج ألهمني" },
    ...PROGRAMS.map(p => ({ href: p.href, label: p.title })),
    { href: SPACES.href, label: SPACES.name },
  ],
};

export const GROUPS: NavGroup[] = [
  ABOUT,
  PROGRAM_GROUP,
  {
    id: "activities", label: "أنشطتنا",
    links: [
      { href: "/projects", label: "المشاريع", desc: "ما ننفّذه وما نخطط له" },
      { href: "/news", label: "الأخبار", desc: "مستجدات الجمعية" },
      { href: "/announcements", label: "الإعلانات", desc: "التعاميم والمواعيد" },
    ],
  },
  {
    id: "join", label: "شاركنا",
    links: [
      { href: "/volunteer", label: "التطوع", desc: "شارك بوقتك وخبرتك" },
      { href: "/partners", label: "الشركاء", desc: "ابدأ شراكة معنا" },
      { href: "/services", label: "خدماتنا", desc: "اطلب ما تحتاجه" },
    ],
  },
  {
    id: "transparency", label: "الأثر والشفافية",
    links: [
      { href: "/achievements", label: "الأثر والإنجازات", desc: "ما تحقق حتى اليوم" },
      { href: "/impact", label: "إثبات الأثر", desc: "اطّلع على الموثّق منه" },
      { href: "/reports", label: "التقارير السنوية", desc: "تقارير الأداء بالأعوام" },
      { href: "/governance", label: "الحوكمة", desc: "المعايير والقوائم والوثائق" },
      { href: "/policies", label: "اللوائح والسياسات", desc: "ما نلتزم به" },
    ],
  },
];

export const NAV: (NavLink | NavGroup)[] = [
  { href: "/", label: "الرئيسية" },
  ...GROUPS,
  { href: "/contact", label: "تواصل معنا" },
];

export const isCurrent = (pathname: string, href: string) =>
  href === "/" || href === "/programs" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

/** صفحات خارج الموقع العام: لا تتغير حركتها ولا بنيتها. */
export const isInternal = (pathname: string | null) =>
  /^\/(dashboard|login|register|account)(\/|$)/.test(pathname ?? "");
