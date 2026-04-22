from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Block, Follow, User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Profile", {"fields": ("display_name", "bio", "avatar_url", "is_verified")}),
    )
    list_display = ("username", "email", "display_name", "is_verified", "is_staff")


@admin.register(Follow)
class FollowAdmin(admin.ModelAdmin):
    list_display = ("follower", "following", "created_at")


@admin.register(Block)
class BlockAdmin(admin.ModelAdmin):
    list_display = ("blocker", "blocked", "created_at")
