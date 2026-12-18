import { PLACEHOLDER_IMG, safeImg } from "@/lib/official";

/** نصوص ثابتة مشتركة، منقولة من صفحات الموقع المنشورة. لا أرقام إنجاز ولا أسماء جهات هنا. */

/** أبواب المشاركة بترتيب بتلات الشعار: كل باب يضيء بتلته في الواجهة. */
export const PATHS = [
  { href: "/projects", label: "المشاريع", desc: "ما ننفّذه وما نخطط له" },
  { href: "/volunteer", label: "التطوع", desc: "شارك بوقتك وخبرتك" },
  { href: "/services", label: "الخدمات", desc: "اطلب ما تحتاجه" },
  { href: "/partners", label: "الشركاء", desc: "ابدأ شراكة معنا" },
  { href: "/impact", label: "الأثر", desc: "اطّلع على الموثّق منه" },
] as const;

/** الصور التجريبية المولّدة لا تمثل الجمعية؛ لا تُعرض إلا صورة حقيقية رفعتها الإدارة. */
const STOCK = ["/images/hero_team.png", "/images/about_mission.png", PLACEHOLDER_IMG];
export const realImg = (src?: string) => {
  const img = safeImg(src);
  return STOCK.includes(img) ? undefined : img;
};

const arabic = new Intl.NumberFormat("en-US");
export const arNum = (n: number) => arabic.format(n);

/** السنوات بلا فاصلة آلاف. */
export const arYear = (n: number) => String(n);

export const SOCIAL = [
  { href: "https://www.instagram.com/alhimni_org/", label: "إنستغرام", handle: "@alhimni_org" },
  { href: "https://x.com/Alhimni_org", label: "منصة إكس", handle: "@Alhimni_org" },
  { href: "https://www.linkedin.com/company/alhimni/", label: "لينكدإن", handle: "Alhimni" },
] as const;
