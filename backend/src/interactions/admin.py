from django.contrib import admin

from .models import CommentVote, Notification, PostVote, Report


@admin.register(PostVote)
class PostVoteAdmin(admin.ModelAdmin):
    list_display = ("user", "post", "value", "created_at")


@admin.register(CommentVote)
class CommentVoteAdmin(admin.ModelAdmin):
    list_display = ("user", "comment", "value", "created_at")


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("recipient", "actor", "verb", "target_type", "target_id", "is_read", "created_at")
    list_filter = ("verb", "is_read")


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("id", "reporter", "target_type", "target_id", "reason", "status", "created_at")
    list_filter = ("status", "reason", "target_type")
