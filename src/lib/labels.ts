export const BOOKING_STATUS: [string, string][] = [
  ["NEW", "Baru"], ["CONFIRMED", "Dikonfirmasi"], ["PAID", "Lunas"], ["CANCELLED", "Batal"],
];
export const INQUIRY_STATUS: [string, string][] = [
  ["NEW", "Baru"], ["CONTACTED", "Sudah dihubungi"], ["MEETING", "Jadwal pertemuan"], ["CLOSED", "Selesai"],
];
export const tgl = (d: Date) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
export const waNum = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("0") ? "62" + d.slice(1) : d;
};
