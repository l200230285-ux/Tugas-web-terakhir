from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def generate_unique_slug(instance, source_value, slug_field_name="slug"):
    base_slug = slugify(source_value or "") or "item"
    slug = base_slug
    model_cls = instance.__class__
    counter = 2

    while model_cls.objects.filter(**{slug_field_name: slug}).exclude(pk=instance.pk).exists():
        slug = f"{base_slug}-{counter}"
        counter += 1

    return slug


class JenisOrganisasi(models.TextChoices):
    PRM = "PRM", "PRM"
    AUM_PENDIDIKAN = "AUM_PENDIDIKAN", "AUM Pendidikan"
    AUM_KESEHATAN = "AUM_KESEHATAN", "AUM Kesehatan"
    AUM_SOSIAL = "AUM_SOSIAL", "AUM Sosial"
    AUM_EKONOMI = "AUM_EKONOMI", "AUM Ekonomi"
    AUM_LAINNYA = "AUM_LAINNYA", "AUM Lainnya"


class StatusBerita(models.TextChoices):
    DRAF = "draf", "Draf"
    TERBIT = "terbit", "Terbit"


class Profil(models.Model):
    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=100)
    jenis = models.CharField(
        max_length=30,
        choices=JenisOrganisasi.choices,
        default=JenisOrganisasi.PRM,
    )
    organisasi_induk = models.CharField(max_length=200)
    tagline = models.CharField(max_length=255, blank=True)
    tentang = models.TextField()
    sejarah = models.TextField()
    visi = models.TextField()
    misi = models.TextField(help_text="Tulis satu misi per baris.")
    alamat = models.TextField()
    telepon = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=150, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True, null=True)

    # Tiga angka penting (label + nilai)
    label_angka_1 = models.CharField(max_length=100, default="Anggota / Jamaah Aktif")
    nilai_angka_1 = models.CharField(max_length=50, default="0")
    label_angka_2 = models.CharField(max_length=100, default="Pengajian Rutin")
    nilai_angka_2 = models.CharField(max_length=50, default="0")
    label_angka_3 = models.CharField(max_length=100, default="Program Kerja")
    nilai_angka_3 = models.CharField(max_length=50, default="0")

    class Meta:
        verbose_name = "Profil Organisasi"
        verbose_name_plural = "Profil Organisasi"

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Hanya boleh ada satu baris data Profil.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=50, default="2022–2027")
    foto = models.ImageField(upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"

    def __str__(self):
        return f"{self.nama} ({self.jabatan})"


class LayananProgram(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.TextField()
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Layanan / Program"
        verbose_name_plural = "Layanan / Program"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.nama)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(
            status=StatusBerita.TERBIT,
            tanggal_terbit__lte=timezone.now(),
        ).order_by("-tanggal_terbit", "-id")


class Berita(models.Model):
    judul = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    ringkasan = models.TextField()
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True, null=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(
        max_length=10,
        choices=StatusBerita.choices,
        default=StatusBerita.DRAF,
    )

    objects = BeritaQuerySet.as_manager()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name = "Berita"
        verbose_name_plural = "Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai", "id"]
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"

    def __str__(self):
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=150)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim", "-id"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

    def __str__(self):
        return f"{self.subjek} - {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"

    def __str__(self):
        return self.nama

# Create your models here.
