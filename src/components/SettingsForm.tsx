"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import RichEditor from "@/components/RichEditor";
import MediaUpload from "@/components/MediaUpload";
import MediaPreview from "@/components/MediaPreview";

export type SField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "color" | "select" | "pairs" | "rich" | "media";
  options?: [string, string][];
  accept?: string; // untuk "media": "image/*" atau "video/*"
  hint?: string;
};
export type Section = { id?: string; title: string; note?: string; fields: SField[] };

type Props = { settingKey: string; sections: Section[]; values: Record<string, string>; defaults: Record<string, string> };

export default function SettingsForm({ settingKey, sections, values, defaults }: Props) {
  const router = useRouter();
  const [f, setF] = useState<Record<string, string>>(values);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: string, v: string) => { setF((p: Record<string, string>) => ({ ...p, [k]: v })); setMsg(null); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const res = await fetch(`/api/admin/settings/${settingKey}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f),
    }).catch(() => null);
    setBusy(false);
    if (!res || !res.ok) { setMsg({ ok: false, text: "Gagal menyimpan. Coba lagi, atau login ulang bila sesi habis." }); return; }
    setMsg({ ok: true, text: "Tersimpan. Buka website untuk melihat hasilnya." });
    router.refresh();
  }

  function resetSection(sec: Section) {
    if (!window.confirm(`Kembalikan bagian "${sec.title}" ke isi bawaan? Perubahan baru tersimpan setelah Anda klik Simpan.`)) return;
    const next = { ...f };
    for (const x of sec.fields) next[x.key] = defaults[x.key] ?? "";
    setF(next); setMsg(null);
  }

  return (
    <form className="fbox" onSubmit={save} style={{ maxWidth: 860 }}>
      {sections.map((sec) => (
        <div className="sect" key={sec.title} id={sec.id} style={{ scrollMarginTop: 20 }}>
          <div className="toolbar" style={{ marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>{sec.title}</h3>
            <button type="button" className="btn alt sm" onClick={() => resetSection(sec)}>Kembalikan bawaan</button>
          </div>
          {sec.note && <p className="hint" style={{ marginTop: 0, marginBottom: 10 }}>{sec.note}</p>}
          <div className="fields">
            {sec.fields.map((x) => (
              <div key={x.key}>
                <label htmlFor={x.key}>{x.label}</label>
                {x.type === "color" ? (
                  <div className="color-row">
                    <input type="color" id={x.key} value={/^#[0-9a-fA-F]{6}$/.test(f[x.key]) ? f[x.key] : "#000000"}
                      onChange={(e) => set(x.key, e.target.value)} />
                    <input type="text" value={f[x.key]} onChange={(e) => set(x.key, e.target.value)} aria-label={`${x.label} (kode warna)`} />
                  </div>
                ) : x.type === "select" ? (
                  <select id={x.key} value={f[x.key]} onChange={(e) => set(x.key, e.target.value)}>
                    {x.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                ) : x.type === "rich" ? (
                  <RichEditor id={x.key} value={f[x.key]} onChange={(v) => set(x.key, v)} />
                ) : x.type === "media" ? (
                  <div className="media-field">
                    <div className="row-actions">
                      <MediaUpload accept={x.accept ?? "image/*"} folder={settingKey}
                        label={x.accept?.startsWith("video") ? "Upload video" : "Upload foto"}
                        onUploaded={(url) => set(x.key, url)} />
                      {f[x.key] && <button type="button" className="btn danger sm" onClick={() => set(x.key, "")}>Hapus</button>}
                    </div>
                    <input id={x.key} value={f[x.key]} placeholder="atau tempel link https://…" onChange={(e) => set(x.key, e.target.value)} />
                    <MediaPreview url={f[x.key]} />
                  </div>
                ) : x.type === "text" ? (
                  <input id={x.key} value={f[x.key]} onChange={(e) => set(x.key, e.target.value)} />
                ) : (
                  <textarea id={x.key} rows={x.type === "pairs" ? 6 : x.key.startsWith("addons") ? 10 : 4} value={f[x.key]} onChange={(e) => set(x.key, e.target.value)} />
                )}
                {x.hint && <div className="hint">{x.hint}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="row-actions" style={{ position: "sticky", bottom: 0, background: "var(--surf)", padding: "12px 0" }}>
        <button className="btn" disabled={busy}>{busy ? "Menyimpan…" : "Simpan perubahan"}</button>
        <a className="btn alt" href="/" target="_blank">Lihat website ↗</a>
        {msg && <span className={msg.ok ? "saved" : "err"} role="status">{msg.text}</span>}
      </div>
    </form>
  );
}
