import PageBackground from "@/components/PageBackground";
import { getSite } from "@/lib/settings";
import { renderRich } from "@/lib/rich";
import { getDict } from "@/lib/lang";
import { pickSetting } from "@/lib/i18n";

// Halaman Kebijakan Privasi / Syarat & Ketentuan, isinya diatur dari admin (Tampilan & teks)
export default async function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const s = await getSite();
  const { lang, t } = getDict();
  const title = kind === "privacy" ? t.legal.privacy : t.legal.terms;
  const body = pickSetting(s, kind === "privacy" ? "privacyText" : "termsText", lang);
  return (
    <>
      <PageBackground page="info" />
      <div className="wrap page">
        <article className="legal">
          <h1>{title}</h1>
          <div className="rt prose" dangerouslySetInnerHTML={{ __html: renderRich(body) }} />
          <p className="fine">{s.siteName} · {s.email} · WhatsApp +{s.whatsapp}</p>
        </article>
      </div>
    </>
  );
}
