import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSite } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSite();
  return (
    <>
      <Header siteName={s.siteName} mode={s.mode} />
      <main>{children}</main>
      <Footer />
    </>
  );
}
