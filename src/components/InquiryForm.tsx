"use client";
import { useEffect, useState } from "react";
import { fill, type Dict } from "@/lib/i18n";
import { track, visitSource } from "@/lib/track";

type Props = { villageSlug: string; villageName: string; sectors: string[]; wa: string; t: Dict["inquiry"] };

export default function InquiryForm({ villageSlug, villageName, sectors, wa, t }: Props) {
  const [f, setF] = useState({ name: "", phone: "", email: "", sector: sectors[0] ?? "", budget: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => { visitSource(); }, []);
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
          source: visitSource(), website: f.website,
        }),
      });
      if (!res.ok) throw new Error();
      track("investor_inquiry", { village: villageSlug });
      setDone(true);
    } catch {
      setErr(t.err);
    } finally { setBusy(false); }
  }

  const waText = fill(t.waMsg, { name: f.name, v: villageName }) +
    (f.sector ? ` (${f.sector})` : "") + (f.budget ? ` ~Rp ${f.budget} jt` : "");

  if (done)
    return (
      <div className="fbox" style={{ marginTop: 22 }} role="status">
        <h3 style={{ fontSize: 20 }}>{fill(t.doneTitle, { name: f.name })}</h3>
        <p style={{ margin: 0 }}>{fill(t.doneText, { v: villageName })}</p>
        <a className="btn" href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener"
          onClick={() => track("whatsapp_click", { from: "investor" })}>
          {t.wa}
        </a>
      </div>
    );

  return (
    <form className="fbox" style={{ marginTop: 22 }} onSubmit={submit}>
      <h3 style={{ fontSize: 20 }}>{fill(t.title, { v: villageName })}</h3>
      <div className="hp" aria-hidden="true">
        <label htmlFor="i-web">Website</label>
        <input id="i-web" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} />
      </div>
      <div className="two">
        <div><label htmlFor="i1">{t.name}</label><input id="i1" required minLength={2} value={f.name} onChange={set("name")} autoComplete="name" /></div>
        <div><label htmlFor="i2">{t.phone}</label><input id="i2" required minLength={8} inputMode="tel" pattern="[+0-9 ().-]{8,20}" placeholder="+62…" value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>
      </div>
      <div className="two">
        <div><label htmlFor="i3">{t.email}</label><input id="i3" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></div>
        <div><label htmlFor="i4">{t.budget}</label><input id="i4" type="number" min={0} inputMode="numeric" value={f.budget} onChange={set("budget")} /></div>
      </div>
      <div>
        <label htmlFor="i5">{t.sector}</label>
        <select id="i5" value={f.sector} onChange={set("sector")}>
          {sectors.map((s) => <option key={s}>{s}</option>)}
          <option>{t.other}</option>
        </select>
      </div>
      <div><label htmlFor="i6">{t.message}</label><textarea id="i6" rows={3} value={f.message} onChange={set("message")} /></div>
      <button className="btn" disabled={busy}>{busy ? t.sending : t.submit}</button>
      {err && <div className="err" role="alert">{err}</div>}
    </form>
  );
}
