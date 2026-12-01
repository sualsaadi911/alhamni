---
name: alhamni-design-system
description: نظام تصميم الموقع العام لألهمني. استخدمها قبل إنشاء أو تعديل أي صفحة عامة أو مكوّن أو نمط في src/components/site أو src/components/pages أو src/components/home.
---

# نظام تصميم ألهمني

1. اقرأ `docs/design-system.md` كاملًا قبل أي تعديل بصري.
2. ابنِ من المكونات الموجودة أولًا. أضف مكونًا جديدًا فقط إذا تكرر النمط في صفحتين أو أكثر.
3. الأنماط المشتركة في `site.module.css`، والشريط والتذييل والمساعد في `chrome.module.css`. لا ألوان سداسية داخل المكونات.
4. صفحة جديدة = `app/<المسار>/page.tsx` خادمي فيه metadata فقط، وواجهة في `components/pages`، ورابط في `nav.ts`.
5. بيانات CMS عبر `useSite()` لا `useCms()` في الصفحات العامة.

## حدود التعديل
لا تمس: `app/dashboard` و`app/login` و`app/register` و`app/account` و`app/api` و`supabase/` وملفات `lib/*-context.tsx` و`lib/roles.ts` و`lib/validation.ts` و`lib/client.ts`. الأصناف العامة في `globals.css` تستخدمها لوحة التحكم فلا تُعدّل.
لا تُخترع أرقام أو شركاء أو شهادات، ولا يُستبدل الشعار، ولا 3D ولا WebGL.
