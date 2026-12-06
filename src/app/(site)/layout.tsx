import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SourceTracker from "@/components/SourceTracker";
import Motion from "@/components/Motion";
import NatureSound from "@/components/NatureSound";
import { getSite, safeUrl } from "@/lib/settings";
import { getDict } from "@/lib/lang";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSite();
  const { lang, t } = getDict();

  return (
    <>
      <a className="skip" href="#konten">{lang === "en" ? "Skip to content" : "Lompat ke konten"}</a>
      <Suspense fallback={null}>
        <Header siteName={s.siteName} logo={safeUrl(s.logoImage)} logoSize={s.logoSize} showName={s.logoShowName !== "no"} mode={s.mode} lang={lang} t={t.nav} />
      </Suspense>
      <main id="konten">{children}</main>
      <Footer />
      <SourceTracker />
      <Motion />
      {s.soundOn !== "no" && (
        <NatureSound lang={lang}
          defaultKey={(["birds", "waves", "rain", "flute"].includes(s.soundDefault) ? s.soundDefault : "birds") as "birds"}
          mode={s.soundAuto === "manual" ? "manual" : s.soundAuto === "tap" ? "tap" : "auto"}
          urls={{ birds: safeUrl(s.soundBirds), waves: safeUrl(s.soundWaves), rain: safeUrl(s.soundRain), flute: safeUrl(s.soundFlute) }} />
      )}
    </>
  );
}
