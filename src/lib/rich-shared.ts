// Dipakai di browser (editor admin) dan di server. Jangan impor modul server di sini.

// Huruf Google Fonts yang tersedia, beserta bobot yang ada untuk huruf itu
export const HEADING_FONTS: Record<string, string> = {
  "Cormorant Garamond": "ital,wght@0,500;0,600;0,700;1,500;1,600",
  "Bricolage Grotesque": "wght@500;700;800",
  "Playfair Display": "wght@500;700;800",
  "Fraunces": "wght@500;700;800",
  "DM Serif Display": "",
  "Poppins": "wght@400;500;600;700;800",
  "Montserrat": "wght@400;500;600;700;800",
};
export const BODY_FONTS: Record<string, string> = {
  "Figtree": "wght@400;500;600;700",
  "Inter": "wght@400;500;600;700",
  "Nunito Sans": "wght@400;500;600;700",
  "Open Sans": "wght@400;500;600;700",
  "Lato": "wght@400;700",
  "Poppins": "wght@400;500;600;700;800",
};
export const ALL_FONTS = Array.from(new Set([...Object.keys(HEADING_FONTS), ...Object.keys(BODY_FONTS)]));

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const isHtml = (v: string) => /<\/?[a-z][\s\S]*?>/i.test(v);

// Teks biasa -> HTML: baris kosong = paragraf baru, satu baris baru = <br>
export const plainToHtml = (v: string) =>
  v.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");

export const toHtml = (v: string) => (isHtml(v) ? v : plainToHtml(v || ""));
export const stripTags = (v: string) => v.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
