import type { Metadata } from "next";
import View from "@/components/pages/Reports";

export const metadata: Metadata = {
  title: "التقارير السنوية",
  description: "التقارير السنوية لمبادرة ألهمني ومؤشرات الأداء المعتمدة.",
};

export default function Page() {
  return <View />;
}
