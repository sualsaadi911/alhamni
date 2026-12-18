import type { Metadata } from "next";
import { AchievementsView } from "@/components/pages/Org";

export const metadata: Metadata = {
  alternates: { canonical: "/achievements" },
  title: "أثرنا وإنجازاتنا",
  description: "أكثر من 44,000 طالب استفادوا من دليل سنة الامتياز، ومحطات جمعية ألهمني.",
};

export default function Page() {
  return <AchievementsView />;
}
