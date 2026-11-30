import { renderScene, type SceneKey } from "@/lib/scenes";

// Banner pemandangan alam berlapis (parallax). Dipakai bila admin belum memasang foto/video banner.
export default function Scene({ page, home = false, children, labelledBy }: {
  page: SceneKey; home?: boolean; children: React.ReactNode; labelledBy?: string;
}) {
  const s = renderScene(page);
  return (
    <>
      <section className={(home ? "hero" : "phero") + " grad scene" + (home ? " scene-home" : "")} aria-labelledby={labelledBy}
        style={{ ["--ground" as string]: s.ground, background: s.sky }}>
        <div className="sc-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: s.html }} />
        <div className="wrap">
          <div className="in">{children}</div>
        </div>
      </section>
      <div className="sc-after" aria-hidden="true" style={{ background: `linear-gradient(${s.ground}, transparent)` }} />
    </>
  );
}
