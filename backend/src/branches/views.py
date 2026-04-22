from datetime import timedelta

from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.serializers import UserSerializer
from core.pagination import DefaultPagination
from core.permissions import IsBranchOwnerOrReadOnly

from .models import Branch, BranchSubscription
from .serializers import BranchCreateSerializer, BranchSerializer


def _branches_qs():
    return Branch.objects.annotate(
        subscribers_count=Count("subscribers", distinct=True),
        posts_count=Count("posts", distinct=True),
    )


class BranchListCreateView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):
        qs = _branches_qs()

        official = request.query_params.get("official")
        if official is not None:
            qs = qs.filter(is_official=official.lower() == "true")

        if request.query_params.get("subscribed") == "true" and request.user.is_authenticated:
            qs = qs.filter(subscribers__user=request.user)

        search = request.query_params.get("search")
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(slug__icontains=search))

        ordering = request.query_params.get("ordering", "-created_at")
        allowed = {"name", "-name", "created_at", "-created_at",
                   "subscribers_count", "-subscribers_count"}
        if ordering in allowed:
            qs = qs.order_by(ordering)

        paginator = DefaultPagination()
        page = paginator.paginate_queryset(qs, request)
        data = BranchSerializer(page, many=True, context={"request": request}).data
        return paginator.get_paginated_response(data)

    def post(self, request):
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=401)
        serializer = BranchCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        branch = serializer.save(created_by=request.user)
        BranchSubscription.objects.get_or_create(user=request.user, branch=branch)
        out = BranchSerializer(
            _branches_qs().get(pk=branch.pk), context={"request": request}
        )
        return Response(out.data, status=status.HTTP_201_CREATED)


class BranchDetailView(APIView):
    permission_classes = [IsBranchOwnerOrReadOnly]

    def get_object(self, slug):
        obj = get_object_or_404(_branches_qs(), slug=slug)
        self.check_object_permissions(self.request, obj)
        return obj

    def get(self, request, slug):
        obj = self.get_object(slug)
        return Response(BranchSerializer(obj, context={"request": request}).data)

    def patch(self, request, slug):
        obj = self.get_object(slug)
        if obj.is_official and not request.user.is_staff:
            return Response({"detail": "Official branches cannot be edited."}, status=403)
        serializer = BranchSerializer(
            obj, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, slug):
        obj = self.get_object(slug)
        if obj.is_official and not request.user.is_staff:
            return Response({"detail": "Official branches cannot be deleted."}, status=403)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def subscribe(request, slug):
    branch = get_object_or_404(Branch, slug=slug)
    if request.method == "POST":
        BranchSubscription.objects.get_or_create(user=request.user, branch=branch)
        return Response(status=status.HTTP_201_CREATED)
    BranchSubscription.objects.filter(user=request.user, branch=branch).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
@permission_classes([AllowAny])
def trending(request):
    week_ago = timezone.now() - timedelta(days=7)
    qs = (
        _branches_qs()
        .annotate(recent_posts=Count("posts", filter=Q(posts__created_at__gte=week_ago)))
        .order_by("-recent_posts")[:20]
    )
    data = BranchSerializer(qs, many=True, context={"request": request}).data
    return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def moderators(request, slug):
    branch = get_object_or_404(Branch, slug=slug)
    from accounts.models import User
    qs = User.objects.filter(Q(id=branch.created_by_id) | Q(is_staff=True)).distinct()
    return Response(UserSerializer(qs, many=True).data)
