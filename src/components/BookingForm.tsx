"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fill, type Dict } from "@/lib/i18n";
import { track, visitSource } from "@/lib/track";
import { useRouter } from "next/navigation";
import { loadDraft, saveDraft } from "@/lib/booking-draft";

type Pkg = { slug: string; name: string; price?: number };
type Props = {
  packages: Pkg[]; wa: string; t: Dict["booking"]; tLegal: Dict["legal"];
  defaultSlug?: string; defaultPax?: string; defaultDate?: string; defaultFlexible?: boolean;
  /** bila ada tambahan (makan/aktivitas), Book Now membuka halaman tambahan dulu */
  hasAddons?: boolean;
};

export default function BookingForm({ packages, wa, t, tLegal, defaultSlug, defaultPax, defaultDate, defaultFlexible, hasAddons }: Props) {
  const router = useRouter();
  const [f, setF] = useState({
    name: "", phone: "", email: "",
    packageSlug: defaultSlug && packages.some((p) => p.slug === defaultSlug) ? defaultSlug : packages[0]?.slug ?? "",
    pax: defaultPax && Number(defaultPax) > 0 ? String(Math.min(50, Number(defaultPax))) : "2",
    startDate: defaultDate || "", notes: "", website: "",
  });
  const [flexible, setFlexible] = useState(!!defaultFlexible);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const today = new Date().toISOString().slice(0, 10);

  // Kembali dari halaman tambahan ("Ubah detail"): isi ulang form dari draf
  useEffect(() => {
    const d = loadDraft();
    if (!d || !packages.some((p) => p.slug === d.packageSlug)) return;
    setF({ name: d.name, phone: d.phone, email: d.email, packageSlug: defaultSlug && packages.some((p) => p.slug === defaultSlug) ? defaultSlug : d.packageSlug,
      pax: d.pax, startDate: d.startDate, notes: d.notes, website: "" });
    setFlexible(d.flexible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Setelah klik "Book Now", gulir ke form dan langsung siap diisi
  useEffect(() => {
    visitSource();
    if (!defaultSlug) return;
    box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const tm = setTimeout(() => nameInput.current?.focus({ preventScroll: true }), 450);
    return () => clearTimeout(tm);
  }, [defaultSlug]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });
  const pkg = packages.find((p) => p.slug === f.packageSlug);
  const pkgName = pkg?.name ?? "";
  const pax = Math.max(1, Number(f.pax) || 1);
  const total = pkg?.price ? pkg.price * pax : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Ada penawaran tambahan: simpan isian, lalu buka halaman tambahan (pengiriman dilakukan di sana)
    if (hasAddons) {
      saveDraft({ ...f, flexible });
      track("booking_addons_view", { package: f.packageSlug, pax });
      router.push("/paket/tambahan");
      return;
    }
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, notes: f.notes || undefined, flexible, source: visitSource() }),
      });
      if (!res.ok) throw new Error();
      track("booking_submitted", { package: f.packageSlug, pax, value: total, currency: "IDR" });
      setDone(true);
    } catch {
      setErr(t.err);
    } finally { setBusy(false); }
  }

  const waText = fill(t.waMsg, { name: f.name, pkg: pkgName, pax: f.pax, date: f.startDate }) +
    (flexible ? ` (${t.flexNote})` : "") + (f.notes ? ` ${t.notes}: ${f.notes}` : "");

  if (done)
    return (
      <div className="fbox sticky" id="pesan" role="status">
        <div className="done-ic" aria-hidden="true">✓</div>
        <h2 style={{ fontSize: 22 }}>{t.doneTitle}</h2>
        <p style={{ margin: 0 }}>{fill(t.doneText, { name: f.name, pkg: pkgName, pax: f.pax })}</p>
        <a className="btn" href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener"
          onClick={() => track("whatsapp_click", { from: "booking" })}>
          {t.wa}
        </a>
      </div>
    );

  return (
    <form ref={box} className="fbox sticky" id="pesan" onSubmit={submit} noValidate={false}>
      <h2 style={{ fontSize: 22 }}>{t.title}</h2>
      {/* jebakan bot: disembunyikan dari pengunjung */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="b-web">Website</label>
        <input id="b-web" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} />
      </div>
      <div><label htmlFor="b1">{t.name}</label><input ref={nameInput} id="b1" required minLength={2} value={f.name} onChange={set("name")} autoComplete="name" /></div>
      <div className="two">
        <div><label htmlFor="b2">{t.phone}</label><input id="b2" required minLength={8} inputMode="tel" pattern="[+0-9 ().-]{8,20}" placeholder="+62…" value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>
        <div><label htmlFor="b3">{t.email}</label><input id="b3" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></div>
      </div>
      <div className="two">
        <div>
          <label htmlFor="b4">{t.package}</label>
          <select id="b4" value={f.packageSlug} onChange={set("packageSlug")}>
            {packages.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </div>
        <div><label htmlFor="b5">{t.pax}</label><input id="b5" type="number" min={1} max={50} required value={f.pax} onChange={set("pax")} /></div>
      </div>
      <div>
        <label htmlFor="b6">{t.date}</label>
        <input id="b6" type="date" required min={today} value={f.startDate} onChange={set("startDate")} />
        <label className="check" style={{ marginTop: 8 }}>
          <input type="checkbox" checked={flexible} onChange={(e) => setFlexible(e.target.checked)} /> {t.flexible}
        </label>
      </div>
      <div><label htmlFor="b7">{t.notes}</label><textarea id="b7" rows={3} placeholder={t.notesPh} value={f.notes} onChange={set("notes")} /></div>
      {total > 0 && (
        <div className="est" aria-live="polite">
          <span>{t.estimate} ({pax} {t.people})</span>
          <b>Rp {total.toLocaleString("id-ID")}</b>
          <small>{t.estimateNote}</small>
        </div>
      )}
      <button className="btn btn-lg" disabled={busy || packages.length === 0}>{busy ? t.sending : t.submit}</button>
      {err && <div className="err" role="alert">{err}</div>}
      <p className="fine">
        {t.agree} <Link href="/syarat">{tLegal.terms}</Link> {t.and} <Link href="/privasi">{tLegal.privacy}</Link>.
      </p>
    </form>
  );
}
