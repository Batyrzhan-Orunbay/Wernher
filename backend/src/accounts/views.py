from django.contrib.auth import get_user_model
from django.db.models import Count
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Block, Follow
from .serializers import (
    ChangePasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    UserProfileSerializer,
    UserSerializer,
)

User = get_user_model()


def _tokens_for(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    tokens = _tokens_for(user)
    return Response(
        {**tokens, "user": UserSerializer(user).data},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data["user"]
    tokens = _tokens_for(user)
    return Response({**tokens, "user": UserSerializer(user).data})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    refresh = request.data.get("refresh")
    if not refresh:
        return Response({"detail": "refresh required"}, status=400)
    try:
        token = RefreshToken(refresh)
        token.blacklist()
    except Exception:
        return Response({"detail": "Invalid token."}, status=400)
    return Response(status=status.HTTP_205_RESET_CONTENT)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def me(request):
    if request.method == "GET":
        return Response(UserSerializer(request.user).data)
    serializer = UserSerializer(request.user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password(request):
    serializer = ChangePasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = request.user
    if not user.check_password(serializer.validated_data["old_password"]):
        return Response({"old_password": ["Wrong password."]}, status=400)
    user.set_password(serializer.validated_data["new_password"])
    user.save(update_fields=["password"])
    return Response(status=status.HTTP_204_NO_CONTENT)


class UserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [AllowAny]
    search_fields = ["username", "display_name"]
    ordering_fields = ["created_at", "username"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return User.objects.all()


class UserDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, username):
        user = get_object_or_404(
            User.objects.annotate(
                posts_count=Count("posts", distinct=True),
                comments_count=Count("comments", distinct=True),
                followers_count=Count("followers", distinct=True),
                following_count=Count("following", distinct=True),
            ),
            username__iexact=username,
        )
        return Response(UserProfileSerializer(user, context={"request": request}).data)


class FollowersListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        user = get_object_or_404(User, username__iexact=self.kwargs["username"])
        return User.objects.filter(following__following=user).order_by("-following__created_at")


class FollowingListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        user = get_object_or_404(User, username__iexact=self.kwargs["username"])
        return User.objects.filter(followers__follower=user).order_by("-followers__created_at")


@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def follow_user(request, username):
    target = get_object_or_404(User, username__iexact=username)
    if target.id == request.user.id:
        return Response({"detail": "You cannot follow yourself."}, status=400)
    if request.method == "POST":
        Follow.objects.get_or_create(follower=request.user, following=target)
        from interactions.utils import notify
        notify(recipient=target, actor=request.user, verb="user_followed",
               target_type="user", target_id=target.id, target_preview=target.username)
        return Response(status=status.HTTP_201_CREATED)
    Follow.objects.filter(follower=request.user, following=target).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def block_user(request, username):
    target = get_object_or_404(User, username__iexact=username)
    if target.id == request.user.id:
        return Response({"detail": "You cannot block yourself."}, status=400)
    if request.method == "POST":
        Block.objects.get_or_create(blocker=request.user, blocked=target)
        Follow.objects.filter(follower=request.user, following=target).delete()
        Follow.objects.filter(follower=target, following=request.user).delete()
        return Response(status=status.HTTP_201_CREATED)
    Block.objects.filter(blocker=request.user, blocked=target).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
