-- تقوية أمنية (تدقيق 2026-12-11). يُشغّل في Supabase > SQL Editor بعد schema.sql و002.
-- آمن للتكرار. الجزء ٣ يحذف بيانات نهائيًا: اقرأ التنبيه قبله.

-- ── ٠. معاينة قبل التشغيل (اختياري: شغّل هذه وحدها أولًا) ─────────────────────────
-- select email, name, role, status from public.profiles where name like 'تجريبي%';
-- select count(*) from public.chatbot_conversations;
-- select key from public.cms_data where key in ('botRules', 'botSettings');

begin;

-- ── ١. تعطيل الحسابات التجريبية ─────────────────────────────────────────────
-- حسابات «تجريبي · ...» لكل أدوار الموظفين كانت فعّالة على قاعدة الإنتاج.
-- الحساب المعطّل لا يصل لأي بيانات (is_staff وhas_perm تشترطان status = 'active').
-- للتراجع: update public.profiles set status = 'active' where name like 'تجريبي%';
update public.profiles set status = 'inactive' where name like 'تجريبي%';

-- ── ٢. حصر أنواع الملفات في حاوية الصور العامة ───────────────────────────────
-- أي موظف يستطيع الرفع إليها مباشرة من المتصفح، لا عبر /api/upload فقط.
-- نحصرها في الصور وملفات PDF حتى لا تُرفع صفحات HTML أو SVG تُخدم من نطاق Supabase.
update storage.buckets
  set allowed_mime_types = array['image/png','image/jpeg','image/webp','image/gif','application/pdf'],
      file_size_limit = 20971520 -- 20MB، وهو حد ملفات PDF في الواجهة
  where id = 'images';

-- ── ٣. إلغاء المساعد «ملهم» نهائيًا ──────────────────────────────────────────
-- تنبيه: يحذف سجل المحادثات (رسائل زوار) وإعدادات البوت نهائيًا.
-- إن أردت نسخة، صدّر الجدول أولًا من Table Editor > chatbot_conversations > Export.
delete from public.cms_data where key in ('botRules', 'botSettings');
drop table if exists public.chatbot_conversations;

commit;

-- ── تحقق بعد التشغيل ─────────────────────────────────────────────────────────
-- select name, status from public.profiles where name like 'تجريبي%';            -- كلها inactive
-- select id, public, allowed_mime_types, file_size_limit from storage.buckets;
-- ولا يجب أن تظهر سياسات رفع قديمة مفتوحة للجميع:
-- select policyname, cmd, roles, with_check from pg_policies where schemaname = 'storage' and tablename = 'objects';
