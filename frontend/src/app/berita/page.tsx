import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import BeritaFilterBar from "@/components/BeritaFilterBar";
import { fetchApi, type BeritaPaginatedResponse } from "@/lib/api";

export const metadata: Metadata = {
  title: "Berita",
  description: "Kabar kegiatan, pengajian, dan informasi terbit PRM Banyuanyar.",
};

type PageProps = {
  searchParams: Promise<{ page?: string; q?: string }>;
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

function buildBeritaUrl(page: number, q: string) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (q) params.set("q", q);
  const qs = params.toString();
  return qs ? `/berita?${qs}` : "/berita";
}

export default async function BeritaPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const page = Math.max(1, Number.parseInt(resolvedParams.page || "1", 10) || 1);
  const q = (resolvedParams.q || "").trim();

  let data: BeritaPaginatedResponse = {
    count: 0,
    next: null,
    previous: null,
    results: [],
  };
  let gagalAmbil = false;

  const query = new URLSearchParams();
  query.set("page", String(page));
  if (q) query.set("search", q);

  try {
    data = await fetchApi<BeritaPaginatedResponse>(`/api/berita/?${query.toString()}`);
  } catch {
    gagalAmbil = true;
  }

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil((data.count || 0) / pageSize));

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Berita</h1>
        <p className="mt-2 text-sm text-slate-600">
          Berita yang telah diterbitkan oleh PRM Banyuanyar.
        </p>
      </div>

      <Suspense fallback={<div className="h-11 rounded-lg bg-slate-100" />}>
        <BeritaFilterBar initialQuery={q} />
      </Suspense>

      {gagalAmbil && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Daftar berita belum dapat dimuat dari server API.
        </div>
      )}

      {data.results.length === 0 && !gagalAmbil ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          {q ? `Tidak ada berita yang cocok dengan "${q}".` : "Belum ada berita terbit."}
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.results.map((item) => (
            <Link
              key={item.id}
              href={`/berita/${item.slug}`}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-300"
            >
              {item.gambar_sampul && (
                <img
                  src={item.gambar_sampul}
                  alt={item.judul}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-5">
                <p className="text-xs text-slate-500">{formatTanggal(item.tanggal_terbit)}</p>
                <h2 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                  {item.judul}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.ringkasan}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {(data.previous || data.next || totalPages > 1) && (
        <nav
          aria-label="Navigasi halaman berita"
          className="flex items-center justify-between border-t border-slate-200 pt-6 text-sm"
        >
          <span className="text-slate-500">
            Halaman {page} dari {totalPages} ({data.count} berita)
          </span>
          <div className="flex gap-2">
            {data.previous ? (
              <Link
                href={buildBeritaUrl(page - 1, q)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
              >
                ← Sebelumnya
              </Link>
            ) : (
              <span className="rounded-lg border border-slate-200 px-4 py-2 text-slate-400">
                ← Sebelumnya
              </span>
            )}

            {data.next ? (
              <Link
                href={buildBeritaUrl(page + 1, q)}
                className="rounded-lg bg-emerald-800 px-4 py-2 font-medium text-white hover:bg-emerald-900"
              >
                Berikutnya →
              </Link>
            ) : (
              <span className="rounded-lg border border-slate-200 px-4 py-2 text-slate-400">
                Berikutnya →
              </span>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}