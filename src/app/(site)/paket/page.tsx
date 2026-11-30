import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PageBackground from "@/components/PageBackground";
import BookingForm from "@/components/BookingForm";
import { db } from "@/lib/db";
import { parseAddons } from "@/lib/addons";
import { getBanner, getSite } from "@/lib/settings";
import { renderRich } from "@/lib/rich";
import { matchDuration, matchInterest, rupiah, siteUrl } from "@/lib/site";
import { getDict, getLang } from "@/lib/lang";
import { enOf, pickList, pickSetting, pickText } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const en = getLang() === "en";
  return {
    title: en ? "Tour Packages" : "Paket Tour",
    description: en
      ? "Tours in Sambelia, East Lombok: islets, beaches, Rinjani foothills and village life, with local guides."
      : "Paket tour Sambelia, Lombok Timur: gili, pantai, kaki Rinjani, dan kehidupan desa bersama pemandu lokal.",
    alternates: { canonical: "/paket" },
  };
}

type SP = { wilayah?: string; paket?: string; peserta?: string; tanggal?: string; minat?: string; durasi?: string; fleksibel?: string };

export default async function Paket({ searchParams }: { searchParams: SP }) {
  const { lang, t } = getDict();
  const [banner, site, all] = await Promise.all([
    getBanner("paket", lang),
    getSite(),
    db.package.findMany({ where: { published: true }, orderBy: { id: "asc" } }),
  ]);

  // terjemahkan setiap paket sekali
  const pk = all.map((p) => {
    const e = enOf(p.en);
    return {
      ...p,
      tName: pickText(lang, p.name, e.name),
      tDuration: pickText(lang, p.duration, e.duration),
      tIncludes: pickList(lang, p.includes, e.includes),
      tExcludes: pickList(lang, p.excludes ?? [], e.excludes),
      tItinerary: pickList(lang, p.itinerary, e.itinerary),
      tGroup: pickText(lang, p.groupSize ?? "", e.groupSize),
    };
  });

  const w = searchParams.wilayah === "sambelia" ? "SAMBELIA" : searchParams.wilayah === "sekitar" ? "SEKITAR" : "";
  const minat = searchParams.minat ?? "";
  const durasi = searchParams.durasi ?? "";
  const searching = !!(minat || durasi);
  const list = pk.filter((p) =>
    (!w || p.scope === w) &&
    matchDuration(p.duration, durasi) &&
    matchInterest([p.name, p.tName, ...p.includes, ...p.itinerary, ...p.tItinerary].join(" "), minat),
  );
  const keep = (extra: Record<string, string>) => {
    const q = new URLSearchParams();
    for (const k of ["minat", "durasi", "peserta", "tanggal", "fleksibel"] as const) if (searchParams[k]) q.set(k, searchParams[k] as string);
    for (const [k, v] of Object.entries(extra)) v ? q.set(k, v) : q.delete(k);
    const s = q.toString();
    return s ? `/paket?${s}` : "/paket";
  };
  const filters: [string, string, string][] = [
    ["", t.pkg.all, keep({ wilayah: "" })],
    ["SAMBELIA", t.pkg.sambelia, keep({ wilayah: "sambelia" })],
    ["SEKITAR", t.pkg.around, keep({ wilayah: "sekitar" })],
  ];

  // Data terstruktur untuk Google: daftar paket perjalanan
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: pk.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "TouristTrip",
        name: p.tName,
        description: p.tItinerary.join(" · "),
        url: `${siteUrl()}/paket#${p.slug}`,
        offers: { "@type": "Offer", price: p.priceIdr, priceCurrency: "IDR" },
      },
    })),
  };

  const terms = pickSetting(site, "bookingTerms", lang);
  const payment = pickSetting(site, "paymentInfo", lang);

  return (
    <>
      <PageBackground page="paket" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero page="paket" b={banner} />
      <div className="wrap page-body" id="hasil">
        <div className="chips">
          {filters.map(([k, label, href]) => (
            <Link key={label} scroll={false} href={href} className={"chip" + (k === w ? " on" : "")}>{label}</Link>
          ))}
          {searching && <Link scroll={false} className="chip clear" href={w ? `/paket?wilayah=${w.toLowerCase()}` : "/paket"}>✕ {t.pkg.clear}</Link>}
        </div>

        <div className="pk">
          <div>
            {list.length === 0 && (
              <div className="empty">
                <p style={{ margin: "0 0 12px" }}>{t.pkg.empty}</p>
                <Link className="btn alt sm" href="/paket">{t.pkg.emptyAlt}</Link>
              </div>
            )}
            {list.map((p) => {
              const photo = p.photos.find((u) => /^https?:\/\//.test(u));
              return (
                <article key={p.id} className="pkc" id={p.slug}>
                  {photo && <img className="pk-img" src={photo} alt={p.tName} loading="lazy" />}
                  <div className="pk-tags">
                    <span className="tag">{p.tDuration}</span>
                    <span className="tag out">{t.scope[p.scope] ?? p.scope}</span>
                    {p.tGroup && <span className="tag out">👥 {p.tGroup}</span>}
                  </div>
                  <h2>{p.tName}</h2>
                  {p.tIncludes.length > 0 && (
                    <div className="incx">
                      <span className="incx-l">{t.pkg.includes}</span>
                      <ul className="ticks">{p.tIncludes.map((i) => <li key={i}>{i}</li>)}</ul>
                    </div>
                  )}
                  {p.tExcludes.length > 0 && (
                    <div className="incx">
                      <span className="incx-l">{t.pkg.excludes}</span>
                      <ul className="crosses">{p.tExcludes.map((i) => <li key={i}>{i}</li>)}</ul>
                    </div>
                  )}
                  {p.tItinerary.length > 0 && (
                    <details>
                      <summary>{t.pkg.itinerary}</summary>
                      <ol className="itin">{p.tItinerary.map((i, k) => <li key={k}>{i}</li>)}</ol>
                    </details>
                  )}
                  <div className="pk-foot">
                    <div className="price">{rupiah(p.priceIdr)} <small>{t.pkg.perPerson}</small></div>
                    <Link className="btn book" scroll={false} href={keep({ paket: p.slug, wilayah: w.toLowerCase() }) + "#pesan"}>
                      {t.pkg.bookNow} →
                    </Link>
                  </div>
                </article>
              );
            })}

            <section className="terms-box" aria-labelledby="h-terms">
              <h2 id="h-terms">{t.pkg.termsTitle}</h2>
              <div className="rt" dangerouslySetInnerHTML={{ __html: renderRich(terms) }} />
              <h3>{t.pkg.paymentTitle}</h3>
              <div className="rt" dangerouslySetInnerHTML={{ __html: renderRich(payment) }} />
            </section>
          </div>

          <BookingForm
            key={searchParams.paket ?? "x"}
            packages={pk.map((p) => ({ slug: p.slug, name: p.tName, price: p.priceIdr }))}
            wa={site.whatsapp}
            t={t.booking}
            tLegal={t.legal}
            defaultSlug={searchParams.paket}
            defaultPax={searchParams.peserta}
            defaultDate={searchParams.tanggal}
            defaultFlexible={searchParams.fleksibel === "1"}
            hasAddons={parseAddons(site.addons ?? "").length > 0}
          />
        </div>
      </div>
    </>
  );
}
