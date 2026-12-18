import type { Metadata } from "next";
import View from "@/components/pages/News";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export const metadata: Metadata = {
  alternates: { canonical: "/news" },
  title: "الأخبار",
  description: "أخبار جمعية ألهمني وفعالياتها.",
};

export default async function Page() {
  return <SnapshotProvider data={await loadPublic("news")}><View /></SnapshotProvider>;
}
