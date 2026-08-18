from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsOwner(BasePermission):
    message = "Owner privileges are required."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False

        return request.user.groups.filter(name="Owner").exists()


class IsOwnerOrStaff(BasePermission):
    message = "You must be an authenticated user with sufficient privileges."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False

        return request.user.groups.filter(name__in=["Owner", "Staff"]).exists()


class IsOwnerOrReadOnly(BasePermission):
    message = "Owner privileges are required for this action."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False

        if request.user.groups.filter(name="Owner").exists():
            return True

        if request.user.groups.filter(name="Staff").exists():
            return request.method in SAFE_METHODS

        return False

class IsOwnerOrStaffWithDeleteRestriction(BasePermission):
    message = "You do not have permission to perform this action."

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return user.groups.filter(
            name__in=["Owner", "Staff"]
        ).exists()

    def has_object_permission(
        self,
        request,
        view,
        obj
    ):
        user = request.user

        if user.groups.filter(
            name="Owner"
        ).exists():
            return True

        if user.groups.filter(
            name="Staff"
        ).exists():

            return request.method != "DELETE"

        return False


from rest_framework.permissions import BasePermission


class IsBusinessAdmin(BasePermission):
    """
    Allows access to business administrators
    and Django superusers.
    """

    message = "Business administrator privileges are required."

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        return (
            request.user.is_superuser
            or request.user.groups.filter(
                name="Business Admin"
            ).exists()
        )


class IsStaffUser(BasePermission):
    """
    Allows authenticated staff and business admins.
    Django superusers are also allowed.
    """

    message = "Staff privileges are required."

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        return (
            request.user.is_superuser
            or request.user.groups.filter(
                name__in=[
                    "Business Admin",
                    "Staff",
                ]
            ).exists()
        )