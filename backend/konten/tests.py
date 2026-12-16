from django.test import TestCase
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import (
    Agenda,
    Berita,
    JenisOrganisasi,
    LayananProgram,
    Pengurus,
    PesanMasuk,
    Profil,
    StatusBerita,
    TautanTerkait,
)


class PRMBanyuanyarAPITests(APITestCase):
    def setUp(self):
        self.profil = Profil.objects.create(
            nama="Pimpinan Ranting Muhammadiyah Banyuanyar",
            nama_singkat="PRM Banyuanyar",
            jenis=JenisOrganisasi.PRM,
            organisasi_induk="PCM Banjarsari",
            tentang="Profil singkat PRM Banyuanyar.",
            sejarah="Sejarah singkat PRM Banyuanyar.",
            visi="Visi PRM Banyuanyar.",
            misi="Misi pertama\nMisi kedua",
            alamat="Banyuanyar, Surakarta",
        )
        Pengurus.objects.create(nama="Ahmad", jabatan="Ketua", periode="2022-2027", urutan=1)
        LayananProgram.objects.create(
            nama="Pengajian Rutin",
            ringkasan="Ringkasan pengajian",
            deskripsi="Deskripsi pengajian",
            urutan=1,
        )
        now = timezone.now()
        self.berita_terbit = Berita.objects.create(
            judul="Berita Terbit Banyuanyar",
            ringkasan="Ringkasan terbit",
            isi="Isi berita terbit",
            tanggal_terbit=now - timedelta(hours=2),
            status=StatusBerita.TERBIT,
        )
        self.berita_draf = Berita.objects.create(
            judul="Berita Draf Banyuanyar",
            ringkasan="Ringkasan draf",
            isi="Isi berita draf",
            tanggal_terbit=now - timedelta(hours=1),
            status=StatusBerita.DRAF,
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Berita Masa Depan Banyuanyar",
            ringkasan="Ringkasan masa depan",
            isi="Isi berita masa depan",
            tanggal_terbit=now + timedelta(days=3),
            status=StatusBerita.TERBIT,
        )
        Agenda.objects.create(
            nama_kegiatan="Agenda Mendatang",
            waktu_mulai=now + timedelta(days=2),
            tempat="Banyuanyar",
        )
        TautanTerkait.objects.create(
            nama="PP Muhammadiyah",
            url="https://muhammadiyah.or.id",
            urutan=1,
        )

        User = get_user_model()
        self.staf_user = User.objects.create_user(
            username="staf_prm",
            password="PasswordKuat123!",
            is_staff=True,
        )
        self.non_staf_user = User.objects.create_user(
            username="warga_biasa",
            password="PasswordKuat123!",
            is_staff=False,
        )

    def test_semua_endpoint_publik_200(self):
        urls = [
            reverse("profil"),
            reverse("pengurus-list"),
            reverse("layanan-list"),
            reverse("berita-list"),
            reverse("agenda-list"),
            reverse("tautan-list"),
        ]
        for url in urls:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, f"Gagal pada {url}")

    def test_berita_draf_dan_masa_depan_tidak_muncul_dan_404(self):
        list_res = self.client.get(reverse("berita-list"))
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        juduls = [item["judul"] for item in list_res.data["results"]]
        self.assertIn(self.berita_terbit.judul, juduls)
        self.assertNotIn(self.berita_draf.judul, juduls)
        self.assertNotIn(self.berita_masa_depan.judul, juduls)

        for slug in [self.berita_draf.slug, self.berita_masa_depan.slug]:
            detail_res = self.client.get(reverse("berita-detail", kwargs={"slug": slug}))
            self.assertEqual(detail_res.status_code, status.HTTP_404_NOT_FOUND)

    def test_post_pesan_valid_201_dan_tersimpan(self):
        payload = {
            "nama": "Budi Santoso",
            "email": "budi@contoh.org",
            "subjek": "Pertanyaan Jadwal Kajian",
            "pesan": "Assalamualaikum, mohon informasi jadwal pengajian rutin pekan depan.",
        }
        res = self.client.post(reverse("pesan-list"), payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)

    def test_post_pesan_tidak_valid_400(self):
        payload = {
            "nama": "",
            "email": "bukan-email",
            "subjek": "",
            "pesan": "Pendek",
        }
        res = self.client.post(reverse("pesan-list"), payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(PesanMasuk.objects.count(), 0)

    def test_kelola_berita_tanpa_token_401(self):
        res = self.client.get(reverse("kelola-berita-list"))
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_staf_dengan_token_201_dan_non_staf_403(self):
        token_res = self.client.post(
            reverse("token_obtain_pair"),
            {"username": "staf_prm", "password": "PasswordKuat123!"},
            format="json",
        )
        self.assertEqual(token_res.status_code, status.HTTP_200_OK)
        access_token = token_res.data["access"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access_token}")
        create_res = self.client.post(
            reverse("kelola-berita-list"),
            {
                "judul": "Berita Baru Dari Pengurus",
                "ringkasan": "Ringkasan berita baru",
                "isi": "Isi lengkap berita baru dari pengurus",
                "tanggal_terbit": timezone.now().isoformat(),
                "status": StatusBerita.TERBIT,
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)

        self.client.force_authenticate(user=self.non_staf_user)
        forbidden_res = self.client.post(
            reverse("kelola-berita-list"),
            {
                "judul": "Berita Percobaan Non Staf",
                "ringkasan": "Ringkasan",
                "isi": "Isi",
                "tanggal_terbit": timezone.now().isoformat(),
                "status": StatusBerita.DRAF,
            },
            format="json",
        )
        self.assertEqual(forbidden_res.status_code, status.HTTP_403_FORBIDDEN)

# Create your tests here.
