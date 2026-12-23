import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-emerald-800">404</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-sm text-slate-600">
        Halaman, berita, atau layanan yang Anda cari tidak tersedia atau sudah dipindahkan.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}