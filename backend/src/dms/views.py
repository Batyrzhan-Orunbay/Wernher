from datetime import timedelta

from django.db.models import Max, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import Block, User
from core.pagination import DefaultPagination
from posts.models import Media

from .models import Conversation, ConversationParticipant, DirectMessage, DMReaction
from .serializers import ConversationSerializer, DirectMessageSerializer

EDIT_WINDOW = timedelta(minutes=15)
MAX_MEDIA_PER_MESSAGE = 4


def _get_participant(conversation, user):
    return ConversationParticipant.objects.filter(
        conversation=conversation, user=user
    ).first()


def _my_active_conversations(user):
    return Conversation.objects.filter(
        participants__user=user,
        participants__deleted_at__isnull=True,
    ).distinct()


def _attach_media(message, media_ids, user):
    if not media_ids:
        return
    qs = Media.objects.filter(id__in=media_ids, uploaded_by=user)
    message.media.set(list(qs))


class ConversationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = _my_active_conversations(request.user).annotate(
            last_msg_at=Max("messages__created_at")
        ).order_by("-last_msg_at")

        search = request.query_params.get("search")
        if search:
            qs = qs.filter(
                participants__user__username__icontains=search
            ).exclude(participants__user=request.user).distinct()

        paginator = DefaultPagination()
        page = paginator.paginate_queryset(qs, request)
        data = ConversationSerializer(page, many=True, context={"request": request}).data
        return paginator.get_paginated_response(data)

    def post(self, request):
        username = request.data.get("recipient")
        if not username:
            return Response({"recipient": ["Required."]}, status=400)
        recipient = get_object_or_404(User, username__iexact=username)
        if recipient.id == request.user.id:
            return Response({"detail": "Cannot DM yourself."}, status=400)
        if Block.objects.filter(
            Q(blocker=request.user, blocked=recipient)
            | Q(blocker=recipient, blocked=request.user)
        ).exists():
            return Response({"detail": "Blocked."}, status=403)

        existing = Conversation.objects.filter(
            participants__user=request.user
        ).filter(participants__user=recipient).first()

        if existing:
            part = _get_participant(existing, request.user)
            if part and part.deleted_at:
                part.deleted_at = None
                part.save(update_fields=["deleted_at"])
            return Response(
                ConversationSerializer(existing, context={"request": request}).data,
                status=status.HTTP_200_OK,
            )

        convo = Conversation.objects.create()
        ConversationParticipant.objects.bulk_create([
            ConversationParticipant(conversation=convo, user=request.user),
            ConversationParticipant(conversation=convo, user=recipient),
        ])
        return Response(
            ConversationSerializer(convo, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class ConversationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_convo(self, request, pk):
        convo = get_object_or_404(Conversation, pk=pk)
        part = _get_participant(convo, request.user)
        if part is None or part.deleted_at is not None:
            return None
        return convo

    def get(self, request, pk):
        convo = self.get_convo(request, pk)
        if convo is None:
            return Response({"detail": "Not found."}, status=404)
        return Response(ConversationSerializer(convo, context={"request": request}).data)

    def delete(self, request, pk):
        convo = get_object_or_404(Conversation, pk=pk)
        part = _get_participant(convo, request.user)
        if part is None:
            return Response({"detail": "Not found."}, status=404)
        part.deleted_at = timezone.now()
        part.save(update_fields=["deleted_at"])
        if convo.participants.filter(deleted_at__isnull=True).count() == 0:
            convo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def mute_conversation(request, pk):
    convo = get_object_or_404(Conversation, pk=pk)
    part = _get_participant(convo, request.user)
    if part is None or part.deleted_at is not None:
        return Response({"detail": "Not found."}, status=404)
    part.muted = request.method == "POST"
    part.save(update_fields=["muted"])
    return Response(status=status.HTTP_204_NO_CONTENT)


class MessageListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def _convo(self, request, pk):
        convo = get_object_or_404(Conversation, pk=pk)
        part = _get_participant(convo, request.user)
        if part is None:
            return None
        return convo

    def get(self, request, pk):
        convo = self._convo(request, pk)
        if convo is None:
            return Response({"detail": "Not found."}, status=404)
        qs = convo.messages.select_related("author").prefetch_related("media", "reactions")
        before = request.query_params.get("before")
        if before:
            qs = qs.filter(created_at__lt=before)
        paginator = DefaultPagination()
        page = paginator.paginate_queryset(qs, request)
        data = DirectMessageSerializer(page, many=True, context={"request": request}).data
        return paginator.get_paginated_response(data)

    def post(self, request, pk):
        convo = self._convo(request, pk)
        if convo is None:
            return Response({"detail": "Not found."}, status=404)

        other_part = convo.participants.exclude(user=request.user).first()
        other = other_part.user if other_part else None
        if other and Block.objects.filter(
            Q(blocker=request.user, blocked=other) | Q(blocker=other, blocked=request.user)
        ).exists():
            return Response({"detail": "Blocked."}, status=403)

        body = (request.data.get("body") or "").strip()
        media_ids = request.data.get("media_ids") or []
        if len(body) > 1000:
            return Response({"body": ["Max 1000 chars."]}, status=400)
        if len(media_ids) > MAX_MEDIA_PER_MESSAGE:
            return Response({"media_ids": ["Max 4 media."]}, status=400)
        if not body and not media_ids:
            return Response({"detail": "Empty message."}, status=400)

        msg = DirectMessage.objects.create(
            conversation=convo, author=request.user, body=body
        )
        _attach_media(msg, media_ids, request.user)
        convo.save(update_fields=["updated_at"])
        return Response(
            DirectMessageSerializer(msg, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class MessageDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        return get_object_or_404(DirectMessage, pk=pk)

    def patch(self, request, pk):
        msg = self.get_object(pk)
        if msg.author_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=403)
        if msg.deleted_at:
            return Response({"detail": "Deleted."}, status=400)
        if timezone.now() - msg.created_at > EDIT_WINDOW:
            return Response({"detail": "Edit window expired."}, status=400)
        body = (request.data.get("body") or "").strip()
        if len(body) > 1000:
            return Response({"body": ["Max 1000 chars."]}, status=400)
        if not body and not msg.media.exists():
            return Response({"detail": "Empty message."}, status=400)
        msg.body = body
        msg.edited_at = timezone.now()
        msg.save(update_fields=["body", "edited_at"])
        return Response(DirectMessageSerializer(msg, context={"request": request}).data)

    def delete(self, request, pk):
        msg = self.get_object(pk)
        if msg.author_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=403)
        msg.body = ""
        msg.media.clear()
        msg.deleted_at = timezone.now()
        msg.save(update_fields=["body", "deleted_at"])
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mark_read(request, pk):
    convo = get_object_or_404(Conversation, pk=pk)
    part = _get_participant(convo, request.user)
    if part is None:
        return Response({"detail": "Not found."}, status=404)
    part.last_read_at = timezone.now()
    part.save(update_fields=["last_read_at"])
    DirectMessage.objects.filter(
        conversation=convo, read_at__isnull=True
    ).exclude(author=request.user).update(read_at=timezone.now())
    return Response({"unread_count": 0})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def unread_total(request):
    total = 0
    for part in ConversationParticipant.objects.filter(
        user=request.user, deleted_at__isnull=True
    ).select_related("conversation"):
        qs = DirectMessage.objects.filter(conversation=part.conversation).exclude(author=request.user)
        if part.last_read_at:
            qs = qs.filter(created_at__gt=part.last_read_at)
        total += qs.count()
    return Response({"count": total})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def react(request, pk):
    msg = get_object_or_404(DirectMessage, pk=pk)
    part = _get_participant(msg.conversation, request.user)
    if part is None:
        return Response({"detail": "Not found."}, status=404)
    emoji = request.data.get("emoji")
    if emoji is None:
        DMReaction.objects.filter(message=msg, user=request.user).delete()
    else:
        DMReaction.objects.update_or_create(
            message=msg, user=request.user, defaults={"emoji": emoji}
        )
    return Response(DirectMessageSerializer(msg, context={"request": request}).data)
