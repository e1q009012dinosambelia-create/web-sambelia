import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { getBanner } from "@/lib/settings";
import { db } from "@/lib/db";
import { coverBg } from "@/lib/site";
import PageBackground from "@/components/PageBackground";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Destinasi" };

export default async function Destinasi({ searchParams }: { searchParams: { kategori?: string } }) {
  const banner = await getBanner("destinasi");
  const all = await db.destination.findMany({ where: { published: true }, orderBy: { createdAt: "asc" } });
  const cats = ["Semua", ...Array.from(new Set<string>(all.map((d) => d.category)))];
  const k = searchParams.kategori && cats.includes(searchParams.kategori) ? searchParams.kategori : "Semua";
  const list = k === "Semua" ? all : all.filter((d) => d.category === k);

  return (
    <>
    <PageBackground page="destinasi" />
    <PageHero b={banner} />
    <div className="wrap page-body">
      <div className="chips">
        {cats.map((c) => (
          <Link key={c} scroll={false} className={"chip" + (c === k ? " on" : "")}
            href={c === "Semua" ? "/destinasi" : `/destinasi?kategori=${encodeURIComponent(c)}`}>
            {c}
          </Link>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="empty">Belum ada destinasi. Tambahkan lewat dashboard admin.</div>
      ) : (
        <div className="grid">
          {list.map((d) => (
            <Link key={d.id} className="card" href={`/destinasi/${d.slug}`}>
              <div className="art" style={{ background: coverBg(d.category, d.photos) }}>{d.category}</div>
              <div className="bd">
                <h3>{d.name}</h3>
                <p>{d.summary}</p>
                <span className="tag">Lihat detail</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
    </>
  );
}
