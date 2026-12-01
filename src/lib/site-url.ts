/** نطاق الموقع من البيئة، مع بديل آمن إن كان غير صالح. */
const raw = process.env.NEXT_PUBLIC_SITE_URL ?? "";
export const SITE_URL = URL.canParse(raw) ? new URL(raw).origin : "http://localhost:3000";
