from django.utils import timezone
from rest_framework import serializers
from django.conf import settings

from .models import (
    Agenda,
    Berita,
    LayananProgram,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


def to_absolute_media_url(request, file_field):
    if not file_field:
        return None
    # Pakai path relatif agar browser otomatis mengikuti host/proxy aktif,
    # atau ganti ke PUBLIC_BASE_URL (mis. http://localhost:8000) jika wajib absolut.
    rel_url = file_field.url  # contoh: /media/berita/berita-1.jpg
    public_base = getattr(settings, "PUBLIC_BASE_URL", "").rstrip("/")
    if public_base:
        return f"{public_base}{rel_url}"
    return rel_url


class ProfilSerializer(serializers.ModelSerializer):
    gambar_utama = serializers.SerializerMethodField()
    misi_list = serializers.SerializerMethodField()
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "misi_list",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "gambar_utama",
            "label_angka_1",
            "nilai_angka_1",
            "label_angka_2",
            "nilai_angka_2",
            "label_angka_3",
            "nilai_angka_3",
            "angka_penting",
        ]

    def get_gambar_utama(self, obj):
        return to_absolute_media_url(self.context.get("request"), obj.gambar_utama)

    def get_misi_list(self, obj):
        return [baris.strip() for baris in (obj.misi or "").splitlines() if baris.strip()]

    def get_angka_penting(self, obj):
        return [
            {"label": obj.label_angka_1, "nilai": obj.nilai_angka_1},
            {"label": obj.label_angka_2, "nilai": obj.nilai_angka_2},
            {"label": obj.label_angka_3, "nilai": obj.nilai_angka_3},
        ]


class PengurusSerializer(serializers.ModelSerializer):
    foto = serializers.SerializerMethodField()

    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]

    def get_foto(self, obj):
        return to_absolute_media_url(self.context.get("request"), obj.foto)


class LayananProgramSerializer(serializers.ModelSerializer):
    gambar = serializers.SerializerMethodField()

    class Meta:
        model = LayananProgram
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]

    def get_gambar(self, obj):
        return to_absolute_media_url(self.context.get("request"), obj.gambar)


class BeritaPublikSerializer(serializers.ModelSerializer):
    gambar_sampul = serializers.SerializerMethodField()

    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
        ]

    def get_gambar_sampul(self, obj):
        return to_absolute_media_url(self.context.get("request"), obj.gambar_sampul)


class BeritaKelolaSerializer(serializers.ModelSerializer):
    gambar_sampul_url = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "gambar_sampul_url",
            "tanggal_terbit",
            "status",
        ]
        read_only_fields = ["slug"]

    def get_gambar_sampul_url(self, obj):
        return to_absolute_media_url(self.context.get("request"), obj.gambar_sampul)

    def validate_judul(self, value):
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return cleaned


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan"]


class PesanMasukCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "waktu_kirim", "sudah_dibaca"]

    def validate_pesan(self, value):
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError("Pesan minimal 20 karakter agar jelas.")
        return cleaned


class PesanMasukKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]