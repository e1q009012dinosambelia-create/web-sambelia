// Menyimpan isian form booking sementara saat tamu pindah ke halaman tambahan.
// Disimpan di sessionStorage (hilang saat tab ditutup), tidak di URL, agar nama & nomor tidak tercatat di riwayat/analitik.
export type Draft = {
  name: string; phone: string; email: string; packageSlug: string; pax: string;
  startDate: string; notes: string; website: string; flexible: boolean;
};
let mem: Draft | null = null;
const KEY = "sj-booking-draft";

export function saveDraft(d: Draft) {
  mem = d;
  try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch {}
}
export function loadDraft(): Draft | null {
  if (mem) return mem;
  try {
    const v = sessionStorage.getItem(KEY);
    if (v) return (mem = JSON.parse(v) as Draft);
  } catch {}
  return null;
}
export function clearDraft() {
  mem = null;
  try { sessionStorage.removeItem(KEY); } catch {}
}
