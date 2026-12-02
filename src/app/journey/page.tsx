import type { Metadata } from "next";
import { JourneyView } from "@/components/pages/Org";

export const metadata: Metadata = {
  title: "رحلتنا",
  description: "رحلة جمعية ألهمني من ٢٠٢٠ إلى ٢٠٢٥.",
};

export default function Page() {
  return <JourneyView />;
}
