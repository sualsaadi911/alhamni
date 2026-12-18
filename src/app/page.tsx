import type { Metadata } from "next";
import HomeView from "@/components/home/HomeView";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  return <SnapshotProvider data={await loadPublic("news", "projects")}><HomeView /></SnapshotProvider>;
}
