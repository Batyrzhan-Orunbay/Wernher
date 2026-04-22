from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.serializers import UserSerializer
from comments.models import Comment
from core.pagination import DefaultPagination
from posts.models import Post

from .models import CommentVote, Notification, PostVote, Report
from .serializers import (
    NotificationSerializer,
    ReportModelSerializer,
    ReportSerializer,
    VoteSerializer,
)
from .utils import notify


def _post_counts(post):
    agg = PostVote.objects.filter(post=post).aggregate(
        up=Count("id", filter=Q(value=1)), down=Count("id", filter=Q(value=-1))
    )
    return agg["up"] or 0, agg["down"] or 0


def _comment_counts(comment):
    agg = CommentVote.objects.filter(comment=comment).aggregate(
        up=Count("id", filter=Q(value=1)), down=Count("id", filter=Q(value=-1))
    )
    return agg["up"] or 0, agg["down"] or 0


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def vote_post(request, pk):
    serializer = VoteSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    value = serializer.validated_data["value"]
    post = get_object_or_404(Post, pk=pk)

    existing = PostVote.objects.filter(user=request.user, post=post).first()
    if value == 0:
        if existing:
            existing.delete()
        my_vote = 0
    else:
        if existing:
            existing.value = value
            existing.save(update_fields=["value", "updated_at"])
        else:
            PostVote.objects.create(user=request.user, post=post, value=value)
            if post.author_id and post.author_id != request.user.id and not post.is_anonymous:
                verb = "post_liked" if value == 1 else "post_disliked"
                notify(recipient=post.author, actor=request.user, verb=verb,
                       target_type="post", target_id=post.id,
                       target_preview=post.body[:80])
        my_vote = value

    up, down = _post_counts(post)
    return Response({"score": up - down, "upvotes": up, "downvotes": down, "my_vote": my_vote})


@api_view(["GET"])
@permission_classes([AllowAny])
def post_voters(request, pk):
    get_object_or_404(Post, pk=pk)
    value = int(request.query_params.get("value", 1))
    from accounts.models import User
    qs = User.objects.filter(post_votes__post_id=pk, post_votes__value=value)
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    return paginator.get_paginated_response(UserSerializer(page, many=True).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def vote_comment(request, pk):
    serializer = VoteSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    value = serializer.validated_data["value"]
    comment = get_object_or_404(Comment, pk=pk)

    existing = CommentVote.objects.filter(user=request.user, comment=comment).first()
    if value == 0:
        if existing:
            existing.delete()
        my_vote = 0
    else:
        if existing:
            existing.value = value
            existing.save(update_fields=["value", "updated_at"])
        else:
            CommentVote.objects.create(user=request.user, comment=comment, value=value)
            if value == 1 and comment.author_id and comment.author_id != request.user.id:
                notify(recipient=comment.author, actor=request.user, verb="comment_liked",
                       target_type="comment", target_id=comment.id,
                       target_preview=comment.body[:80])
        my_vote = value

    up, down = _comment_counts(comment)
    return Response({"score": up - down, "upvotes": up, "downvotes": down, "my_vote": my_vote})


class NotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = request.user.notifications.select_related("actor")
        if request.query_params.get("unread") == "true":
            qs = qs.filter(is_read=False)
        paginator = DefaultPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(NotificationSerializer(page, many=True).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def notification_unread_count(request):
    count = Notification.objects.filter(recipient=request.user, is_read=False).count()
    return Response({"count": count})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def notification_read(request, pk):
    Notification.objects.filter(pk=pk, recipient=request.user).update(is_read=True)
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def notification_read_all(request):
    Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def report_post(request, pk):
    get_object_or_404(Post, pk=pk)
    serializer = ReportSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    report = Report.objects.create(
        reporter=request.user,
        target_type="post",
        target_id=pk,
        reason=serializer.validated_data["reason"],
        details=serializer.validated_data.get("details", ""),
    )
    return Response(ReportModelSerializer(report).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def report_comment(request, pk):
    get_object_or_404(Comment, pk=pk)
    serializer = ReportSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    report = Report.objects.create(
        reporter=request.user,
        target_type="comment",
        target_id=pk,
        reason=serializer.validated_data["reason"],
        details=serializer.validated_data.get("details", ""),
    )
    return Response(ReportModelSerializer(report).data, status=status.HTTP_201_CREATED)


class ReportListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        qs = Report.objects.select_related("reporter")
        status_filter = request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        paginator = DefaultPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(ReportModelSerializer(page, many=True).data)


class ReportDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        report = get_object_or_404(Report, pk=pk)
        new_status = request.data.get("status")
        if new_status not in {"open", "resolved", "dismissed"}:
            return Response({"status": ["Invalid value."]}, status=400)
        report.status = new_status
        report.save(update_fields=["status"])
        return Response(ReportModelSerializer(report).data)
