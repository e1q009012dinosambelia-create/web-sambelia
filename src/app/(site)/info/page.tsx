import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { getBanner } from "@/lib/settings";
import { getSite, pairs } from "@/lib/settings";
import PageBackground from "@/components/PageBackground";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Info & FAQ" };

export default async function Info() {
  const banner = await getBanner("info");
  const s = await getSite();
  return (
    <>
    <PageBackground page="info" />
    <PageHero b={banner} />
    <div className="wrap page-body">
      <p style={{ color: "var(--mut)", margin: "0 0 22px" }}>
        Belum menemukan jawabannya? Hubungi kami lewat{" "}
        <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener">WhatsApp</a> atau{" "}
        <a href={`mailto:${s.email}`}>{s.email}</a>.
      </p>
      <div className="faq">
        {pairs(s.faq).map((q, i) => (
          <details key={i}><summary>{q.a}</summary><p>{q.b}</p></details>
        ))}
      </div>
    </div>
    </>
  );
}
