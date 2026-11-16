import { renderRich } from "@/lib/rich";
import { safeColor, safeUrl, type Banner } from "@/lib/settings";

// Banner di atas setiap halaman: gradasi warna, foto, atau video, dengan lekuk gelombang di bawahnya
export default function PageHero({ b, children }: { b: Banner; children?: React.ReactNode }) {
  const img = safeUrl(b.image);
  const vid = safeUrl(b.video);
  const kind = b.media === "none" ? "none" : b.media === "video" && vid ? "video" : b.media === "image" && img ? "image" : "gradient";
  const shade = Math.min(90, Math.max(0, Number(b.shade) || 0)) / 100;
  const a = safeColor(b.colorA, "#0e4a55");
  const c = safeColor(b.colorB, "#14707e");

  return (
    <div className={"phero" + (kind === "none" ? " clear" : "")} style={kind === "none" ? undefined : { background: kind === "image" ? `#0a2f38 url("${img}") center/cover no-repeat` : `linear-gradient(135deg, ${a}, ${c})` }}>
      {kind === "video" && (
        <div className="hero-video-wrap" dangerouslySetInnerHTML={{
          __html: `<video class="hero-video" src="${vid}"${img ? ` poster="${img}"` : ""} autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>`,
        }} />
      )}
      {(kind === "image" || kind === "video") && <div className="hero-shade" style={{ background: `rgba(0,0,0,${shade})` }} />}
      {kind === "gradient" && (
        <svg className="deco" viewBox="0 0 600 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
          <circle cx="470" cy="90" r="46" fill="#fff" opacity=".14" />
          <path d="M210 300 360 120 430 190 520 70 600 150V300Z" fill="#000" opacity=".12" />
        </svg>
      )}
      <div className="wrap">
        <div className="in">
          <h1 dangerouslySetInnerHTML={{ __html: renderRich(b.title) }} />
          <div className="lead rt" dangerouslySetInnerHTML={{ __html: renderRich(b.intro) }} />
          {children}
        </div>
      </div>
      {kind !== "none" && <svg className="wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60V30Q150 0 300 22T600 26 900 14 1200 30V60Z" style={{ fill: "var(--bg)" }} />
      </svg>}
    </div>
  );
}
