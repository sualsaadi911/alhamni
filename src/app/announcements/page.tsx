import type { Metadata } from "next";
import View from "@/components/pages/Announcements";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export const metadata: Metadata = {
  alternates: { canonical: "/announcements" },
  title: "الإعلانات",
  description: "إعلانات جمعية ألهمني وتعاميمها.",
};

export default async function Page() {
  return <SnapshotProvider data={await loadPublic("announcements")}><View /></SnapshotProvider>;
}
