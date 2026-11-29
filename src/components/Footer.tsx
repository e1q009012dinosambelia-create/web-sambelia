import Link from "next/link";
import { getSite } from "@/lib/settings";
import { renderRich } from "@/lib/rich";
import { getDict } from "@/lib/lang";
import { pickSetting } from "@/lib/i18n";

export default async function Footer() {
  const s = await getSite();
  const { lang, t } = getDict();
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="cols">
          <div>
            <h3 style={{ fontSize: 22 }}>{s.siteName}</h3>
            <div className="rt" style={{ marginTop: 10 }} dangerouslySetInnerHTML={{ __html: renderRich(pickSetting(s, "footerText", lang)) }} />
          </div>
          <div>
            <b>{t.footer.explore}</b>
            <Link href="/destinasi">{t.nav.destinations}</Link>
            <Link href="/paket">{t.nav.packages}</Link>
            <Link href="/investasi">{t.nav.invest}</Link>
            <Link href="/founder">{t.nav.founder}</Link>
            <Link href="/info">{t.footer.faq}</Link>
          </div>
          <div>
            <b>{t.footer.contact}</b>
            <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener">WhatsApp +{s.whatsapp}</a>
            <a href={`mailto:${s.email}`}>{s.email}</a>
            <span className="foot-addr">{t.info.address}</span>
            <Link href="/paket#pesan">{t.footer.bookingForm}</Link>
          </div>
        </div>
        <div className="foot-legal">
          <Link href="/privasi">{t.footer.privacy}</Link>
          <Link href="/syarat">{t.footer.terms}</Link>
        </div>
        <small>© {new Date().getFullYear()} {s.siteName}. {t.footer.disclaimer}</small>
      </div>
    </footer>
  );
}
