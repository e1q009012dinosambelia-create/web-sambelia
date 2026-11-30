import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PageBackground from "@/components/PageBackground";
import { getBanner } from "@/lib/settings";
import { db } from "@/lib/db";
import { coverBg } from "@/lib/site";
import { getDict, getLang } from "@/lib/lang";
import { catLabel, enOf, pickText } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const en = getLang() === "en";
  return {
    title: en ? "Destinations" : "Destinasi",
    description: en
      ? "Beaches, islets, savanna and villages to visit in Sambelia, East Lombok."
      : "Pantai, gili, savana, dan desa wisata di Sambelia, Lombok Timur.",
    alternates: { canonical: "/destinasi" },
  };
}

export default async function Destinasi({ searchParams }: { searchParams: { kategori?: string } }) {
  const { lang, t } = getDict();
  const [banner, all] = await Promise.all([
    getBanner("destinasi", lang),
    db.destination.findMany({ where: { published: true }, orderBy: { createdAt: "asc" } }),
  ]);
  const cats = Array.from(new Set<string>(all.map((d) => d.category)));
  const k = searchParams.kategori && cats.includes(searchParams.kategori) ? searchParams.kategori : "";
  const list = k ? all.filter((d) => d.category === k) : all;

  return (
    <>
      <PageBackground page="destinasi" />
      <PageHero page="destinasi" b={banner} />
      <div className="wrap page-body">
        <div className="chips">
          <Link scroll={false} className={"chip" + (!k ? " on" : "")} href="/destinasi">{t.dest.all}</Link>
          {cats.map((c) => (
            <Link key={c} scroll={false} className={"chip" + (c === k ? " on" : "")}
              href={`/destinasi?kategori=${encodeURIComponent(c)}`}>
              {catLabel(lang, c)}
            </Link>
          ))}
        </div>
        {list.length === 0 ? (
          <div className="empty">{t.dest.empty}</div>
        ) : (
          <div className="grid">
            {list.map((d) => {
              const e = enOf(d.en);
              const name = pickText(lang, d.name, e.name);
              return (
                <Link key={d.id} className="card" href={`/destinasi/${d.slug}`}>
                  <div className="art" style={{ background: coverBg(d.category, d.photos) }} role="img" aria-label={name}>
                    <span className="chip-on">{catLabel(lang, d.category)}</span>
                  </div>
                  <div className="bd">
                    <h3>{name}</h3>
                    <p>{pickText(lang, d.summary, e.summary)}</p>
                    <span className="tag">{t.dest.seeDetail}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
