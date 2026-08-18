from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group


class Command(BaseCommand):

    help = "Create default Smart Inventory user roles."

    def handle(self, *args, **options):

        roles = [
            "Business Admin",
            "Staff",
        ]

        for role in roles:

            group, created = Group.objects.get_or_create(
                name=role
            )

            if created:

                self.stdout.write(
                    self.style.SUCCESS(
                        f"Created role: {role}"
                    )
                )

            else:

                self.stdout.write(
                    f"Role already exists: {role}"
                )

        self.stdout.write(
            self.style.SUCCESS(
                "Smart Inventory roles are ready."
            )
        )