import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  fetchApi,
  type BeritaItem,
  type BeritaPaginatedResponse,
} from "@/lib/api";

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function getBeritaBySlug(slug: string): Promise<BeritaItem | null> {
  try {
    return await fetchApi<BeritaItem>(`/api/berita/${encodeURIComponent(slug)}/`);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const berita = await getBeritaBySlug(slug);
  if (!berita) {
    return { title: "Berita Tidak Ditemukan" };
  }
  return {
    title: berita.judul,
    description: berita.ringkasan,
  };
}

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

export default async function BeritaDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const berita = await getBeritaBySlug(slug);

  if (!berita) {
    notFound();
  }

  let beritaLain: BeritaItem[] = [];
  try {
    const res = await fetchApi<BeritaPaginatedResponse>("/api/berita/?page=1");
    beritaLain = res.results.filter((item) => item.slug !== berita.slug).slice(0, 3);
  } catch {
    beritaLain = [];
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6">
      <article className="space-y-6">
        <Link
          href="/berita"
          className="inline-block text-sm font-medium text-emerald-800 hover:underline"
        >
          ← Kembali ke Daftar Berita
        </Link>

        <header className="space-y-2">
          <p className="text-xs font-medium text-slate-500">
            Terbit: {formatTanggal(berita.tanggal_terbit)}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{berita.judul}</h1>
          <p className="text-base text-slate-600">{berita.ringkasan}</p>
        </header>

        {berita.gambar_sampul && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img
              src={berita.gambar_sampul}
              alt={berita.judul}
              className="max-h-[440px] w-full object-cover"
            />
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
            {berita.isi}
          </div>
        </div>
      </article>

      {beritaLain.length > 0 && (
        <section className="space-y-4 border-t border-slate-200 pt-8">
          <h2 className="text-xl font-bold text-slate-900">Berita Lainnya</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {beritaLain.map((item) => (
              <Link
                key={item.id}
                href={`/berita/${item.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-emerald-300"
              >
                <p className="text-xs text-slate-500">{formatTanggal(item.tanggal_terbit)}</p>
                <h3 className="mt-1 font-semibold text-slate-900 hover:text-emerald-800">
                  {item.judul}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}