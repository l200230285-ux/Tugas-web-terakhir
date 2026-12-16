from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AgendaViewSet,
    BeritaKelolaViewSet,
    BeritaPublikViewSet,
    LayananProgramViewSet,
    PengurusViewSet,
    PesanMasukCreateViewSet,
    PesanMasukKelolaViewSet,
    ProfilDetailAPIView,
    TautanTerkaitViewSet,
)

router = DefaultRouter()
router.register(r"pengurus", PengurusViewSet, basename="pengurus")
router.register(r"layanan", LayananProgramViewSet, basename="layanan")
router.register(r"berita", BeritaPublikViewSet, basename="berita")
router.register(r"agenda", AgendaViewSet, basename="agenda")
router.register(r"tautan", TautanTerkaitViewSet, basename="tautan")
router.register(r"pesan", PesanMasukCreateViewSet, basename="pesan")
router.register(r"kelola/berita", BeritaKelolaViewSet, basename="kelola-berita")
router.register(r"kelola/pesan", PesanMasukKelolaViewSet, basename="kelola-pesan")

urlpatterns = [
    path("profil/", ProfilDetailAPIView.as_view(), name="profil"),
    path("", include(router.urls)),
]