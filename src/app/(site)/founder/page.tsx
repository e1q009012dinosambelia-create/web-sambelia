import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { getFounder, getSite, getBanner, pairs, initials, safeUrl } from "@/lib/settings";
import { renderRich } from "@/lib/rich";
import PageBackground from "@/components/PageBackground";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Founder" };

export default async function Founder() {
  const [f, s, banner] = await Promise.all([getFounder(), getSite(), getBanner("founder")]);
  const photo = safeUrl(f.photoUrl);
  return (
    <>
    <PageBackground page="founder" />
    <PageHero b={banner} />
    <div className="wrap page-body">
      <div className="fd">
        <div className="av" aria-hidden={photo ? undefined : true}>
          {photo ? <img src={photo} alt={f.name} /> : initials(f.name)}
        </div>
        <div>
          <h1>{f.name}</h1>
          <p className="role">{f.role}</p>
          <div className="rt" style={{ maxWidth: "62ch" }} dangerouslySetInnerHTML={{ __html: renderRich(f.bio) }} />
        </div>
      </div>
      <div className="dg">
        <div>
          <h2 style={{ fontSize: 24 }}>{f.aboutTitle}</h2>
          <div className="rt" style={{ marginTop: 12, maxWidth: "70ch" }} dangerouslySetInnerHTML={{ __html: renderRich(f.aboutText) }} />
          <h2 style={{ fontSize: 24, marginTop: 26 }}>{f.careerTitle}</h2>
          <ul className="tl">
            {pairs(f.career).map((c, i) => (<li key={i}><b>{c.a}</b><span>{c.b}</span></li>))}
          </ul>
        </div>
        <aside className="info">
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>{f.expertiseTitle}</h2>
          <dl style={{ margin: 0 }}>
            {pairs(f.expertise).map((x, i) => (<div key={i}><dt>{x.a}</dt><dd>{x.b}</dd></div>))}
          </dl>
          <a className="btn" href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(f.waMessage)}`} target="_blank" rel="noopener">
            {f.contactButton}
          </a>
          <p style={{ margin: "14px 0 0", fontSize: 14 }}><a href={`mailto:${s.email}`}>{s.email}</a></p>
        </aside>
      </div>
    </div>
    </>
  );
}
