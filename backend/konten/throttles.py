from rest_framework.throttling import AnonRateThrottle


class PesanKontakThrottle(AnonRateThrottle):
    scope = "pesan_kontak"