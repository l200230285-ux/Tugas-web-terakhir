export type ProfilData = {
  id: number;
  nama: string;
  nama_singkat: string;
  jenis: string;
  organisasi_induk: string;
  tagline: string;
  tentang: string;
  sejarah: string;
  visi: string;
  misi: string;
  misi_list: string[];
  alamat: string;
  telepon: string;
  email: string;
  jam_layanan: string;
  gambar_utama: string | null;
  angka_penting: { label: string; nilai: string }[];
};

export type PengurusItem = {
  id: number;
  nama: string;
  jabatan: string;
  periode: string;
  foto: string | null;
  urutan: number;
};

export type LayananItem = {
  id: number;
  nama: string;
  slug: string;
  ringkasan: string;
  deskripsi: string;
  gambar: string | null;
  urutan: number;
};

export type BeritaItem = {
  id: number;
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  gambar_sampul: string | null;
  tanggal_terbit: string;
};

export type BeritaPaginatedResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: BeritaItem[];
};

export type AgendaItem = {
  id: number;
  nama_kegiatan: string;
  waktu_mulai: string;
  tempat: string;
  keterangan: string;
};

export type TautanItem = {
  id: number;
  nama: string;
  url: string;
  urutan: number;
};

export function getBaseApiUrl(): string {
  const isServer = typeof window === "undefined";
  const raw = isServer
    ? process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL
    : process.env.NEXT_PUBLIC_API_URL;
  return (raw || "http://localhost:8000").replace(/\/+$/, "");
}

export async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getBaseApiUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
  });
  if (!res.ok) {
    throw new Error(`Gagal memuat data (${res.status})`);
  }
  return res.json() as Promise<T>;
}