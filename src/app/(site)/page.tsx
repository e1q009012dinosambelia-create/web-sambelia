import Link from "next/link";
import { db } from "@/lib/db";
import { getSite, pairs, safeUrl } from "@/lib/settings";
import { renderRich } from "@/lib/rich";
import { coverBg, rupiah, siteUrl } from "@/lib/site";
import { getDict } from "@/lib/lang";
import { catLabel, enOf, pickSetting, pickText } from "@/lib/i18n";
import PageBackground from "@/components/PageBackground";
import HeroSlides, { type Slide } from "@/components/HeroSlides";
import StoryVideo from "@/components/StoryVideo";
import SearchForm from "@/components/SearchForm";

export const dynamic = "force-dynamic";

// Ikon empat pilar di bawah banner (daun, warga, grafik, tunas)
const PILLAR_ICON = [
  "M6 26c0-11 8-19 20-20-1 12-9 20-20 20ZM6 26l11-11M16 6c-3 2-5 5-5 9",
  "M16 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM8 15a3 3 0 1 0 0-6M24 15a3 3 0 1 0 0-6M9 26v-3a7 7 0 0 1 14 0v3M3 25v-2a5 5 0 0 1 5-5M29 25v-2a5 5 0 0 0-5-5",
  "M5 27h22M8 27V18h4v9M14 27V12h4v15M20 27V7h4v20",
  "M16 28V16M16 16c0-6 4-10 10-10 0 6-4 10-10 10ZM16 19c0-5-3-8-9-8 0 5 3 8 9 8ZM8 28h16",
];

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
  const shade = Math.min(90, Math.max(0, Number(s.heroShade) || 0)) / 100;
  const badges = pickSetting(s, "heroBadges", lang).split("\n").map((x) => x.trim()).filter(Boolean);
  const btn2Href = s.heroButton2Link === "/investasi" ? "/investasi" : "/destinasi";
  const en = lang === "en";
  // Foto bawaan dipakai bila admin belum mengunggah foto sendiri
  const heroImgs = [s.heroImage, s.heroImage2, s.heroImage3, s.heroImage4].map(safeUrl).filter(Boolean);
  const slides: Slide[] = heroImgs.length
    ? heroImgs.map((src) => ({ kind: "image" as const, src }))
    : [
        { kind: "image", src: "/img/hero-1.jpg", focus: "60% center" },
        { kind: "image", src: "/img/why.jpg", focus: "center 40%" },
        { kind: "image", src: "/img/hero-1.jpg", focus: "100% 60%" },
        { kind: "image", src: "/img/why.jpg", focus: "0% 75%" },
      ];
  if (s.heroMedia === "video" && vid) slides.unshift({ kind: "video", src: vid, poster: img || undefined });
  const video = safeUrl(s.videoUrl);
  const thumb = safeUrl(s.videoThumb) || "/img/video.jpg";
  const whyImg = safeUrl(s.whyImage) || "/img/why.jpg";
  const whyPoints = pickSetting(s, "whyPoints", lang).split("\n").map((x) => x.trim()).filter(Boolean);
  const exps = [1, 2, 3, 4].map((k) => ({
    title: pickSetting(s, `exp${k}Title` as "exp1Title", lang),
    img: safeUrl(s[`exp${k}Image` as "exp1Image"]) || `/img/exp-${k}.jpg`,
    href: /^\/[\w\-/?=&#%]*$/.test(s[`exp${k}Link` as "exp1Link"]) ? s[`exp${k}Link` as "exp1Link"] : "/destinasi",
  }));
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

      {/* ===== Hero: foto pemandangan berganti + penanda 01–04 ===== */}
      <section className="hx" aria-labelledby="hero-title">
        <HeroSlides slides={slides} label={en ? "Photo" : "Foto"} />
        <div className="hx-shade" style={{ ["--shade" as string]: String(shade) }} />
        <div className="wrap hx-wrap">
          <div className="hx-in">
            <span className="hx-eyebrow">{pickSetting(s, "heroEyebrow", lang)}</span>
            <h1 id="hero-title" dangerouslySetInnerHTML={{ __html: renderRich(pickSetting(s, "heroTitle", lang)) }} />
            <svg className="hx-swoosh" viewBox="0 0 220 14" aria-hidden="true"><path d="M3 10C60 2 150 1 217 7" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
            <div className="hx-lead rt" dangerouslySetInnerHTML={{ __html: renderRich(pickSetting(s, "heroText", lang)) }} />
            <div className="hx-cta">
              <Link className="btn hx-btn" href="/#pengalaman">
                {pickSetting(s, "heroButton1", lang)}
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </Link>
              {video ? (
                <StoryVideo url={video} className="btn hx-ghost" label={pickSetting(s, "heroButton2", lang)} closeLabel={t.nav.close}>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.6" fill="none" /><path d="M10 8.5v7l6-3.5z" fill="currentColor" /></svg>
                  {pickSetting(s, "heroButton2", lang)}
                </StoryVideo>
              ) : (
                <Link className="btn hx-ghost" href={btn2Href}>{en ? "Explore Destinations" : "Jelajahi Destinasi"}</Link>
              )}
            </div>
          </div>
        </div>
        {badges.length > 0 && (
          <ul className="hx-pillars">
            {badges.slice(0, 4).map((b, k) => (
              <li key={b}>
                <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d={PILLAR_ICON[k % 4]} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ===== Jelajahi pengalaman ===== */}
      <section className="xp" id="pengalaman" aria-labelledby="h-xp">
        <div className="wrap xp-grid">
          <div className="xp-txt">
            <span className="eyebrow-g">{pickSetting(s, "expEyebrow", lang)}</span>
            <h2 id="h-xp">{pickSetting(s, "expTitle", lang)}</h2>
            <span className="rule" aria-hidden="true" />
            <p>{pickSetting(s, "expText", lang)}</p>
          </div>
          <div className="xp-cards">
            {exps.map((x, k) => (
              <Link key={k} className="xp-card" href={x.href} style={{ backgroundImage: `url("${x.img}")` }}>
                <span className="xp-t">{x.title}</span>
                <span className="xp-go" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 12h12M13 7l5 5-5 5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Mengapa Sambelia Journeys ===== */}
      <section className="why" aria-labelledby="h-why">
        <div className="why-photo" style={{ backgroundImage: `url("${whyImg}")` }} aria-hidden="true" />
        <div className="wrap why-grid">
          <div className="why-txt">
            <span className="eyebrow-g">{pickSetting(s, "whyEyebrow", lang)}</span>
            <h2 id="h-why">{pickSetting(s, "whyTitle", lang)}</h2>
            <ul className="why-list">
              {whyPoints.map((w) => (
                <li key={w}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" /><path d="m7.5 12.3 3 3 6-6.3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{w}</li>
              ))}
            </ul>
          </div>
          {video ? (
            <StoryVideo url={video} className="why-video" label={pickSetting(s, "videoTitle", lang)} closeLabel={t.nav.close}>
              <span className="wv-img" style={{ backgroundImage: `url("${thumb}")` }} />
              <span className="wv-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>
              <span className="wv-t">{pickSetting(s, "videoTitle", lang)}</span>
              {s.videoDuration && <span className="wv-d">{s.videoDuration}</span>}
            </StoryVideo>
          ) : (
            <Link className="why-video" href="/destinasi">
              <span className="wv-img" style={{ backgroundImage: `url("${thumb}")` }} />
              <span className="wv-t">{en ? "Explore Sambelia's destinations" : "Jelajahi destinasi Sambelia"}</span>
            </Link>
          )}
        </div>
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
