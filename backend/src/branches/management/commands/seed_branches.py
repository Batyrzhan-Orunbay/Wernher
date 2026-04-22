from django.core.management.base import BaseCommand

from branches.models import Branch

OFFICIAL_BRANCHES = [
    ("main", "Main", "General student talk. Default home feed."),
    ("incognito", "Incognito", "Post anonymously. No usernames attached."),
    ("lost_and_found", "Lost & Found", "Lost something? Found something? Post here."),
    ("home", "Home", "Life outside campus, hometown talk, travel."),
    ("work", "Work", "Jobs, internships, career."),
    ("help", "Help", "Ask for help with courses, life, anything."),
    ("dorm_life", "Dorm Life", "Roommates, dorms, campus housing."),
    ("side_hustles", "Side Hustles", "Make money on the side. Gigs, small business."),
    ("tournaments", "Tournaments", "Sports, esports, hackathons, contests."),
    ("student_life", "Student Life", "Events, clubs, parties, stories."),
]


class Command(BaseCommand):
    help = "Seed the 10 official branches."

    def handle(self, *args, **options):
        created = 0
        for slug, name, description in OFFICIAL_BRANCHES:
            branch, was_created = Branch.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "description": description,
                    "is_official": True,
                    "is_incognito": slug == "incognito",
                },
            )
            if was_created:
                created += 1
                self.stdout.write(self.style.SUCCESS(f"created {slug}"))
            else:
                self.stdout.write(f"exists  {slug}")
        self.stdout.write(self.style.SUCCESS(f"Done. {created} new branches."))
