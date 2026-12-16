import Link from "next/link";
import type { ProfilData, TautanItem } from "@/lib/api";

type FooterProps = {
  profil?: ProfilData | null;
  tautan?: TautanItem[];
};

export default function Footer({ profil, tautan = [] }: FooterProps) {
  const namaOrganisasi = profil?.nama || "Pimpinan Ranting Muhammadiyah Banyuanyar";
  const alamat =
    profil?.alamat || "Banyuanyar, Kecamatan Banjarsari, Kota Surakarta, Jawa Tengah";
  const telepon = profil?.telepon || "belum tersedia";
  const email = profil?.email || "belum tersedia";

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-200">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <h2 className="text-base font-bold text-white">{namaOrganisasi}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{alamat}</p>
          <div className="mt-3 space-y-1 text-xs text-slate-400">
            <p>Telepon / Kontak: {telepon}</p>
            <p>Email: {email}</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
            Tautan Terkait
          </h3>
          {tautan.length > 0 ? (
            <ul className="mt-3 space-y-2 text-sm">
              {tautan.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 underline-offset-4 hover:text-white hover:underline"
                  >
                    {item.nama}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-400">
              <a
                href="https://muhammadiyah.or.id"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white hover:underline"
              >
                PP Muhammadiyah
              </a>
            </p>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
            Informasi & Atribusi
          </h3>
          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework (TIF1336),
            bukan website resmi PRM Banyuanyar.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons,
            lisensi CC BY-SA 4.0. Foto kegiatan/dokumentasi: sesuai kredit sumber pada dokumentasi
            proyek.
          </p>
          <div className="mt-4 flex gap-4 text-xs">
            <Link href="/profil" className="text-emerald-300 hover:underline">
              Profil
            </Link>
            <Link href="/kontak" className="text-emerald-300 hover:underline">
              Kontak
            </Link>
            <Link href="/kelola" className="text-emerald-300 hover:underline">
              Dashboard Pengurus
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-400 sm:px-6">
        © {new Date().getFullYear()} {namaOrganisasi} — Tugas Kuliah Pemrograman Web berbasis
        Framework.
      </div>
    </footer>
  );
}