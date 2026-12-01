import type { Metadata } from "next";
import View from "@/components/pages/Board";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export const metadata: Metadata = {
  title: "فريق ألهمني",
  description: "القيادة التنفيذية ولجان مبادرة ألهمني.",
};

export default async function Page() {
  return <SnapshotProvider data={await loadPublic("board")}><View /></SnapshotProvider>;
}
