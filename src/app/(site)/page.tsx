import Link from "next/link";
import { getSite, pairs, safeUrl } from "@/lib/settings";
import { renderRich } from "@/lib/rich";
import PageBackground from "@/components/PageBackground";

export const dynamic = "force-dynamic";

const TILES: [string, string, string, string][] = [
  ["Destinasi", "Pantai, gili, savana, dan budaya Sambelia.", "/destinasi", "#14707e,#7cd0d9"],
  ["Investasi desa", "Potensi 11 desa dan simulator imbal hasil.", "/investasi", "#8a6a1e,#d49a1f"],
  ["Paket tour", "Paket Sambelia dan sekitarnya, lengkap dengan itinerari.", "/paket", "#2e4a3b,#9bc27a"],
  ["Founder", "Kenali Dino Sas Apriadi dan latar belakangnya di dunia pariwisata.", "/founder", "#7a3f2b,#e6b440"],
  ["Info & FAQ", "Akses, musim terbaik, dan perizinan.", "/info", "#0e4a55,#4fb3bf"],
];

export default async function Home() {
  const s = await getSite();
  const img = safeUrl(s.heroImage);
  const vid = safeUrl(s.heroVideo);
  const kind = s.heroMedia === "video" && vid ? "video" : s.heroMedia === "image" && img ? "image" : "gradient";
  const shade = Math.min(90, Math.max(0, Number(s.heroShade) || 0)) / 100;
  return (
    <>
    <PageBackground page="beranda" />
      <div className={"hero" + (kind !== "gradient" ? " media" : "")}
        style={kind === "image" ? { backgroundImage: `url("${img}")` } : undefined}>
        {kind === "video" && (
          // ditulis sebagai HTML agar atribut "muted" ikut tercetak; tanpa itu Safari/iPhone menolak autoplay
          <div className="hero-video-wrap" dangerouslySetInnerHTML={{
            __html: `<video class="hero-video" src="${vid}"${img ? ` poster="${img}"` : ""} autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>`,
          }} />
        )}
        {kind !== "gradient" && <div className="hero-shade" style={{ background: `rgba(0,0,0,${shade})` }} />}
        <div className="wrap">
          <div className="in">
            <h1 dangerouslySetInnerHTML={{ __html: renderRich(s.heroTitle) }} />
            <div className="lead rt" dangerouslySetInnerHTML={{ __html: renderRich(s.heroText) }} />
            <Link className="btn" href="/paket">{s.heroButton1}</Link>{" "}
            <Link className="btn alt" href="/investasi">{s.heroButton2}</Link>
          </div>
        </div>
        {kind === "gradient" && <svg viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 300V190L180 120 300 170 470 40 560 100 700 20 860 150 1000 110 1200 200V300Z" style={{ fill: "var(--h1)" }} opacity=".55" />
          <path d="M0 300V240Q150 200 300 232T600 224 900 240 1200 214V300Z" style={{ fill: "var(--h1)" }} opacity=".85" />
          <circle cx="880" cy="228" r="26" style={{ fill: "var(--h1)" }} />
          <circle cx="960" cy="236" r="16" style={{ fill: "var(--h1)" }} />
          <path d="M0 300V268Q300 246 600 266T1200 258V300Z" fill="#e9d9a8" />
        </svg>}
      </div>

      <div className="wrap">
        <form className="search" action="/paket" method="get">
          <div>
            <label htmlFor="q1">Minat</label>
            <select id="q1" name="minat">
              <option>Pantai & gili</option>
              <option>Pendakian & savana</option>
              <option>Budaya & kuliner</option>
              <option>Investasi</option>
            </select>
          </div>
          <div><label htmlFor="q2">Berangkat</label><input type="date" id="q2" name="tanggal" /></div>
          <div><label htmlFor="q3">Peserta</label><input type="number" id="q3" name="peserta" min={1} defaultValue={2} /></div>
          <div>
            <label htmlFor="q4">Durasi</label>
            <select id="q4" name="durasi"><option>1 hari</option><option>2–3 hari</option><option>4+ hari</option></select>
          </div>
          <button className="btn" type="submit">Cari paket</button>
        </form>

        <section style={{ paddingBottom: 30 }}>
          <div className="head">
            <h2>{s.aboutTitle}</h2>
            <div className="rt" style={{ color: "var(--mut)", marginTop: 12 }} dangerouslySetInnerHTML={{ __html: renderRich(s.aboutText) }} />
          </div>
          <div className="stats">
            {pairs(s.stats).map((x, i) => (<div key={i}><b>{x.a}</b><span>{x.b}</span></div>))}
          </div>
        </section>

        <section style={{ paddingTop: 40 }}>
          <div className="head">
            <h2>Pilih layanan yang Anda cari</h2>
            <p>Setiap fitur punya halaman sendiri agar informasinya lebih fokus.</p>
          </div>
          <div className="grid">
            {TILES.map(([t, d, href, g]) => {
              const [a, b] = g.split(",");
              return (
                <Link key={href} className="card" href={href}>
                  <div className="art" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>Buka halaman</div>
                  <div className="bd"><h3>{t}</h3><p>{d}</p></div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
