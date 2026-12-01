import { newsArticles, type NewsArticle } from "./data/news";
import { projects, type Project } from "./data/projects";
import type { Announcement, BoardMember, SiteSettings } from "./cms-context";

/** قراءة عامة للخادم بمفتاح anon نفسه الذي يستخدمه المتصفح. قراءة فقط، وعند الفشل ترجع null فتتولى الواجهة التحميل. */
export interface PublicData {
  settings?: SiteSettings;
  news?: NewsArticle[];
  projects?: Project[];
  announcements?: Announcement[];
  board?: BoardMember[];
}

async function read(path: string): Promise<{ status: number; rows: Record<string, unknown>[] } | null> {
  try {
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    return { status: res.status, rows: res.ok ? await res.json() : [] };
  } catch {
    return null;
  }
}

/** null = تعذّر الاتصال، وغياب المفتاح = لم يُحفظ بعد فتُستخدم القيم الافتراضية. */
export async function loadPublic(...keys: (keyof PublicData)[]): Promise<PublicData | null> {
  const res = await read(`cms_data?select=key,value&key=in.(${keys.join(",")})`);
  if (res?.status !== 200) return null;
  return Object.fromEntries(res.rows.map(r => [r.key, r.value]));
}

interface Found<T> { item?: T; data: PublicData; missing: boolean }

export async function findNews(id: string): Promise<Found<NewsArticle>> {
  const data = await loadPublic("news");
  const item = (data?.news ?? newsArticles).find(x => x.id === id);
  return { item, data: data ?? {}, missing: !!data && !item };
}

export async function findProject(id: string): Promise<Found<Project>> {
  const data = await loadPublic("projects");
  const item = (data?.projects ?? projects).find(x => x.id === id);
  return { item, data: data ?? {}, missing: !!data && !item };
}

export async function findService(id: string): Promise<{ title?: string; description?: string; missing: boolean }> {
  const res = await read(`services?select=title,description&id=eq.${encodeURIComponent(id)}`);
  const row = res?.rows[0] as { title: string; description: string } | undefined;
  return { title: row?.title, description: row?.description, missing: !!res && !row && [200, 400].includes(res.status) };
}

export async function activeServiceIds(): Promise<string[]> {
  const res = await read("services?select=id&is_active=eq.true");
  return (res?.rows ?? []).map(r => String(r.id));
}
