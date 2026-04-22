from django.contrib import admin

from .models import Bookmark, Media, Post, PostView, Tag


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("id", "branch", "author", "is_anonymous", "is_pinned", "created_at")
    list_filter = ("branch", "is_anonymous", "is_pinned")
    search_fields = ("body",)


@admin.register(Media)
class MediaAdmin(admin.ModelAdmin):
    list_display = ("id", "file", "uploaded_by", "size", "created_at")


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ("name", "created_at")
    search_fields = ("name",)


@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ("user", "post", "created_at")


@admin.register(PostView)
class PostViewAdmin(admin.ModelAdmin):
    list_display = ("user", "post", "created_at")
