import type { Metadata } from "next";
import View from "@/components/pages/Projects";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export const metadata: Metadata = {
  title: "المشاريع",
  description: "مشاريع مبادرة ألهمني الحالية والمستقبلية.",
};

export default async function Page() {
  return <SnapshotProvider data={await loadPublic("projects")}><View /></SnapshotProvider>;
}
