from collections import defaultdict

from django.db.models import Count, F, Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from core.pagination import DefaultPagination
from posts.models import Post
from posts.utils import extract_mentions

from .models import Comment
from .serializers import CommentCreateSerializer, CommentSerializer


def _annotated_comments():
    return Comment.objects.select_related("author").annotate(
        upvotes=Count("votes", filter=Q(votes__value=1), distinct=True),
        downvotes=Count("votes", filter=Q(votes__value=-1), distinct=True),
    ).annotate(score=F("upvotes") - F("downvotes"))


def _build_tree(comments):
    by_parent = defaultdict(list)
    for c in comments:
        by_parent[c.parent_id].append(c)
    for c in comments:
        c._cached_children = by_parent.get(c.id, [])
    return by_parent.get(None, [])


def _notify_comment(comment):
    from interactions.utils import notify
    post = comment.post
    if comment.parent_id and comment.parent.author_id and comment.parent.author_id != comment.author_id:
        notify(recipient=comment.parent.author, actor=comment.author,
               verb="comment_replied", target_type="comment",
               target_id=comment.id, target_preview=comment.body[:80])
    elif post.author_id and post.author_id != comment.author_id and not post.is_anonymous:
        notify(recipient=post.author, actor=comment.author,
               verb="post_commented", target_type="post",
               target_id=post.id, target_preview=post.body[:80])

    for username in extract_mentions(comment.body):
        try:
            user = User.objects.get(username__iexact=username)
        except User.DoesNotExist:
            continue
        if user.id == comment.author_id:
            continue
        notify(recipient=user, actor=comment.author, verb="mentioned",
               target_type="comment", target_id=comment.id,
               target_preview=comment.body[:80])


class CommentListCreateView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request, pk):
        get_object_or_404(Post, pk=pk)
        qs = _annotated_comments().filter(post_id=pk).order_by("created_at")
        tree_roots = _build_tree(list(qs))
        data = CommentSerializer(tree_roots, many=True, context={"request": request}).data
        return Response(data)

    def post(self, request, pk):
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=401)
        post = get_object_or_404(Post, pk=pk)
        serializer = CommentCreateSerializer(data=request.data, context={"post_id": pk})
        serializer.is_valid(raise_exception=True)
        comment = Comment.objects.create(
            post=post,
            author=request.user,
            body=serializer.validated_data["body"],
            parent=serializer.validated_data.get("parent"),
        )
        _notify_comment(comment)
        full = _annotated_comments().get(pk=comment.pk)
        full._cached_children = []
        return Response(
            CommentSerializer(full, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class CommentDetailView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(_annotated_comments(), pk=pk)

    def get(self, request, pk):
        root = self.get_object(pk)
        descendants = list(_annotated_comments().filter(post=root.post).order_by("created_at"))
        _build_tree(descendants)
        root = next((c for c in descendants if c.id == root.id), root)
        return Response(CommentSerializer(root, context={"request": request}).data)

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if obj.author_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=403)
        body = request.data.get("body")
        if not body:
            return Response({"body": ["Required."]}, status=400)
        obj.body = body
        obj.save(update_fields=["body", "updated_at"])
        full = self.get_object(pk)
        full._cached_children = []
        return Response(CommentSerializer(full, context={"request": request}).data)

    def delete(self, request, pk):
        obj = self.get_object(pk)
        can_delete = obj.author_id == request.user.id or request.user.is_staff
        if not can_delete and obj.post.branch.created_by_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=403)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
@permission_classes([AllowAny])
def user_comments(request, username):
    author = get_object_or_404(User, username__iexact=username)
    qs = _annotated_comments().filter(author=author).order_by("-created_at")
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    for c in page:
        c._cached_children = []
    data = CommentSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)
