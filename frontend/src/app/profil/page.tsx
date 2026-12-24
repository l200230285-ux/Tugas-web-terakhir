import type { Metadata } from "next";
import { fetchApi, type PengurusItem, type ProfilData } from "@/lib/api";

export const metadata: Metadata = {
  title: "Profil & Pengurus",
  description:
    "Profil, sejarah, visi, misi, serta susunan pengurus Pimpinan Ranting Muhammadiyah Banyuanyar.",
};

export default async function ProfilPage() {
  let profil: ProfilData | null = null;
  let pengurus: PengurusItem[] = [];
  let gagalAmbil = false;

  try {
    const [profilRes, pengurusRes] = await Promise.allSettled([
      fetchApi<ProfilData>("/api/profil/"),
      fetchApi<PengurusItem[]>("/api/pengurus/"),
    ]);

    if (profilRes.status === "fulfilled") profil = profilRes.value;
    if (pengurusRes.status === "fulfilled") pengurus = pengurusRes.value;

    if (profilRes.status === "rejected" && pengurusRes.status === "rejected") {
      gagalAmbil = true;
    }
  } catch {
    gagalAmbil = true;
  }

  const misiList =
    profil?.misi_list?.length
      ? profil.misi_list
      : (profil?.misi || "")
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <section className="space-y-3 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
          {profil?.organisasi_induk || "Persyarikatan Muhammadiyah"}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {profil?.nama || "Profil PRM Banyuanyar"}
        </h1>
        <p className="max-w-3xl text-base text-slate-600">
          {profil?.tentang || "Informasi profil organisasi belum tersedia."}
        </p>
      </section>

      {gagalAmbil && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Data profil dan pengurus belum dapat dimuat dari server API.
        </div>
      )}

      {/* Sejarah, Visi, Misi */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Sejarah</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {profil?.sejarah || "Sejarah ranting belum tersedia."}
          </p>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Visi</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {profil?.visi || "Visi ranting belum tersedia."}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Misi</h2>
            {misiList.length > 0 ? (
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
                {misiList.map((poin, idx) => (
                  <li key={`${idx}-${poin.slice(0, 12)}`}>{poin}</li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-slate-500">Misi ranting belum tersedia.</p>
            )}
          </div>
        </div>
      </section>

      {/* Susunan Pengurus */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Susunan Pengurus</h2>
          <p className="text-sm text-slate-600">
            Pengurus yang menjalankan amanah dakwah dan pelayanan di Banyuanyar.
          </p>
        </div>

        {pengurus.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Data pengurus belum tersedia.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pengurus.map((orang) => (
              <article
                key={orang.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                {orang.foto ? (
                  <img
                    src={orang.foto}
                    alt={orang.nama}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-slate-100 text-sm text-slate-400">
                    Foto belum tersedia
                  </div>
                )}
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    {orang.jabatan}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">{orang.nama}</h3>
                  <p className="mt-1 text-xs text-slate-500">Periode: {orang.periode}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}