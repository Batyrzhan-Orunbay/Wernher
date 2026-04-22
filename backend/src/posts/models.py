from django.conf import settings
from django.db import models


def media_upload_path(instance, filename):
    return f"uploads/{instance.uploaded_by_id}/{filename}"


MEDIA_KINDS = (("image", "image"), ("video", "video"), ("gif", "gif"))


class Tag(models.Model):
    name = models.CharField(max_length=40, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"#{self.name}"


class Media(models.Model):
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="uploads"
    )
    file = models.FileField(upload_to=media_upload_path)
    mime = models.CharField(max_length=100, blank=True)
    kind = models.CharField(max_length=16, choices=MEDIA_KINDS, default="image")
    width = models.PositiveIntegerField(default=0)
    height = models.PositiveIntegerField(default=0)
    size = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.file.name


class Post(models.Model):
    body = models.CharField(max_length=500, blank=True)
    branch = models.ForeignKey(
        "branches.Branch", on_delete=models.CASCADE, related_name="posts"
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="posts",
    )
    is_anonymous = models.BooleanField(default=False)
    is_pinned = models.BooleanField(default=False)

    repost_of = models.ForeignKey(
        "self", on_delete=models.SET_NULL, null=True, blank=True, related_name="reposts"
    )
    quote = models.CharField(max_length=500, blank=True)

    tags = models.ManyToManyField(Tag, blank=True, related_name="posts")
    media = models.ManyToManyField(Media, blank=True, related_name="posts")

    views_count = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_pinned", "-created_at"]
        indexes = [
            models.Index(fields=["branch", "-created_at"]),
            models.Index(fields=["author", "-created_at"]),
        ]

    def __str__(self):
        return self.body[:60] or f"Post #{self.pk}"


class Bookmark(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookmarks"
    )
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="bookmarked_by")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "post")
        ordering = ["-created_at"]


class PostView(models.Model):
    """One row per (user, post). Each account can only bump views_count once."""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="post_views"
    )
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="viewed_by")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "post")
        indexes = [models.Index(fields=["post", "user"])]

    def __str__(self):
        return f"view:{self.user_id}->{self.post_id}"
