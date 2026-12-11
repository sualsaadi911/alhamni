import { NextRequest, NextResponse } from "next/server";
import { denied, escapeHtml, mailConfigured, requireStaff, sendMail } from "@/lib/server";
import { SITE_URL } from "@/lib/site-url";

export async function POST(req: NextRequest) {
  const auth = await requireStaff(req, "canAssignTasks");
  if (!auth) return denied();
  if (!mailConfigured()) return NextResponse.json({ skipped: true });
  try {
    const { type, taskId } = await req.json();
    const { data: row } = await auth.db.from("tasks").select("*").eq("id", taskId).single();
    if (!row) return NextResponse.json({ error: "المهمة غير موجودة" }, { status: 404 });
    const { data: user } = await auth.db.from("profiles").select("email").eq("id", row.assigned_to).single();
    if (!user) return NextResponse.json({ error: "المستلم غير موجود" }, { status: 404 });
    const label = type === "new" ? "إشعار بمهمة جديدة" : "تحديث في مهمة مسندة";
    await sendMail(user.email, label, `<div dir="rtl"><p>السلام عليكم،</p><p>${label}: <b>${escapeHtml(row.data.title)}</b></p>
<p>تاريخ التسليم: ${new Date(row.data.dueDate).toLocaleDateString("ar-SA")}</p>
<p><a href="${SITE_URL}/dashboard/tasks">فتح المهام</a></p></div>`);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "خطأ" }, { status: 500 });
  }
}
