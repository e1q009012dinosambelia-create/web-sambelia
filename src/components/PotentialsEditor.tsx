"use client";
import { useEffect, useRef } from "react";
import RichEditor from "@/components/RichEditor";
import MediaUpload from "@/components/MediaUpload";

export type PotItem = {
  _id: string; judul: string; deskripsi: string; sektor: string; photos: string[];
  judulEn: string; deskripsiEn: string; sektorEn: string;
};
// onChange menerima fungsi pengubah, agar selalu bekerja pada data terbaru
type Props = { value: PotItem[]; onChange: (fn: (prev: PotItem[]) => PotItem[]) => void; folder: string };

export const newPotId = () => Math.random().toString(36).slice(2, 10);
const SECTORS = ["Pariwisata", "Pertanian", "Kelautan", "Perdagangan", "Infrastruktur", "Energi", "Industri kreatif"];

// Editor kartu untuk setiap potensi investasi desa: judul, sektor, deskripsi, dan foto
export default function PotentialsEditor({ value, onChange, folder }: Props) {
  const update = (id: string, patch: Partial<PotItem>) => onChange((prev) => prev.map((p) => (p._id === id ? { ...p, ...patch } : p)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    onChange((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };
  const remove = (i: number) => {
    if (!window.confirm(`Hapus potensi "${value[i].judul || "tanpa judul"}"?`)) return;
    const id = value[i]._id;
    onChange((prev) => prev.filter((p) => p._id !== id));
  };
  const add = () => onChange((prev) => [...prev, { _id: newPotId(), judul: "", deskripsi: "", sektor: "Pariwisata", photos: [], judulEn: "", deskripsiEn: "", sektorEn: "" }]);

  // Saat potensi baru ditambahkan, gulir ke kartunya dan fokus ke kolom judul
  // bila editor dibuka lewat tombol "+ Potensi", kartu kosong terakhir langsung disorot
  const prevLen = useRef(value.length && !value[value.length - 1].judul ? value.length - 1 : value.length);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (value.length > prevLen.current) {
      const cards = listRef.current?.querySelectorAll<HTMLElement>(".pot-edit");
      const last = cards?.[cards.length - 1];
      last?.scrollIntoView({ behavior: "smooth", block: "center" });
      last?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
    }
    prevLen.current = value.length;
  }, [value.length]);

  return (
    <div className="pot-edit-list" ref={listRef}>
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <span className="hint" style={{ margin: 0 }}>{value.length} potensi</span>
        <button type="button" className="btn sm" onClick={add}>+ Tambah potensi</button>
      </div>
      <datalist id="sektor-list">{SECTORS.map((s) => <option key={s} value={s} />)}</datalist>
      {value.length === 0 && <div className="empty">Belum ada potensi. Klik “Tambah potensi”.</div>}
      {value.map((p, i) => (
        <div key={p._id} className="pot-edit">
          <div className="toolbar" style={{ marginBottom: 10 }}>
            <b>Potensi {i + 1}{p.judul ? `: ${p.judul}` : ""}</b>
            <div className="row-actions">
              <button type="button" className="btn alt sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Pindah ke atas">↑</button>
              <button type="button" className="btn alt sm" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Pindah ke bawah">↓</button>
              <button type="button" className="btn danger sm" onClick={() => remove(i)}>Hapus potensi</button>
            </div>
          </div>
          <div className="two">
            <div>
              <label htmlFor={`pj-${p._id}`}>Judul potensi</label>
              <input id={`pj-${p._id}`} value={p.judul} placeholder="Contoh: Homestay pesisir" onChange={(e) => update(p._id, { judul: e.target.value })} />
            </div>
            <div>
              <label htmlFor={`ps-${p._id}`}>Sektor</label>
              <input id={`ps-${p._id}`} list="sektor-list" value={p.sektor} onChange={(e) => update(p._id, { sektor: e.target.value })} />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label>Deskripsi</label>
            <RichEditor value={p.deskripsi} onChange={(v) => update(p._id, { deskripsi: v })} minHeight={90} />
            <div className="hint">Jelaskan kondisi lahan/lokasi, peluang pasar, kebutuhan modal, dan dukungan desa.</div>
          </div>
          <details className="en-box">
            <summary>English (EN) · terjemahan untuk pengunjung berbahasa Inggris</summary>
            <div className="two" style={{ marginTop: 10 }}>
              <div>
                <label htmlFor={`pje-${p._id}`}>EN · Title</label>
                <input id={`pje-${p._id}`} value={p.judulEn} onChange={(e) => update(p._id, { judulEn: e.target.value })} />
              </div>
              <div>
                <label htmlFor={`pse-${p._id}`}>EN · Sector</label>
                <input id={`pse-${p._id}`} value={p.sektorEn} placeholder="Tourism, Agriculture, …" onChange={(e) => update(p._id, { sektorEn: e.target.value })} />
              </div>
            </div>
            <div style={{ marginTop: 10 }}>
              <label>EN · Description</label>
              <RichEditor value={p.deskripsiEn} onChange={(v) => update(p._id, { deskripsiEn: v })} minHeight={80} />
            </div>
          </details>
          <div style={{ marginTop: 12 }}>
            <label>Foto potensi</label>
            <div className="pot-photos">
              {p.photos.map((u, k) => (
                <div key={u + k} className="pot-photo">
                  <img src={u} alt="" loading="lazy" />
                  {k === 0 && <span className="cover-tag">Sampul</span>}
                  <div className="pot-photo-act">
                    {k > 0 && (
                      <button type="button" title="Jadikan sampul"
                        onClick={() => update(p._id, { photos: [u, ...p.photos.filter((_, n) => n !== k)] })}>★</button>
                    )}
                    <button type="button" title="Hapus foto"
                      onClick={() => update(p._id, { photos: p.photos.filter((_, n) => n !== k) })}>✕</button>
                  </div>
                </div>
              ))}
              <div className="pot-photo add">
                <MediaUpload accept="image/*" folder={folder} label="+ Upload foto"
                  onUploaded={(url) => onChange((prev) => prev.map((q) => (q._id === p._id ? { ...q, photos: [...q.photos, url] } : q)))} />
              </div>
            </div>
            <div className="hint">Foto pertama menjadi sampul. Klik ★ untuk menjadikan foto lain sebagai sampul.</div>
          </div>
        </div>
      ))}
      <button type="button" className="btn" onClick={add}>+ Tambah potensi</button>
    </div>
  );
}
