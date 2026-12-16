from django.shortcuts import render
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import filters, mixins, status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Agenda,
    Berita,
    LayananProgram,
    Pengurus,
    PesanMasuk,
    Profil,
    StatusBerita,
    TautanTerkait,
)
from .permissions import IsStaffPengurus
from .serializers import (
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaPublikSerializer,
    LayananProgramSerializer,
    PengurusSerializer,
    PesanMasukCreateSerializer,
    PesanMasukKelolaSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)
from .throttles import PesanKontakThrottle


class ProfilDetailAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        profil = Profil.objects.first()
        if not profil:
            return Response(
                {"detail": "Profil organisasi belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfilSerializer(profil, context={"request": request})
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = PengurusSerializer
    queryset = Pengurus.objects.order_by("urutan", "id")
    pagination_class = None


class LayananProgramViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = LayananProgramSerializer
    queryset = LayananProgram.objects.order_by("urutan", "id")
    lookup_field = "slug"
    pagination_class = None


class BeritaPublikViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = BeritaPublikSerializer
    lookup_field = "slug"
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]

    def get_queryset(self):
        return Berita.objects.terbit()

    def get_object(self):
        queryset = self.get_queryset()
        slug_value = self.kwargs.get(self.lookup_field)
        return get_object_or_404(queryset, slug=slug_value)


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = AgendaSerializer
    pagination_class = None

    def get_queryset(self):
        now = timezone.now()
        waktu = self.request.query_params.get("waktu", "akan-datang")
        if waktu == "selesai":
            return Agenda.objects.filter(waktu_mulai__lt=now).order_by("-waktu_mulai", "-id")
        return Agenda.objects.filter(waktu_mulai__gte=now).order_by("waktu_mulai", "id")


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = TautanTerkaitSerializer
    queryset = TautanTerkait.objects.order_by("urutan", "id")
    pagination_class = None


class PesanMasukCreateViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    permission_classes = [AllowAny]
    serializer_class = PesanMasukCreateSerializer
    queryset = PesanMasuk.objects.all()
    throttle_classes = [PesanKontakThrottle]


class BeritaKelolaViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffPengurus]
    serializer_class = BeritaKelolaSerializer
    queryset = Berita.objects.order_by("-tanggal_terbit", "-id")
    pagination_class = None


class PesanMasukKelolaViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsStaffPengurus]
    serializer_class = PesanMasukKelolaSerializer
    queryset = PesanMasuk.objects.order_by("-waktu_kirim", "-id")
    pagination_class = None
    http_method_names = ["get", "patch", "put", "head", "options"]


