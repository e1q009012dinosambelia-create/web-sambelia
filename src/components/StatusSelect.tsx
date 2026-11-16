"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = { resource: "bookings" | "inquiries"; id: string; value: string; options: [string, string][] };

export default function StatusSelect({ resource, id, value, options }: Props) {
  const router = useRouter();
  const [v, setV] = useState(value);
  const [busy, setBusy] = useState(false);
  async function change(next: string) {
    const prev = v;
    setV(next); setBusy(true);
    const res = await fetch(`/api/admin/${resource}/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }),
    }).catch(() => null);
    setBusy(false);
    if (!res || !res.ok) { setV(prev); return; }
    router.refresh();
  }
  return (
    <select value={v} disabled={busy} onChange={(e) => change(e.target.value)} aria-label="Ubah status">
      {options.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
    </select>
  );
}
