/**
 * فحص الموقع العام: node audit.mjs <baseURL> <مجلد فيه node_modules لـ playwright وaxe-core>
 * الأمان: كل طلب كتابة إلى Supabase أو /api يُعترض ولا يصل إلى الخادم أبدًا.
 */
import { createRequire } from "node:module";
import path from "node:path";
import { OFFICIAL, SERVICES } from "./fixtures.mjs";

/** MOCK=1 حين يعمل الموقع على mock-supabase.mjs: عندها تُختبر صفحات الخدمات أيضًا */
const MOCK = process.env.MOCK === "1";
/** PERF=0 يتخطى قياس الأداء حين يكون الجهاز مشغولًا بأعمال أخرى */
const PERF = process.env.PERF !== "0";
const base = process.argv[2] ?? "http://localhost:3100";
const req = createRequire(path.resolve(process.argv[3] ?? ".", "x.js"));
const { chromium } = req("playwright");
const AXE = req.resolve("axe-core/axe.min.js");

const PAGES = ["/", "/about", "/journey", "/programs", "/programs/daab", "/programs/baseerah", "/programs/raam", "/achievements", "/structure", "/projects", "/news", "/announcements", "/volunteer", "/partners", "/services", "/impact", "/reports",
  "/governance", "/governance#transparency", "/governance#documents", "/governance#financial", "/governance#compliance", "/governance/report", "/board", "/policies",
  "/policies/privacy", "/policies/conflict-of-interest", "/contact", "/donate",
  "/projects/youth-leadership", "/projects/family-support", "/projects/community-archive", "/projects/environment-awareness",
  "/news/youth-leadership-3rd", "/news/training-center-partnership", "/news/ramadan-meals-campaign", "/news/200th-member", "/news/community-planning-workshop", "/news/new-website-launch"];
const WIDTHS = [320, 375, 390, 430, 768, 820, 1024, 1100, 1366, 1440, 1920];

const problems = [];
const bad = (...a) => { problems.push(a.join(" ")); console.log("✗", ...a); };
const section = t => console.log(`\n── ${t}`);

const browser = await chromium.launch({ channel: "chrome" });
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPj/HwADBwIAMCbHYQAAAABJRU5ErkJggg==", "base64");
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "*" };

async function context(opts = {}) {
  const { full, write = 201, ...rest } = opts;
  const c = await browser.newContext({ viewport: { width: 1366, height: 800 }, reducedMotion: "reduce", ...rest });
  c.writes = [];
  await c.route(u => u.hostname.includes("supabase") || u.port === "3199" || u.pathname.startsWith("/api/"), r => {
    const q = r.request(), m = q.method(), url = q.url();
    if (url.includes("/api/chat")) return r.fulfill({ json: { message: "رد تجريبي، زر صفحة التطوع 👉 /volunteer" } });
    if (m === "OPTIONS") return r.fulfill({ status: 200, headers: CORS });
    if (m !== "GET" && m !== "HEAD") { c.writes.push({ url, body: q.postDataJSON?.() }); return r.fulfill({ status: write, headers: CORS, json: write >= 400 ? { message: "x", code: write === 429 ? "PT429" : "500" } : [] }); }
    if (full && url.includes("/cms_data")) return r.fulfill({ headers: CORS, json: url.includes("eq.settings") ? { value: { official: OFFICIAL } } : null });
    if (full && url.includes("/services")) return r.fulfill({ headers: CORS, json: SERVICES });
    return r.continue();
  });
  await c.route(/files\.test/, r => r.request().url().endsWith(".pdf")
    ? r.fulfill({ status: 200, headers: { ...CORS, "content-length": "2310000" }, contentType: "application/pdf", body: "%PDF-1.4" })
    : r.fulfill({ contentType: "image/png", body: PNG }));
  return c;
}

async function open(c, url, log) {
  const p = await c.newPage();
  if (log) {
    p.on("console", m => { if (["error", "warning"].includes(m.type()) && !/preload/.test(m.text()) && (MOCK || !/status of 404/.test(m.text()))) bad("console", url, m.text().slice(0, 160)); });
    p.on("pageerror", e => bad("pageerror", url, e.message.slice(0, 160)));
    p.on("response", r => { if (r.status() >= 400 && r.url().startsWith(base) && !r.url().includes("_rsc")) bad("http", r.status(), r.url()); });
    p.on("requestfailed", r => { if (!/ERR_ABORTED/.test(r.failure()?.errorText ?? "")) bad("failed", r.url().slice(0, 120)); });
  }
  await p.goto(base + url, { waitUntil: "load" });
  await p.waitForTimeout(450);
  return p;
}

