from django.conf import settings
from django.db import models


VOTE_CHOICES = ((1, "up"), (-1, "down"))


class PostVote(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="post_votes"
    )
    post = models.ForeignKey(
        "posts.Post", on_delete=models.CASCADE, related_name="votes"
    )
    value = models.SmallIntegerField(choices=VOTE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "post")
        indexes = [models.Index(fields=["post", "value"])]


class CommentVote(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="comment_votes"
    )
    comment = models.ForeignKey(
        "comments.Comment", on_delete=models.CASCADE, related_name="votes"
    )
    value = models.SmallIntegerField(choices=VOTE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "comment")
        indexes = [models.Index(fields=["comment", "value"])]


NOTIFICATION_VERBS = (
    ("post_liked", "post liked"),
    ("post_disliked", "post disliked"),
    ("comment_liked", "comment liked"),
    ("post_commented", "post commented"),
    ("comment_replied", "comment replied"),
    ("user_followed", "user followed"),
    ("mentioned", "mentioned"),
    ("reposted", "reposted"),
)

TARGET_TYPES = (("post", "post"), ("comment", "comment"), ("user", "user"))


class Notification(models.Model):
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications"
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sent_notifications"
    )
    verb = models.CharField(max_length=32, choices=NOTIFICATION_VERBS)
    target_type = models.CharField(max_length=16, choices=TARGET_TYPES)
    target_id = models.PositiveIntegerField()
    target_preview = models.CharField(max_length=200, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["recipient", "is_read", "-created_at"])]


REPORT_REASONS = (
    ("spam", "Spam"),
    ("harassment", "Harassment"),
    ("hate", "Hate speech"),
    ("nsfw", "NSFW"),
    ("other", "Other"),
)

REPORT_STATUSES = (
    ("open", "Open"),
    ("resolved", "Resolved"),
    ("dismissed", "Dismissed"),
)


class Report(models.Model):
    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="reports"
    )
    target_type = models.CharField(max_length=16, choices=(("post", "post"), ("comment", "comment")))
    target_id = models.PositiveIntegerField()
    reason = models.CharField(max_length=16, choices=REPORT_REASONS)
    details = models.TextField(blank=True, max_length=1000)
    status = models.CharField(max_length=16, choices=REPORT_STATUSES, default="open")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "-created_at"])]
