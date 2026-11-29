"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import RichEditor from "@/components/RichEditor";
import MediaUpload from "@/components/MediaUpload";
import MediaPreview from "@/components/MediaPreview";
import PotentialsEditor, { newPotId, type PotItem } from "@/components/PotentialsEditor";

export type Field = {
  key: string;
  label: string;
  type: "text" | "textarea" | "lines" | "media-lines" | "rich" | "number" | "bool" | "select" | "potentials";
  options?: [string, string][];
  hint?: string;
  required?: boolean;
  nullable?: boolean;
};

// quickAdd: tombol pintas di daftar, misalnya "+ Potensi" yang membuka editor dan menambah potensi kosong
type Props = { resource: string; items: any[]; fields: Field[]; noun: string; subtitleKey?: string; quickAdd?: { label: string; field: string } };

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Kolom berawalan "en." disimpan di objek terjemahan "en" (misalnya en.name, en.summary)
const getVal = (item: any, key: string) =>
  key.startsWith("en.") ? (item?.en && typeof item.en === "object" ? item.en[key.slice(3)] : undefined) : item?.[key];

function toForm(item: any, fields: Field[]) {
  const f: Record<string, any> = {};
  for (const x of fields) {
    const v = getVal(item, x.key);
    if (x.type === "lines" || x.type === "media-lines") f[x.key] = Array.isArray(v) ? v.join("\n") : "";
    else if (x.type === "potentials")
      f[x.key] = (Array.isArray(v) ? v : []).filter((p: any) => p && typeof p === "object").map((p: any): PotItem => ({
        _id: newPotId(), judul: String(p.judul ?? ""), deskripsi: String(p.deskripsi ?? ""), sektor: String(p.sektor ?? ""),
        photos: Array.isArray(p.photos) ? p.photos.filter((u: unknown) => typeof u === "string") : [],
        judulEn: String(p.judulEn ?? ""), deskripsiEn: String(p.deskripsiEn ?? ""), sektorEn: String(p.sektorEn ?? ""),
      }));
    else if (x.type === "bool") f[x.key] = v ?? true;
    else if (x.type === "select") f[x.key] = v ?? x.options?.[0]?.[0] ?? "";
    else f[x.key] = v == null ? "" : String(v);
  }
  return f;
}

