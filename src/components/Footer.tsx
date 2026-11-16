import Link from "next/link";
import { getSite } from "@/lib/settings";
import { renderRich } from "@/lib/rich";

export default async function Footer() {
  const s = await getSite();
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="cols">
          <div>
            <h3 style={{ fontSize: 22 }}>{s.siteName}</h3>
            <div className="rt" style={{ marginTop: 10 }} dangerouslySetInnerHTML={{ __html: renderRich(s.footerText) }} />
          </div>
          <div>
            <b>Jelajahi</b>
            <Link href="/destinasi">Destinasi</Link>
            <Link href="/investasi">Investasi desa</Link>
            <Link href="/paket">Paket tour</Link>
            <Link href="/founder">Founder</Link>
          </div>
          <div>
            <b>Kontak</b>
            <a href={`mailto:${s.email}`}>{s.email}</a>
            <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener">WhatsApp +{s.whatsapp}</a>
            <Link href="/paket#pesan">Form pemesanan</Link>
            <Link href="/info">Pertanyaan umum</Link>
          </div>
        </div>
        <small>© {new Date().getFullYear()} {s.siteName}. Data destinasi, harga, dan simulasi bersifat ilustratif dan bukan jaminan hasil.</small>
      </div>
    </footer>
  );
}
