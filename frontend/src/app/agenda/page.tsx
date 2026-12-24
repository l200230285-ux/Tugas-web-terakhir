import type { Metadata } from "next";
import { fetchApi, type AgendaItem } from "@/lib/api";

export const metadata: Metadata = {
  title: "Agenda",
  description: "Jadwal kegiatan mendatang dan arsip agenda yang sudah terlaksana di PRM Banyuanyar.",
};

function formatWaktu(iso: string) {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default async function AgendaPage() {
  let akanDatang: AgendaItem[] = [];
  let selesai: AgendaItem[] = [];
  let gagalAmbil = false;

  try {
    const [resAkan, resSelesai] = await Promise.allSettled([
      fetchApi<AgendaItem[]>("/api/agenda/?waktu=akan-datang"),
      fetchApi<AgendaItem[]>("/api/agenda/?waktu=selesai"),
    ]);

    if (resAkan.status === "fulfilled") akanDatang = resAkan.value;
    if (resSelesai.status === "fulfilled") selesai = resSelesai.value;

    if (resAkan.status === "rejected" && resSelesai.status === "rejected") {
      gagalAmbil = true;
    }
  } catch {
    gagalAmbil = true;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Agenda Kegiatan</h1>
        <p className="mt-2 text-sm text-slate-600">
          Jadwal pengajian, rapat, dan kegiatan warga PRM Banyuanyar.
        </p>
      </div>

      {gagalAmbil && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Data agenda belum dapat dimuat dari server API.
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Akan Datang</h2>
        {akanDatang.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Belum ada agenda mendatang.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {akanDatang.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-semibold text-emerald-800">
                  {formatWaktu(item.waktu_mulai)}
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{item.nama_kegiatan}</h3>
                <p className="mt-1 text-sm text-slate-600">Tempat: {item.tempat}</p>
                {item.keterangan && (
                  <p className="mt-2 text-sm text-slate-500">{item.keterangan}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Sudah Terlaksana</h2>
        {selesai.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Belum ada riwayat agenda yang terlaksana.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {selesai.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 opacity-90 shadow-sm"
              >
                <p className="text-xs font-medium text-slate-500">
                  {formatWaktu(item.waktu_mulai)}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-slate-800">{item.nama_kegiatan}</h3>
                <p className="mt-1 text-sm text-slate-600">Tempat: {item.tempat}</p>
                {item.keterangan && (
                  <p className="mt-2 text-sm text-slate-500">{item.keterangan}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}