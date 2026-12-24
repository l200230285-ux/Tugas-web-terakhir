"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { authFetch, clearTokens, getAccessToken } from "@/lib/auth";

type BeritaKelolaItem = {
  id: number;
  judul: string;
  slug: string;
  ringkasan: string;
  isi: string;
  gambar_sampul: string | null;
  gambar_sampul_url: string | null;
  tanggal_terbit: string;
  status: "DRAF" | "TERBIT";
};

type PesanKelolaItem = {
  id: number;
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
  waktu_kirim: string;
  sudah_dibaca: boolean;
};

function toDatetimeLocalValue(iso?: string) {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export default function KelolaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [statusBanner, setStatusBanner] = useState("");
  const [errorBanner, setErrorBanner] = useState("");

  const [beritaList, setBeritaList] = useState<BeritaKelolaItem[]>([]);
  const [pesanList, setPesanList] = useState<PesanKelolaItem[]>([]);

  // Form Berita
  const [editingId, setEditingId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [isi, setIsi] = useState("");
  const [tanggalTerbit, setTanggalTerbit] = useState(() => toDatetimeLocalValue());
  const [statusBerita, setStatusBerita] = useState<"DRAF" | "TERBIT">("DRAF");
  const [gambarFile, setGambarFile] = useState<File | null>(null);
  const [savingBerita, setSavingBerita] = useState(false);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setJudul("");
    setRingkasan("");
    setIsi("");
    setTanggalTerbit(toDatetimeLocalValue());
    setStatusBerita("DRAF");
    setGambarFile(null);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorBanner("");
    setForbidden(false);

    const [beritaRes, pesanRes] = await Promise.all([
      authFetch("/api/kelola/berita/"),
      authFetch("/api/kelola/pesan/"),
    ]);

    if (beritaRes.status === 401 || pesanRes.status === 401) {
      clearTokens();
      router.replace("/masuk");
      return;
    }

    if (beritaRes.status === 403 || pesanRes.status === 403) {
      setForbidden(true);
      setLoading(false);
      return;
    }

    if (!beritaRes.ok || !pesanRes.ok) {
      setErrorBanner("Gagal memuat data dashboard pengurus dari API.");
      setLoading(false);
      return;
    }

    const beritaData = (await beritaRes.json()) as BeritaKelolaItem[];
    const pesanData = (await pesanRes.json()) as PesanKelolaItem[];
    setBeritaList(Array.isArray(beritaData) ? beritaData : []);
    setPesanList(Array.isArray(pesanData) ? pesanData : []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/masuk");
      return;
    }
    void loadDashboard();
  }, [loadDashboard, router]);

  function handleLogout() {
    clearTokens();
    router.replace("/masuk");
  }

  function startEdit(item: BeritaKelolaItem) {
    setEditingId(item.id);
    setJudul(item.judul);
    setRingkasan(item.ringkasan);
    setIsi(item.isi);
    setTanggalTerbit(toDatetimeLocalValue(item.tanggal_terbit));
    setStatusBerita(item.status);
    setGambarFile(null);
    setStatusBanner("");
    setErrorBanner("");
  }

  async function handleSubmitBerita(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingBerita(true);
    setStatusBanner("");
    setErrorBanner("");

    const formData = new FormData();
    formData.append("judul", judul);
    formData.append("ringkasan", ringkasan);
    formData.append("isi", isi);
    formData.append(
      "tanggal_terbit",
      tanggalTerbit ? new Date(tanggalTerbit).toISOString() : new Date().toISOString()
    );
    formData.append("status", statusBerita);
    if (gambarFile) {
      formData.append("gambar_sampul", gambarFile);
    }

    const path = editingId ? `/api/kelola/berita/${editingId}/` : "/api/kelola/berita/";
    const method = editingId ? "PATCH" : "POST";

    try {
      const res = await authFetch(path, { method, body: formData });
      if (res.status === 401) {
        clearTokens();
        router.replace("/masuk");
        return;
      }
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        setErrorBanner(JSON.stringify(errData));
        return;
      }

      setStatusBanner(editingId ? "Berita berhasil diperbarui." : "Berita berhasil ditambahkan.");
      resetForm();
      await loadDashboard();
    } catch {
      setErrorBanner("Gagal menyimpan berita ke server.");
    } finally {
      setSavingBerita(false);
    }
  }

  async function handleDeleteBerita(id: number) {
    setStatusBanner("");
    setErrorBanner("");

    const res = await authFetch(`/api/kelola/berita/${id}/`, { method: "DELETE" });
    if (res.status === 401) {
      clearTokens();
      router.replace("/masuk");
      return;
    }
    if (!res.ok) {
      setErrorBanner("Gagal menghapus berita.");
      return;
    }

    if (editingId === id) resetForm();
    setStatusBanner("Berita berhasil dihapus.");
    await loadDashboard();
  }

  async function handleTandaiDibaca(id: number) {
    setStatusBanner("");
    setErrorBanner("");

    const res = await authFetch(`/api/kelola/pesan/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sudah_dibaca: true }),
    });
    if (res.status === 401) {
      clearTokens();
      router.replace("/masuk");
      return;
    }
    if (!res.ok) {
      setErrorBanner("Gagal memperbarui status pesan.");
      return;
    }

    setStatusBanner("Pesan ditandai sudah dibaca.");
    await loadDashboard();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-slate-600 sm:px-6">
        Memuat dashboard pengurus...
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-red-900">Akses Ditolak (403)</h1>
          <p className="mt-2 text-sm text-slate-600">
            Akun Anda belum memiliki hak akses staf pengurus PRM Banyuanyar.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Keluar &amp; Ganti Akun
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Dashboard Pengurus
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola berita (termasuk draf &amp; gambar sampul) serta pantau pesan masuk.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Keluar
        </button>
      </div>

      {statusBanner && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          {statusBanner}
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          {errorBanner}
        </div>
      )}

      {/* Kelola Berita */}
      <section className="grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmitBerita}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? `Edit Berita #${editingId}` : "Tambah Berita Baru"}
          </h2>

          <div>
            <label htmlFor="berita-judul" className="block text-sm font-medium text-slate-700">
              Judul
            </label>
            <input
              id="berita-judul"
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor="berita-ringkasan" className="block text-sm font-medium text-slate-700">
              Ringkasan
            </label>
            <textarea
              id="berita-ringkasan"
              rows={2}
              value={ringkasan}
              onChange={(e) => setRingkasan(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor="berita-isi" className="block text-sm font-medium text-slate-700">
              Isi Berita
            </label>
            <textarea
              id="berita-isi"
              rows={5}
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor="berita-tanggal" className="block text-sm font-medium text-slate-700">
              Tanggal Terbit
            </label>
            <input
              id="berita-tanggal"
              type="datetime-local"
              value={tanggalTerbit}
              onChange={(e) => setTanggalTerbit(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor="berita-status" className="block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="berita-status"
              value={statusBerita}
              onChange={(e) => setStatusBerita(e.target.value as "DRAF" | "TERBIT")}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="DRAF">DRAF</option>
              <option value="TERBIT">TERBIT</option>
            </select>
          </div>

          <div>
            <label htmlFor="berita-gambar" className="block text-sm font-medium text-slate-700">
              Gambar Sampul
            </label>
            <input
              id="berita-gambar"
              type="file"
              accept="image/*"
              onChange={(e) => setGambarFile(e.target.files?.[0] || null)}
              className="mt-1 w-full text-xs text-slate-600"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={savingBerita}
              className="flex-1 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
            >
              {savingBerita ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Berita"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Daftar Berita ({beritaList.length})</h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Judul</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {beritaList.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{item.judul}</p>
                      <p className="text-xs text-slate-500">/{item.slug}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.status === "TERBIT"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="space-x-2 whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteBerita(item.id)}
                        className="rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {beritaList.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                      Belum ada berita.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pesan Masuk */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Pesan Masuk ({pesanList.length})</h2>
        <div className="space-y-3">
          {pesanList.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-2xl border p-5 shadow-sm ${
                msg.sudah_dibaca
                  ? "border-slate-200 bg-white"
                  : "border-emerald-300 bg-emerald-50/40"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900">{msg.subjek}</h3>
                    {!msg.sudah_dibaca && (
                      <span className="rounded-full bg-emerald-800 px-2.5 py-0.5 text-xs font-semibold text-white">
                        Belum dibaca
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Dari: {msg.nama} ({msg.email})
                  </p>
                </div>

                {!msg.sudah_dibaca && (
                  <button
                    type="button"
                    onClick={() => void handleTandaiDibaca(msg.id)}
                    className="rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-900"
                  >
                    Tandai sudah dibaca
                  </button>
                )}
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{msg.pesan}</p>
            </article>
          ))}
          {pesanList.length === 0 && (
            <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Belum ada pesan masuk.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}