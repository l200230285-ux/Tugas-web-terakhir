from django.contrib import admin

from .models import (
    Agenda,
    Berita,
    LayananProgram,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)

admin.site.site_header = "Admin Website PRM Banyuanyar"
admin.site.site_title = "Admin PRM Banyuanyar"
admin.site.index_title = "Panel Kelola Konten PRM Banyuanyar"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_singkat", "jenis", "organisasi_induk", "telepon", "email")
    search_fields = ("nama", "nama_singkat", "organisasi_induk", "alamat")

    def has_add_permission(self, request):
        if Profil.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    list_filter = ("periode",)
    search_fields = ("nama", "jabatan", "periode")
    ordering = ("urutan", "id")


@admin.register(LayananProgram)
class LayananProgramAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    search_fields = ("nama", "ringkasan", "deskripsi")
    prepopulated_fields = {"slug": ("nama",)}
    ordering = ("urutan", "id")


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit")
    list_filter = ("status", "tanggal_terbit")
    search_fields = ("judul", "ringkasan", "isi")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"
    ordering = ("-tanggal_terbit", "-id")


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    list_filter = ("waktu_mulai",)
    search_fields = ("nama_kegiatan", "tempat", "keterangan")
    ordering = ("waktu_mulai", "id")


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    search_fields = ("nama", "email", "subjek", "pesan")
    readonly_fields = ("nama", "email", "subjek", "pesan", "waktu_kirim")
    ordering = ("-waktu_kirim", "-id")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    search_fields = ("nama", "url")
    ordering = ("urutan", "id")

# Register your models here.
