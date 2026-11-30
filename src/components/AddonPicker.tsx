"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Addon } from "@/lib/addons";
import { clearDraft, loadDraft, type Draft } from "@/lib/booking-draft";
import { fill, type Dict } from "@/lib/i18n";
import { track, visitSource } from "@/lib/track";

type Pkg = { slug: string; name: string; price: number; photo: string };
type Props = { addons: Addon[]; packages: Pkg[]; wa: string; t: Dict["addons"]; tb: Dict["booking"] };

const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");

// Ikon garis untuk makan (sesuai waktu makan) dan aktivitas
function Icon({ a }: { a: Addon }) {
  const n = a.name.toLowerCase();
  const d = /sarapan|breakfast|pagi/.test(n)
    ? "M5 11h12a4 4 0 0 1 0 8H5v-8Zm12 2h1.5a2 2 0 0 1 0 4H17M8 4c0 1.5 1.5 1.5 1.5 3M12 4c0 1.5 1.5 1.5 1.5 3"
    : /siang|lunch/.test(n)
      ? "M3 13h18M5 13a7 7 0 0 0 14 0M12 3v3M5.6 5.6l2 2M18.4 5.6l-2 2"
      : /malam|dinner/.test(n)
        ? "M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-2.5 5-2.5 8h2.5v10M20 4a8 8 0 0 1-3 0"
        : "M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5Z";
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AddonPicker({ addons, packages, wa, t, tb }: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [ready, setReady] = useState(false);
  const [sel, setSel] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => { setDraft(loadDraft()); setReady(true); }, []);

  const pkg = packages.find((p) => p.slug === draft?.packageSlug);
  const pax = Math.max(1, Number(draft?.pax) || 1);
  const base = pkg ? pkg.price * pax : 0;
  const chosen = useMemo(() => addons.filter((a) => sel[a.id]).map((a) => ({ a, qty: sel[a.id], sum: a.price * sel[a.id] })), [addons, sel]);
  const extra = chosen.reduce((n, c) => n + c.sum, 0);
  const total = base + extra;

  const toggle = (a: Addon) => setSel((s) => {
    const n = { ...s };
    if (n[a.id]) delete n[a.id]; else n[a.id] = a.unit === "person" ? pax : 1;
    return n;
  });
  const setQty = (a: Addon, q: number) => setSel((s) => {
    const n = { ...s };
    if (q <= 0) delete n[a.id]; else n[a.id] = Math.min(200, q);
    return n;
  });

  async function send(withAddons: boolean) {
    if (!draft) return;
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft, flexible: draft.flexible, notes: draft.notes || undefined, source: visitSource(),
          addons: withAddons ? chosen.map((c) => ({ id: c.a.id, qty: c.qty })) : undefined,
        }),
      });
      if (!res.ok) throw new Error();
      track("booking_submitted", { package: draft.packageSlug, pax, value: withAddons ? total : base, currency: "IDR", addons: withAddons ? chosen.length : 0 });
      if (!withAddons) setSel({});
      setDone(true);
      clearDraft();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErr(tb.err);
    } finally { setBusy(false); }
  }

  if (!ready) return <div className="ao-wait" aria-busy="true" />;

  if (!draft || !pkg) {
    return (
      <div className="empty">
        <p style={{ margin: "0 0 14px" }}>{t.missing}</p>
        <Link className="btn" href="/paket#pesan">{t.back}</Link>
      </div>
    );
  }

  const extrasText = chosen.map((c) => `${c.a.name} ×${c.qty}`).join(", ");
  const waText = fill(tb.waMsg, { name: draft.name, pkg: pkg.name, pax: String(pax), date: draft.startDate }) +
    (draft.flexible ? ` (${tb.flexNote})` : "") + (extrasText ? ` ${t.waExtras}: ${extrasText}.` : "") +
    (draft.notes ? ` ${tb.notes}: ${draft.notes}` : "");

  if (done) {
    return (
      <div className="ao-done fbox" role="status">
        <div className="done-ic" aria-hidden="true">✓</div>
        <h2>{tb.doneTitle}</h2>
        <p style={{ margin: 0 }}>{fill(tb.doneText, { name: draft.name, pkg: pkg.name, pax: String(pax) })}</p>
        {chosen.length > 0 && (
          <ul className="ao-lines">
            {chosen.map((c) => <li key={c.a.id}><span>{c.a.name} × {c.qty}</span><b>{rp(c.sum)}</b></li>)}
            <li className="ao-total"><span>{t.total}</span><b>{rp(total)}</b></li>
          </ul>
        )}
        <a className="btn btn-lg" href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener"
          onClick={() => track("whatsapp_click", { from: "booking_addons" })}>{tb.wa}</a>
      </div>
    );
  }

  const meals = addons.filter((a) => a.cat === "meal");
  const acts = addons.filter((a) => a.cat === "activity");

  const card = (a: Addon) => {
    const q = sel[a.id] || 0;
    return (
      <article key={a.id} className={"ao-card" + (q ? " on" : "") + (a.img ? " has-img" : "")}>
        {a.img ? <div className="ao-img" style={{ backgroundImage: `url("${a.img}")` }} /> : <div className="ao-ic"><Icon a={a} /></div>}
        <div className="ao-bd">
          <h3>{a.name}</h3>
          {a.desc && <p>{a.desc}</p>}
          <div className="ao-foot">
            <span className="ao-price">{rp(a.price)} <small>{a.unit === "group" ? t.perGroup : t.perPerson}</small></span>
            {q ? (
              <div className="ao-qty" role="group" aria-label={`${t.qty} ${a.name}`}>
                <button type="button" onClick={() => setQty(a, q - 1)} aria-label={q === 1 ? t.remove : "−"}>−</button>
                <output aria-live="polite">{q}</output>
                <button type="button" onClick={() => setQty(a, q + 1)} aria-label="+">+</button>
              </div>
            ) : (
              <button type="button" className="btn sm alt" onClick={() => toggle(a)}>+ {t.add}</button>
            )}
          </div>
        </div>
        {q > 0 && <span className="ao-badge">✓ {t.added}</span>}
      </article>
    );
  };

  return (
    <>
      <ol className="ao-steps" aria-label="Langkah pemesanan">
        <li className="done"><span>✓</span>{t.step1}</li>
        <li className="cur" aria-current="step"><span>2</span>{t.step2}</li>
        <li><span>3</span>{t.step3}</li>
      </ol>

      <div className="ao-grid">
        <div>
          {meals.length > 0 && (
            <section className="ao-sec" aria-labelledby="ao-m">
              <h2 id="ao-m">{t.meals}</h2>
              <p className="ao-sub">{t.mealsSub}</p>
              <div className="ao-list meals">{meals.map(card)}</div>
            </section>
          )}
          {acts.length > 0 && (
            <section className="ao-sec" aria-labelledby="ao-a">
              <h2 id="ao-a">{t.activities}</h2>
              <p className="ao-sub">{t.activitiesSub}</p>
              <div className="ao-list">{acts.map(card)}</div>
            </section>
          )}
        </div>

        <aside className="ao-sum fbox sticky" aria-labelledby="ao-s">
          {pkg.photo && <div className="ao-sum-img" style={{ backgroundImage: `url("${pkg.photo}")` }} />}
          <h2 id="ao-s">{t.summary}</h2>
          <div className="ao-trip">
            <b>{pkg.name}</b>
            <span>{draft.startDate ? `${t.date} ${new Date(draft.startDate + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}` : ""}
              {draft.flexible ? ` · ${t.flexible}` : ""}</span>
            <span>{pax} {t.guests} · {draft.name}</span>
            <Link href="/paket#pesan" className="ao-edit">{t.edit}</Link>
          </div>
          <ul className="ao-lines">
            <li><span>{t.tour} ({pax} × {rp(pkg.price)})</span><b>{rp(base)}</b></li>
            {chosen.length === 0 && <li className="ao-none">{t.noExtras}</li>}
            {chosen.map((c) => <li key={c.a.id}><span>{c.a.name} × {c.qty}</span><b>{rp(c.sum)}</b></li>)}
            <li className="ao-total"><span>{t.total}</span><b>{rp(total)}</b></li>
          </ul>
          <button type="button" className="btn btn-lg" disabled={busy} onClick={() => send(true)}>{busy ? t.sending : t.confirm}</button>
          {chosen.length > 0 && <button type="button" className="ao-skip" disabled={busy} onClick={() => send(false)}>{t.skip}</button>}
          {err && <div className="err" role="alert">{err}</div>}
          <p className="fine">{t.note}</p>
        </aside>
      </div>

      {/* HP: total & tombol konfirmasi selalu terlihat di bawah layar */}
      <div className="ao-bar">
        <span>{t.total}<b>{rp(total)}</b></span>
        <button type="button" className="btn" disabled={busy} onClick={() => send(true)}>{busy ? t.sending : t.confirm}</button>
      </div>
    </>
  );
}
