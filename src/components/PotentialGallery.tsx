"use client";
import { useState } from "react";

// Foto besar + foto kecil yang bisa diklik, untuk tiap potensi investasi
export default function PotentialGallery({ photos, title }: { photos: string[]; title: string }) {
  const [cur, setCur] = useState(0);
  if (photos.length === 0) return null;
  const main = photos[Math.min(cur, photos.length - 1)];
  return (
    <div className="pg">
      <a href={main} target="_blank" rel="noopener" className="pg-main" title="Buka foto ukuran penuh">
        <img src={main} alt={title} loading="lazy" />
        {photos.length > 1 && <span className="pg-count">{Math.min(cur, photos.length - 1) + 1}/{photos.length}</span>}
      </a>
      {photos.length > 1 && (
        <div className="pg-thumbs">
          {photos.map((u, i) => (
            <button key={u + i} type="button" className={i === cur ? "on" : ""} onClick={() => setCur(i)} aria-label={`Foto ${i + 1}`}>
              <img src={u} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
