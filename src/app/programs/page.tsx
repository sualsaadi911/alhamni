import type { Metadata } from "next";
import { ProgramsView } from "@/components/pages/Org";

export const metadata: Metadata = {
  title: "برامجنا",
  description: "منظومة برامج ألهمني: دَأْب وبصيرة ومجتمع رام الشبابي.",
};

export default function Page() {
  return <ProgramsView />;
}
