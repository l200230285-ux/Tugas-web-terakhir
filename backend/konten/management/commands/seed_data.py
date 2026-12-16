from datetime import timedelta
from io import BytesIO

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone
from PIL import Image

from konten.models import (
    Agenda,
    Berita,
    JenisOrganisasi,
    LayananProgram,
    Pengurus,
    Profil,
    StatusBerita,
    TautanTerkait,
)


def buat_gambar_sample(nama_file, warna=(22, 101, 52)):
    img = Image.new("RGB", (800, 450), color=warna)
    buffer = BytesIO()
    img.save(buffer, format="JPEG")
    return ContentFile(buffer.getvalue(), name=nama_file)


class Command(BaseCommand):
    help = "Mengisi data awal PRM Banyuanyar ke database"

    def handle(self, *args, **options):
        profil, created = Profil.objects.get_or_create(
            pk=1,
            defaults={
                "nama": "Pimpinan Ranting Muhammadiyah Banyuanyar",
                "nama_singkat": "PRM Banyuanyar",
                "jenis": JenisOrganisasi.PRM,
                "organisasi_induk": "PCM Banjarsari / PDM Kota Surakarta",
                "tagline": "Menggerakkan Dakwah, Pendidikan, dan Pelayanan Umat di Banyuanyar",
                "tentang": (
                    "Pimpinan Ranting Muhammadiyah Banyuanyar merupakan struktur akar rumput "
                    "Persyarikatan Muhammadiyah yang membina kegiatan keagamaan, sosial, dan kemasyarakatan."
                ),
                "sejarah": (
                    "Kegiatan dakwah dan persyarikatan di wilayah Banyuanyar berkembang seiring "
                    "pembinaan jamaah, pengajian rutin, dan kerja sama warga Muhammadiyah setempat."
                ),
                "visi": "Terwujudnya masyarakat Islam yang sebenar-benarnya di lingkungan Banyuanyar.",
                "misi": (
                    "Menghidupkan pengajian dan pembinaan akidah serta ibadah warga.\n"
                    "Menguatkan kepedulian sosial dan ukhuwah kemasyarakatan.\n"
                    "Mengelola program ranting secara tertib, terbuka, dan berkelanjutan."
                ),
                "alamat": "Banyuanyar, Kecamatan Banjarsari, Kota Surakarta, Jawa Tengah",
                "telepon": "belum tersedia",
                "email": "",
                "jam_layanan": "Ahad pagi & jadwal kegiatan ranting",
                "label_angka_1": "Pengajian Rutin",
                "nilai_angka_1": "Rutin",
                "label_angka_2": "Program Ranting",
                "nilai_angka_2": "Aktif",
                "label_angka_3": "Periode Khidmat",
                "nilai_angka_3": "2022–2027",
            },
        )
        if created and not profil.gambar_utama:
            profil.gambar_utama.save("hero-banyuanyar.jpg", buat_gambar_sample("hero-banyuanyar.jpg"), save=True)

        pengurus_data = [
            ("Ketua PRM Banyuanyar", "Ketua", "2022–2027", 1),
            ("Sekretaris PRM Banyuanyar", "Sekretaris", "2022–2027", 2),
            ("Bendahara PRM Banyuanyar", "Bendahara", "2022–2027", 3),
        ]
        for idx, (nama, jabatan, periode, urutan) in enumerate(pengurus_data, start=1):
            obj, p_created = Pengurus.objects.get_or_create(
                nama=nama,
                defaults={"jabatan": jabatan, "periode": periode, "urutan": urutan},
            )
            if p_created and not obj.foto:
                obj.foto.save(f"pengurus-{idx}.jpg", buat_gambar_sample(f"pengurus-{idx}.jpg", (30, 64, 175)), save=True)

        layanan_data = [
            (
                "Pengajian Rutin Ranting",
                "Kajian keislaman rutin untuk warga dan jamaah.",
                "Kegiatan pembinaan akidah, fikih, dan akhlak secara berkala bagi jamaah PRM Banyuanyar.",
                1,
            ),
            (
                "Bakti Sosial & Kepedulian Warga",
                "Program sosial kemasyarakatan di lingkungan ranting.",
                "Kegiatan santunan dan kepedulian sosial warga Muhammadiyah di Banyuanyar.",
                2,
            ),
            (
                "Pembinaan Pemuda & Keluarga",
                "Penguatan kader dan ketahanan keluarga Muslim.",
                "Pendampingan generasi muda dan keluarga sakinah di wilayah Banyuanyar.",
                3,
            ),
        ]
        for idx, (nama, ringkasan, deskripsi, urutan) in enumerate(layanan_data, start=1):
            obj, l_created = LayananProgram.objects.get_or_create(
                nama=nama,
                defaults={"ringkasan": ringkasan, "deskripsi": deskripsi, "urutan": urutan},
            )
            if l_created and not obj.gambar:
                obj.gambar.save(f"layanan-{idx}.jpg", buat_gambar_sample(f"layanan-{idx}.jpg", (15, 118, 110)), save=True)

        now = timezone.now()
        berita_data = [
            (
                "Silaturahmi dan Pengajian Rutin PRM Banyuanyar",
                "Ringkasan kegiatan pengajian dan silaturahmi warga PRM Banyuanyar.",
                "Isi lengkap berita kegiatan pengajian dan silaturahmi warga PRM Banyuanyar.",
                now - timedelta(days=3),
                StatusBerita.TERBIT,
            ),
            (
                "Persiapan Program Kerja Ranting Banyuanyar",
                "Ringkasan koordinasi program kerja ranting.",
                "Isi lengkap koordinasi program kerja PRM Banyuanyar untuk warga.",
                now - timedelta(days=1),
                StatusBerita.TERBIT,
            ),
            (
                "Draf Rilis Kegiatan Mendatang",
                "Ringkasan draf berita yang belum dipublikasikan.",
                "Isi draf berita yang belum boleh tampil di endpoint publik.",
                now,
                StatusBerita.DRAF,
            ),
        ]
        for idx, (judul, ringkasan, isi, tgl, status_berita) in enumerate(berita_data, start=1):
            obj, b_created = Berita.objects.get_or_create(
                judul=judul,
                defaults={
                    "ringkasan": ringkasan,
                    "isi": isi,
                    "tanggal_terbit": tgl,
                    "status": status_berita,
                },
            )
            if b_created and not obj.gambar_sampul:
                obj.gambar_sampul.save(f"berita-{idx}.jpg", buat_gambar_sample(f"berita-{idx}.jpg", (180, 83, 9)), save=True)

        Agenda.objects.get_or_create(
            nama_kegiatan="Pengajian Ahad Pagi PRM Banyuanyar",
            waktu_mulai=now + timedelta(days=5),
            defaults={
                "tempat": "Masjid / Lingkungan Banyuanyar",
                "keterangan": "Kajian rutin terbuka untuk jamaah.",
            },
        )
        Agenda.objects.get_or_create(
            nama_kegiatan="Evaluasi Program Ranting Sebelumnya",
            waktu_mulai=now - timedelta(days=7),
            defaults={
                "tempat": "Sekretariat PRM Banyuanyar",
                "keterangan": "Kegiatan yang sudah terlaksana.",
            },
        )

        tautan_data = [
            ("PP Muhammadiyah", "https://muhammadiyah.or.id", 1),
            ("Suara Muhammadiyah", "https://suaramuhammadiyah.id", 2),
        ]
        for nama, url, urutan in tautan_data:
            TautanTerkait.objects.get_or_create(nama=nama, defaults={"url": url, "urutan": urutan})

        self.stdout.write(self.style.SUCCESS("Seed data PRM Banyuanyar berhasil dijalankan."))