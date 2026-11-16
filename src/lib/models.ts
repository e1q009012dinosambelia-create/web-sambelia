import { db } from "@/lib/db";

// Daftar sumber data yang boleh dikelola admin
export const models: Record<string, any> = {
  destinations: db.destination,
  villages: db.village,
  packages: db.package,
  bookings: db.booking,
  inquiries: db.investorInquiry,
};
