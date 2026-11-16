"use client";
import { useEffect, useRef, useState } from "react";

type Pkg = { slug: string; name: string; price?: number };
type Props = { packages: Pkg[]; wa: string; defaultSlug?: string; defaultPax?: string; defaultDate?: string };

export default function BookingForm({ packages, wa, defaultSlug, defaultPax, defaultDate }: Props) {
  const [f, setF] = useState({
    name: "", phone: "", email: "",
    packageSlug: defaultSlug && packages.some((p) => p.slug === defaultSlug) ? defaultSlug : packages[0]?.slug ?? "",
    pax: defaultPax || "2", startDate: defaultDate || "", notes: "",
  });
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);

  // Setelah klik "Book Now", gulir ke form dan langsung siap diisi
  useEffect(() => {
    if (!defaultSlug) return;
    box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const t = setTimeout(() => nameInput.current?.focus({ preventScroll: true }), 450);
    return () => clearTimeout(t);
  }, [defaultSlug]);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });
  const pkg = packages.find((p) => p.slug === f.packageSlug);
  const pkgName = pkg?.name ?? "";
  const pax = Math.max(1, Number(f.pax) || 1);
  const total = pkg?.price ? pkg.price * pax : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, notes: f.notes || undefined }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setErr("Gagal mengirim. Periksa nama (min. 2 huruf), nomor WhatsApp (min. 8 angka), dan tanggal, lalu coba lagi.");
    } finally { setBusy(false); }
  }

  const waText = `Halo, saya ${f.name}. Saya ingin memesan paket ${pkgName} untuk ${f.pax} orang, berangkat ${f.startDate}.` +
    (f.notes ? ` Catatan: ${f.notes}` : "");

  if (done)
    return (
      <div className="fbox sticky" id="pesan">
        <h2 style={{ fontSize: 22 }}>Pemesanan terkirim</h2>
        <p style={{ margin: 0 }}>
          Terima kasih, {f.name}. Permintaan paket <b>{pkgName}</b> untuk {f.pax} orang sudah kami terima. Kami akan
          mengonfirmasi ketersediaan dan harga final lewat WhatsApp.
        </p>
        <a className="btn" href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener">
          Lanjutkan chat di WhatsApp
        </a>
      </div>
    );

  return (
    <form ref={box} className="fbox sticky" id="pesan" onSubmit={submit}>
      <h2 style={{ fontSize: 22 }}>Book now</h2>
      <div><label htmlFor="b1">Nama lengkap</label><input ref={nameInput} id="b1" required minLength={2} value={f.name} onChange={set("name")} autoComplete="name" /></div>
      <div className="two">
        <div><label htmlFor="b2">No. WhatsApp</label><input id="b2" required minLength={8} inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>
        <div><label htmlFor="b3">Email (opsional)</label><input id="b3" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></div>
      </div>
      <div className="two">
        <div>
          <label htmlFor="b4">Paket</label>
          <select id="b4" value={f.packageSlug} onChange={set("packageSlug")}>
            {packages.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </div>
        <div><label htmlFor="b5">Peserta</label><input id="b5" type="number" min={1} max={50} required value={f.pax} onChange={set("pax")} /></div>
      </div>
      <div><label htmlFor="b6">Tanggal berangkat</label><input id="b6" type="date" required value={f.startDate} onChange={set("startDate")} /></div>
      <div><label htmlFor="b7">Catatan</label><textarea id="b7" rows={3} placeholder="Kebutuhan khusus, penjemputan, dll." value={f.notes} onChange={set("notes")} /></div>
      {total > 0 && (
        <div className="est">
          <span>Estimasi total ({pax} orang)</span>
          <b>Rp {total.toLocaleString("id-ID")}</b>
          <small>Harga final dikonfirmasi lewat WhatsApp.</small>
        </div>
      )}
      <button className="btn" disabled={busy || packages.length === 0}>{busy ? "Mengirim…" : "Book Now"}</button>
      {err && <div className="err" role="alert">{err}</div>}
    </form>
  );
}
