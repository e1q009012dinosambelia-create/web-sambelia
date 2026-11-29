import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { getLang } from "@/lib/lang";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: getLang() === "en" ? "Privacy Policy" : "Kebijakan Privasi", alternates: { canonical: "/privasi" } };
}
export default function Privasi() {
  return <LegalPage kind="privacy" />;
}
