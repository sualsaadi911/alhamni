/** خريطة الموقع العام: مصدر واحد للقائمة والتذييل وروابط القسم وخريطة محركات البحث. */
export interface NavLink { href: string; label: string; desc?: string }
export interface NavGroup { id: string; label: string; links: NavLink[] }

export const GROUPS: NavGroup[] = [
  {
    id: "activities", label: "أنشطتنا",
    links: [
      { href: "/projects", label: "المشاريع", desc: "ما ننفّذه وما نخطط له" },
      { href: "/news", label: "الأخبار", desc: "مستجدات المبادرة" },
      { href: "/announcements", label: "الإعلانات", desc: "التعاميم والمواعيد" },
    ],
  },
  {
    id: "join", label: "شاركنا",
    links: [
      { href: "/volunteer", label: "التطوع", desc: "شارك بوقتك وخبرتك" },
      { href: "/partners", label: "الشركاء", desc: "ابدأ شراكة معنا" },
      { href: "/services", label: "خدماتنا", desc: "اطلب ما تحتاجه" },
      { href: "/impact", label: "إثبات الأثر", desc: "اطّلع على الموثّق منه" },
    ],
  },
  {
    id: "transparency", label: "الشفافية",
    links: [
      { href: "/reports", label: "التقارير السنوية", desc: "تقارير الأداء بالأعوام" },
      { href: "/governance", label: "الحوكمة", desc: "المعايير والقوائم والوثائق" },
      { href: "/board", label: "فريق ألهمني", desc: "القيادة واللجان" },
      { href: "/policies", label: "اللوائح والسياسات", desc: "ما نلتزم به" },
    ],
  },
];

export const NAV: (NavLink | NavGroup)[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/about", label: "عن المبادرة" },
  ...GROUPS,
  { href: "/contact", label: "تواصل معنا" },
];

export const isCurrent = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** صفحات خارج الموقع العام: لا تتغير حركتها ولا بنيتها. */
export const isInternal = (pathname: string | null) =>
  /^\/(dashboard|login|register|account)(\/|$)/.test(pathname ?? "");
