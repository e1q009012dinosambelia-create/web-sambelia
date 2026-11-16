import type { Metadata } from "next";
import AdminNav from "@/components/AdminNav";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm">
      <AdminNav />
      <div className="main">{children}</div>
    </div>
  );
}
