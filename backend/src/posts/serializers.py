from rest_framework import serializers

from accounts.serializers import UserSerializer
from branches.models import Branch
from branches.serializers import BranchSerializer

from .models import Bookmark, Media, Post, Tag
from .utils import anon_id

MAX_MEDIA_PER_POST = 4


class MediaSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = Media
        fields = ("id", "url", "mime", "kind", "width", "height", "size", "created_at")

    def get_url(self, obj):
        if not obj.file:
            return None
        url = obj.file.url
        if url.startswith("http"):
            return url
        request = self.context.get("request")
        return request.build_absolute_uri(url) if request else url


class TagSerializer(serializers.ModelSerializer):
    posts_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Tag
        fields = ("name", "posts_count", "created_at")


class PostSerializer(serializers.ModelSerializer):
    branch = BranchSerializer(read_only=True)
    author = serializers.SerializerMethodField()
    anon_id = serializers.SerializerMethodField()
    media = MediaSerializer(many=True, read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    repost_of = serializers.SerializerMethodField()

    score = serializers.IntegerField(read_only=True, default=0)
    upvotes = serializers.IntegerField(read_only=True, default=0)
    downvotes = serializers.IntegerField(read_only=True, default=0)
    comments_count = serializers.IntegerField(read_only=True, default=0)
    reposts_count = serializers.IntegerField(read_only=True, default=0)

    my_vote = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    is_reposted = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = (
            "id", "body",
            "branch", "author", "anon_id", "is_anonymous", "is_pinned",
            "media", "tags",
            "repost_of", "quote",
            "score", "upvotes", "downvotes",
            "comments_count", "reposts_count", "views_count",
            "my_vote", "is_bookmarked", "is_reposted",
            "created_at", "updated_at",
        )

    def get_author(self, obj):
        if obj.is_anonymous or obj.author is None:
            return None
        return UserSerializer(obj.author).data

    def get_anon_id(self, obj):
        if not obj.is_anonymous or obj.author_id is None:
            return None
        return anon_id(obj.pk, obj.author_id)

    def get_repost_of(self, obj):
        if obj.repost_of_id is None:
            return None
        return PostShallowSerializer(obj.repost_of, context=self.context).data

    def _user(self):
        request = self.context.get("request")
        return request.user if request and request.user.is_authenticated else None

    def get_my_vote(self, obj):
        user = self._user()
        if not user:
            return 0
        from interactions.models import PostVote
        vote = PostVote.objects.filter(user=user, post=obj).first()
        return vote.value if vote else 0

    def get_is_bookmarked(self, obj):
        user = self._user()
        if not user:
            return False
        return Bookmark.objects.filter(user=user, post=obj).exists()

    def get_is_reposted(self, obj):
        user = self._user()
        if not user:
            return False
        return Post.objects.filter(author=user, repost_of=obj).exists()


class PostShallowSerializer(serializers.ModelSerializer):
    """Nested original post inside a repost (no deeper nesting)."""
    branch = BranchSerializer(read_only=True)
    author = serializers.SerializerMethodField()
    anon_id = serializers.SerializerMethodField()
    media = MediaSerializer(many=True, read_only=True)
    tags = TagSerializer(many=True, read_only=True)

    class Meta:
        model = Post
        fields = (
            "id", "body", "branch", "author", "anon_id",
            "is_anonymous", "media", "tags",
            "views_count", "created_at",
        )

    def get_author(self, obj):
        if obj.is_anonymous or obj.author is None:
            return None
        return UserSerializer(obj.author).data

    def get_anon_id(self, obj):
        if not obj.is_anonymous or obj.author_id is None:
            return None
        return anon_id(obj.pk, obj.author_id)


class PostCreateSerializer(serializers.ModelSerializer):
    branch = serializers.SlugRelatedField(slug_field="slug", queryset=Branch.objects.all())
    tags = serializers.ListField(
        child=serializers.CharField(max_length=40), required=False, allow_empty=True
    )
    media_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        allow_empty=True,
        max_length=MAX_MEDIA_PER_POST,
    )
    body = serializers.CharField(max_length=500, allow_blank=True, required=False, default="")

    class Meta:
        model = Post
        fields = ("body", "branch", "is_anonymous", "tags", "media_ids")

    def validate(self, attrs):
        branch = attrs["branch"]
        if branch.is_incognito:
            attrs["is_anonymous"] = True

        body = (attrs.get("body") or "").strip()
        media_ids = attrs.get("media_ids") or []
        if not body and not media_ids:
            raise serializers.ValidationError(
                {"body": ["Body cannot be empty unless media is attached."]}
            )
        return attrs
