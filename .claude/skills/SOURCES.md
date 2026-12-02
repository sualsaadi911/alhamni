# مصادر المهارات المثبّتة

ثُبّتت في 2026-12-01 نسخًا من commit محدد: ملفات Markdown ورخصها فقط، بلا سكربتات ولا hooks ولا خوادم MCP.
للتحديث: راجع الفرق في المستودع قبل نسخ commit أحدث.

| المهارة | المصدر | commit | الرخصة |
|---|---|---|---|
| emil-design-eng, review-animations, choreograph | github.com/emilkowalski/skills | cdc447ac47ad | MIT |
| make-interfaces-feel-better | github.com/jakubkrehel/make-interfaces-feel-better | 6d9f2f1df10e | MIT |
| web-design-guidelines | github.com/vercel-labs/agent-skills | 5a37a6329fba | قواعدها MIT من vercel-labs/web-interface-guidelines، والمستودع نفسه بلا رخصة معلنة |
| accessibility, core-web-vitals, performance | github.com/addyosmani/web-quality-skills | afa8da942115 | MIT |
| arabic-rtl | github.com/halimabobaker/arabic-rtl-skill | e8769bdfa6d2 | MIT |
| arabic-ui | github.com/JKc66/arabic-ui | b1b03548eb1e | MIT |

ملاحظة: arabic-ui يشير إلى scripts/pluralize.ts، ولم يُنسخ لأن الصفحة لا تحتاجه.

## دفعة تطوير الموقع العام (2026-12-01)

| المهارة | المصدر | commit | الرخصة | ما نُسخ |
|---|---|---|---|---|
| vercel-react-best-practices | github.com/vercel-labs/agent-skills | 5a37a6329fba | MIT (معلنة في SKILL.md) | SKILL.md وAGENTS.md وrules |
| webapp-testing | github.com/anthropics/skills | e4bb5d9 | Apache-2.0 | SKILL.md وLICENSE وscripts/with_server.py (قُرئ: يشغّل الأمر الممرَّر إليه فقط) |
| impeccable | github.com/pbakaus/impeccable | e133001 | Apache-2.0 | SKILL.md وملفات reference اللازمة. لم يُنسخ الملف التنفيذي ولا live ولا hooks: SKILL.md نفسه يحدد المسار البديل عند غيابه |
| frontend-design | github.com/anthropics/skills | مثبّتة على مستوى المستخدم | Apache-2.0 | طوبقت مع المصدر: النص نفسه، والفرق في نهايات الأسطر |
| ui-ux-pro-max | github.com/nextlevelbuilder/ui-ux-pro-max-skill | مثبّتة على مستوى المستخدم | MIT | إصدار أقدم من المصدر، لم يُكرّر داخل المشروع |

مهارات المشروع الخاصة (alhamni-*) مكتوبة هنا ولا تعدّل المصادر أعلاه. فُحصت ولم تُثبّت: react-view-transitions وcomposition-patterns (لا حاجة)، ومهارات ui-ux-pro-max الفرعية (تتكرر مع نظام التصميم).

## دفعة «المدّة» (2026-12-01)

| المهارة | المصدر | commit | الرخصة | ما نُسخ |
|---|---|---|---|---|
| animate, animation-performance, break-ui | github.com/emilkowalski/skills | cdc447a | MIT | ملفات Markdown والرخصة |

روجعت نسخ المصدر الحالية: impeccable (d0a9235، وSKILL.md مطابق للمثبّت)، anthropics/skills (e4bb5d9)، vercel-labs/agent-skills (5a37a63)، ui-ux-pro-max (8dcc92c).
فُحصت ولم تُثبّت: **taste-skill 2.5.1** (952435f) لأن SKILL.md يسجّل Stop hook يشغّل سكربتًا تلقائيًا. **gsap-skills** (aed9cfd) لأن المشهد نُفّذ دون GSAP.
مهارتان جديدتان للمشروع: alhamni-creative-direction وalhamni-madd.
