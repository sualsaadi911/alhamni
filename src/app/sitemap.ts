import type { MetadataRoute } from "next";
import { GROUPS, NAV } from "@/components/site/nav";
import { newsArticles } from "@/lib/data/news";
import { projects } from "@/lib/data/projects";
import { activeServiceIds, loadPublic } from "@/lib/public-cms";
import { SITE_URL } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [data, services] = await Promise.all([loadPublic("news", "projects"), activeServiceIds()]);
  const paths = [
    ...NAV.flatMap(i => "links" in i ? [] : [i.href]),
    ...GROUPS.flatMap(g => g.links.map(l => l.href)),
    "/donate", "/governance/report", "/policies/privacy", "/policies/conflict-of-interest",
    ...(data?.projects ?? projects).map(p => `/projects/${p.id}`),
    ...(data?.news ?? newsArticles).map(n => `/news/${n.id}`),
    ...services.map(id => `/services/${id}`),
  ];
  return paths.map(p => ({ url: SITE_URL + (p === "/" ? "" : p) }));
}
