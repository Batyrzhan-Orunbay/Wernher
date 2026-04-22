from rest_framework import serializers

from accounts.serializers import UserSerializer
from posts.utils import anon_id

from .models import Comment


def _is_incognito(obj):
    try:
        return bool(obj.post.branch.is_incognito)
    except Exception:
        return False


class CommentSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()
    anon_id = serializers.SerializerMethodField()
    replies = serializers.SerializerMethodField()
    score = serializers.IntegerField(read_only=True, default=0)
    upvotes = serializers.IntegerField(read_only=True, default=0)
    downvotes = serializers.IntegerField(read_only=True, default=0)
    my_vote = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = (
            "id", "post", "parent", "body", "author", "anon_id",
            "score", "upvotes", "downvotes", "my_vote",
            "replies", "created_at", "updated_at",
        )
        read_only_fields = ("id", "post", "author", "created_at", "updated_at")

    def get_author(self, obj):
        if _is_incognito(obj) or obj.author_id is None:
            return None
        return UserSerializer(obj.author).data

    def get_anon_id(self, obj):
        if not _is_incognito(obj) or obj.author_id is None:
            return None
        return anon_id(obj.post_id, obj.author_id)

    def get_replies(self, obj):
        children = getattr(obj, "_cached_children", None)
        if children is None:
            return []
        return CommentSerializer(children, many=True, context=self.context).data

    def get_my_vote(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return 0
        from interactions.models import CommentVote
        vote = CommentVote.objects.filter(user=request.user, comment=obj).first()
        return vote.value if vote else 0


class CommentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ("body", "parent")

    def validate_parent(self, value):
        post_id = self.context.get("post_id")
        if value and value.post_id != post_id:
            raise serializers.ValidationError("Parent belongs to a different post.")
        return value
