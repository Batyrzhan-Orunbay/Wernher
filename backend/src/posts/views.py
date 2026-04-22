from datetime import timedelta

from django.db.models import Count, F, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from branches.models import Branch
from core.pagination import DefaultPagination

from .models import Bookmark, Media, Post, PostView, Tag
from .serializers import (
    MediaSerializer,
    PostCreateSerializer,
    PostSerializer,
    TagSerializer,
)
from .utils import extract_hashtags, extract_mentions

MAX_UPLOAD_SIZE = 10 * 1024 * 1024
MIME_TO_KIND = {
    "image/jpeg": "image",
    "image/png": "image",
    "image/webp": "image",
    "image/gif": "gif",
    "video/mp4": "video",
}


def annotated_posts():
    return Post.objects.select_related("branch", "author", "repost_of").prefetch_related(
        "tags", "media"
    ).annotate(
        upvotes=Count("votes", filter=Q(votes__value=1), distinct=True),
        downvotes=Count("votes", filter=Q(votes__value=-1), distinct=True),
        comments_count=Count("comments", distinct=True),
        reposts_count=Count("reposts", distinct=True),
    ).annotate(
        score=F("upvotes") - F("downvotes"),
    )


def _sync_tags(post, explicit_tags):
    names = set(explicit_tags or [])
    names.update(extract_hashtags(post.body))
    tag_objs = []
    for name in names:
        name = name.lower()
        if not name:
            continue
        tag, _ = Tag.objects.get_or_create(name=name)
        tag_objs.append(tag)
    post.tags.set(tag_objs)


def _attach_media(post, media_ids, user):
    if not media_ids:
        return
    qs = Media.objects.filter(id__in=media_ids, uploaded_by=user)
    post.media.set(list(qs))


def _notify_mentions(post):
    from interactions.utils import notify
    for username in extract_mentions(post.body):
        try:
            target = User.objects.get(username__iexact=username)
        except User.DoesNotExist:
            continue
        if target.id == post.author_id:
            continue
        notify(recipient=target, actor=post.author, verb="mentioned",
               target_type="post", target_id=post.id, target_preview=post.body[:80])


