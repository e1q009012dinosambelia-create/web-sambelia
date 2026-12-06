"use client";

// Pratinjau kecil foto/video di form admin
export default function MediaPreview({ url }: { url: string }) {
  if (!/^https?:\/\//.test(url)) return null;
  if (/\.(mp3|wav|m4a|aac|oga|opus)(\?|$)/i.test(url)) return <audio className="pv" src={url} controls preload="none" />;
  const isVideo = /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url);
  return isVideo
    ? <video className="pv" src={url} muted playsInline controls preload="metadata" />
    : <img className="pv" src={url} alt="" loading="lazy" />;
}
