from django.contrib import admin

from .models import Conversation, ConversationParticipant, DirectMessage, DMReaction


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ("id", "created_at", "updated_at")


@admin.register(ConversationParticipant)
class ConversationParticipantAdmin(admin.ModelAdmin):
    list_display = ("conversation", "user", "muted", "last_read_at", "deleted_at")


@admin.register(DirectMessage)
class DirectMessageAdmin(admin.ModelAdmin):
    list_display = ("id", "conversation", "author", "created_at", "edited_at", "deleted_at")
    search_fields = ("body",)


@admin.register(DMReaction)
class DMReactionAdmin(admin.ModelAdmin):
    list_display = ("message", "user", "emoji", "created_at")
