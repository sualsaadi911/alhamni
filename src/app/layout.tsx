import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./transitions.css";
import { AuthProvider } from "@/lib/auth-context";
import { TasksProvider } from "@/lib/tasks-context";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CmsProvider } from "@/lib/cms-context";
import { GovernanceProvider } from "@/lib/governance-context";
import { ReportsProvider } from "@/lib/reports-context";
import { VolunteerApplicationsProvider } from "@/lib/volunteer-applications-context";
import { ServicesProvider } from "@/lib/services-context";
import { SnapshotProvider } from "@/components/site/data";
import ErrorToast from "@/components/ErrorToast";
import { loadPublic } from "@/lib/public-cms";
import { resolveOrg } from "@/components/site/org-content";
import { SITE_URL } from "@/lib/site-url";
import { SOCIAL } from "@/components/site/content";

/** الوصف من النبذة المختصرة كما عدّلها مدير المحتوى، وإلا النص الرسمي. */
export async function generateMetadata(): Promise<Metadata> {
  const { identity } = resolveOrg((await loadPublic("settings"))?.settings?.org);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: "جمعية ألهمني لتنمية القدرات الشبابية", template: "%s | جمعية ألهمني" },
    description: identity.brief,
    openGraph: { type: "website", locale: "ar_SA", siteName: "جمعية ألهمني" },
    twitter: { card: "summary_large_image", site: "@Alhimni_org" },
  };
}

/** بيانات الجمعية لمحركات البحث (بطاقة المنظمة في نتائج قوقل). */
const orgLd = ({ name, brief }: { name: string; brief: string }) => [{
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "جمعية ألهمني",
  alternateName: ["ألهمني", "Alhimni"],
  url: SITE_URL,
}, {
  "@context": "https://schema.org",
  "@type": "NGO",
  name,
  alternateName: ["جمعية ألهمني", "ألهمني", "Alhimni"],
  url: SITE_URL,
  logo: `${SITE_URL}/icon1.png`,
  description: brief,
  foundingDate: "2025-11-04",
  areaServed: "SA",
  sameAs: SOCIAL.map(s => s.href),
}];

export const viewport: Viewport = { themeColor: "#091F5B" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const snapshot = await loadPublic("settings");
  const { identity } = resolveOrg(snapshot?.settings?.org);
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth">
      <head>
        <link rel="preload" href="/fonts/noto-kufi-arabic-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd(identity)).replace(/</g, "\\u003c") }} />
        <AuthProvider>
          <CmsProvider>
            <TasksProvider>
              <GovernanceProvider>
                <ReportsProvider>
                  <VolunteerApplicationsProvider>
                    <ServicesProvider>
                      <SnapshotProvider data={snapshot}>
                        <Navbar />
                        <main id="content" tabIndex={-1} className="min-h-screen focus:outline-none">{children}</main>
                        <Footer />
                        <ErrorToast />
                      </SnapshotProvider>
                    </ServicesProvider>
                  </VolunteerApplicationsProvider>
                </ReportsProvider>
              </GovernanceProvider>
            </TasksProvider>
          </CmsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