section("الصفحات: الحالة والعنوان والدلالات وaxe وConsole");
const links = new Set();
for (const mode of ["افتراضي", "ممتلئ"]) {
  const c = await context({ full: mode === "ممتلئ" });
  for (const url of [...PAGES, ...(MOCK ? ["/services/svc-0"] : [])]) {
    const p = await open(c, url, true);
    const info = await p.evaluate(() => ({
      title: document.title, h1: document.querySelectorAll("h1").length, main: document.querySelectorAll("main").length,
      noAlt: document.querySelectorAll("img:not([alt])").length, dir: document.documentElement.dir, lang: document.documentElement.lang,
      levels: [...document.querySelectorAll("h1,h2,h3,h4")].filter(e => e.checkVisibility()).map(e => +e.tagName[1]),
      broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src),
      dead: [...document.querySelectorAll("a")].filter(a => !a.getAttribute("href") || a.getAttribute("href") === "#").length,
      font: document.fonts.check("16px Alexandria", "ألهمني"),
      links: [...document.querySelectorAll("a[href]")].map(a => new URL(a.getAttribute("href"), location.href).href), // يشمل روابط SVG
    }));
    if (info.h1 !== 1 || info.main !== 1 || info.noAlt || info.dir !== "rtl" || info.lang !== "ar" || !info.font) bad("semantics", url, JSON.stringify({ ...info, links: 0 }));
    if (url !== "/" && !info.title.includes(" | ")) bad("title", url, info.title);
    info.levels.forEach((l, i) => { if (i && l - info.levels[i - 1] > 1) bad("heading-skip", url, info.levels.join("")); });
    if (info.broken.length) bad("img", url, info.broken.join());
    if (info.dead) bad("dead-link", url, info.dead);
    info.links.forEach(l => links.add(l));
    await p.addScriptTag({ path: AXE });
    const axe = await p.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }));
    if (axe.passes.length < 15) bad("axe-run", url);
    for (const v of axe.violations) bad("axe", mode, url, v.id, v.nodes.length, v.nodes[0].target.join(" ").slice(0, 110), v.nodes[0].any[0]?.message?.slice(0, 120) ?? "");
    await p.close();
  }
  await c.close();
}

section("الروابط الداخلية");
{
  const c = await context();
  const internal = [...new Set([...links].filter(l => l.startsWith(base)).map(l => l.split("#")[0]))];
  for (const l of internal) {
    const r = await c.request.get(l);
    if (r.status() !== 200 && (MOCK || !l.includes('/services/svc-'))) bad("link", r.status(), l);
  }
  for (const l of [...links].filter(x => x.startsWith(base) && x.includes("#") && !/governance#/.test(x))) {
    const p = await c.newPage(); await p.goto(l);
    if (!await p.locator(`[id="${l.split("#")[1]}"]`).count()) bad("anchor", l);
    await p.close();
  }
  for (const u of ["/nope", "/projects/none", "/news/none", "/services/none", "/policies/none", "/programs/none"]) {
    const r = await c.request.get(base + u);
    const text = await r.text();
    if (r.status() !== 404 || !text.includes("الصفحة غير موجودة")) bad("404", u, r.status());
  }
  for (const u of ["/sitemap.xml", "/robots.txt"]) if ((await c.request.get(base + u)).status() !== 200) bad("seo", u);
  console.log("روابط داخلية:", internal.length, "خارجية:", [...links].filter(l => /^https/.test(l) && !/example\.org|files\.test/.test(l)).join(" "));
  await c.close();
}

section("التجاوب: كل الصفحات × كل المقاسات");
for (const full of [false, true]) {
  const c = await context({ full });
  const p = await c.newPage();
  for (const url of [...PAGES, "/nope", ...(MOCK ? ["/services/svc-0"] : [])]) {
    await p.setViewportSize({ width: 1366, height: 800 });
    await p.goto("about:blank"); await p.goto(base + url, { waitUntil: "load" });
    await p.waitForTimeout(300);
    for (const w of WIDTHS) {
      await p.setViewportSize({ width: w, height: w < 700 ? 844 : 900 });
      const r = await p.evaluate(() => {
        const W = document.documentElement.clientWidth, out = [];
        const scroller = e => { for (let x = e.parentElement; x; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o === "auto" || o === "scroll" || o === "clip" || o === "hidden") return true; } };
        for (const e of document.querySelectorAll("main *, header *, footer *")) {
          if (!e.checkVisibility({ visibilityProperty: true }) || e.closest("svg") || getComputedStyle(e).position === "absolute" && e.offsetWidth <= 1) continue;
          const b = e.getBoundingClientRect();
          if (b.width && (b.left < -1 || b.right > W + 1) && !scroller(e)) out.push("خارج:" + e.tagName + "." + String(e.className).slice(0, 40));
          if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 1 && /^(H1|H2|H3|P|A|BUTTON|DD|DT|LI|SPAN|STRONG|LABEL)$/.test(e.tagName) && getComputedStyle(e).display !== "inline" && !["auto", "scroll"].includes(getComputedStyle(e).overflowX)) out.push("نص:" + e.tagName + " " + e.textContent.slice(0, 25));
        }
        const small = [...document.querySelectorAll("main button, main input:not([type=radio]):not([tabindex='-1']), main select, body > div > header a, body > div > header button")].filter(e => e.checkVisibility({ visibilityProperty: true }) && e.offsetWidth > 1 && e.getBoundingClientRect().height < 40).length;
        return { over: document.documentElement.scrollWidth - W, out: [...new Set(out)].slice(0, 3), small };
      });
      if (r.over > 0 || r.out.length || r.small) bad("responsive", full ? "ممتلئ" : "", url, w, JSON.stringify(r));
    }
  }
  await c.close();
}

