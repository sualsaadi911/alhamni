import type { Metadata } from "next";
import View from "@/components/pages/Governance";

export const metadata: Metadata = {
  title: "الحوكمة والشفافية",
  description: "معيار الشفافية واللوائح والقوائم المالية وشهادات الامتثال لمبادرة ألهمني.",
};

export default function Page() {
  return <View />;
}
