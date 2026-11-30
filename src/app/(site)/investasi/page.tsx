import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PageBackground from "@/components/PageBackground";
import Simulator from "@/components/Simulator";
import InquiryForm from "@/components/InquiryForm";
import PotentialGallery from "@/components/PotentialGallery";
import { getBanner, getSite } from "@/lib/settings";
import { db } from "@/lib/db";
import { asPotentials } from "@/lib/site";
import { renderRich } from "@/lib/rich";
import { getDict, getLang } from "@/lib/lang";
import { enOf, pickText, sectorLabel } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const en = getLang() === "en";
  return {
    title: en ? "Village Investment" : "Investasi Desa",
    description: en
      ? "Business opportunities in the 11 villages of Sambelia, East Lombok, with an illustrative return simulator."
      : "Peluang usaha di 11 desa Sambelia, Lombok Timur, lengkap dengan simulator imbal hasil ilustratif.",
    alternates: { canonical: "/investasi" },
  };
}

export default async function Investasi({ searchParams }: { searchParams: { desa?: string } }) {
  const { lang, t } = getDict();
  const [banner, site, villages] = await Promise.all([
    getBanner("investasi", lang),
    getSite(),
    db.village.findMany({ where: { published: true }, orderBy: { id: "asc" } }),
  ]);
  const v = villages.find((x) => x.slug === searchParams.desa) ?? villages[0];
  const pots = v ? asPotentials(v.potentials) : [];
  const potTitle = (p: (typeof pots)[number]) => pickText(lang, p.judul, p.judulEn);

  return (
    <>
      <PageBackground page="investasi" />
      <PageHero page="investasi" b={banner} />
      <div className="wrap page-body">
        {!v ? (
          <div className="empty">{t.invest.empty}</div>
        ) : (
          <div className="split">
            <nav className="vl" aria-label={t.invest.villages}>
              {villages.map((x) => (
                <Link key={x.id} scroll={false} href={`/investasi?desa=${x.slug}`} className={x.id === v.id ? "on" : ""}
                  aria-current={x.id === v.id ? "page" : undefined}>
                  {x.name}
                </Link>
              ))}
            </nav>
            <div>
              <div className="panel">
                <h2>{lang === "en" ? `${v.name} ${t.invest.village}` : `${t.invest.village} ${v.name}`}</h2>
                <p style={{ margin: 0, color: "var(--mut)" }}>{pickText(lang, v.tagline, enOf(v.en).tagline)}. {t.invest.disclaimer}</p>
                <div className="pot">
                  {pots.map((p, i) => (
                    <div key={i} className={p.photos.length ? "has-photo" : ""}>
                      {p.photos.length > 0
                        ? <PotentialGallery photos={p.photos} title={potTitle(p)} />
                        : <div className="ph pot-ph">{t.invest.photoSoon}</div>}
                      <div className="pot-bd">
                        {p.sektor && <span className="tag">{sectorLabel(lang, p.sektor, p.sektorEn)}</span>}
                        <b>{potTitle(p)}</b>
                        <div className="d rt" dangerouslySetInnerHTML={{ __html: renderRich(pickText(lang, p.deskripsi, p.deskripsiEn)) }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <InquiryForm key={v.id + lang} villageSlug={v.slug} villageName={v.name} wa={site.whatsapp} t={t.inquiry}
                sectors={Array.from(new Set(pots.map(potTitle)))} />
            </div>
          </div>
        )}
        <Simulator t={t.sim} />
      </div>
    </>
  );
}
