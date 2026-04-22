from rest_framework import serializers

from accounts.serializers import UserSerializer

from .models import Notification, Report


class VoteSerializer(serializers.Serializer):
    value = serializers.IntegerField(min_value=-1, max_value=1)


class ReportSerializer(serializers.Serializer):
    reason = serializers.ChoiceField(choices=["spam", "harassment", "hate", "nsfw", "other"])
    details = serializers.CharField(max_length=1000, required=False, allow_blank=True)


class NotificationSerializer(serializers.ModelSerializer):
    actor = UserSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = (
            "id", "verb", "actor",
            "target_type", "target_id", "target_preview",
            "is_read", "created_at",
        )


class ReportModelSerializer(serializers.ModelSerializer):
    reporter = UserSerializer(read_only=True)

    class Meta:
        model = Report
        fields = (
            "id", "reporter", "target_type", "target_id",
            "reason", "details", "status", "created_at",
        )
