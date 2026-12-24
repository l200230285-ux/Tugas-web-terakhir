"use client";

import { useState, type FormEvent } from "react";
import { getBaseApiUrl } from "@/lib/api";

type FieldErrors = {
  nama?: string[];
  email?: string[];
  subjek?: string[];
  pesan?: string[];
  non_field_errors?: string[];
  detail?: string;
};

export default function KontakPage() {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [subjek, setSubjek] = useState("");
  const [pesan, setPesan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sukses, setSukses] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSukses("");
    setErrors({});

    try {
      const res = await fetch(`${getBaseApiUrl()}/api/pesan/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, email, subjek, pesan }),
      });

      const data = (await res.json().catch(() => ({}))) as FieldErrors;

      if (res.status === 201) {
        setNama("");
        setEmail("");
        setSubjek("");
        setPesan("");
        setSukses("Terima kasih, pesan Anda telah terkirim kepada pengurus PRM Banyuanyar.");
        return;
      }

      if (res.status === 429) {
        setErrors({
          detail:
            data.detail ||
            "Batas pengiriman pesan tercapai (maksimal 5 pesan per jam). Silakan coba lagi nanti.",
        });
        return;
      }

      setErrors(data);
    } catch {
      setErrors({
        detail: "Tidak dapat terhubung ke server. Pastikan backend berjalan.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3">
      <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Kontak</h1>
        <p className="text-sm text-slate-600">
          Kirim pertanyaan, saran, atau informasi kegiatan kepada PRM Banyuanyar.
        </p>
        <div className="space-y-3 border-t border-slate-100 pt-4 text-sm">
          <div>
            <p className="font-semibold text-slate-900">Alamat</p>
            <p className="text-slate-600">
              Banyuanyar, Kecamatan Banjarsari, Kota Surakarta, Jawa Tengah
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">Jam Layanan</p>
            <p className="text-slate-600">Ahad pagi &amp; jadwal kegiatan ranting</p>
          </div>
        </div>
      </aside>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">Formulir Pesan</h2>

        {sukses && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900"
          >
            {sukses}
          </div>
        )}

        {errors.detail && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900"
          >
            {errors.detail}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="nama" className="block text-sm font-medium text-slate-700">
              Nama
            </label>
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              required
            />
            {errors.nama?.[0] && (
              <p className="mt-1 text-xs text-red-600">{errors.nama[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              required
            />
            {errors.email?.[0] && (
              <p className="mt-1 text-xs text-red-600">{errors.email[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="subjek" className="block text-sm font-medium text-slate-700">
              Subjek
            </label>
            <input
              id="subjek"
              type="text"
              value={subjek}
              onChange={(e) => setSubjek(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              required
            />
            {errors.subjek?.[0] && (
              <p className="mt-1 text-xs text-red-600">{errors.subjek[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="pesan" className="block text-sm font-medium text-slate-700">
              Pesan (minimal 20 karakter)
            </label>
            <textarea
              id="pesan"
              rows={5}
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              required
            />
            {errors.pesan?.[0] && (
              <p className="mt-1 text-xs text-red-600">{errors.pesan[0]}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
          >
            {submitting ? "Mengirim..." : "Kirim Pesan"}
          </button>
        </form>
      </section>
    </div>
  );
}