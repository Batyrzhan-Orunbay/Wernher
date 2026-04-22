# Wernher — backend

Django + DRF + SimpleJWT backend for the Wernher social network.

See `context/api-spec.md` (at the repo root) for the full API spec.

## Layout

```
backend/
├── .env.example
├── requirements.txt
└── src/
    ├── manage.py
    ├── wernher/          # project config
    │   ├── settings.py
    │   ├── urls.py
    │   ├── wsgi.py
    │   └── asgi.py
    ├── accounts/         # User, Follow, Block, JWT auth
    ├── branches/         # Branch, BranchSubscription + seed_branches
    ├── posts/            # Post, Media, Tag, Bookmark, hashtags, reposts
    ├── comments/         # Comment (threaded)
    ├── interactions/     # PostVote, CommentVote, Notification, Report
    ├── dms/              # Conversation, DirectMessage, DMReaction
    └── core/             # feed, search, pagination, permissions
```

`db.sqlite3`, `media/`, and `staticfiles/` live at `backend/` root (outside `src/`).

## Setup

Requires Python 3.10+.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env           # edit if needed

cd src
python manage.py migrate
python manage.py seed_branches        # creates the 10 official branches
python manage.py createsuperuser      # optional, for admin UI
python manage.py runserver            # http://127.0.0.1:8000
```

## Environment

| var | default | meaning |
|---|---|---|
| `DJANGO_SECRET_KEY` | `dev-secret-change-me` | Django signing key |
| `DJANGO_DEBUG` | `True` | debug mode |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1` | comma-separated |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200,http://127.0.0.1:4200` | Angular dev server |
| `AZURE_STORAGE_CONNECTION_STRING` | *empty* | when set, uploads go to Azure Blob instead of local `media/` |
| `AZURE_STORAGE_CONTAINER` | `wernher-media` | blob container name |
| `AZURE_STORAGE_CDN_BASE` | *empty* | optional CDN endpoint (e.g. `https://wernher.azureedge.net`) |

**Storage**: if `AZURE_STORAGE_CONNECTION_STRING` is set, `django-storages[azure]` backs the default file storage — `Media.file.url` returns a blob URL (or CDN URL). Otherwise files land in `backend/media/` and are served from `MEDIA_URL`.

## Apps at a glance

| app | models | ForeignKeys |
|---|---|---|
| accounts | User, Follow, Block | Follow.follower, Follow.following, Block.blocker, Block.blocked |
| branches | Branch, BranchSubscription | Branch.created_by, BranchSubscription.user, BranchSubscription.branch |
| posts | Post, Media, Tag, Bookmark | Post.branch, Post.author, Post.repost_of (self), Media.uploaded_by, Bookmark.user, Bookmark.post |
| comments | Comment | Comment.post, Comment.author, Comment.parent (self) |
| interactions | PostVote, CommentVote, Notification, Report | lots |
| dms | Conversation, ConversationParticipant, DirectMessage, DMReaction | participant.user, participant.conversation, message.author, message.conversation, reaction.user, reaction.message |

`branches.Branch` has a custom model manager (`BranchManager`) with `official()` and `user_created()`.

## Posts

**X-style**: title-less. `body` is 1–500 chars and may be empty only when `media_ids` is non-empty (image/video-only posts). Hashtags in body are auto-parsed into tags; mentions (`@username`) generate notifications.

Posts support: media attachments (up to 4, images / gifs / mp4), anonymous mode (forced in the `incognito` branch), reposts (a Post with `repost_of` set and an optional `quote`), pinning (by branch creator/admins), bookmarks, votes, threaded comments.

## Direct messages

1:1 conversations between users. Messages carry text (up to 1000 chars) and/or media (up to 4 per message). Features:

- Idempotent `POST /dms/` — returns the existing conversation if one already exists.
- Soft-delete per participant; the conversation is purged only when both participants have deleted it.
- Mute toggles the badge for one side.
- `last_read_at` per participant drives `unread_count` and the topbar badge via `/dms/unread-count/`.
- Messages can be edited within 15 minutes; deletion leaves a tombstone (body cleared, `deleted_at` set) so replies stay anchored.
- Emoji reactions (one per user per message, `POST /dms/messages/{id}/react/` with `{ emoji }` or `{ emoji: null }` to clear).

## Auth

JWT via `rest_framework_simplejwt`:

- `POST /api/auth/register/` — `{ access, refresh, user }`
- `POST /api/auth/login/` — same shape
- `POST /api/auth/logout/` — blacklists the refresh token
- `POST /api/auth/refresh/` — rotate access
- `GET/PATCH /api/auth/me/` — current user / update profile
- `POST /api/auth/change-password/`

Send `Authorization: Bearer <access>` on protected requests.

## Serializer inventory (rubric)

- `serializers.Serializer`: `RegisterSerializer`, `LoginSerializer`, `ChangePasswordSerializer`, `VoteSerializer`, `ReportSerializer`, `DMReactionSummarySerializer`.
- `serializers.ModelSerializer`: `UserSerializer`, `UserProfileSerializer`, `BranchSerializer`, `BranchCreateSerializer`, `PostSerializer`, `PostShallowSerializer`, `PostCreateSerializer`, `MediaSerializer`, `TagSerializer`, `CommentSerializer`, `CommentCreateSerializer`, `NotificationSerializer`, `ReportModelSerializer`, `ConversationSerializer`, `DirectMessageSerializer`.

## View inventory (rubric)

- FBV with `@api_view`: `register`, `login`, `logout`, `me`, `change_password`, `follow_user`, `block_user`, `subscribe`, `trending` (branches), `moderators`, `pin_post`, `repost_post`, `post_reposts`, `bookmark_post`, `my_bookmarks`, `my_liked_posts`, `media_upload`, `media_detail`, `tags_trending`, `tag_detail`, `tag_posts`, `branch_posts`, `user_posts`, `user_comments`, `vote_post`, `post_voters`, `vote_comment`, `notification_unread_count`, `notification_read`, `notification_read_all`, `report_post`, `report_comment`, `feed_trending`, `feed_explore`, `search`, `mute_conversation`, `mark_read`, `unread_total`, `react`.
- CBV with `APIView`: `BranchListCreateView`, `BranchDetailView`, `PostListCreateView`, `PostDetailView`, `CommentListCreateView`, `CommentDetailView`, `NotificationListView`, `ReportListView`, `ReportDetailView`, `UserDetailView`, `TagListView`, `FeedView`, `ConversationListCreateView`, `ConversationDetailView`, `MessageListCreateView`, `MessageDetailView`.
- Generic CBV: `UserListView`, `FollowersListView`, `FollowingListView`.

Full CRUD on `Post`, `Branch`, and `DirectMessage` (create/list/retrieve/update/delete).

## Postman

See `postman/Wernher.postman_collection.json` at the repo root.

## Quick smoke test

```bash
# register
curl -s -X POST http://127.0.0.1:8000/api/auth/register/ \
  -H 'Content-Type: application/json' \
  -d '{"username":"ali","email":"a@kbtu.kz","password":"secret12345","display_name":"Ali"}'

# create title-less post with hashtag
TOKEN=<access from register response>
curl -s -X POST http://127.0.0.1:8000/api/posts/ \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"body":"first #post","branch":"main"}'

# like it
curl -s -X POST http://127.0.0.1:8000/api/posts/1/vote/ \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"value":1}'

# DM another user
curl -s -X POST http://127.0.0.1:8000/api/dms/ \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"recipient":"dina"}'
```
