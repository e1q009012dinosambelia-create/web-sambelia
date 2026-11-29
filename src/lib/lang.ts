import { cookies } from "next/headers";
import { asLang, dict, type Lang } from "@/lib/i18n";

// Bahasa pilihan pengunjung disimpan di cookie "lang" (bawaan: Indonesia)
export function getLang(): Lang {
  return asLang(cookies().get("lang")?.value);
}

export function getDict() {
  const lang = getLang();
  return { lang, t: dict(lang) };
}
