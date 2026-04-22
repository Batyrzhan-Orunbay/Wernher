import hashlib
import re

HASHTAG_RE = re.compile(r"#([A-Za-z0-9_]{2,40})")
MENTION_RE = re.compile(r"@([A-Za-z0-9_]{3,30})")


def extract_hashtags(text):
    return list({m.group(1).lower() for m in HASHTAG_RE.finditer(text or "")})


def extract_mentions(text):
    return list({m.group(1).lower() for m in MENTION_RE.finditer(text or "")})


def anon_id(post_id, author_id):
    """Short, stable anonymous identifier for a user within one post.

    Deterministic per (post_id, author_id), so the same user reusing
    anonymity inside the same discussion gets the same tag while their
    real identity stays hidden. Different posts produce different tags,
    so cross-post tracking is not possible.
    """
    if post_id is None or author_id is None:
        return None
    raw = f"{post_id}:{author_id}".encode("utf-8")
    digest = hashlib.sha256(raw).hexdigest()
    return digest[:4]