section("القوائم ولوحة المفاتيح");
{
  const c = await context();
  let p = await open(c, "/about", true);
  await p.keyboard.press("Tab");
  if (await p.evaluate(() => document.activeElement.getAttribute("href")) !== "#content") bad("skip-link");
  for (const g of ["من نحن", "برامجنا", "أنشطتنا", "شاركنا", "الشفافية"]) {
    const btn = p.locator("header nav button", { hasText: g });
    await btn.click(); await p.waitForTimeout(250);
    const id = await btn.getAttribute("aria-controls");
    if (!await p.locator(`#${id}`).isVisible()) bad("dropdown", g);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(250);
    if (await p.locator(`#${id}`).isVisible()) bad("dropdown-esc", g);
    if (!await btn.evaluate(e => e === document.activeElement)) bad("dropdown-focus", g);
  }
  await p.locator("header nav button", { hasText: "الشفافية" }).click();
  await p.locator("#menu-transparency a[href='/reports']").click();
  await p.waitForURL("**/reports");
  if (await p.evaluate(() => scrollY) > 0) bad("nav-scroll");
  await p.close();

  p = await open(c, "/", true);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.getByRole("button", { name: "فتح القائمة" }).click();
  const d = p.locator("dialog[open]");
  if (!await d.isVisible()) bad("mobile-menu");
  for (let i = 0; i < 30; i++) await p.keyboard.press("Tab");
  if (!await p.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest("dialog"))) bad("mobile-trap");
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  if (await d.count()) bad("mobile-esc");
  if (await p.evaluate(() => document.documentElement.style.overflow)) bad("mobile-lock");
  await p.getByRole("button", { name: "فتح القائمة" }).click();
  await p.locator("dialog a[href='/volunteer']").click();
  await p.waitForURL("**/volunteer");
  if (await p.locator("dialog[open]").count()) bad("mobile-close-nav");
  await p.close();

  p = await open(c, "/governance", true);
  await p.getByRole("tab", { name: "القوائم المالية" }).click();
  if (!p.url().endsWith("#financial")) bad("tab-hash");
  await p.keyboard.press("ArrowLeft");
  if (!p.url().endsWith("#compliance")) bad("tab-arrow", p.url());
  await p.goBack(); await p.waitForTimeout(200);
  if (await p.getByRole("tab", { name: "القوائم المالية" }).getAttribute("aria-selected") !== "true") bad("tab-back");
  await p.close();

  for (const [u, chip] of [["/projects", "بيئة"], ["/news", "فعاليات"], ["/announcements", "أخبار"]]) {
    p = await open(c, u, true);
    const n = await p.locator("main li:has(h3), main article").count();
    await p.getByRole("button", { name: chip, exact: true }).click();
    if (await p.locator("main li:has(h3), main article").count() >= n) bad("filter", u);
    await p.close();
  }
  p = await open(c, "/donate", true);
  const det = p.locator("details");
  await det.nth(1).locator("summary").click(); await p.waitForTimeout(400);
  if (!await det.nth(1).locator("p").isVisible() || await det.nth(0).getAttribute("open") !== null) bad("accordion");
  await p.close();

  p = await open(c, "/news/youth-leadership-3rd", true);
  await p.evaluate(() => { Object.defineProperty(navigator, "share", { value: undefined }); Object.defineProperty(navigator, "clipboard", { value: { writeText: async t => { window.copied = t; } } }); });
  await p.getByRole("button", { name: "مشاركة" }).click(); await p.waitForTimeout(100);
  if (!(await p.evaluate(() => window.copied))?.includes("/news/")) bad("share");
  await p.close();

  p = await open(c, "/about", true);
  // المساعد أُزيل من الموقع العام في التصميم الجديد؛ يُختبر فقط إن وُجد
  const ask = p.getByRole("button", { name: "اسأل ملهم" });
  if (await ask.count()) {
    await ask.click();
    await p.locator("[role=dialog] textarea").fill("كيف أتطوع؟"); await p.keyboard.press("Enter");
    await p.locator("[role=log] a[href='/volunteer']").waitFor({ timeout: 4000 }).catch(() => bad("chat-reply"));
    await p.keyboard.press("Escape");
    if (await p.locator("[role=dialog][aria-label='المساعد ملهم']").isVisible()) bad("chat-esc");
  }
  await p.close();
  await c.close();
}

