import { getPageBg, safeColor, safeUrl } from "@/lib/settings";

// Background penuh di belakang seluruh halaman (termasuk menu dan footer).
// Juga mengatur warna teks dan kartu agar tetap terbaca di atas foto/video.
export default async function PageBackground({ page }: { page: string }) {
  const b = await getPageBg(page);
  const a = safeColor(b.bgColorA, "#dff0ee");
  const c = safeColor(b.bgColorB, "#f5e6c8");
  const img = safeUrl(b.bgImage);
  const vid = safeUrl(b.bgVideo);
  const kind = b.bg === "video" && vid ? "video" : b.bg === "image" && img ? "image" : b.bg === "color" ? "color" : "gradient";
  // Warna tulisan otomatis: untuk latar warna/gradasi dihitung dari kecerahan warnanya,
  // untuk foto/video mengikuti pilihan "nuansa" di admin.
  const lum = (hex: string) => {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((x) => x + x).join("") : h.slice(0, 6);
    const [r, g, bb] = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bb;
  };
  const dark = kind === "image" || kind === "video"
    ? b.bgTone === "dark"
    : (kind === "color" ? lum(a) : (lum(a) + lum(c)) / 2) < 0.3;
  const glass = b.bgCard !== "solid";
  const shade = Math.min(90, Math.max(0, Number(b.bgShade) || 0)) / 100;

  const layer =
    kind === "image" ? `${a} url("${img}") center/cover no-repeat`
    : kind === "color" ? a
    : kind === "video" ? a
    : `linear-gradient(160deg, ${a}, ${c})`;

  const surfAlpha = glass ? (dark ? 0.5 : 0.62) : (dark ? 0.92 : 0.96);
  const vars = dark
    ? `--ink:#f1f6f6;--mut:#cfdde0;--line:rgba(255,255,255,.22);--surf:rgba(9,26,32,${surfAlpha});--bg:rgba(9,26,32,.45);--sea:#8fd6de;--sea2:#6cc3cd;--on:#0b1519`
    : `--ink:#12242a;--mut:#3d5258;--line:rgba(18,36,42,.14);--surf:rgba(255,255,255,${surfAlpha});--bg:rgba(255,255,255,.5)`;

  const css =
    `html{background:${a}}body{background:transparent;${vars}}:root{--pagebg:${a}}` +
    `.phero .wave{display:none}.phero:not(.clear),.hero{border-radius:0 0 36px 36px}` +
    `footer.foot{background:rgba(6,22,27,.78);color:#fff;--on:#fff;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}` +
    // Bila background halaman berupa foto/video: banner yang masih "gradasi" dibuat tembus pandang
    // dan grafik gunung/hiasan di depannya disembunyikan, agar foto/video background terlihat utuh.
    (kind === "image" || kind === "video"
      ? `.hero.grad,.phero.grad{background:linear-gradient(90deg,rgba(0,0,0,.42),rgba(0,0,0,.08))!important}` +
        `.hero.grad .hero-art,.phero.grad .deco,.phero.grad .wave,.scene .sc-art,.sc-after,.cine-fg{display:none}` +
        `.hero.grad h1,.hero.grad .lead,.phero.grad h1,.phero.grad .lead{text-shadow:0 2px 16px rgba(0,0,0,.45)}`
      : "") +
    // Tulisan yang langsung berada di atas foto/video background diberi bayangan halus agar tetap terbaca
    (kind === "image" || kind === "video"
      ? `.sec-head h2,.sec-head p,.sec-head .link-more,.about-txt>h2,.about-txt>.rt,.about-txt>.mini-h,.page-body>h2,.page-body>p,.chips{text-shadow:${dark ? "0 1px 3px rgba(0,0,0,.6),0 2px 18px rgba(0,0,0,.55)" : "0 1px 2px rgba(255,255,255,.8),0 0 18px rgba(255,255,255,.75)"}}`
      : "") +
    (glass
      ? `.card,.panel,.pkc,.fbox,.info,.faq details,.search,.empty,.chip,.vl a{backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}`
      : "");

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pbg" aria-hidden="true" style={{ background: layer }}>
        {kind === "video" && (
          <div className="hero-video-wrap" dangerouslySetInnerHTML={{
            __html: `<video class="hero-video" src="${vid}"${img ? ` poster="${img}"` : ""} autoplay muted loop playsinline preload="auto"></video>`,
          }} />
        )}
        {shade > 0 && <div className="hero-shade" style={{ background: dark ? `rgba(0,0,0,${shade})` : `rgba(255,255,255,${shade})` }} />}
      </div>
    </>
  );
}
