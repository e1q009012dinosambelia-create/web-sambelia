import Link from "next/link";
import { db } from "@/lib/db";
import { getSite, pairs, safeUrl } from "@/lib/settings";
import { renderRich } from "@/lib/rich";
import { coverBg, rupiah, siteUrl } from "@/lib/site";
import { getDict } from "@/lib/lang";
import { catLabel, enOf, pickSetting, pickText } from "@/lib/i18n";
import PageBackground from "@/components/PageBackground";
import SearchForm from "@/components/SearchForm";

export const dynamic = "force-dynamic";

// Ikon kategori pengalaman (satu gaya garis yang sama)
const CAT_ICON: Record<string, string> = {
  "Pantai & gili": "M3 17c3 0 3-2 6-2s3 2 6 2 3-2 6-2M3 21c3 0 3-2 6-2s3 2 6 2 3-2 6-2M12 3v8M8 7l4-4 4 4",
  "Pendakian & savana": "M3 20 10 8l4 6 3-4 4 10ZM15 5a2 2 0 1 0 0-.1",
  "Budaya & kuliner": "M4 11h16M5 11a7 7 0 0 0 14 0M9 4c0 2 2 2 2 4M13 4c0 2 2 2 2 4",
};

export default async function Home() {
  const s = await getSite();
  const { lang, t } = getDict();
  const [pkgs, dests] = await Promise.all([
    db.package.findMany({ where: { published: true }, orderBy: { id: "asc" }, take: 3 }),
    db.destination.findMany({ where: { published: true }, orderBy: { createdAt: "asc" } }),
  ]);
  // destinasi unggulan: utamakan yang sudah punya foto
  const featuredDest = [...dests].sort((a, b) => Number(b.photos.length > 0) - Number(a.photos.length > 0)).slice(0, 3);
  const cats = Array.from(new Set<string>(dests.map((d) => d.category)));

  const img = safeUrl(s.heroImage);
  const vid = safeUrl(s.heroVideo);
  const kind = s.heroMedia === "video" && vid ? "video" : s.heroMedia === "image" && img ? "image" : "gradient";
  const shade = Math.min(90, Math.max(0, Number(s.heroShade) || 0)) / 100;
  const badges = pickSetting(s, "heroBadges", lang).split("\n").map((x) => x.trim()).filter(Boolean);
  const btn2Href = s.heroButton2Link === "/investasi" ? "/investasi" : "/destinasi";
  const facts = pairs(pickSetting(s, "stats", lang));
  const quotes = pairs(pickSetting(s, "testimonials", lang));

  // Data terstruktur untuk Google (biro perjalanan)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: s.siteName,
    url: siteUrl(),
    email: s.email,
    telephone: `+${s.whatsapp}`,
    areaServed: "Sambelia, Lombok Timur, Nusa Tenggara Barat, Indonesia",
    address: { "@type": "PostalAddress", addressLocality: "Sambelia", addressRegion: "Nusa Tenggara Barat", addressCountry: "ID" },
  };

  return (
    <>
      <PageBackground page="beranda" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ===== Hero ===== */}
      <section className={"hero" + (kind !== "gradient" ? " media" : "")} aria-labelledby="hero-title"
        style={kind === "image" ? { backgroundImage: `url("${img}")` } : undefined}>
        {kind === "video" && (
          // ditulis sebagai HTML agar atribut "muted" ikut tercetak; tanpa itu Safari/iPhone menolak autoplay
          <div className="hero-video-wrap" dangerouslySetInnerHTML={{
            __html: `<video class="hero-video" src="${vid}"${img ? ` poster="${img}"` : ""} autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>`,
          }} />
        )}
        {kind !== "gradient" && <div className="hero-shade" style={{ background: `linear-gradient(90deg, rgba(0,0,0,${Math.min(0.9, shade + 0.15)}), rgba(0,0,0,${shade * 0.6}))` }} />}
        <div className="wrap">
          <div className="in">
            <span className="loc-pill">
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12Zm0-9a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" fill="currentColor" /></svg>
              {t.hero.location}
            </span>
            <h1 id="hero-title" dangerouslySetInnerHTML={{ __html: renderRich(pickSetting(s, "heroTitle", lang)) }} />
            <div className="lead rt" dangerouslySetInnerHTML={{ __html: renderRich(pickSetting(s, "heroText", lang)) }} />
            <div className="hero-cta">
              <Link className="btn btn-lg" href="/paket">{pickSetting(s, "heroButton1", lang)}</Link>
              <Link className="btn btn-lg ghost" href={btn2Href}>{pickSetting(s, "heroButton2", lang)}</Link>
            </div>
            {badges.length > 0 && (
              <ul className="hero-badges">
                {badges.map((b) => (
                  <li key={b}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m5 12 4 4 10-10" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" /></svg>{b}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {kind === "gradient" && (
          <svg className="hero-art" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 300V190L180 120 300 170 470 40 560 100 700 20 860 150 1000 110 1200 200V300Z" style={{ fill: "var(--h1)" }} opacity=".55" />
            <path d="M0 300V240Q150 200 300 232T600 224 900 240 1200 214V300Z" style={{ fill: "var(--h1)" }} opacity=".85" />
          </svg>
        )}
      </section>

      <div className="wrap">
        <SearchForm t={t.search} />

        {/* ===== Paket unggulan (dekat dengan hero) ===== */}
        {pkgs.length > 0 && (
          <section className="sec" aria-labelledby="h-pkg">
            <div className="sec-head">
              <div>
                <h2 id="h-pkg">{t.home.featuredPackages}</h2>
                <p>{t.home.featuredPackagesSub}</p>
              </div>
              <Link className="link-more" href="/paket">{t.home.seeAllPackages} →</Link>
            </div>
            <div className="grid g3">
              {pkgs.map((p) => {
                const e = enOf(p.en);
                const name = pickText(lang, p.name, e.name);
                const photo = p.photos.find((u) => /^https?:\/\//.test(u));
                return (
                  <article key={p.id} className="card pcard">
                    <div className="art" style={{ background: photo ? `url("${photo}") center/cover` : "linear-gradient(135deg,#1f3b2a,#7fae63)" }}>
                      <span className="chip-on">{pickText(lang, p.duration, e.duration)}</span>
                    </div>
                    <div className="bd">
                      <h3>{name}</h3>
                      <div className="price">{rupiah(p.priceIdr)} <small>{t.pkg.perPerson}</small></div>
                      <div className="row-actions" style={{ marginTop: "auto" }}>
                        <Link className="btn sm" href={`/paket?paket=${p.slug}#pesan`}>{t.home.bookCta}</Link>
                        <Link className="btn alt sm" href={`/paket#${p.slug}`}>{t.home.seeDetail}</Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ===== Mengenal Sambelia ===== */}
        <section className="sec about" aria-labelledby="h-about">
          <div className="about-txt">
            <h2 id="h-about">{pickSetting(s, "aboutTitle", lang)}</h2>
            <div className="rt prose" dangerouslySetInnerHTML={{ __html: renderRich(pickSetting(s, "aboutText", lang)) }} />
            {facts.length > 0 && (
              <>
                <h3 className="mini-h">{t.home.quickFacts}</h3>
                <dl className="facts">
                  {facts.map((f, i) => (<div key={i}><dt>{f.a}</dt><dd>{f.b}</dd></div>))}
                </dl>
              </>
            )}
            <Link className="btn" href="/destinasi">{t.home.aboutCta} →</Link>
          </div>
          <figure className="map-box">
            <iframe
              title={t.home.mapTitle}
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=115.95%2C-8.95%2C116.80%2C-8.15&layer=mapnik&marker=-8.36%2C116.66"
            />
            <figcaption>
              {t.home.mapTitle} ·{" "}
              <a href="https://www.openstreetmap.org/search?query=Sambelia%2C%20Lombok%20Timur" target="_blank" rel="noopener">{t.home.mapOpen} ↗</a>
            </figcaption>
          </figure>
        </section>

        {/* ===== Kategori pengalaman ===== */}
        {cats.length > 0 && (
          <section className="sec" aria-labelledby="h-exp">
            <div className="sec-head"><div><h2 id="h-exp">{t.home.experiences}</h2><p>{t.home.experiencesSub}</p></div></div>
            <div className="exp">
              {cats.map((c) => (
                <Link key={c} className="exp-item" href={`/destinasi?kategori=${encodeURIComponent(c)}`}>
                  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                    <path d={CAT_ICON[c] ?? "M4 12h16M12 4v16"} stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{catLabel(lang, c)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ===== Destinasi unggulan ===== */}
        {featuredDest.length > 0 && (
          <section className="sec" aria-labelledby="h-dest">
            <div className="sec-head">
              <div><h2 id="h-dest">{t.home.featuredDest}</h2></div>
              <Link className="link-more" href="/destinasi">{t.home.seeAllDest} →</Link>
            </div>
            <div className="grid g3">
              {featuredDest.map((d) => {
                const e = enOf(d.en);
                const name = pickText(lang, d.name, e.name);
                return (
                  <Link key={d.id} className="card" href={`/destinasi/${d.slug}`}>
                    <div className="art" style={{ background: coverBg(d.category, d.photos) }} role="img" aria-label={name}>
                      <span className="chip-on">{catLabel(lang, d.category)}</span>
                    </div>
                    <div className="bd">
                      <h3>{name}</h3>
                      <p>{pickText(lang, d.summary, e.summary)}</p>
                      <span className="tag">{t.dest.seeDetail}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ===== Testimoni (hanya tampil bila diisi di admin) ===== */}
        {quotes.length > 0 && (
          <section className="sec" aria-labelledby="h-quote">
            <div className="sec-head"><div><h2 id="h-quote">{t.home.testimonials}</h2></div></div>
            <div className="grid g3">
              {quotes.map((q, i) => (
                <figure key={i} className="quote">
                  <blockquote>“{q.b}”</blockquote>
                  <figcaption>— {q.a}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ===== Jalur khusus investor, terpisah dari jalur wisatawan ===== */}
      <section className="investor-band" aria-labelledby="h-inv">
        <div className="wrap">
          <div>
            <span className="eyebrow">{t.home.investorTag}</span>
            <h2 id="h-inv">{t.home.investorTitle}</h2>
            <p>{t.home.investorText}</p>
          </div>
          <Link className="btn" href="/investasi">{t.home.investorCta} →</Link>
        </div>
      </section>
    </>
  );
}
