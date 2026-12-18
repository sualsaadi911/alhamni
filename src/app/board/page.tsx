import type { Metadata } from "next";
import View from "@/components/pages/Board";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export const metadata: Metadata = {
  alternates: { canonical: "/board" },
  title: "مجلس الإدارة",
  description: "أعضاء مجلس إدارة جمعية ألهمني ومناصبهم.",
};

export default async function Page() {
  return <SnapshotProvider data={await loadPublic("board")}><View /></SnapshotProvider>;
}
