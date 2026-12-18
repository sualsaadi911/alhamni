import type { Metadata } from "next";
import View from "@/components/pages/Volunteer";

export const metadata: Metadata = {
  alternates: { canonical: "/volunteer" },
  title: "التطوع",
  description: "أدوار التطوع مع جمعية ألهمني ونموذج التسجيل.",
};

export default function Page() {
  return <View />;
}
