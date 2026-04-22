from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Follow, User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            "id", "username", "email", "display_name",
            "bio", "avatar_url", "is_verified", "created_at",
        )
        read_only_fields = ("id", "is_verified", "created_at")


class UserProfileSerializer(serializers.ModelSerializer):
    posts_count = serializers.IntegerField(read_only=True)
    comments_count = serializers.IntegerField(read_only=True)
    followers_count = serializers.IntegerField(read_only=True)
    following_count = serializers.IntegerField(read_only=True)
    is_following = serializers.SerializerMethodField()
    is_followed_by = serializers.SerializerMethodField()
    is_blocked = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id", "username", "display_name", "bio", "avatar_url",
            "is_verified", "created_at",
            "posts_count", "comments_count",
            "followers_count", "following_count",
            "is_following", "is_followed_by", "is_blocked",
        )

    def _me(self):
        request = self.context.get("request")
        return request.user if request and request.user.is_authenticated else None

    def get_is_following(self, obj):
        me = self._me()
        if not me:
            return False
        return Follow.objects.filter(follower=me, following=obj).exists()

    def get_is_followed_by(self, obj):
        me = self._me()
        if not me:
            return False
        return Follow.objects.filter(follower=obj, following=me).exists()

    def get_is_blocked(self, obj):
        me = self._me()
        if not me:
            return False
        return me.blocking.filter(blocked=obj).exists()


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(min_length=3, max_length=30)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    display_name = serializers.CharField(max_length=60, required=False, allow_blank=True)

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("Username already taken.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Email already registered.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            display_name=validated_data.get("display_name", ""),
        )


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs["username"], password=attrs["password"])
        if not user:
            raise serializers.ValidationError(
                {"detail": "Invalid credentials."}, code="authorization"
            )
        if not user.is_active:
            raise serializers.ValidationError(
                {"detail": "Account disabled."}, code="authorization"
            )
        attrs["user"] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_new_password(self, value):
        validate_password(value)
        return value
