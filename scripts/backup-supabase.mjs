// نسخة احتياطية محلية لبيانات Supabase وصوره. تُحفظ خارج المستودع لأنه عام وفيها بيانات أشخاص.
// التشغيل: node scripts/backup-supabase.mjs [مجلد الحفظ]   (الافتراضي D:/alhamni-backups)
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l))
    .map(l => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")]; }),
);
const url = env.NEXT_PUBLIC_SUPABASE_URL, key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("ينقص NEXT_PUBLIC_SUPABASE_URL أو SUPABASE_SERVICE_ROLE_KEY في .env.local"); process.exit(1); }
const db = createClient(url, key, { auth: { persistSession: false } });

const TABLES = ["profiles", "cms_data", "services", "service_requests", "submissions", "reports", "tasks", "records", "audit_log"];
const stamp = new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-");
const dir = join(process.argv[2] ?? "D:/alhamni-backups", stamp);
mkdirSync(join(dir, "storage"), { recursive: true });

let failed = 0;
for (const t of TABLES) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(t).select("*").range(from, from + 999);
    if (error) { console.error(`✗ ${t}: ${error.message}`); failed++; break; }
    rows.push(...data);
    if (data.length < 1000) break;
  }
  writeFileSync(join(dir, `${t}.json`), JSON.stringify(rows, null, 1));
  console.log(`✓ ${t}: ${rows.length}`);
}

// صور حاوية images (المجلدات الفرعية مشمولة)
async function walk(prefix = "") {
  const { data, error } = await db.storage.from("images").list(prefix, { limit: 1000 });
  if (error) { console.error(`✗ storage ${prefix}: ${error.message}`); failed++; return; }
  for (const f of data) {
    const path = prefix ? `${prefix}/${f.name}` : f.name;
    if (!f.id) { await walk(path); continue; }
    const { data: blob, error: e } = await db.storage.from("images").download(path);
    if (e) { console.error(`✗ ${path}: ${e.message}`); failed++; continue; }
    const out = join(dir, "storage", path);
    mkdirSync(join(out, ".."), { recursive: true });
    writeFileSync(out, Buffer.from(await blob.arrayBuffer()));
  }
}
await walk();

console.log(failed ? `انتهى مع ${failed} خطأ: ${dir}` : `تمت النسخة: ${dir}`);
process.exit(failed ? 1 : 0);
