import type { Metadata } from "next";
import View from "@/components/pages/Policies";

export const metadata: Metadata = {
  title: "اللوائح والسياسات",
  description: "اللوائح والسياسات التي تعمل بها مبادرة ألهمني.",
};

export default function Page() {
  return <View />;
}
