import "./globals.css";
import type { Metadata } from "next";
import { getSite, themeCss, fontsHref } from "@/lib/settings";
import { stripTags } from "@/lib/rich-shared";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSite();
  return {
    title: { default: `${s.siteName} – Wisata, Investasi & Paket Tour Lombok Timur`, template: `%s – ${s.siteName}` },
    description: stripTags(s.footerText),
  };
}

export default async function Root({ children }: { children: React.ReactNode }) {
  const s = await getSite();
  const theme = s.mode === "light" || s.mode === "dark" ? s.mode : undefined;
  return (
    <html lang="id" data-theme={theme}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontsHref()} />
        <style dangerouslySetInnerHTML={{ __html: themeCss(s) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
