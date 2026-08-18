from django.contrib.auth.models import Group


def create_default_groups():
    admin_group, _ = Group.objects.get_or_create(
        name="Admin"
    )

    staff_group, _ = Group.objects.get_or_create(
        name="Staff"
    )

    return admin_group, staff_group