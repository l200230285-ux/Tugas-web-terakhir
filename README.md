# Website Pimpinan Ranting Muhammadiyah (PRM) Banyuanyar



## Anggota Kelompok
- Nama: MUHAMMAD FADHLAN ABDILLAH — NIM: L200230285
- Nama: RAIHAN DAFFA ASY SYAUQI — NIM: L200230278 

## PRM / AUM yang Dipilih & Sumber Data
- **Nama:** Pimpinan Ranting Muhammadiyah Banyuanyar
- **Jenis:** PRM
- **Wilayah:** Banyuanyar, Kecamatan Banjarsari, Kota Surakarta, Jawa Tengah
- **Organisasi Induk:** Pimpinan Cabang Muhammadiyah (PCM) Solo Utara, Kota Surakarta
- **Pengurus yang Memberi Izin:** Mahmudi Waluya, S.Pd

| Jenis Data | Sumber Data / Dokumen | Keterangan / Kredit |
| :--- | :--- | :--- |
| Profil & Program Kerja | `1. Program Kerja PRM 15 - 20.pdf`, `DRAF PROGRAM KERJA PRM BANYUANYAR.doc` | Sekretariat (`Jl. Adi Sumarmo No. 182, Surakarta 57137`), kontak (`082135632671` / `085725003811`), dan program kerja ranting |
| Rujukan Organisasi | `AD-ART-MUHAMMADIYAH-TAHUN-2020.pdf`, `SURAT KEPUTUSAN 48.pdf` | Landasan aturan Persyarikatan & rujukan struktur PCM Solo Utara |
| Berita & Tautan | [Muhammadiyah Solo](https://muhammadiyahsolo.com/tag/prm-banyuanyar), [Suara Muhammadiyah](https://suaramuhammadiyah.id/), [PP Muhammadiyah](https://muhammadiyah.or.id/) | Ringkasan fakta & kredit sumber sesuai artikel terkait |
| Logo Muhammadiyah | Wikimedia Commons (K. H. Siradj Dahlan, vektor oleh Hibensis) | Lisensi CC BY-SA 4.0 |


## Tabel Kontribusi
| Anggota | Cakupan Kontribusi |
| :--- | :--- |
| MUHAMMAD FADHLAN ABDILLAH | `[Backend Django/DRF, Docker, Deployment, Dokumentasi]` |
| RAIHAN DAFFA ASY SYAUQI | `[Frontend Next.js, UI/UX, Integrasi API, Pengujian]` |

## Diagram Arsitektur
```text
Browser
  ├──▶ Frontend (Next.js App Router) : [https://prmbanyuanyar.fadhlan.biz.id/]                           — Platform: [Vercel]
  ├──▶ Backend API (Django + DRF)    : [https://tugas-web-terakhir-production.up.railway.app/api/]       — Platform: [Railway]
  │       ├──▶ Database (PostgreSQL) : [host/instance DB]                                                — Platform: [Railway]
  │       └──▶ Object Storage / Media: [bucket/endpoint / volume]                                        — Platform: [Railway]
```

## Cara Menjalankan

### 1. Lokal di Laptop (Tanpa Docker)
**Backend (Django + DRF dengan `uv`):**
```powershell
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver 
```

**Frontend (Next.js dengan `npm` / `pnpm`):**
```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

### 2. Dengan Docker Compose
Dari folder *root* repositori:
```powershell
Copy-Item .env.example .env
docker compose up -d --build
docker compose exec backend /app/.venv/bin/python manage.py migrate
docker compose exec backend /app/.venv/bin/python manage.py seed_data
docker compose exec backend /app/.venv/bin/python manage.py createsuperuser
```

Akses lokal:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000/api/profil/`
- Dokumentasi API: `http://localhost:8000/api/docs/`
- Django Admin: `http://localhost:8000/admin/`

## URL Produksi & Pemilihan Platform
- **Frontend (FE):** `https://prmbanyuanyar.fadhlan.biz.id/` — Alasan platform: Mencoba karena saran dari pak gunawan
- **Backend API:** `https://tugas-web-terakhir-production.up.railway.app/api/` — Alasan platform: Sudah pernah pakai sebelumnya dan sekaligus satu tempat dengan postgressql
- **Dokumentasi API (`/api/docs/`):** `[https://.../api/docs/]`

## Informasi Domain & Record DNS
- **Domain / Subdomain:** `[...]`

| Tipe | Host / Name | Value / Target | Proxy / TTL | Catatan |
| :--- | :--- | :--- | :--- | :--- |
| `CNAME` | `prmbanyuanyar` | `e7294230fe08aa12.vercel-dns-017.com` |  | Frontend |


## Environment Variable & Penyimpanan Token


- `DJANGO_SECRET_KEY`: `[kunci rahasia Django, minimal 32 byte untuk produksi]`
- `DJANGO_DEBUG`: `[False untuk produksi]`
- `DJANGO_ALLOWED_HOSTS`: `[daftar host/domain produksi]`
- `DJANGO_CSRF_TRUSTED_ORIGINS`: `[daftar origin HTTPS FE/API]`
- `DJANGO_CORS_ALLOWED_ORIGINS`: `[daftar origin HTTPS FE]`
- `DATABASE_URL`: `[URL koneksi PostgreSQL]`
- `NEXT_PUBLIC_API_URL`: `[URL publik backend API]`
- `API_INTERNAL_URL`: `[URL internal SSR / Docker, mis. http://backend:8000]`



