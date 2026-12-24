import type { Metadata } from "next";
import Link from "next/link";
import { fetchApi, type LayananItem } from "@/lib/api";

export const metadata: Metadata = {
  title: "Layanan & Program",
  description: "Daftar layanan dan program pembinaan PRM Banyuanyar.",
};

export default async function LayananPage() {
  let layanan: LayananItem[] = [];
  let gagalAmbil = false;

  try {
    layanan = await fetchApi<LayananItem[]>("/api/layanan/");
  } catch {
    gagalAmbil = true;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Layanan &amp; Program</h1>
        <p className="mt-2 text-sm text-slate-600">
          Program dakwah, pendidikan, sosial, dan pembinaan warga PRM Banyuanyar.
        </p>
      </div>

      {gagalAmbil && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Daftar layanan belum dapat dimuat dari server API.
        </div>
      )}

      {layanan.length === 0 && !gagalAmbil ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          Belum ada layanan atau program yang terdaftar.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                  className="h-48 w-full object-cover"
                />
              )}
              <div className="p-5">
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                  {item.nama}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.ringkasan}</p>
                <span className="mt-4 inline-block text-xs font-semibold text-emerald-800 group-hover:underline">
                  Baca selengkapnya →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}