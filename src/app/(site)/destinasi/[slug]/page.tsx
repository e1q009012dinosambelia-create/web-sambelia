import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { coverBg, siteUrl } from "@/lib/site";
import { renderRich } from "@/lib/rich";
import { stripTags } from "@/lib/rich-shared";
import PageBackground from "@/components/PageBackground";
import { getDict, getLang } from "@/lib/lang";
import { catLabel, enOf, pickText } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type P = { params: { slug: string } };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await db.destination.findUnique({ where: { slug: params.slug } });
  if (!d) return { title: "Destinasi" };
  const lang = getLang();
  const e = enOf(d.en);
  const photo = d.photos.find((u) => /^https?:\/\//.test(u));
  return {
    title: pickText(lang, d.name, e.name),
    description: stripTags(pickText(lang, d.summary, e.summary)),
    alternates: { canonical: `/destinasi/${d.slug}` },
    openGraph: photo ? { images: [photo] } : undefined,
  };
}

export default async function DetailDestinasi({ params }: P) {
  const d = await db.destination.findUnique({ where: { slug: params.slug } });
  if (!d || !d.published) notFound();
  const { lang, t } = getDict();
  const e = enOf(d.en);
  const name = pickText(lang, d.name, e.name);
  const summary = pickText(lang, d.summary, e.summary);
  const desc = pickText(lang, d.description, e.description);
  const text = stripTags(desc) ? desc : `${summary}\n\n${t.dest.descSoon}`;
  const info: [string, string][] = [
    [t.dest.location, pickText(lang, d.location ?? "", e.location)],
    [t.dest.hours, pickText(lang, d.hours ?? "", e.hours)],
    [t.dest.ticket, pickText(lang, d.ticket ?? "", e.ticket)],
    [t.dest.bestTime, pickText(lang, d.bestTime ?? "", e.bestTime)],
    [t.dest.tips, pickText(lang, d.tips ?? "", e.tips)],
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name,
    description: stripTags(summary),
    url: `${siteUrl()}/destinasi/${d.slug}`,
    image: d.photos.filter((u) => /^https?:\/\//.test(u)),
    address: { "@type": "PostalAddress", addressLocality: "Sambelia", addressRegion: "Nusa Tenggara Barat", addressCountry: "ID" },
  };

  return (
    <>
      <PageBackground page="destinasi" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap page">
        <Link className="btn alt sm" href="/destinasi">← {t.dest.back}</Link>
        <div className="dh" role="img" aria-label={name}
          style={{ background: `linear-gradient(180deg, transparent 35%, rgba(0,0,0,.6)), ${coverBg(d.category, d.photos)}` }}>
          <div><span className="tag">{catLabel(lang, d.category)}</span><h1>{name}</h1></div>
        </div>
        <div className="dg">
          <div>
            <h2 style={{ fontSize: 24 }}>{t.dest.about}</h2>
            <div className="rt prose" style={{ marginTop: 12 }} dangerouslySetInnerHTML={{ __html: renderRich(text) }} />
            <h2 style={{ fontSize: 24, marginTop: 26 }}>{t.dest.gallery}</h2>
            <div className="gal">
              {d.photos.length > 0
                ? d.photos.map((u, i) => <img key={i} src={u} alt={`${name} – ${i + 1}`} loading="lazy" />)
                : [1, 2, 3].map((i) => <div key={i} className="ph">{t.dest.photoSoon}</div>)}
            </div>
          </div>
          <aside className="info">
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>{t.dest.info}</h2>
            <dl style={{ margin: 0 }}>
              {info.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v || t.dest.soon}</dd></div>))}
            </dl>
            <Link className="btn" href="/paket">{t.dest.seePackages}</Link>
          </aside>
        </div>
      </div>
    </>
  );
}
