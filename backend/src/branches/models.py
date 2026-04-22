from django.conf import settings
from django.db import models


class BranchManager(models.Manager):
    def official(self):
        return self.get_queryset().filter(is_official=True)

    def user_created(self):
        return self.get_queryset().filter(is_official=False)


class Branch(models.Model):
    slug = models.SlugField(max_length=40, unique=True)
    name = models.CharField(max_length=80)
    description = models.TextField(blank=True, max_length=500)
    is_official = models.BooleanField(default=False)
    is_incognito = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_branches",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    objects = BranchManager()

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["is_official"]), models.Index(fields=["slug"])]

    def __str__(self):
        return self.slug


class BranchSubscription(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="subscriptions"
    )
    branch = models.ForeignKey(
        Branch, on_delete=models.CASCADE, related_name="subscribers"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "branch")
        indexes = [models.Index(fields=["branch", "-created_at"])]
