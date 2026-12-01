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
import ChatBot from "@/components/ChatBot";
import { loadPublic } from "@/lib/public-cms";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "جمعية ألهمني", template: "%s | جمعية ألهمني" },
  description: "جمعية غير ربحية تسعى إلى إلهام المجتمع وتمكينه",
  icons: { icon: "/logo.png" },
  openGraph: { type: "website", locale: "ar_SA", siteName: "جمعية ألهمني", images: ["/logo-wide-blue.png"] },
};

export const viewport: Viewport = { themeColor: "#1A2E5B" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const snapshot = await loadPublic("settings");
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth">
      <head>
        <link rel="preload" href="/fonts/alexandria-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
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
                        <ChatBot />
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
