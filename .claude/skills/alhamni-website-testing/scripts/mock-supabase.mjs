/** خادم Supabase وهمي للقراءة فقط على +(process.env.MOCK_PORT ?? 3199)، لاختبار الحالات الممتلئة دون لمس قاعدة البيانات. */
import http from "node:http";
import { OFFICIAL, SERVICES } from "./fixtures.mjs";

http.createServer((q, r) => {
  const u = new URL(q.url, "http://x");
  const send = (body, status = 200) => { r.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" }); r.end(JSON.stringify(body)); };
  if (q.method === "OPTIONS") return send({});
  if (q.method !== "GET") return send({ message: "read only" }, 405);
  if (u.pathname.endsWith("/cms_data")) {
    const key = u.searchParams.get("key") ?? "";
    const row = { key: "settings", value: { official: OFFICIAL } };
    if (key.startsWith("in.")) return send(key.includes("settings") ? [row] : []);
    return send(key === "eq.settings" ? [row] : []);
  }
  if (u.pathname.endsWith("/services")) {
    const id = u.searchParams.get("id")?.slice(3);
    return send(SERVICES.filter(s => !id || s.id === id));
  }
  send([]);
}).listen(+(process.env.MOCK_PORT ?? 3199), () => console.log("mock on"));
