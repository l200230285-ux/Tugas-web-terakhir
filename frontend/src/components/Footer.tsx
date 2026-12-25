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
    <footer className="border-t border-slate-800 bg-[#0b1320] text-slate-200">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Kolom 1: Logo + Identitas */}
        <div className="space-y-3 lg:col-span-1">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
              <img
                src="/images/Muhammadiyah.svg"
                alt="Logo Muhammadiyah"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-snug text-white">{namaOrganisasi}</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{alamat}</p>
            </div>
          </div>
          <div className="space-y-1 text-xs text-slate-400">
            <p>Telepon / Kontak: {telepon}</p>
            <p>Email: {email}</p>
          </div>
        </div>

        {/* Kolom 2: Navigasi */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Navigasi
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/profil" className="text-slate-300 hover:text-white hover:underline">
                Profil
              </Link>
            </li>
            <li>
              <Link href="/layanan" className="text-slate-300 hover:text-white hover:underline">
                Layanan &amp; Program
              </Link>
            </li>
            <li>
              <Link href="/berita" className="text-slate-300 hover:text-white hover:underline">
                Berita
              </Link>
            </li>
            <li>
              <Link href="/agenda" className="text-slate-300 hover:text-white hover:underline">
                Agenda
              </Link>
            </li>
            <li>
              <Link href="/kontak" className="text-slate-300 hover:text-white hover:underline">
                Kontak
              </Link>
            </li>
            <li>
              <Link href="/kelola" className="text-emerald-300 hover:text-white hover:underline">
                Dashboard Pengurus
              </Link>
            </li>
          </ul>
        </div>

        {/* Kolom 3: Tautan Terkait */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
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
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href="https://muhammadiyah.or.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-300 hover:text-white hover:underline"
                >
                  PP Muhammadiyah
                </a>
              </li>
            </ul>
          )}
        </div>

        {/* Kolom 4: Informasi & Atribusi */}
        <div className="space-y-2.5 text-xs leading-relaxed">
          <h3 className="font-semibold uppercase tracking-wider text-emerald-400">
            Informasi &amp; Atribusi
          </h3>
          <p className="text-slate-300">
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework (TIF1336),
            bukan website resmi PRM Banyuanyar.
          </p>
          <p className="text-slate-400">
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons,
            lisensi CC BY-SA 4.0. Foto kegiatan/dokumentasi: sesuai kredit sumber pada dokumentasi
            proyek.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-400 sm:px-6">
        © {new Date().getFullYear()} {namaOrganisasi} — Tugas Kuliah Pemrograman Web berbasis
        Framework.
      </div>
    </footer>
  );
}
