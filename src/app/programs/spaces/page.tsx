import type { Metadata } from "next";
import { SpacesView } from "@/components/pages/Org";

export const metadata: Metadata = {
  title: "مساحات ألهمني",
  description: "مساحات ألهمني: لقاءات حوارية ومعرفية عبر منصة X، وصور من المساحات السابقة.",
};

export default function Page() {
  return <SpacesView />;
}
