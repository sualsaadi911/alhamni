// اختبارات انحدار أمنية لموقع ألهمني. تعمل على نسخة مشغّلة (محلية أو معاينة)، ولا تكتب أي بيانات.
//
//   BASE_URL=http://localhost:3201 node security-audit/tests/security-regression.mjs
//
// الاختبارات المصادَق عليها اختيارية، وتُفعّل فقط إن ضُبطت متغيرات البيئة التالية (لا تُكتب كلمات مرور في هذا الملف):
//   SUPABASE_URL, SUPABASE_ANON_KEY
//   SEC_TEST_USERS_EMAIL  / SEC_TEST_USERS_PASSWORD    حساب يملك canManageUsers (مثل hr_manager)
//   SEC_TEST_MEMBER_EMAIL / SEC_TEST_MEMBER_PASSWORD   حساب member بلا صلاحيات
//   SEC_TEST_LEADER_EMAIL / SEC_TEST_LEADER_PASSWORD   حساب مدير تنفيذي **تجريبي** فقط
// كل طلب مصادَق هنا مصمَّم ليُرفض في التحقق قبل أي كتابة أو إرسال بريد.

const BASE = (process.env.BASE_URL ?? "http://localhost:3201").replace(/\/$/, "");
let pass = 0, fail = 0, skip = 0;
const ok = (name, cond, extra = "") => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`); };
const skipped = name => { skip++; console.log(`SKIP  ${name}`); };

const post = (path, body, token, method = "POST") => fetch(BASE + path, {
  method,
  headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  body: JSON.stringify(body),
});

async function login(prefix) {
  const { SUPABASE_URL: url, SUPABASE_ANON_KEY: anon } = process.env;
  const email = process.env[`SEC_TEST_${prefix}_EMAIL`], password = process.env[`SEC_TEST_${prefix}_PASSWORD`];
  if (!url || !anon || !email || !password) return null;
  const r = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  return r.ok ? (await r.json()).access_token : null;
}

// ── 0. المساعد «ملهم» أُلغي نهائيًا: لا مسار ولا صفحة ─────────────────────────────
const chatBody = { messages: [{ role: "user", content: "مرحبا" }], rules: [{ keyword: "مرحبا", response: "x" }] };
{
  const r = await post("/api/chat", chatBody);
  ok("POST /api/chat removed -> 404", r.status === 404, `got ${r.status}`);
  const d = await fetch(BASE + "/dashboard/chatbot", { redirect: "manual" });
  ok("/dashboard/chatbot removed -> 404", d.status === 404, `got ${d.status}`);
}

// ── 1. مسارات API ترفض الطلبات غير المصادَقة ──────────────────────────────────
for (const [path, method, body] of [
  ["/api/users", "POST", {}], ["/api/users", "PATCH", {}], ["/api/users", "DELETE", {}],
  ["/api/users/welcome", "POST", {}], ["/api/tasks/notify", "POST", {}], ["/api/tasks/cron", "POST", {}],
]) {
  const r = await post(path, body, null, method);
  ok(`${method} ${path} without session -> 403`, r.status === 403, `got ${r.status}`);
}
{
  const fd = new FormData(); fd.append("file", new Blob(["x"], { type: "image/png" }), "x.png");
  const r = await fetch(BASE + "/api/upload", { method: "POST", body: fd });
  ok("POST /api/upload without session -> 403", r.status === 403, `got ${r.status}`);
}
{
  const r = await post("/api/users", { uid: "00000000-0000-0000-0000-000000000000" }, "not-a-real-token", "PATCH");
  ok("PATCH /api/users with forged token -> 403", r.status === 403, `got ${r.status}`);
}

// ── 2. ترويسات الأمان ───────────────────────────────────────────────────────────
for (const page of ["/", "/login", "/dashboard"]) {
  const h = (await fetch(BASE + page, { redirect: "manual" })).headers;
  const csp = h.get("content-security-policy") ?? "";
  ok(`${page}: CSP frame-ancestors 'none'`, csp.includes("frame-ancestors 'none'"));
  ok(`${page}: CSP object-src 'none'`, csp.includes("object-src 'none'"));
  ok(`${page}: X-Frame-Options DENY`, h.get("x-frame-options") === "DENY");
  ok(`${page}: X-Content-Type-Options nosniff`, h.get("x-content-type-options") === "nosniff");
  ok(`${page}: Referrer-Policy set`, !!h.get("referrer-policy"));
  ok(`${page}: no X-Powered-By`, !h.get("x-powered-by"));
}

// ── 3. اختبارات مصادَقة (اختيارية) ───────────────────────────────────────────────
const member = await login("MEMBER");
if (member) {
  const u = await post("/api/users", { uid: "00000000-0000-0000-0000-000000000000", role: "executive_director" }, member, "PATCH");
  ok("member account cannot PATCH /api/users -> 403", u.status === 403, `got ${u.status}`);
} else skipped("member-account checks (SEC_TEST_MEMBER_* not set)");

const users = await login("USERS");
if (users) {
  const a = await post("/api/users", { uid: "../../etc", name: "x" }, users, "PATCH");
  ok("/api/users PATCH rejects non-UUID uid -> 400", a.status === 400, `got ${a.status}`);
  const b = await post("/api/users", { uid: "00000000-0000-0000-0000-000000000000", customPermissions: "canManageUsers" }, users, "PATCH");
  ok("/api/users PATCH rejects non-array customPermissions -> 400", b.status === 400, `got ${b.status}`);
  const c = await post("/api/users", { uid: "00000000-0000-0000-0000-000000000000", email: "not-an-email" }, users, "PATCH");
  ok("/api/users PATCH rejects invalid email -> 400", c.status === 400, `got ${c.status}`);
  const d = await post("/api/users", { name: "x", email: "a@b.co", password: "12345678", role: "hr_manager", customPermissions: ["isAdmin"] }, users);
  ok("/api/users POST rejects unknown permission key -> 400", d.status === 400, `got ${d.status}`);
  const e = await post("/api/users", { uid: "not-a-uuid" }, users, "DELETE");
  ok("/api/users DELETE rejects non-UUID uid -> 400", e.status === 400, `got ${e.status}`);
  const w = await post("/api/users/welcome", { name: "x", email: `nobody-${Date.now()}@example.invalid`, password: "x", role: "x" }, users);
  ok("/api/users/welcome refuses addresses with no account -> 404", w.status === 404, `got ${w.status}`);
  // حماية حسابات القيادة: مدير المستخدمين لا يعطّل حساب المدير التنفيذي.
  // استخدم حسابًا تجريبيًا فقط: لو فشلت الحماية فالأثر الوحيد تعطيل هذا الحساب التجريبي.
  const leader = await login("LEADER");
  if (leader) {
    const me = await (await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: `Bearer ${leader}` } })).json();
    const p = await post("/api/users", { uid: me.id, status: "inactive" }, users, "PATCH");
    ok("user manager cannot deactivate the executive director -> 403", p.status === 403, `got ${p.status}`);
  } else skipped("leadership protection (SEC_TEST_LEADER_* not set)");
} else skipped("user-management checks (SEC_TEST_USERS_* not set)");

console.log(`\n${pass} passed, ${fail} failed, ${skip} skipped`);
process.exit(fail ? 1 : 0);
