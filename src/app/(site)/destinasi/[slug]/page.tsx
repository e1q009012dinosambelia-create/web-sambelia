import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { coverBg } from "@/lib/site";
import { renderRich } from "@/lib/rich";
import PageBackground from "@/components/PageBackground";

export const dynamic = "force-dynamic";

type P = { params: { slug: string } };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await db.destination.findUnique({ where: { slug: params.slug } });
  return { title: d?.name ?? "Destinasi", description: d?.summary };
}

export default async function DetailDestinasi({ params }: P) {
  const d = await db.destination.findUnique({ where: { slug: params.slug } });
  if (!d || !d.published) notFound();

  const text = d.description.replace(/<[^>]+>/g, "").trim()
    ? d.description
    : `${d.summary}\n\nDeskripsi lengkap destinasi ini akan segera ditambahkan.`;
  const info: [string, string | null][] = [
    ["Lokasi", d.location], ["Jam buka", d.hours], ["Tiket", d.ticket], ["Waktu terbaik", d.bestTime], ["Tips", d.tips],
  ];

  return (
    <>
    <PageBackground page="destinasi" />
    <div className="wrap page">
      <Link className="btn alt" href="/destinasi">← Semua destinasi</Link>
      <div className="dh" style={{ background: `linear-gradient(180deg, transparent 35%, rgba(0,0,0,.6)), ${coverBg(d.category, d.photos)}` }}>
        <div><span className="tag">{d.category}</span><h1>{d.name}</h1></div>
      </div>
      <div className="dg">
        <div>
          <h2 style={{ fontSize: 24 }}>Tentang destinasi</h2>
          <div className="rt" style={{ marginTop: 12, maxWidth: "70ch" }} dangerouslySetInnerHTML={{ __html: renderRich(text) }} />
          <h2 style={{ fontSize: 24, marginTop: 26 }}>Galeri</h2>
          <div className="gal">
            {d.photos.length > 0
              ? d.photos.map((u, i) => <img key={i} src={u} alt={`${d.name} ${i + 1}`} loading="lazy" />)
              : [1, 2, 3].map((i) => <div key={i} className="ph">Foto segera ditambahkan</div>)}
          </div>
        </div>
        <aside className="info">
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Informasi</h2>
          <dl style={{ margin: 0 }}>
            {info.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v || "Segera dilengkapi"}</dd></div>))}
          </dl>
          <Link className="btn" href="/paket">Lihat paket tour</Link>
        </aside>
      </div>
    </div>
    </>
  );
}
