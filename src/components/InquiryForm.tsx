"use client";
import { useState } from "react";

type Props = { villageSlug: string; villageName: string; sectors: string[]; wa: string };

export default function InquiryForm({ villageSlug, villageName, sectors, wa }: Props) {
  const [f, setF] = useState({ name: "", phone: "", email: "", sector: sectors[0] ?? "", budget: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          villageSlug, name: f.name, phone: f.phone, email: f.email, sector: f.sector,
          budgetIdrM: f.budget ? Number(f.budget) : undefined, message: f.message || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setErr("Gagal mengirim. Periksa nama (min. 2 huruf) dan nomor WhatsApp (min. 8 angka), lalu coba lagi.");
    } finally { setBusy(false); }
  }

  const waText = `Halo, saya ${f.name}. Saya tertarik berinvestasi di Desa ${villageName}, Sambelia` +
    (f.sector ? ` (sektor: ${f.sector})` : "") + (f.budget ? `, perkiraan modal Rp ${f.budget} juta` : "") + ". Mohon profil investasinya.";

  if (done)
    return (
      <div className="fbox" style={{ marginTop: 22 }}>
        <h3 style={{ fontSize: 20 }}>Terima kasih, {f.name}.</h3>
        <p style={{ margin: 0 }}>Permintaan profil investasi Desa {villageName} sudah kami terima. Tim kami akan menghubungi Anda.</p>
        <a className="btn" href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener">
          Percepat lewat WhatsApp
        </a>
      </div>
    );

  return (
    <form className="fbox" style={{ marginTop: 22 }} onSubmit={submit}>
      <h3 style={{ fontSize: 20 }}>Minta profil investasi Desa {villageName}</h3>
      <div className="two">
        <div><label htmlFor="i1">Nama</label><input id="i1" required minLength={2} value={f.name} onChange={set("name")} autoComplete="name" /></div>
        <div><label htmlFor="i2">No. WhatsApp</label><input id="i2" required minLength={8} inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>
      </div>
      <div className="two">
        <div><label htmlFor="i3">Email (opsional)</label><input id="i3" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></div>
        <div><label htmlFor="i4">Perkiraan modal (juta Rp)</label><input id="i4" type="number" min={0} value={f.budget} onChange={set("budget")} /></div>
      </div>
      <div>
        <label htmlFor="i5">Sektor yang diminati</label>
        <select id="i5" value={f.sector} onChange={set("sector")}>
          {sectors.map((s) => <option key={s}>{s}</option>)}
          <option>Lainnya</option>
        </select>
      </div>
      <div><label htmlFor="i6">Pesan (opsional)</label><textarea id="i6" rows={3} value={f.message} onChange={set("message")} /></div>
      <button className="btn" disabled={busy}>{busy ? "Mengirim…" : "Kirim permintaan"}</button>
      {err && <div className="err" role="alert">{err}</div>}
    </form>
  );
}
