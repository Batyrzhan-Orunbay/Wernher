import re

from rest_framework import serializers

from accounts.serializers import UserSerializer

from .models import Branch, BranchSubscription

SLUG_RE = re.compile(r"^[a-z0-9_]{3,40}$")


class BranchSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    subscribers_count = serializers.IntegerField(read_only=True, default=0)
    posts_count = serializers.IntegerField(read_only=True, default=0)
    is_subscribed = serializers.SerializerMethodField()

    class Meta:
        model = Branch
        fields = (
            "id", "slug", "name", "description",
            "is_official", "is_incognito",
            "created_by", "subscribers_count", "posts_count",
            "is_subscribed", "created_at",
        )
        read_only_fields = ("id", "is_official", "is_incognito", "created_at")

    def get_is_subscribed(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return BranchSubscription.objects.filter(user=request.user, branch=obj).exists()


class BranchCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = ("slug", "name", "description")

    def validate_slug(self, value):
        if not SLUG_RE.match(value):
            raise serializers.ValidationError(
                "Slug must match [a-z0-9_] and be 3-40 chars."
            )
        if Branch.objects.filter(slug=value).exists():
            raise serializers.ValidationError("Slug already taken.")
        return value
