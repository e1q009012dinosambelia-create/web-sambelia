"use client";
import { useRef, useState } from "react";

type Props = { accept: string; folder: string; onUploaded: (url: string) => void; label?: string };

export default function MediaUpload({ accept, folder, onUploaded, label = "Upload file" }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState("");

  async function pick(file: File) {
    setErr("");
    if (file.size > 50 * 1024 * 1024) { setErr("Ukuran file maksimal 50 MB. Kecilkan dulu fotonya atau videonya."); return; }
    setPct(0);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: file.name, type: file.type, size: file.size, folder }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok || !data.uploadUrl) { setPct(null); setErr(data.error || "Gagal menyiapkan upload."); return; }

    // Kirim file langsung ke Supabase Storage, dengan indikator persentase
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", data.uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) setPct(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      setPct(null);
      if (xhr.status >= 200 && xhr.status < 300) onUploaded(data.publicUrl);
      else setErr(`Upload gagal (kode ${xhr.status}). Coba lagi.`);
    };
    xhr.onerror = () => { setPct(null); setErr("Upload terputus. Periksa koneksi internet lalu coba lagi."); };
    xhr.send(file);
  }

  return (
    <span className="upl">
      <input ref={input} type="file" accept={accept} hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ""; }} />
      <button type="button" className="btn alt sm" disabled={pct !== null} onClick={() => input.current?.click()}>
        {pct !== null ? `Mengunggah… ${pct}%` : label}
      </button>
      {err && <span className="err">{err}</span>}
    </span>
  );
}
