// Kirim event ke Google Analytics 4 bila terpasang (aman bila tidak ada)
export function track(name: string, params: Record<string, string | number> = {}) {
  try {
    const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    if (typeof g === "function") g("event", name, params);
  } catch {}
}

// Sumber kunjungan (utm_source atau situs perujuk), disimpan selama sesi
export function visitSource(): string {
  try {
    const saved = sessionStorage.getItem("src");
    if (saved) return saved;
    const u = new URLSearchParams(location.search);
    const utm = [u.get("utm_source"), u.get("utm_medium"), u.get("utm_campaign")].filter(Boolean).join(" / ");
    const ref = document.referrer && !document.referrer.includes(location.host) ? new URL(document.referrer).host : "";
    const src = utm || ref || "langsung";
    sessionStorage.setItem("src", src);
    return src;
  } catch {
    return "";
  }
}
