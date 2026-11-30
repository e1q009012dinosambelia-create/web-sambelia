import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SourceTracker from "@/components/SourceTracker";
import Motion from "@/components/Motion";
import { getSite, safeUrl } from "@/lib/settings";
import { getDict } from "@/lib/lang";
import { pickSetting } from "@/lib/i18n";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSite();
  const { lang, t } = getDict();
  // isi menu "Pengalaman" = empat kartu pengalaman di Beranda
  const exp = [1, 2, 3, 4].map((k): [string, string] => {
    const href = s[`exp${k}Link` as "exp1Link"];
    return [pickSetting(s, `exp${k}Title` as "exp1Title", lang), /^\/[\w\-/?=&#%]*$/.test(href) ? href : "/destinasi"];
  }).filter(([l]) => l);
  return (
    <>
      <a className="skip" href="#konten">{lang === "en" ? "Skip to content" : "Lompat ke konten"}</a>
      <Suspense fallback={null}>
        <Header exp={exp} siteName={s.siteName} logo={safeUrl(s.logoImage)} logoSize={s.logoSize} showName={s.logoShowName !== "no"} mode={s.mode} lang={lang} t={t.nav} />
      </Suspense>
      <main id="konten">{children}</main>
      <Footer />
      <SourceTracker />
      <Motion />
    </>
  );
}
