---
name: alhamni-website-testing
description: اختبار موقع ألهمني العام آليًا: الصفحات والروابط و404 والنماذج والقوائم ولوحة المفاتيح وaxe والتجاوب والأداء. استخدمها بعد أي تغيير في الموقع العام وقبل أي نشر.
---

# اختبار الموقع
يكمل `webapp-testing` بسيناريوهات المشروع. **كل طلب كتابة إلى Supabase أو /api يُعترض، فلا تصل بيانات اختبار إلى القاعدة.** لا تُعطّل هذا الاعتراض.

يحتاج متصفح Playwright (أو `CHANNEL=chrome`)، ومجلدًا مؤقتًا خارج المشروع فيه: `npm i playwright axe-core`

```bash
# 1) الوضع الحقيقي
bash .claude/skills/alhamni-website-testing/scripts/serve.sh real
node .claude/skills/alhamni-website-testing/scripts/audit.mjs http://localhost:3100 <المجلد المؤقت>
# 2) الوضع الممتلئ على Supabase وهمي (يشمل صفحات الخدمات)
bash .claude/skills/alhamni-website-testing/scripts/serve.sh mock
MOCK=1 node .claude/skills/alhamni-website-testing/scripts/audit.mjs http://localhost:3100 <المجلد المؤقت>
# 3) أعد البناء الحقيقي بعد الانتهاء دائمًا
bash .claude/skills/alhamni-website-testing/scripts/serve.sh real
```

النجاح = السطر الأخير «لا مشكلات» في الوضعين، مع `npx tsc --noEmit` و`npm run lint` بلا أخطاء.
بناء mock يضمّن عنوان الخادم الوهمي، فلا يُنشر أبدًا.

ما لا يغطيه: الإرسال الفعلي إلى القاعدة، ورد المساعد الحقيقي، وSafari وFirefox.

عند عمل جلستين معًا: `PORT=3201 MOCK_PORT=3198` قبل serve.sh وaudit.mjs.
