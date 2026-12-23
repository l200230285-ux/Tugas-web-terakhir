import type { Metadata } from "next";
import Link from "next/link";
import {
  fetchApi,
  type AgendaItem,
  type BeritaPaginatedResponse,
  type LayananItem,
  type ProfilData,
} from "@/lib/api";

export const metadata: Metadata = {
  title: "Beranda",
  description:
    "Beranda Pimpinan Ranting Muhammadiyah Banyuanyar: profil singkat, layanan, berita terbaru, dan agenda mendatang.",
};

function formatTanggal(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default async function HomePage() {
  let profil: ProfilData | null = null;
  let layanan: LayananItem[] = [];
  let berita: BeritaPaginatedResponse["results"] = [];
  let agenda: AgendaItem[] = [];
  let gagalAmbil = false;

  try {
    const [profilRes, layananRes, beritaRes, agendaRes] = await Promise.allSettled([
      fetchApi<ProfilData>("/api/profil/"),
      fetchApi<LayananItem[]>("/api/layanan/"),
      fetchApi<BeritaPaginatedResponse>("/api/berita/?page=1"),
      fetchApi<AgendaItem[]>("/api/agenda/?waktu=akan-datang"),
    ]);

    if (profilRes.status === "fulfilled") profil = profilRes.value;
    if (layananRes.status === "fulfilled") layanan = layananRes.value.slice(0, 3);
    if (beritaRes.status === "fulfilled") berita = beritaRes.value.results.slice(0, 3);
    if (agendaRes.status === "fulfilled") agenda = agendaRes.value.slice(0, 3);

    if (
      profilRes.status === "rejected" &&
      layananRes.status === "rejected" &&
      beritaRes.status === "rejected"
    ) {
      gagalAmbil = true;
    }
  } catch {
    gagalAmbil = true;
  }

  const angkaPenting = profil?.angka_penting?.length
    ? profil.angka_penting.slice(0, 3)
    : [
        { label: "Pengajian Rutin", nilai: "-" },
        { label: "Program Ranting", nilai: "-" },
        { label: "Periode Khidmat", nilai: "-" },
      ];

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6">
      {gagalAmbil && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          API backend belum dapat dihubungi saat ini. Pastikan server Django berjalan di{" "}
          <code className="font-mono">http://localhost:8000</code>.
        </div>
      )}

      {/* Hero */}
      <section className="grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
        <div className="space-y-4">
          <p className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            {profil?.organisasi_induk || "Persyarikatan Muhammadiyah"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {profil?.nama || "Pimpinan Ranting Muhammadiyah Banyuanyar"}
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            {profil?.tagline ||
              profil?.tentang ||
              "Menggerakkan dakwah, pendidikan, dan pelayanan umat di Banyuanyar."}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/profil"
              className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-900"
            >
              Profil &amp; Pengurus
            </Link>
            <Link
              href="/kontak"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          {profil?.gambar_utama ? (
            <img
              src={profil.gambar_utama}
              alt={profil.nama}
              className="h-64 w-full object-cover sm:h-72"
            />
          ) : (
            <div className="flex h-64 items-center justify-center p-6 text-center text-sm text-slate-500 sm:h-72">
              Gambar utama PRM Banyuanyar belum tersedia
            </div>
          )}
        </div>
      </section>

      {/* Tiga Angka Penting */}
      <section aria-label="Angka penting" className="grid gap-4 sm:grid-cols-3">
        {angkaPenting.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm"
          >
            <p className="text-3xl font-bold text-emerald-800">{item.nilai}</p>
            <p className="mt-1 text-sm font-medium text-slate-600">{item.label}</p>
          </div>
        ))}
      </section>

      {/* 3 Layanan / Program */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Layanan &amp; Program</h2>
            <p className="text-sm text-slate-600">Program pembinaan dan pelayanan warga.</p>
          </div>
          <Link href="/layanan" className="text-sm font-semibold text-emerald-800 hover:underline">
            Lihat semua →
          </Link>
        </div>

        {layanan.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Belum ada layanan/program yang ditampilkan.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {layanan.map((item) => (
              <Link
                key={item.id}
                href={`/layanan/${item.slug}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-300"
              >
                {item.gambar && (
                  <img
                    src={item.gambar}
                    alt={item.nama}
                    className="h-44 w-full object-cover"
                  />
                )}
                <div className="p-5">
                  <h3 className="font-semibold text-slate-900 group-hover:text-emerald-800">
                    {item.nama}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.ringkasan}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3 Berita Terbaru & 3 Agenda Mendatang */}
      <section className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Berita Terbaru</h2>
            <Link href="/berita" className="text-sm font-semibold text-emerald-800 hover:underline">
              Semua berita →
            </Link>
          </div>

          {berita.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Belum ada berita terbit.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {berita.map((item) => (
                <Link
                  key={item.id}
                  href={`/berita/${item.slug}`}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-300"
                >
                  {item.gambar_sampul && (
                    <img
                      src={item.gambar_sampul}
                      alt={item.judul}
                      className="h-36 w-full object-cover"
                    />
                  )}
                  <div className="p-4">
                    <p className="text-xs text-slate-500">{formatTanggal(item.tanggal_terbit)}</p>
                    <h3 className="mt-1 font-semibold text-slate-900 group-hover:text-emerald-800">
                      {item.judul}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{item.ringkasan}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-xl font-bold text-slate-900">Agenda Mendatang</h2>
            <Link href="/agenda" className="text-sm font-semibold text-emerald-800 hover:underline">
              Agenda →
            </Link>
          </div>

          {agenda.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Belum ada agenda mendatang.
            </p>
          ) : (
            <ul className="space-y-3">
              {agenda.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <p className="text-xs font-semibold text-emerald-800">
                    {formatTanggal(item.waktu_mulai)}
                  </p>
                  <h3 className="mt-1 font-semibold text-slate-900">{item.nama_kegiatan}</h3>
                  <p className="mt-1 text-xs text-slate-500">{item.tempat}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}