// template.tsx dibuat ulang setiap pindah halaman, sehingga animasi transisi halaman ikut diputar ulang
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-tr">{children}</div>;
}