section("أبواب الرئيسية وأعوام الرحلة");
{
  const c = await context();
  const p = await open(c, "/", true);
  const doors = p.locator('nav[aria-label="أبواب المشاركة"] a');
  if (await doors.count() !== 5) bad("doors");
  for (let i = 0; i < 5; i++) {
    // التصميم المعتمد (3201): الباب النشط يأخذ data-on فيتغير لونه وحدّه
    const d = doors.nth(i);
    const on = () => d.evaluate(e => e.hasAttribute("data-on") && getComputedStyle(e).borderTopColor);
    const rest = await d.evaluate(e => getComputedStyle(e).borderTopColor);
    await d.hover(); await p.waitForTimeout(250);
    const h = await on(); if (!h || h === rest) bad("door-hover", i);
    await p.mouse.move(700, 5);
    await d.focus(); await p.waitForTimeout(250);
    if (!await on()) bad("door-focus", i);
    await d.evaluate(e => e.blur());
  }
  const t = p.getByRole("tab");
  const n = await t.count();
  for (let i = 0; i < n; i++) {
    await t.nth(i).click(); await p.waitForTimeout(60);
    if (await t.nth(i).getAttribute("aria-selected") !== "true" || (await p.locator("#year-panel h3").innerText()).trim() === "") bad("year", i);
  }
  await t.nth(0).focus(); await p.keyboard.press("End");
  if (await t.nth(n - 1).getAttribute("aria-selected") !== "true") bad("year-keys");
  await p.keyboard.press("ArrowRight");
  if (await t.nth(n - 2).getAttribute("aria-selected") !== "true") bad("year-arrow");
  await doors.nth(1).click(); await p.waitForURL("**/volunteer");
  await c.close();
}

