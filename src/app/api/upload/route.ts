import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/server";

const TYPES: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif",
};
const fail = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });

export async function POST(req: NextRequest) {
  const auth = await requireStaff(req);
  if (!auth) return fail("غير مصرح", 403);
  try {
    const file = (await req.formData()).get("file");
    if (!file || typeof file === "string") return fail("لم يتم العثور على ملف", 400);
    const ext = TYPES[file.type];
    if (!ext) return fail("المسموح: PNG, JPG, WEBP, GIF", 400);
    if (file.size > 4 * 1024 * 1024) return fail("الحد الأقصى للصورة ٤ ميجابايت", 400);
    const filename = `${crypto.randomUUID()}.${ext}`;
    const bucket = auth.db.storage.from("images");
    const { error } = await bucket.upload(filename, Buffer.from(await file.arrayBuffer()), { contentType: file.type });
    if (error) return fail(error.message, 500);
    return NextResponse.json({ success: true, url: bucket.getPublicUrl(filename).data.publicUrl });
  } catch (e) {
    console.error("Upload error:", e);
    return fail("حدث خطأ أثناء رفع الملف", 500);
  }
}
