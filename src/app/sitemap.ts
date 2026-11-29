import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

// sitemap.xml otomatis: halaman utama + setiap destinasi
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();
  const pages = ["", "/destinasi", "/paket", "/investasi", "/founder", "/info", "/privasi", "/syarat"].map((p) => ({
    url: `${base}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7,
  }));
  let dest: MetadataRoute.Sitemap = [];
  try {
    const rows = await db.destination.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
    dest = rows.map((d) => ({ url: `${base}/destinasi/${d.slug}`, lastModified: d.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 }));
  } catch {
    // database tidak terjangkau: tetap kirim halaman utama
  }
  return [...pages, ...dest];
}
