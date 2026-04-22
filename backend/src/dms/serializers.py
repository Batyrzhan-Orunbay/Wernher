from collections import Counter

from rest_framework import serializers

from accounts.serializers import UserSerializer
from posts.serializers import MediaSerializer

from .models import Conversation, DirectMessage


class DMReactionSummarySerializer(serializers.Serializer):
    emoji = serializers.CharField()
    count = serializers.IntegerField()
    mine = serializers.BooleanField()


class DirectMessageSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    media = MediaSerializer(many=True, read_only=True)
    reactions = serializers.SerializerMethodField()

    class Meta:
        model = DirectMessage
        fields = (
            "id", "conversation", "author", "body", "media",
            "reactions", "read_at", "edited_at", "deleted_at", "created_at",
        )

    def get_reactions(self, obj):
        me = self._user()
        counts = Counter()
        my_emoji = None
        for r in obj.reactions.all():
            counts[r.emoji] += 1
            if me and r.user_id == me.id:
                my_emoji = r.emoji
        return [
            {"emoji": emoji, "count": count, "mine": emoji == my_emoji}
            for emoji, count in counts.most_common()
        ]

    def _user(self):
        request = self.context.get("request")
        return request.user if request and request.user.is_authenticated else None


class ConversationSerializer(serializers.ModelSerializer):
    other_user = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    is_muted = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = (
            "id", "other_user", "last_message",
            "unread_count", "is_muted",
            "created_at", "updated_at",
        )

    def _me(self):
        request = self.context.get("request")
        return request.user if request and request.user.is_authenticated else None

    def _participant(self, obj):
        me = self._me()
        if not me:
            return None
        return obj.participants.filter(user=me).first()

    def get_other_user(self, obj):
        me = self._me()
        other = obj.participants.exclude(user=me).select_related("user").first()
        return UserSerializer(other.user).data if other else None

    def get_last_message(self, obj):
        msg = obj.messages.first()
        if not msg:
            return None
        return DirectMessageSerializer(msg, context=self.context).data

    def get_unread_count(self, obj):
        me = self._me()
        if not me:
            return 0
        p = self._participant(obj)
        qs = obj.messages.exclude(author=me)
        if p and p.last_read_at:
            qs = qs.filter(created_at__gt=p.last_read_at)
        return qs.count()

    def get_is_muted(self, obj):
        p = self._participant(obj)
        return bool(p and p.muted)
