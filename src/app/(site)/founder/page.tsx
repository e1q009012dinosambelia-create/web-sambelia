import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PageBackground from "@/components/PageBackground";
import { getFounder, getSite, getBanner, pairs, initials, safeUrl } from "@/lib/settings";
import { renderRich } from "@/lib/rich";
import { getDict, getLang } from "@/lib/lang";
import { pickSetting } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const en = getLang() === "en";
  return { title: en ? "Founder" : "Founder", alternates: { canonical: "/founder" } };
}

export default async function Founder() {
  const { lang } = getDict();
  const [f, s, banner] = await Promise.all([getFounder(), getSite(), getBanner("founder", lang)]);
  const g = (k: string) => pickSetting(f, k, lang);
  const photo = safeUrl(f.photoUrl);
  return (
    <>
      <PageBackground page="founder" />
      <PageHero page="founder" b={banner} />
      <div className="wrap page-body">
        <div className="fd">
          <div className="av" aria-hidden={photo ? undefined : true}>
            {photo ? <img src={photo} alt={f.name} /> : initials(f.name)}
          </div>
          <div>
            {/* H1 halaman ada di banner; nama memakai H2 agar hanya ada satu H1 */}
            <h2 className="fd-name">{f.name}</h2>
            <p className="role">{g("role")}</p>
            <div className="rt" style={{ maxWidth: "62ch" }} dangerouslySetInnerHTML={{ __html: renderRich(g("bio")) }} />
          </div>
        </div>
        <div className="dg">
          <div>
            <h2 style={{ fontSize: 24 }}>{g("aboutTitle")}</h2>
            <div className="rt prose" style={{ marginTop: 12 }} dangerouslySetInnerHTML={{ __html: renderRich(g("aboutText")) }} />
            <h2 style={{ fontSize: 24, marginTop: 26 }}>{g("careerTitle")}</h2>
            <ul className="tl">
              {pairs(g("career")).map((c, i) => (<li key={i}><b>{c.a}</b><span>{c.b}</span></li>))}
            </ul>
          </div>
          <aside className="info">
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>{g("expertiseTitle")}</h2>
            <dl style={{ margin: 0 }}>
              {pairs(g("expertise")).map((x, i) => (<div key={i}><dt>{x.a}</dt><dd>{x.b}</dd></div>))}
            </dl>
            <a className="btn" href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(g("waMessage"))}`} target="_blank" rel="noopener">
              {g("contactButton")}
            </a>
            <p style={{ margin: "14px 0 0", fontSize: 14 }}><a href={`mailto:${s.email}`}>{s.email}</a></p>
          </aside>
        </div>
      </div>
    </>
  );
}
