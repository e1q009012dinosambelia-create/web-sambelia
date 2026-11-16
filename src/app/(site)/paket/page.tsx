import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { getBanner } from "@/lib/settings";
import { db } from "@/lib/db";
import { rupiah, SCOPE_LABEL } from "@/lib/site";
import { getSite } from "@/lib/settings";
import BookingForm from "@/components/BookingForm";
import PageBackground from "@/components/PageBackground";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Paket Tour" };

type SP = { wilayah?: string; paket?: string; peserta?: string; tanggal?: string };

export default async function Paket({ searchParams }: { searchParams: SP }) {
  const banner = await getBanner("paket");
  const site = await getSite();
  const all = await db.package.findMany({ where: { published: true }, orderBy: { id: "asc" } });
  const w = searchParams.wilayah === "sambelia" ? "SAMBELIA" : searchParams.wilayah === "sekitar" ? "SEKITAR" : "";
  const list = w ? all.filter((p) => p.scope === w) : all;
  const filters: [string, string, string][] = [["", "Semua", "/paket"], ["SAMBELIA", "Sambelia", "/paket?wilayah=sambelia"], ["SEKITAR", "Sambelia & sekitar", "/paket?wilayah=sekitar"]];

  return (
    <>
    <PageBackground page="paket" />
    <PageHero b={banner} />
    <div className="wrap page-body">
      <div className="chips">
        {filters.map(([k, label, href]) => (
          <Link key={label} scroll={false} href={href} className={"chip" + (k === w ? " on" : "")}>{label}</Link>
        ))}
      </div>
      <div className="pk">
        <div>
          {list.length === 0 && <div className="empty">Belum ada paket di kategori ini.</div>}
          {list.map((p) => (
            <article key={p.id} className="pkc">
              {p.photos[0] && /^https?:\/\//.test(p.photos[0]) && <img className="pk-img" src={p.photos[0]} alt={p.name} loading="lazy" />}
              <span className="tag">{p.duration}</span>{" "}
              <span className="tag out">{SCOPE_LABEL[p.scope] ?? p.scope}</span>
              <h2>{p.name}</h2>
              <div className="inc">{p.includes.map((i) => <span key={i} className="tag out">{i}</span>)}</div>
              <details>
                <summary>Rencana perjalanan</summary>
                <ul>{p.itinerary.map((i, k) => <li key={k}>{i}</li>)}</ul>
              </details>
              <div className="pk-foot">
                <div className="price">{rupiah(p.priceIdr)} <small>/ orang</small></div>
                <Link className="btn book" scroll={false} href={`/paket?paket=${p.slug}${w ? `&wilayah=${w.toLowerCase()}` : ""}#pesan`}>
                  Book Now →
                </Link>
              </div>
            </article>
          ))}
        </div>
        <BookingForm
          key={searchParams.paket ?? "x"}
          packages={all.map((p) => ({ slug: p.slug, name: p.name, price: p.priceIdr }))}
          wa={site.whatsapp}
          defaultSlug={searchParams.paket}
          defaultPax={searchParams.peserta}
          defaultDate={searchParams.tanggal}
        />
      </div>
    </div>
    </>
  );
}
