from rest_framework.permissions import BasePermission


class IsStaffPengurus(BasePermission):
    message = "Hanya pengurus staf yang diizinkan mengakses endpoint ini."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff)