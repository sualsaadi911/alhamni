"use client";
import { useAuth } from "@/lib/auth-context";
import { useCms } from "@/lib/cms-context";
import { hasPermission } from "@/lib/roles";
import OrgContentEditor from "@/components/OrgContentEditor";

/** يُحفظ داخل مفتاح settings، فتسري عليه صلاحية الكتابة نفسها: المحتوى والإعلام أو الدعم الفني. */
export default function OrgContentPage() {
  const { profile } = useAuth();
  const { settings, loaded, saveOrg } = useCms();
  if (!profile || !(hasPermission(profile, "canManageMedia") || hasPermission(profile, "canManageSystem")))
    return <p className="text-center text-gray-500 py-24 font-bold">ليس لديك صلاحية الوصول</p>;
  if (!loaded) return <p className="text-center text-gray-400 py-24">جاري التحميل...</p>;
  return <OrgContentEditor stored={settings.org} onSave={saveOrg} />;
}
