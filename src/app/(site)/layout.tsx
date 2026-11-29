import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SourceTracker from "@/components/SourceTracker";
import { getSite, safeUrl } from "@/lib/settings";
import { getDict } from "@/lib/lang";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSite();
  const { lang, t } = getDict();
  return (
    <>
      <a className="skip" href="#konten">{lang === "en" ? "Skip to content" : "Lompat ke konten"}</a>
      <Header siteName={s.siteName} logo={safeUrl(s.logoImage)} logoSize={s.logoSize} showName={s.logoShowName !== "no"} mode={s.mode} lang={lang} t={t.nav} />
      <main id="konten">{children}</main>
      <Footer />
      <SourceTracker />
    </>
  );
}
