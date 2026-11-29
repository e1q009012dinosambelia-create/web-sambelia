import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: getLang() === "en" ? "Terms & Conditions" : "Syarat & Ketentuan", alternates: { canonical: "/syarat" } };
}
export default function Syarat() {
  return <LegalPage kind="terms" />;
}
