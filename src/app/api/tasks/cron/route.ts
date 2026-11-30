import { NextRequest, NextResponse } from "next/server";
import { denied, escapeHtml, requireStaff, sendMail } from "@/lib/server";

// تذكير يدوي: المهام المتأخرة أو المستحقة خلال 48 ساعة
export async function POST(req: NextRequest) {
  const auth = await requireStaff(req, "canAssignTasks");
  if (!auth) return denied();
  try {
    const [{ data: rows, error }, { data: users }] = await Promise.all([
      auth.db.from("tasks").select("*"), auth.db.from("profiles").select("id,email"),
    ]);
    if (error) throw new Error(error.message);
    const emails = new Map((users ?? []).map(u => [u.id, u.email]));
    let sent = 0;
    for (const row of rows ?? []) {
      const hours = (new Date(row.data.dueDate).getTime() - Date.now()) / 36e5;
      const to = emails.get(row.assigned_to);
      if (row.data.status === "completed" || !to || !(hours <= 48)) continue;
      const subject = hours <= 0 ? "تنبيه: تأخرت المهمة عن موعدها"
        : `تذكير: أقل من ${hours <= 24 ? 24 : 48} ساعة على المهمة`;
      await sendMail(to, subject, `<div dir="rtl"><p>السلام عليكم،</p><p>${subject}: <b>${escapeHtml(row.data.title)}</b></p></div>`);
      sent++;
    }
    return NextResponse.json({ success: true, sent });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "خطأ" }, { status: 500 });
  }
}
