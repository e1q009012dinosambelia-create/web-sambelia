// Dibuat ulang setiap pindah menu admin, sehingga animasi masuk halaman diputar ulang
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="adm-tr">{children}</div>;
}
