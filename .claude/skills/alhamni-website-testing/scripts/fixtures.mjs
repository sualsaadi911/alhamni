/** بيانات اعتماد اصطناعية لاختبار الحالات الممتلئة. لا تُحفظ في أي مكان. */
const PDF = "https://files.test/doc.pdf";
const L = (n, o) => Array.from({ length: n }, (_, i) => ({ published: "yes", ...o(i) }));
const PIC = "https://files.test/pic.png";
export const OFFICIAL = {
  fields: { licenseNumber: "TEST-123", licenseIssuer: "جهة اختبار", ncnpUrl: "https://example.org/x", city: "الرياض", nationalAddress: "حي الاختبار، شارع الاختبار الطويل جدًا ١٢٣٤", email: "a.very.long.address.for.overflow.testing@example-organisation.org", phone: "0500000000",
    beneficiaries: "12345", programs: "30", partnersCount: "20", volunteers: "200", asOf: "2026-01-01", bankName: "بنك الاختبار", accountName: "جمعية الاختبار", iban: "SA0380000000608010167519",
    spendingRatio: "91", spendingYear: "2025", spendingSource: "اختبار", paymentProvider: "مزود الاختبار", paymentUrl: "https://example.org/pay", nvgUrl: "https://example.org/nvg", nvgHours: "5000", nvgAsOf: "2026-01-01" },
  approved: { stats: true, bank: true, spending: true, payment: true, volunteering: true },
  docs: Object.fromEntries(["license", "bylaws", "minutes", "governancePolicy", "antiCorruption", "internalRules", "membersRules", "riskPolicy", "conflictPolicy", "privacyPolicy", "report2022", "report2023", "report2024", "report2025"].map(k => [k, PDF])),
  lists: {
    financials: L(2, i => ({ year: `202${i}`, auditor: "مكتب اختبار", file: PDF })), partners: L(5, i => ({ name: `جهة اختبار ${i}`, type: "شريك", logo: PIC, url: "https://example.org" })),
    gallery: L(4, i => ({ title: `فعالية ${i}`, image: PIC, place: "الرياض", date: "2026-01-01" })), books: L(2, i => ({ title: `كتيب ${i}`, file: PDF, cover: PIC, desc: "نبذة" })),
    stories: L(3, i => ({ name: `اسم ${i}`, text: "قصة اختبار طويلة ".repeat(12), consent: "نعم", role: "مستفيد" })), testimonials: L(2, i => ({ title: `شهادة ${i}`, issuer: "جهة", file: PDF, number: "1" })),
    media: L(2, i => ({ title: `تغطية ${i}`, source: "وسيلة", url: "https://example.org" })), awards: L(2, i => ({ title: `جائزة ${i}`, issuer: "جهة", year: "2025", image: PIC })),
  },
};
export const SERVICES = L(4, i => ({ id: `svc-${i}`, title: `خدمة اختبار ${i}`, description: "وصف الخدمة التجريبية", category: i % 2 ? "تصميم" : "تعليم", icon: "", image: null, details: "تفاصيل", is_active: true, created_at: null, created_by: "" }));

