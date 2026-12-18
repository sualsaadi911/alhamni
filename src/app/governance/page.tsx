import type { Metadata } from "next";
import View from "@/components/pages/Governance";

export const metadata: Metadata = {
  alternates: { canonical: "/governance" },
  title: "الحوكمة والشفافية",
  description: "معيار الشفافية واللوائح والقوائم المالية وشهادات الامتثال لجمعية ألهمني.",
};

export default function Page() {
  return <View />;
}
