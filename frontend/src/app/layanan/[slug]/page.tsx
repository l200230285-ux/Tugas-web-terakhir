import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchApi, type LayananItem } from "@/lib/api";

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function getLayananBySlug(slug: string): Promise<LayananItem | null> {
  try {
    return await fetchApi<LayananItem>(`/api/layanan/${encodeURIComponent(slug)}/`);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getLayananBySlug(slug);
  if (!item) {
    return { title: "Layanan Tidak Ditemukan" };
  }
  return {
    title: item.nama,
    description: item.ringkasan,
  };
}

export default async function LayananDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const item = await getLayananBySlug(slug);

  if (!item) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <Link
        href="/layanan"
        className="inline-block text-sm font-medium text-emerald-800 hover:underline"
      >
        ← Kembali ke Layanan &amp; Program
      </Link>

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{item.nama}</h1>
        <p className="text-base text-slate-600">{item.ringkasan}</p>
      </header>

      {item.gambar && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <img
            src={item.gambar}
            alt={item.nama}
            className="max-h-[420px] w-full object-cover"
          />
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
          {item.deskripsi}
        </div>
      </div>
    </article>
  );
}