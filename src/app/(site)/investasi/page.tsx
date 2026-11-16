import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { getBanner } from "@/lib/settings";
import { db } from "@/lib/db";
import { asPotentials } from "@/lib/site";
import { getSite } from "@/lib/settings";
import Simulator from "@/components/Simulator";
import InquiryForm from "@/components/InquiryForm";
import PotentialGallery from "@/components/PotentialGallery";
import { renderRich } from "@/lib/rich";
import PageBackground from "@/components/PageBackground";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Investasi Desa" };

export default async function Investasi({ searchParams }: { searchParams: { desa?: string } }) {
  const banner = await getBanner("investasi");
  const site = await getSite();
  const villages = await db.village.findMany({ where: { published: true }, orderBy: { id: "asc" } });
  const v = villages.find((x) => x.slug === searchParams.desa) ?? villages[0];
  const pots = v ? asPotentials(v.potentials) : [];

  return (
    <>
    <PageBackground page="investasi" />
    <PageHero b={banner} />
    <div className="wrap page-body">
      {!v ? (
        <div className="empty">Belum ada data desa. Tambahkan lewat dashboard admin.</div>
      ) : (
        <div className="split">
          <nav className="vl" aria-label="Daftar desa">
            {villages.map((x) => (
              <Link key={x.id} scroll={false} href={`/investasi?desa=${x.slug}`} className={x.id === v.id ? "on" : ""}
                aria-current={x.id === v.id ? "page" : undefined}>
                {x.name}
              </Link>
            ))}
          </nav>
          <div>
            <div className="panel">
              <h2>Desa {v.name}</h2>
              <p style={{ margin: 0, color: "var(--mut)" }}>{v.tagline}. Data awal untuk diskusi, belum merupakan studi kelayakan.</p>
              <div className="pot">
                {pots.map((p, i) => (
                  <div key={i} className={p.photos.length ? "has-photo" : ""}>
                    {p.photos.length > 0
                      ? <PotentialGallery photos={p.photos} title={p.judul} />
                      : <div className="ph pot-ph">Foto potensi segera ditambahkan</div>}
                    <div className="pot-bd">
                      {p.sektor && <span className="tag">{p.sektor}</span>}
                      <b>{p.judul}</b>
                      <div className="d rt" dangerouslySetInnerHTML={{ __html: renderRich(p.deskripsi) }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <InquiryForm key={v.id} villageSlug={v.slug} villageName={v.name} wa={site.whatsapp}
              sectors={Array.from(new Set(pots.map((p) => p.judul)))} />
          </div>
        </div>
      )}
      <Simulator />
    </div>
    </>
  );
}
