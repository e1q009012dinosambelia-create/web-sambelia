import { renderRich } from "@/lib/rich";
import { safeColor, safeUrl, type Banner } from "@/lib/settings";
import { getLang } from "@/lib/lang";
import Scene from "@/components/Scene";
import type { SceneKey } from "@/lib/scenes";

// Foto bawaan per halaman (dipakai sampai admin mengunggah foto banner sendiri)
const DEFAULT_PHOTO: Record<string, [string, string]> = {
  destinasi: ["/img/hero-1.jpg", "96% 62%"],
  paket: ["/img/why.jpg", "center 38%"],
  investasi: ["/img/hero-1.jpg", "70% 78%"],
  founder: ["/img/why.jpg", "18% 42%"],
  info: ["/img/hero-1.jpg", "0% 45%"],
};
const EYEBROW: Record<string, [string, string]> = {
  destinasi: ["Jelajahi Sambelia", "Explore Sambelia"],
  paket: ["Perjalanan pilihan", "Curated journeys"],
  investasi: ["Peluang desa", "Village opportunities"],
  founder: ["Cerita kami", "Our story"],
  info: ["Info & kontak", "Info & contact"],
};

// Banner atas setiap halaman: foto pemandangan sinematik berlapis (parallax), ilustrasi bergerak, atau video.
export default function PageHero({ b, page, children, compact, eyebrow }: { b: Banner; page?: SceneKey; children?: React.ReactNode; compact?: boolean; eyebrow?: string }) {
  const lang = getLang();
  const img = safeUrl(b.image);
  const vid = safeUrl(b.video);
  const kind = b.media === "none" ? "none"
    : b.media === "scene" ? "scene"
    : b.media === "video" && vid ? "video"
    : b.media === "image" && img ? "image"
    : "photo"; // bawaan: foto sinematik
  const shade = Math.min(90, Math.max(0, Number(b.shade) || 0)) / 100;

  const text = (
    <>
      {(eyebrow || (page && EYEBROW[page])) && <span className="hx-eyebrow">{eyebrow || EYEBROW[page as string][lang === "en" ? 1 : 0]}</span>}
      <h1 dangerouslySetInnerHTML={{ __html: renderRich(b.title) }} />
      <svg className="hx-swoosh" viewBox="0 0 220 14" aria-hidden="true"><path d="M3 10C60 2 150 1 217 7" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
      <div className="lead rt" dangerouslySetInnerHTML={{ __html: renderRich(b.intro) }} />
      {children}
    </>
  );

  if (kind === "scene" && page) return <Scene page={page}>{text}</Scene>;

  if (kind === "none") {
    return (
      <div className="phero clear">
        <div className="wrap"><div className="in">{text}</div></div>
      </div>
    );
  }

  const [defImg, focus] = DEFAULT_PHOTO[page ?? ""] ?? ["/img/hero-1.jpg", "center"];
  const bg = kind === "image" ? img : kind === "photo" ? defImg : "";
  const a = safeColor(b.colorA, "#0c3236");
  return (
    <section className={"phero cine" + (compact ? " compact" : "")}>
      <div className="cine-bg" aria-hidden="true" style={{ backgroundColor: a }}>
        {kind === "video" ? (
          <div className="hero-video-wrap" dangerouslySetInnerHTML={{
            __html: `<video class="hero-video" src="${vid}"${img ? ` poster="${img}"` : ""} autoplay muted loop playsinline preload="auto"></video>`,
          }} />
        ) : (
          <div className="cine-img" style={{ backgroundImage: `url("${bg}")`, backgroundPosition: kind === "photo" ? focus : "center" }} />
        )}
      </div>
      <div className="cine-light" aria-hidden="true" />
      <div className="cine-shade" aria-hidden="true" style={{ ["--shade" as string]: String(kind === "photo" ? 0.45 : shade) }} />
      <div className="wrap">
        <div className="in cine-in">{text}</div>
      </div>
      <svg className="cine-fg" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 120V70C140 40 260 84 420 66S700 18 860 40s300 52 460 30 230-34 280-30V120Z" />
      </svg>
    </section>
  );
}
