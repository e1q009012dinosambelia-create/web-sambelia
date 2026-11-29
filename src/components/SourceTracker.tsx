"use client";
import { useEffect } from "react";
import { visitSource } from "@/lib/track";

// Mencatat sumber kunjungan (utm_source / situs perujuk) sejak halaman pertama dibuka
export default function SourceTracker() {
  useEffect(() => { visitSource(); }, []);
  return null;
}