class PostListCreateView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get(self, request):
        qs = annotated_posts().filter(is_pinned=False)

        branch = request.query_params.get("branch")
        if branch:
            qs = qs.filter(branch__slug=branch)

        author = request.query_params.get("author")
        if author:
            qs = qs.filter(author__username__iexact=author, is_anonymous=False)

        tag = request.query_params.get("tag")
        if tag:
            qs = qs.filter(tags__name__iexact=tag.lstrip("#"))

        search = request.query_params.get("search")
        if search:
            qs = qs.filter(body__icontains=search)

        if request.user.is_authenticated:
            qs = qs.exclude(author__in=request.user.blocking.values("blocked"))

        ordering = request.query_params.get("ordering", "-created_at")
        allowed = {"created_at", "-created_at", "score", "-score", "-comments_count"}
        if ordering in allowed:
            qs = qs.order_by(ordering)

        paginator = DefaultPagination()
        page = paginator.paginate_queryset(qs, request)
        data = PostSerializer(page, many=True, context={"request": request}).data
        return paginator.get_paginated_response(data)

    def post(self, request):
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=401)
        serializer = PostCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        tags = serializer.validated_data.pop("tags", [])
        media_ids = serializer.validated_data.pop("media_ids", [])
        post = Post.objects.create(author=request.user, **serializer.validated_data)
        _sync_tags(post, tags)
        _attach_media(post, media_ids, request.user)
        _notify_mentions(post)
        full = annotated_posts().get(pk=post.pk)
        return Response(
            PostSerializer(full, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class PostDetailView(APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_object(self, pk):
        return get_object_or_404(annotated_posts(), pk=pk)

    def get(self, request, pk):
        obj = self.get_object(pk)
        if (
            request.user.is_authenticated
            and obj.author_id != request.user.id
        ):
            try:
                _, created = PostView.objects.get_or_create(
                    user=request.user, post_id=pk
                )
                if created:
                    Post.objects.filter(pk=pk).update(
                        views_count=F("views_count") + 1
                    )
                    obj = self.get_object(pk)
            except Exception:
                # PostView table may not exist yet (migration pending);
                # don't block reading the post.
                pass
        return Response(PostSerializer(obj, context={"request": request}).data)

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if obj.author_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=403)
        if "body" in request.data:
            body = (request.data.get("body") or "").strip()
            has_media = obj.media.exists() or bool(request.data.get("media_ids"))
            if not body and not has_media:
                return Response(
                    {"body": ["Body cannot be empty unless media is attached."]},
                    status=400,
                )
            if len(body) > 500:
                return Response({"body": ["Max 500 chars."]}, status=400)
            obj.body = body
            obj.save(update_fields=["body", "updated_at"])
        if "tags" in request.data or "body" in request.data:
            _sync_tags(obj, request.data.get("tags") or [])
        if "media_ids" in request.data:
            media_ids = request.data["media_ids"] or []
            if len(media_ids) > 4:
                return Response({"media_ids": ["Max 4 media per post."]}, status=400)
            _attach_media(obj, media_ids, request.user)
        full = annotated_posts().get(pk=obj.pk)
        return Response(PostSerializer(full, context={"request": request}).data)

    def delete(self, request, pk):
        obj = self.get_object(pk)
        can_delete = obj.author_id == request.user.id or request.user.is_staff
        if not can_delete and obj.branch.created_by_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=403)
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
@permission_classes([AllowAny])
def branch_posts(request, slug):
    branch = get_object_or_404(Branch, slug=slug)
    qs = annotated_posts().filter(branch=branch)

    ordering = request.query_params.get("ordering", "-created_at")
    if ordering == "-score":
        qs = qs.order_by("-is_pinned", "-score", "-created_at")
    elif ordering == "-comments_count":
        qs = qs.order_by("-is_pinned", "-comments_count", "-created_at")
    else:
        qs = qs.order_by("-is_pinned", "-created_at")

    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    data = PostSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)


@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def pin_post(request, pk):
    post = get_object_or_404(Post, pk=pk)
    branch = post.branch
    can_pin = request.user.is_staff or branch.created_by_id == request.user.id
    if not can_pin:
        return Response({"detail": "Not allowed."}, status=403)
    post.is_pinned = request.method == "POST"
    post.save(update_fields=["is_pinned"])
    return Response({"is_pinned": post.is_pinned})


@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def repost_post(request, pk):
    original = get_object_or_404(Post, pk=pk)

    if request.method == "DELETE":
        Post.objects.filter(author=request.user, repost_of=original).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    branch_slug = request.data.get("branch") or "main"
    branch = get_object_or_404(Branch, slug=branch_slug)
    quote = request.data.get("quote", "")

    repost = Post.objects.create(
        body="",
        branch=branch,
        author=request.user,
        repost_of=original,
        quote=quote,
    )
    from interactions.utils import notify
    if original.author_id and original.author_id != request.user.id:
        notify(recipient=original.author, actor=request.user, verb="reposted",
               target_type="post", target_id=original.id, target_preview=original.body[:80])
    full = annotated_posts().get(pk=repost.pk)
    return Response(
        PostSerializer(full, context={"request": request}).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([AllowAny])
def post_reposts(request, pk):
    qs = annotated_posts().filter(repost_of_id=pk)
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    data = PostSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def view_post(request, pk):
    """Register a view for the current user on this post.

    Idempotent — one view per account. Does not count the post's own
    author. Returns the updated views_count.
    """
    post = get_object_or_404(Post, pk=pk)
    created = False
    if post.author_id != request.user.id:
        try:
            _, created = PostView.objects.get_or_create(
                user=request.user, post=post
            )
        except Exception:
            created = False
        if created:
            Post.objects.filter(pk=pk).update(views_count=F("views_count") + 1)
            post.refresh_from_db(fields=["views_count"])
    return Response(
        {"views_count": post.views_count, "counted": created},
        status=status.HTTP_200_OK,
    )


@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def bookmark_post(request, pk):
    post = get_object_or_404(Post, pk=pk)
    if request.method == "POST":
        Bookmark.objects.get_or_create(user=request.user, post=post)
        return Response(status=status.HTTP_201_CREATED)
    Bookmark.objects.filter(user=request.user, post=post).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_bookmarks(request):
    qs = annotated_posts().filter(bookmarked_by__user=request.user).order_by("-bookmarked_by__created_at")
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    data = PostSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_liked_posts(request):
    qs = annotated_posts().filter(votes__user=request.user, votes__value=1).distinct()
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    data = PostSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)


