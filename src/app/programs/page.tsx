import type { Metadata } from "next";
import { ProgramsView } from "@/components/pages/Org";

export const metadata: Metadata = {
  alternates: { canonical: "/programs" },
  title: "برامجنا",
  description: "منظومة برامج ألهمني: دَأْب وبصيرة ورام ومساحات ألهمني، ودورات ومبادرات مساندة.",
};

export default function Page() {
  return <ProgramsView />;
}
