"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dict } from "@/lib/i18n";
import { track } from "@/lib/track";

// Form pencarian paket di Beranda: hasilnya membuka halaman Paket Tour yang sudah terfilter
export default function SearchForm({ t }: { t: Dict["search"] }) {
  const router = useRouter();
  const [minat, setMinat] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [fleksibel, setFleksibel] = useState(false);
  const [peserta, setPeserta] = useState(2);
  const [durasi, setDurasi] = useState("");
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const q = new URLSearchParams();
    if (minat) q.set("minat", minat);
    if (durasi) q.set("durasi", durasi);
    q.set("peserta", String(peserta));
    if (tanggal) q.set("tanggal", tanggal);
    if (fleksibel) q.set("fleksibel", "1");
    track("search_tours", { minat: minat || "semua", durasi: durasi || "semua", peserta });
    router.push(`/paket?${q.toString()}#hasil`);
  }

  return (
    <form className="search" onSubmit={submit} aria-label={t.title}>
      <div className="sf">
        <label htmlFor="sf-minat">{t.interest}</label>
        <select id="sf-minat" value={minat} onChange={(e) => setMinat(e.target.value)}>
          <option value="">{t.anyInterest}</option>
          <option value="pantai">{t.interests.beach}</option>
          <option value="pendakian">{t.interests.hike}</option>
          <option value="budaya">{t.interests.culture}</option>
          <option value="investor">{t.interests.invest}</option>
        </select>
      </div>
      <div className="sf">
        <label htmlFor="sf-tgl">{t.date}</label>
        <input id="sf-tgl" type="date" min={today} value={tanggal} onChange={(e) => setTanggal(e.target.value)} aria-describedby="sf-tgl-hint" />
        <label className="check">
          <input type="checkbox" checked={fleksibel} onChange={(e) => setFleksibel(e.target.checked)} /> {t.flexible}
        </label>
        <span id="sf-tgl-hint" className="sr-only">{t.dateHint}</span>
      </div>
      <div className="sf">
        <span className="lbl" id="sf-pax-l">{t.pax}</span>
        <div className="stepper" role="group" aria-labelledby="sf-pax-l">
          <button type="button" onClick={() => setPeserta(Math.max(1, peserta - 1))} aria-label={t.paxDown} disabled={peserta <= 1}>−</button>
          <output aria-live="polite">{peserta}</output>
          <button type="button" onClick={() => setPeserta(Math.min(50, peserta + 1))} aria-label={t.paxUp} disabled={peserta >= 50}>+</button>
        </div>
      </div>
      <div className="sf">
        <label htmlFor="sf-durasi">{t.duration}</label>
        <select id="sf-durasi" value={durasi} onChange={(e) => setDurasi(e.target.value)}>
          <option value="">{t.anyDuration}</option>
          <option value="1">{t.d1}</option>
          <option value="2-3">{t.d23}</option>
          <option value="4">{t.d4}</option>
        </select>
      </div>
      <button className="btn sf-go" disabled={busy}>{busy ? t.searching : t.submit}</button>
    </form>
  );
}
