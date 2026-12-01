import type { Metadata } from "next";
import View from "@/components/pages/Donate";

export const metadata: Metadata = {
  title: "التبرع",
  description: "سجّل رغبتك في دعم برامج مبادرة ألهمني.",
};

export default function Page() {
  return <View />;
}
