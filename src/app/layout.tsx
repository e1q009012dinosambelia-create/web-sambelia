import "./globals.css";
import type { Metadata } from "next";
import { getSite, themeCss, fontsHref, safeUrl } from "@/lib/settings";
import { stripTags } from "@/lib/rich-shared";
import { getLang } from "@/lib/lang";
import { pickSetting } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSite();
  const lang = getLang();
  const tagline = lang === "en" ? "Travel, Village Investment & Tours in East Lombok" : "Wisata, Investasi & Paket Tour Lombok Timur";
  const description = stripTags(pickSetting(s, "footerText", lang));
  const icon = safeUrl(s.favicon) || safeUrl(s.logoImage);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${s.siteName} – ${tagline}`, template: `%s – ${s.siteName}` },
    description,
    openGraph: { type: "website", siteName: s.siteName, description, locale: lang === "en" ? "en_US" : "id_ID" },
    alternates: { canonical: "/" },
    ...(icon ? { icons: { icon: icon, apple: icon } } : {}),
  };
}

export default async function Root({ children }: { children: React.ReactNode }) {
  const s = await getSite();
  const lang = getLang();
  const theme = s.mode === "light" || s.mode === "dark" ? s.mode : undefined;
  // Google Analytics 4 hanya aktif bila ID-nya diisi di admin (format G-XXXXXXX)
  const ga = /^G-[A-Z0-9]{4,20}$/.test(s.gaId.trim()) ? s.gaId.trim() : "";
  return (
    <html lang={lang} data-theme={theme}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontsHref()} />
        <style dangerouslySetInnerHTML={{ __html: themeCss(s) }} />
        {ga && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} />
            <script dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`,
            }} />
          </>
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
