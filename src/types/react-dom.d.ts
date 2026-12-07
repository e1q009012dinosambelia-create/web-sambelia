// Deklarasi kecil untuk createPortal (dipakai menu kartu bertumpuk).
// Proyek ini tidak memasang paket @types/react-dom, jadi tanpa file ini build Vercel gagal.
declare module "react-dom" {
  export function createPortal(
    children: React.ReactNode,
    container: Element | DocumentFragment,
    key?: null | string,
  ): React.ReactPortal;
}
