from django.contrib import admin

from .models import Branch, BranchSubscription


@admin.register(Branch)
class BranchAdmin(admin.ModelAdmin):
    list_display = ("slug", "name", "is_official", "is_incognito", "created_by", "created_at")
    list_filter = ("is_official", "is_incognito")
    search_fields = ("slug", "name")


@admin.register(BranchSubscription)
class BranchSubscriptionAdmin(admin.ModelAdmin):
    list_display = ("user", "branch", "created_at")
