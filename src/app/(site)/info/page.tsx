import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PageBackground from "@/components/PageBackground";
import { getBanner, getSite, pairs } from "@/lib/settings";
import { getDict, getLang } from "@/lib/lang";
import { pickSetting } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const en = getLang() === "en";
  return {
    title: en ? "Info & FAQ" : "Info & FAQ",
    description: en
      ? "How to reach Sambelia, the best time to visit, booking and payment, and contact details."
      : "Cara menuju Sambelia, musim terbaik, pemesanan dan pembayaran, serta kontak kami.",
    alternates: { canonical: "/info" },
  };
}

export default async function Info() {
  const { lang, t } = getDict();
  const [banner, s] = await Promise.all([getBanner("info", lang), getSite()]);
  const faq = pairs(pickSetting(s, "faq", lang));
  // Data terstruktur FAQ untuk Google
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((q) => ({ "@type": "Question", name: q.a, acceptedAnswer: { "@type": "Answer", text: q.b } })),
  };
  return (
    <>
      <PageBackground page="info" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero page="info" b={banner} />
      <div className="wrap page-body">
        <div className="faq">
          {faq.map((q, i) => (
            <details key={i}><summary>{q.a}</summary><p>{q.b}</p></details>
          ))}
        </div>

        <section id="kontak" className="contact-box" aria-labelledby="h-kontak">
          <div>
            <h2 id="h-kontak">{t.info.contactTitle}</h2>
            <p className="addr">📍 {t.info.address}</p>
            <p>WhatsApp: <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener">+{s.whatsapp}</a><br />
              Email: <a href={`mailto:${s.email}`}>{s.email}</a></p>
            <div className="row-actions">
              <a className="btn" href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener">{t.info.whatsapp}</a>
              <a className="btn alt" href={`mailto:${s.email}`}>{t.info.email}</a>
            </div>
          </div>
          <iframe
            title={t.home.mapTitle}
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=116.45%2C-8.55%2C116.85%2C-8.20&layer=mapnik&marker=-8.36%2C116.66"
          />
        </section>
      </div>
    </>
  );
}
