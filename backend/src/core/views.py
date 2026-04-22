from datetime import timedelta

from django.db.models import Count, Q
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.serializers import UserSerializer
from branches.models import Branch
from branches.serializers import BranchSerializer
from posts.models import Post, Tag
from posts.serializers import PostSerializer, TagSerializer
from posts.views import annotated_posts

from .pagination import DefaultPagination


class FeedView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        subscribed_branch_ids = user.subscriptions.values("branch_id")
        followed_ids = user.following.values("following_id")

        qs = annotated_posts().filter(
            Q(branch_id__in=subscribed_branch_ids) | Q(author_id__in=followed_ids)
        ).exclude(author_id__in=user.blocking.values("blocked_id"))

        ordering = request.query_params.get("ordering", "-created_at")
        if ordering in {"-score", "score"}:
            qs = qs.order_by(ordering, "-created_at")
        else:
            qs = qs.order_by("-created_at")

        paginator = DefaultPagination()
        page = paginator.paginate_queryset(qs, request)
        data = PostSerializer(page, many=True, context={"request": request}).data
        return paginator.get_paginated_response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def feed_trending(request):
    day_ago = timezone.now() - timedelta(hours=24)
    qs = annotated_posts().filter(created_at__gte=day_ago).order_by("-score", "-created_at")
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    data = PostSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def feed_explore(request):
    user = request.user
    subscribed_branch_ids = user.subscriptions.values("branch_id")
    qs = annotated_posts().exclude(branch_id__in=subscribed_branch_ids).exclude(
        author_id__in=user.blocking.values("blocked_id")
    ).order_by("-created_at")
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    data = PostSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def search(request):
    q = (request.query_params.get("q") or "").strip()
    type_ = request.query_params.get("type", "all")
    if not q:
        return Response({"users": [], "branches": [], "posts": [], "tags": []})

    def users_qs():
        return User.objects.filter(
            Q(username__icontains=q) | Q(display_name__icontains=q)
        )

    def branches_qs():
        return Branch.objects.annotate(
            subscribers_count=Count("subscribers", distinct=True),
            posts_count=Count("posts", distinct=True),
        ).filter(Q(name__icontains=q) | Q(slug__icontains=q))

    def posts_qs():
        return annotated_posts().filter(body__icontains=q)

    def tags_qs():
        return Tag.objects.annotate(posts_count=Count("posts")).filter(
            name__icontains=q.lstrip("#")
        )

    if type_ == "users":
        paginator = DefaultPagination()
        page = paginator.paginate_queryset(users_qs(), request)
        return paginator.get_paginated_response(UserSerializer(page, many=True).data)
    if type_ == "branches":
        paginator = DefaultPagination()
        page = paginator.paginate_queryset(branches_qs(), request)
        return paginator.get_paginated_response(
            BranchSerializer(page, many=True, context={"request": request}).data
        )
    if type_ == "posts":
        paginator = DefaultPagination()
        page = paginator.paginate_queryset(posts_qs(), request)
        return paginator.get_paginated_response(
            PostSerializer(page, many=True, context={"request": request}).data
        )
    if type_ == "tags":
        paginator = DefaultPagination()
        page = paginator.paginate_queryset(tags_qs(), request)
        return paginator.get_paginated_response(TagSerializer(page, many=True).data)

    return Response({
        "users": UserSerializer(users_qs()[:5], many=True).data,
        "branches": BranchSerializer(
            branches_qs()[:5], many=True, context={"request": request}
        ).data,
        "posts": PostSerializer(
            posts_qs()[:5], many=True, context={"request": request}
        ).data,
        "tags": TagSerializer(tags_qs()[:5], many=True).data,
    })
