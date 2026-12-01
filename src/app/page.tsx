import HomeView from "@/components/home/HomeView";
import { SnapshotProvider } from "@/components/site/data";
import { loadPublic } from "@/lib/public-cms";

export default async function HomePage() {
  return <SnapshotProvider data={await loadPublic("news", "projects")}><HomeView /></SnapshotProvider>;
}