function fromForm(f: Record<string, any>, fields: Field[], base: any) {
  const out: Record<string, any> = {};
  const en: Record<string, any> = base?.en && typeof base.en === "object" && !Array.isArray(base.en) ? { ...base.en } : {};
  let hasEn = false;
  for (const x of fields) {
    const v = f[x.key];
    let val: any;
    if (x.type === "lines" || x.type === "media-lines") val = String(v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
    else if (x.type === "potentials")
      val = ((v as PotItem[]) || []).filter((p) => p.judul.trim()).map((p) => ({
        judul: p.judul.trim(), deskripsi: p.deskripsi, sektor: p.sektor.trim(), photos: p.photos,
        judulEn: p.judulEn.trim(), deskripsiEn: p.deskripsiEn, sektorEn: p.sektorEn.trim(),
      }));
    else if (x.type === "number") val = Number(String(v).replace(/\D/g, "")) || 0;
    else if (x.type === "bool") val = Boolean(v);
    else {
      const s = String(v ?? "").trim();
      val = s === "" && x.nullable ? null : s;
    }
    if (x.key.startsWith("en.")) { en[x.key.slice(3)] = val; hasEn = true; }
    else out[x.key] = val;
  }
  if (hasEn) out.en = en;
  if ("slug" in out && !out.slug && typeof out.name === "string") out.slug = slugify(out.name);
  return out;
}

export default function ResourceEditor({ resource, items, fields, noun, subtitleKey, quickAdd }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState<any | null>(null); // {} = baru
  const [form, setForm] = useState<Record<string, any>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const open = (item: any) => { setEditing(item); setForm(toForm(item, fields)); setMsg(""); window.scrollTo(0, 0); };
  const close = () => { setEditing(null); setMsg(""); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const isNew = !editing?.id;
    const res = await fetch(isNew ? `/api/admin/${resource}` : `/api/admin/${resource}/${editing.id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fromForm(form, fields, editing)),
    }).catch(() => null);
    setBusy(false);
    if (!res || !res.ok) {
      setMsg("Gagal menyimpan. Pastikan kolom wajib terisi dan slug belum dipakai data lain.");
      return;
    }
    close();
    router.refresh();
  }

  async function remove(item: any) {
    if (!window.confirm(`Hapus "${item.name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    const res = await fetch(`/api/admin/${resource}/${item.id}`, { method: "DELETE" }).catch(() => null);
    if (!res || !res.ok) {
      window.alert("Tidak bisa dihapus, kemungkinan karena sudah ada pemesanan atau pertanyaan yang terhubung. Matikan pilihan \"Tampilkan di website\" saja.");
      return;
    }
    router.refresh();
  }

  if (editing)
    return (
      <form className="fbox" onSubmit={save} style={{ maxWidth: 900 }}>
        <h2 style={{ fontSize: 22 }}>{editing.id ? `Ubah ${noun}: ${editing.name}` : `Tambah ${noun} baru`}</h2>
        {fields.map((x) => (
          <div key={x.key}>
            {x.type === "bool" ? (
              <label style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--ink)" }}>
                <input type="checkbox" checked={!!form[x.key]} onChange={(e) => setForm({ ...form, [x.key]: e.target.checked })} />
                {x.label}
              </label>
            ) : (
              <>
                <label htmlFor={x.key}>{x.label}{x.required ? " *" : ""}</label>
                {x.type === "select" ? (
                  <select id={x.key} value={form[x.key]} onChange={(e) => setForm({ ...form, [x.key]: e.target.value })}>
                    {x.options?.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                  </select>
                ) : x.type === "potentials" ? (
                  <PotentialsEditor folder={resource} value={form[x.key] || []}
                    onChange={(fn) => setForm((p: Record<string, any>) => ({ ...p, [x.key]: fn(p[x.key] || []) }))} />
                ) : x.type === "rich" ? (
                  <RichEditor id={x.key} value={form[x.key]} onChange={(v) => setForm((p: Record<string, any>) => ({ ...p, [x.key]: v }))} minHeight={200} />
                ) : x.type === "media-lines" ? (
                  <div className="media-field">
                    <div className="row-actions">
                      <MediaUpload accept="image/*" folder={resource} label="Upload foto"
                        onUploaded={(url) => setForm((p: Record<string, any>) => ({ ...p, [x.key]: (String(p[x.key] || "").trim() + "\n" + url).trim() }))} />
                    </div>
                    <textarea id={x.key} rows={4} value={form[x.key]} placeholder="Satu link foto per baris"
                      onChange={(e) => setForm({ ...form, [x.key]: e.target.value })} />
                    <div className="pv-row">
                      {String(form[x.key] || "").split("\n").map((u: string) => u.trim()).filter(Boolean).map((u: string, i: number) => (
                        <MediaPreview key={i} url={u} />
                      ))}
                    </div>
                  </div>
                ) : x.type === "text" || x.type === "number" ? (
                  <input id={x.key} required={x.required} inputMode={x.type === "number" ? "numeric" : undefined}
                    value={form[x.key]} onChange={(e) => setForm({ ...form, [x.key]: e.target.value })} />
                ) : (
                  <textarea id={x.key} required={x.required} rows={x.type === "textarea" ? 6 : 5}
                    value={form[x.key]} onChange={(e) => setForm({ ...form, [x.key]: e.target.value })} />
                )}
              </>
            )}
            {x.hint && <div className="hint">{x.hint}</div>}
          </div>
        ))}
        <div className="row-actions">
          <button className="btn" disabled={busy}>{busy ? "Menyimpan…" : "Simpan"}</button>
          <button type="button" className="btn alt" onClick={close}>Batal</button>
        </div>
        {msg && <div className="err" role="alert">{msg}</div>}
      </form>
    );

  return (
    <>
      <div className="toolbar">
        <span style={{ color: "var(--mut)" }}>{items.length} {noun}</span>
        <button className="btn" onClick={() => open({})}>+ Tambah {noun}</button>
      </div>
      {items.length === 0 ? <div className="empty">Belum ada data.</div> : (
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>Nama</th><th style={{ width: 140 }}>Tampil</th></tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>
                    {it.name}<small>{subtitleKey ? String(it[subtitleKey] ?? "") : it.slug}</small>
                    <div className="row-actions" style={{ marginTop: 8 }}>
                      <button className="btn alt sm" onClick={() => open(it)}>Ubah</button>
                      {quickAdd && (
                        <button className="btn sm" onClick={() => {
                          open(it);
                          setForm((p: Record<string, any>) => ({
                            ...p,
                            [quickAdd.field]: [...(p[quickAdd.field] || []), { _id: newPotId(), judul: "", deskripsi: "", sektor: "Pariwisata", photos: [], judulEn: "", deskripsiEn: "", sektorEn: "" }],
                          }));
                        }}>{quickAdd.label}</button>
                      )}
                      <button className="btn danger sm" onClick={() => remove(it)}>Hapus</button>
                    </div>
                  </td>
                  <td>{it.published ? "Ya" : "Disembunyikan"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