@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
@permission_classes([IsAuthenticated])
def media_upload(request):
    file = request.FILES.get("file")
    if not file:
        return Response({"file": ["Required."]}, status=400)
    if file.size > MAX_UPLOAD_SIZE:
        return Response({"file": ["File too large (max 10 MB)."]}, status=400)
    mime = getattr(file, "content_type", "") or ""
    kind = MIME_TO_KIND.get(mime)
    if not kind:
        return Response({"file": [f"Unsupported type: {mime}"]}, status=400)

    width, height = 0, 0
    if kind in {"image", "gif"}:
        try:
            from PIL import Image
            img = Image.open(file)
            width, height = img.size
            file.seek(0)
        except Exception:
            pass

    media = Media.objects.create(
        uploaded_by=request.user,
        file=file,
        mime=mime,
        kind=kind,
        width=width,
        height=height,
        size=file.size,
    )
    return Response(
        MediaSerializer(media, context={"request": request}).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET", "DELETE"])
@permission_classes([IsAuthenticatedOrReadOnly])
def media_detail(request, pk):
    media = get_object_or_404(Media, pk=pk)
    if request.method == "GET":
        return Response(MediaSerializer(media, context={"request": request}).data)
    if media.uploaded_by_id != request.user.id:
        return Response({"detail": "Not allowed."}, status=403)
    if media.posts.exists():
        return Response({"detail": "Media is attached to a post."}, status=400)
    media.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


class TagListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Tag.objects.annotate(posts_count=Count("posts"))

        search = request.query_params.get("search")
        if search:
            qs = qs.filter(name__icontains=search.lstrip("#"))

        ordering = request.query_params.get("ordering", "-posts_count")
        allowed = {"name", "-name", "posts_count", "-posts_count"}
        if ordering in allowed:
            qs = qs.order_by(ordering)

        paginator = DefaultPagination()
        page = paginator.paginate_queryset(qs, request)
        return paginator.get_paginated_response(TagSerializer(page, many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def tags_trending(request):
    week_ago = timezone.now() - timedelta(days=7)
    qs = (
        Tag.objects
        .annotate(posts_count=Count("posts", filter=Q(posts__created_at__gte=week_ago)))
        .order_by("-posts_count")[:20]
    )
    return Response(TagSerializer(qs, many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def tag_detail(request, name):
    tag = get_object_or_404(
        Tag.objects.annotate(posts_count=Count("posts")), name__iexact=name.lstrip("#")
    )
    return Response(TagSerializer(tag).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def tag_posts(request, name):
    tag = get_object_or_404(Tag, name__iexact=name.lstrip("#"))
    qs = annotated_posts().filter(tags=tag).order_by("-created_at")
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    data = PostSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def user_posts(request, username):
    author = get_object_or_404(User, username__iexact=username)
    qs = annotated_posts().filter(author=author, is_anonymous=False)
    paginator = DefaultPagination()
    page = paginator.paginate_queryset(qs, request)
    data = PostSerializer(page, many=True, context={"request": request}).data
    return paginator.get_paginated_response(data)
