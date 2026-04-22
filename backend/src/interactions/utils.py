from .models import Notification


def notify(*, recipient, actor, verb, target_type, target_id, target_preview=""):
    if actor is None or recipient is None or actor.id == recipient.id:
        return None
    return Notification.objects.create(
        recipient=recipient,
        actor=actor,
        verb=verb,
        target_type=target_type,
        target_id=target_id,
        target_preview=target_preview or "",
    )
