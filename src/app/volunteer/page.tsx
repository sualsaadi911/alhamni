import type { Metadata } from "next";
import View from "@/components/pages/Volunteer";

export const metadata: Metadata = {
  title: "التطوع",
  description: "أدوار التطوع مع مبادرة ألهمني ونموذج التسجيل.",
};

export default function Page() {
  return <View />;
}
