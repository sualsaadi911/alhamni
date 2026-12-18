import type { Metadata } from "next";
import { JourneyView } from "@/components/pages/Org";

export const metadata: Metadata = {
  alternates: { canonical: "/journey" },
  title: "رحلتنا",
  description: "رحلة جمعية ألهمني من 2020 إلى 2025.",
};

export default function Page() {
  return <JourneyView />;
}