section("النماذج: رسائل الخطأ والإرسال والفشل (الكتابة معترضة)");
const GOOD = { name: "اختبار آلي", phone: "٠٥٠٠٠٠٠٠٠٠", email: "test@example.com", subject: "موضوع تجريبي", message: "رسالة اختبار كافية الطول", details: "تفاصيل اختبار كافية", title: "عنوان بلاغ", description: "تفاصيل بلاغ كافية الطول" };
const fill = async p => { for (const [k, v] of Object.entries(GOOD)) { const f = p.locator(`main form [name=${k}]`); if (await f.count()) await f.fill(v); } };
const FORMS = [
  ["/contact", "إرسال الرسالة", "أُرسلت رسالتك", "submissions"], ["/volunteer", "إرسال طلب التطوع", "سُجّل طلبك", "submissions"],
  ["/donate", "تسجيل الرغبة في التبرع", "سُجّلت رغبتك", "submissions"], ["/governance/report", "إرسال البلاغ", "استُلم بلاغك", "reports"], ["/services/svc-0", "إرسال الطلب", "أُرسل طلبك", "service_requests"],
];
for (const [url, btn, done, table] of FORMS.filter(f => MOCK || !f[0].startsWith("/services"))) for (const write of [201, 500, 429]) {
  const c = await context({ full: url.startsWith("/services"), write });
  const p = await c.newPage();
  await p.goto(base + url); await p.waitForTimeout(400);
  if (url.endsWith("report")) await p.getByRole("button", { name: "متابعة" }).click();
  const submit = p.getByRole("button", { name: btn });
  await submit.click();
  const invalid = await p.locator("main [aria-invalid=true]").count();
  if (!invalid) bad("form-empty", url);
  if (!await p.evaluate(() => document.activeElement.getAttribute("aria-invalid"))) bad("form-focus", url);
  if (c.writes.length) bad("form-empty-sent", url);
  await fill(p);
  if (url === "/volunteer") await p.locator("[name=program]").selectOption({ index: 1 });
  await p.waitForTimeout(2600);
  await submit.click(); await p.waitForTimeout(700);
  if (write === 201) {
    if (!await p.locator("main h2", { hasText: done }).isVisible()) bad("form-done", url, await p.locator("main [role=alert]").innerText().catch(() => ""));
    if (!c.writes.some(w => w.url.includes(`/${table}`))) bad("form-write", url, JSON.stringify(c.writes));
    else console.log("✓", url, JSON.stringify(c.writes[0].body));
    if (!await p.evaluate(() => document.activeElement.tagName === "H2")) bad("form-done-focus", url);
  } else if (!(await p.locator("main [role=alert]").innerText()).trim()) bad("form-fail", url, write);
  await c.close();
}
{
  const c = await context();
  let p = await open(c, "/volunteer");
  await p.getByRole("button", { name: /اختيار الدور.*مدرب/ }).click(); await p.waitForTimeout(300);
  if (await p.locator("[name=program]").inputValue() !== "مدرب متطوع") bad("role-select");
  await p.close();
  p = await open(c, "/donate");
  await p.getByText("مبلغ آخر").click(); await p.locator("[name=custom]").fill("٣٠٠"); await fill(p); await p.waitForTimeout(2600);
  await p.getByRole("button", { name: "تسجيل الرغبة" }).click(); await p.waitForTimeout(500);
  if (c.writes.at(-1)?.body?.data?.amount !== 300) bad("custom-amount", JSON.stringify(c.writes.at(-1)));
  await c.close();
}

section("من دون JavaScript");
{
  const c = await context({ javaScriptEnabled: false });
  for (const u of ["/", "/about", "/projects/youth-leadership", "/news/youth-leadership-3rd", "/policies"]) {
    const p = await c.newPage(); await p.goto(base + u);
    if (!await p.locator("h1").isVisible()) bad("nojs", u);
    await p.close();
  }
  await c.close();
}

section("الأداء: جوال بمعالج أبطأ ٤ مرات وشبكة 4G بطيئة");
{
  for (const u of PERF ? ["/", "/about", "/projects", "/news/youth-leadership-3rd", "/governance", "/contact"] : []) {
    const c = await context({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
    const p = await c.newPage();
    const cdp = await c.newCDPSession(p);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 128, uploadThroughput: 750 * 128 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.addInitScript(() => {
      window.m = { lcp: 0, cls: 0, el: "", tbt: 0 };
      new PerformanceObserver(l => l.getEntries().forEach(e => { m.lcp = e.startTime; m.el = e.element?.tagName; })).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) m.cls += e.value; })).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver(l => l.getEntries().forEach(e => { m.tbt += Math.max(0, e.duration - 50); })).observe({ type: "longtask", buffered: true });
    });
    await p.goto(base + u, { waitUntil: "load" }); await p.waitForTimeout(3500);
    const r = await p.evaluate(() => {
      const res = performance.getEntriesByType("resource"), kb = f => Math.round(res.filter(f).reduce((a, e) => a + e.transferSize, 0) / 1024);
      return { lcp: Math.round(m.lcp), el: m.el, cls: +m.cls.toFixed(3), tbt: Math.round(m.tbt), js: kb(e => /\.js/.test(e.name)), css: kb(e => /\.css/.test(e.name)), img: kb(e => e.initiatorType === "img"), total: kb(() => true) };
    });
    console.log(u, JSON.stringify(r));
    if (r.cls > 0.1) bad("cls", u, r.cls);
    if (r.lcp > 4000) bad("lcp", u, r.lcp);
    await c.close();
  }
}

await browser.close();
console.log(`\n${problems.length ? `مشكلات: ${problems.length}` : "لا مشكلات"}`);
process.exit(problems.length ? 1 : 0);
