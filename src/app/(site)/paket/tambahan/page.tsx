import type { Metadata } from "next";
import PageBackground from "@/components/PageBackground";
import PageHero from "@/components/PageHero";
import AddonPicker from "@/components/AddonPicker";
import { db } from "@/lib/db";
import { getSite, type Banner } from "@/lib/settings";
import { getDict } from "@/lib/lang";
import { enOf, pickText } from "@/lib/i18n";
import { parseAddons } from "@/lib/addons";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  // halaman langkah pemesanan: tidak perlu muncul di Google
  return { title: "Add-ons", robots: { index: false, follow: false } };
}

// Langkah 2 pemesanan: penawaran makan & aktivitas tambahan
export default async function Tambahan() {
  const { lang, t } = getDict();
  const [site, all] = await Promise.all([
    getSite(),
    db.package.findMany({ where: { published: true }, orderBy: { id: "asc" } }),
  ]);
  const addons = parseAddons(site.addons ?? "", site.addonsEn ?? "", lang);
  const packages = all.map((p) => ({
    slug: p.slug, name: pickText(lang, p.name, enOf(p.en).name), price: p.priceIdr,
    photo: p.photos.find((u) => /^https?:\/\//.test(u)) ?? "",
  }));
  const a = t.addons;
  const banner = { title: a.title, intro: a.intro, media: "gradient", image: "", video: "", shade: "45", colorA: "#0c3236", colorB: "" } as unknown as Banner;

  return (
    <>
      <PageBackground page="paket" />
      <PageHero page="paket" b={banner} compact eyebrow={a.eyebrow} />
      <div className="wrap page-body">
        <AddonPicker addons={addons} packages={packages} wa={site.whatsapp} t={a} tb={t.booking} />
      </div>
    </>
  );
}
