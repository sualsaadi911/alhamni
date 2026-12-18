import type { Metadata } from "next";
import { StructureView } from "@/components/pages/Org";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export const metadata: Metadata = {
  alternates: { canonical: "/structure" },
  title: "الهيكل التنظيمي واللجان",
  description: "أقسام جمعية ألهمني ولجانها والأسماء بحسب المسؤوليات.",
};

export default async function Page() {
  return <SnapshotProvider data={await loadPublic("board")}><StructureView /></SnapshotProvider>;
}
