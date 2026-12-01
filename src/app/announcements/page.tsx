import type { Metadata } from "next";
import View from "@/components/pages/Announcements";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export const metadata: Metadata = {
  title: "الإعلانات",
  description: "إعلانات مبادرة ألهمني وتعاميمها.",
};

export default async function Page() {
  return <SnapshotProvider data={await loadPublic("announcements")}><View /></SnapshotProvider>;
}
