# Wernher API Spec

Social network for KBTU students. Reddit + Facebook + X.com.

- Users sign up and post in **branches** (like subreddits / X communities).
- Official branches are seeded and protected: `main`, `incognito`, `lost_and_found`, `home`, `work`, `help`, `dorm_life`, `side_hustles`, `tournaments`, `student_life`.
- Users can create their own branches.
- Posts are **short and title-less** (X-style, `body` up to 500 chars), can include media, hashtags, mentions, be anonymous, be reposted.
- X-style follows between users + Reddit-style subscriptions to branches.
- Comments are threaded. Both posts and comments can be voted (like / dislike).
- Users can send each other **direct messages** (1:1 DMs with text + media).
- Media files (images, gifs, short video) are stored in **Azure Blob Storage**.
- Users get notifications, can bookmark posts, and report content.

---

- **Base URL**: `http://localhost:8000/api`
- **Auth**: JWT Bearer (`Authorization: Bearer <access>`)
- **Content-Type**: `application/json` (except media upload — `multipart/form-data`)
- **Pagination**: `?page=1&page_size=20` — responses follow `{ count, next, previous, results[] }`
- **Post body limit**: 500 chars · **DM body limit**: 1000 chars
- **Media storage**: Azure Blob Storage (public-read container, URLs point to the Azure CDN endpoint)

---

## Table of contents

1. [Auth](#1-auth)
2. [Users & Follows](#2-users--follows)
3. [Branches & Subscriptions](#3-branches--subscriptions)
4. [Posts](#4-posts)
5. [Reposts](#5-reposts)
6. [Bookmarks](#6-bookmarks)
7. [Comments](#7-comments)
8. [Votes (like / dislike)](#8-votes-like--dislike)
9. [Tags / Hashtags](#9-tags--hashtags)
10. [Search](#10-search)
11. [Feed](#11-feed)
12. [Notifications](#12-notifications)
13. [Media upload](#13-media-upload)
14. [Reports (moderation)](#14-reports-moderation)
15. [Direct messages](#15-direct-messages)
16. [Data models](#16-data-models)
17. [Errors](#17-errors)
18. [Endpoints summary](#18-endpoints-summary)

---

## 1. Auth

### POST `/auth/register/`
Register. **Auth**: none.
```json
// request
{ "username": "alikhan", "email": "a@kbtu.kz", "password": "secret12345", "display_name": "Alikhan" }
// 201
{ "access": "eyJ...", "refresh": "eyJ...", "user": { "...": "User" } }
```

### POST `/auth/login/`
Get JWT pair. **Auth**: none.
```json
{ "username": "alikhan", "password": "secret12345" }
// 200 -> { access, refresh, user }
```

### POST `/auth/logout/`
Blacklist the refresh token. **Auth**: Bearer.
```json
{ "refresh": "eyJ..." }
// 205
```

### POST `/auth/refresh/`
Refresh access token. **Auth**: none.
```json
{ "refresh": "eyJ..." }
// 200 -> { "access": "eyJ..." }
```

### GET `/auth/me/`
Current user. **Auth**: Bearer. Returns `User`.

### PATCH `/auth/me/`
Update own profile (display_name, bio, avatar_url). **Auth**: Bearer. Returns `User`.

### POST `/auth/change-password/`
```json
{ "old_password": "...", "new_password": "..." }
// 204
```

---

## 2. Users & Follows

### GET `/users/`
List / search users. **Auth**: none. Query: `search`, `ordering` (`created_at`, `-followers_count`), `page`, `page_size`. Returns `PaginatedUsers`.

### GET `/users/{username}/`
Public profile. **Auth**: none. Returns `UserProfile`.

### POST `/users/{username}/follow/`
Follow a user (idempotent). **Auth**: Bearer. `201` — empty.

### DELETE `/users/{username}/follow/`
Unfollow. **Auth**: Bearer. `204` — empty.

### GET `/users/{username}/followers/`
List followers. Returns `PaginatedUsers`.

### GET `/users/{username}/following/`
List users this user follows. Returns `PaginatedUsers`.

### GET `/users/{username}/posts/`
Posts authored by user (excluding their anonymous posts). Returns `PaginatedPosts`.

### POST `/users/{username}/block/` / DELETE `/users/{username}/block/`
Block / unblock a user. Blocked users cannot see each other's posts/comments in feeds. **Auth**: Bearer.

---

## 3. Branches & Subscriptions

Official slugs (seeded): `main`, `incognito`, `lost_and_found`, `home`, `work`, `help`, `dorm_life`, `side_hustles`, `tournaments`, `student_life`.

- `is_official=true` → only admins can edit/delete.
- `is_incognito=true` (only the `incognito` branch) → every post is forced anonymous.

### GET `/branches/`
List branches. **Auth**: none. Query: `official` (bool), `subscribed` (bool, requires auth), `search`, `ordering` (`name`, `-subscribers_count`, `-created_at`), `page`, `page_size`. Returns `PaginatedBranches`.

### POST `/branches/`
Create a user branch (always `is_official=false`). **Auth**: Bearer.
```json
{ "slug": "ml_club", "name": "ML Club", "description": "..." }
```
Slug must match `^[a-z0-9_]{3,40}$` and be unique.

### GET `/branches/{slug}/` — branch detail.
### PATCH `/branches/{slug}/` — update (owner only, non-official).
### DELETE `/branches/{slug}/` — delete (owner only, non-official).

### POST `/branches/{slug}/subscribe/` → `201`.
### DELETE `/branches/{slug}/subscribe/` → `204`.

### GET `/branches/{slug}/posts/`
List posts in branch. Query: `ordering` (`-created_at` default, `-score`, `-comments_count`), `page`, `page_size`. Returns `PaginatedPosts`.

### GET `/branches/trending/`
Top branches by new posts in last 7 days. Returns `Branch[]`.

### GET `/branches/{slug}/moderators/`
Users who can moderate (creator + admins). Returns `User[]`.

---

## 4. Posts

### GET `/posts/`
Global list. **Auth**: none. Query:

| param | type | meaning |
|---|---|---|
| `branch` | slug | filter by branch |
| `author` | username | filter by author |
| `tag` | string | filter by hashtag (without `#`) |
| `search` | string | full-text search on post body |
| `ordering` | enum | `-created_at` (default), `created_at`, `-score`, `score`, `-comments_count` |
| `page`, `page_size` | int | pagination |

Returns `PaginatedPosts`.

### POST `/posts/`
Create a post. **Auth**: Bearer.
```json
{
  "body": "Lost my AirPods in dorm 2 — near the vending machine 🙏 #lostfound @dina",
  "branch": "lost_and_found",
  "is_anonymous": false,
  "media_ids": [12, 13],
  "tags": ["lostfound", "dorm2"]
}
```

- `body`: required, 1–500 chars. Posts are title-less (X-style).
- `media_ids`: optional, IDs from `/media/upload/`. Up to 4 per post.
- `tags`: optional list; can also be parsed from `#hashtags` in body — see [Tags](#9-tags--hashtags).
- `is_anonymous` is forced `true` when `branch=incognito`.
- `body` may be empty if `media_ids` is non-empty (image-only post).

Returns `Post` (`201`).

### GET `/posts/{id}/` — detail. When called by an authenticated user other than the author, registers a view (see below).
### PATCH `/posts/{id}/` — author only. Editable: `body`, `tags`, `media_ids`.
### DELETE `/posts/{id}/` — author or branch moderator.

### POST `/posts/{id}/pin/` / DELETE `/posts/{id}/pin/`
Pin / unpin at the top of a branch. **Auth**: branch moderator or admin.

### POST `/posts/{id}/view/`
Register a view on a post. **Auth**: Bearer.

- One view per account (idempotent). Calling again returns the same
  count without re-incrementing.
- The post's own author never counts.
- Implicitly fired when the backend serves `GET /posts/{id}/` to an
  authenticated user — the explicit endpoint exists for clients that
  want to control the timing (e.g. mark a view only after the user has
  actually scrolled through the post).

```json
// 200
{ "views_count": 1234, "counted": true }
```
`counted` is `true` only on the first call from this user.

---

## 5. Reposts

X-style repost. A repost is a `Post` with `repost_of` set and empty body (optional quote).

### POST `/posts/{id}/repost/`
```json
// optional
{ "quote": "this is important", "branch": "main" }
// 201 -> Post
```

If `branch` omitted, defaults to the current user's home branch (`main`).

### DELETE `/posts/{id}/repost/`
Undo repost by current user. `204`.

### GET `/posts/{id}/reposts/`
List reposts of a given post. Returns `PaginatedPosts`.

---

## 6. Bookmarks

### POST `/posts/{id}/bookmark/` → `201`
### DELETE `/posts/{id}/bookmark/` → `204`
### GET `/me/bookmarks/`
User's saved posts. Returns `PaginatedPosts`.

---

## 7. Comments

Threaded. `parent=null` → top-level. Depth is unlimited but frontends usually collapse beyond a threshold.

### GET `/posts/{id}/comments/`
Tree of comments for a post, `[-created_at]` order for top-level, `[created_at]` for replies. Each `Comment` has `replies: Comment[]`.

### POST `/posts/{id}/comments/`
```json
{ "body": "good post", "parent": null }
// 201 -> Comment
```

### PATCH `/comments/{id}/` — author only. Editable: `body`.
### DELETE `/comments/{id}/` — author or branch moderator.

### GET `/comments/{id}/` — single comment with its subtree.
### GET `/users/{username}/comments/` — user's comments. Returns `PaginatedComments`.

---

## 8. Votes (like / dislike)

One vote per user per target. `value`:
- `1` → upvote / like
- `-1` → downvote / dislike
- `0` → clears the vote

### POST `/posts/{id}/vote/`
```json
{ "value": 1 }
// 200
{ "score": 12, "upvotes": 14, "downvotes": 2, "my_vote": 1 }
```

### GET `/posts/{id}/voters/?value=1`
List users who upvoted (or downvoted). Returns `PaginatedUsers`.

### POST `/comments/{id}/vote/`
Same as post vote.

### GET `/me/liked-posts/`
Posts the current user liked (upvoted). Returns `PaginatedPosts`.

---

## 9. Tags / Hashtags

Hashtags are parsed from post body (`#word`) AND/OR passed explicitly in `tags[]` on create/update.

### GET `/tags/`
All tags, with post count. Query: `search`, `ordering` (`-posts_count`, `name`), `page`, `page_size`.
Returns `PaginatedTags`.

### GET `/tags/trending/`
Top 20 tags by posts in last 7 days. Returns `Tag[]`.

### GET `/tags/{name}/`
Tag detail: `{ name, posts_count, created_at }`.

### GET `/tags/{name}/posts/`
Posts with that tag. Returns `PaginatedPosts`.

---

## 10. Search

### GET `/search/?q=...&type=all|users|posts|branches|tags`
Unified search. **Auth**: none.

```json
// 200, type=all
{
  "users":    [ /* up to 5 Users */ ],
  "branches": [ /* up to 5 Branches */ ],
  "posts":    [ /* up to 5 Posts */ ],
  "tags":     [ /* up to 5 Tags */ ]
}
```

If `type != all`, result is a paginated list of that resource.

---

## 11. Feed

### GET `/feed/`
Personalized timeline. **Auth**: Bearer.

- Posts from branches the user is subscribed to, plus posts from users they follow.
- Ordering: `-created_at` by default, `-score` supported via `?ordering=-score`.
- Excludes posts from blocked users.

Query: `page`, `page_size`, `ordering`. Returns `PaginatedPosts`.

### GET `/feed/trending/`
"For you" / global trending. Top posts from the last 24h by score. **Auth**: none. Returns `PaginatedPosts`.

### GET `/feed/explore/`
Posts outside user's subscriptions (discovery). **Auth**: Bearer. Returns `PaginatedPosts`.

---

## 12. Notifications

Triggered when someone: likes/dislikes your post or comment, comments on your post, replies to your comment, follows you, mentions you (`@username`), reposts you.

### GET `/notifications/`
List, newest first. Query: `unread` (bool), `page`, `page_size`. Returns `PaginatedNotifications`.

### GET `/notifications/unread-count/`
```json
{ "count": 3 }
```

### POST `/notifications/{id}/read/` → `204`
### POST `/notifications/read-all/` → `204`

Notification verbs: `post_liked`, `post_disliked`, `comment_liked`, `post_commented`, `comment_replied`, `user_followed`, `mentioned`, `reposted`.

---

## 13. Media upload

Media files are stored in **Azure Blob Storage**. The storage account
holds a single public-read container (default name: `wernher-media`);
returned `url` values point directly to the Azure Blob endpoint (or the
Azure CDN, if configured). The backend enforces size / MIME limits and
keeps a DB row per blob linking it to its owner.

**Backend config** (`.env`):
```
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=...;AccountKey=...;EndpointSuffix=core.windows.net
AZURE_STORAGE_CONTAINER=wernher-media
AZURE_STORAGE_CDN_BASE=           # optional, e.g. https://wernher.azureedge.net
```

**Limits**: 10 MB per file. Accepted MIME types: `image/jpeg`,
`image/png`, `image/webp`, `image/gif`, `video/mp4`. Up to 4 media items
per post / DM.

Two upload flows are supported — pick one on the client:

### POST `/media/upload/` (proxy upload)
Backend receives the bytes and uploads them to Azure itself. Simpler
client, extra hop.

**Auth**: Bearer. Content-Type: `multipart/form-data`. Field: `file`.

```json
// 201 — url points at the Azure Blob (or CDN) endpoint
{
  "id": 42,
  "url": "https://wernherstg.blob.core.windows.net/wernher-media/2026/04/abc123.jpg",
  "mime": "image/jpeg",
  "kind": "image",
  "width": 1920,
  "height": 1080,
  "size": 482739,
  "created_at": "2026-04-22T10:00:00Z"
}
```

The returned `id` is passed as `media_ids` when creating a post,
comment, or direct message. Unattached media older than 24h is
garbage-collected.

### POST `/media/upload-url/` (direct-to-Azure SAS)
Returns a short-lived SAS URL so the client uploads straight to Azure
(skips proxying through the backend — recommended for large files).

**Auth**: Bearer.
```json
// request
{ "mime": "image/jpeg", "size": 482739 }
// 200
{
  "upload_url": "https://wernherstg.blob.core.windows.net/wernher-media/2026/04/abc123.jpg?sv=...&sig=...",
  "blob_path": "2026/04/abc123.jpg",
  "expires_at": "2026-04-22T10:05:00Z"
}
```

The client then does an HTTPS `PUT` to `upload_url` with headers
`x-ms-blob-type: BlockBlob` and `Content-Type: <mime>`. Once uploaded,
confirm to create the DB row:

### POST `/media/confirm/`
```json
{ "blob_path": "2026/04/abc123.jpg" }
// 201 -> Media (same shape as /media/upload/)
```

### GET `/media/{id}/`
Media detail (public). Returns `Media`.

### DELETE `/media/{id}/`
Delete blob from Azure + DB record. **Auth**: Bearer, owner only,
only if unattached.

---

## 14. Reports (moderation)

### POST `/posts/{id}/report/`
```json
{ "reason": "spam", "details": "..." }
// 201
```
Reasons: `spam`, `harassment`, `hate`, `nsfw`, `other`.

### POST `/comments/{id}/report/`
Same shape.

### GET `/reports/` (admin / moderator only)
List open reports. Query: `status` (`open`, `resolved`, `dismissed`), `page`, `page_size`.

### PATCH `/reports/{id}/` (admin / moderator only)
```json
{ "status": "resolved" }
```

---

## 15. Direct messages

1:1 conversations between users. Any authenticated user can start a DM
with any other user (subject to blocks). Messages carry text and/or
media. Sending a message auto-creates the conversation on first send.
Participants are immutable — no group DMs in the MVP.

Unread delivery is tracked on the conversation (`unread_count`); there
are no separate "new DM" rows in the notifications feed.

### GET `/dms/`
List my conversations, ordered by `-updated_at`.
**Auth**: Bearer. Query: `page`, `page_size`, `search` (match on the
other user's username / display_name).
Returns `PaginatedConversations`.

### POST `/dms/`
Start a conversation with a user. Idempotent — returns the existing
conversation if one already exists.
**Auth**: Bearer.
```json
{ "recipient": "dina" }
// 200 (existing) or 201 (newly created) -> Conversation
```
Errors: `400` can't DM yourself, `403` blocked (either direction),
`404` recipient not found.

### GET `/dms/{id}/`
Conversation detail (metadata only, no message list).
**Auth**: Bearer, participant only. Returns `Conversation`.

### DELETE `/dms/{id}/`
Soft-delete for the current user (thread disappears from *my* list; the
other participant still sees it). When both users have deleted, the
conversation and all messages are purged.
**Auth**: Bearer. `204`.

### POST `/dms/{id}/mute/` / DELETE `/dms/{id}/mute/`
Mute / unmute a conversation (suppresses badge for this convo only).
**Auth**: Bearer. `204`.

### GET `/dms/{id}/messages/`
Messages in a conversation, `-created_at` order (newest first; the
client reverses for display). Paginated.
**Auth**: Bearer, participant. Query: `page`, `page_size`, `before`
(ISO timestamp, return only messages strictly older).
Returns `PaginatedDirectMessages`.

### POST `/dms/{id}/messages/`
Send a message.
**Auth**: Bearer, participant.
```json
{ "body": "hey 👋", "media_ids": [42] }
// 201 -> DirectMessage
```
- `body` up to 1000 chars. May be empty if `media_ids` is non-empty.
- Bumps the conversation's `updated_at` and increments the other
  participant's `unread_count`.
- Errors: `400` both body and media empty, `403` blocked.

### PATCH `/dms/messages/{id}/`
Edit own message (within 15 minutes of send). Sets `edited_at`.
**Auth**: Bearer, author only.
```json
{ "body": "edited text" }
// 200 -> DirectMessage
```

### DELETE `/dms/messages/{id}/`
Delete own message. Leaves a tombstone (`deleted_at` set, body cleared)
so replies stay anchored. **Auth**: Bearer, author only. `204`.

### POST `/dms/{id}/read/`
Mark all messages in the conversation as read up to now.
**Auth**: Bearer, participant.
```json
// 200
{ "unread_count": 0 }
```

### GET `/dms/unread-count/`
Total unread across all my conversations (for the topbar badge).
**Auth**: Bearer.
```json
{ "count": 4 }
```

### POST `/dms/messages/{id}/react/`
Emoji reaction on a message (one reaction per user per message —
sending a new emoji replaces the previous one; `null` clears it).
**Auth**: Bearer, participant.
```json
{ "emoji": "❤️" }
// 200 -> DirectMessage
```

---

## 16. Data models

### User
```ts
{
  id: number;
  username: string;
  email: string;           // only visible on /auth/me
  display_name: string;
  bio: string;
  avatar_url: string | null;
  is_verified: boolean;
  created_at: string;
}
```

### UserProfile
`User` + current-user context:
```ts
{
  ...User,
  posts_count: number;
  comments_count: number;
  followers_count: number;
  following_count: number;
  is_following: boolean;   // false if anonymous caller
  is_followed_by: boolean;
  is_blocked: boolean;
}
```

### Branch
```ts
{
  id: number;
  slug: string;
  name: string;
  description: string;
  is_official: boolean;
  is_incognito: boolean;
  created_by: User | null; // null for seeded official branches
  subscribers_count: number;
  posts_count: number;
  is_subscribed: boolean;  // for current user, false if anonymous
  created_at: string;
}
```

### Media
```ts
{
  id: number;
  url: string;             // Azure Blob URL (public-read) or CDN URL
  mime: string;            // e.g. "image/jpeg"
  kind: "image" | "video" | "gif";
  width: number;           // 0 for non-image kinds
  height: number;
  size: number;            // bytes
  created_at: string;
}
```

### Tag
```ts
{ name: string; posts_count: number; created_at: string; }
```

### Post
```ts
{
  id: number;
  body: string;            // 0–500 chars; empty allowed if media[] non-empty
  branch: Branch;
  author: User | null;     // null when is_anonymous
  anon_id: string | null;  // 4-char hex, only set when is_anonymous (see below)
  is_anonymous: boolean;
  media: Media[];
  tags: Tag[];
  repost_of: Post | null;  // nested original (1-level), null otherwise
  quote: string;           // only set for reposts with quote
  is_pinned: boolean;

  score: number;           // upvotes - downvotes
  upvotes: number;
  downvotes: number;
  comments_count: number;
  reposts_count: number;
  views_count: number;     // unique views: at most 1 per account, never counts the author

  my_vote: -1 | 0 | 1;     // for current user, 0 if anonymous
  is_bookmarked: boolean;  // false if anonymous
  is_reposted: boolean;

  created_at: string;
  updated_at: string;
}
```

**`anon_id` — anonymous pseudonym.** A short (4-char hex) identifier
derived from `sha256(post_id + ':' + author_id)` and exposed only when
the post is anonymous. Properties:

- **Stable within one post.** Same user re-engaging in the same thread
  (e.g. OP commenting) always gets the same tag — so readers can tell
  participants apart.
- **Different across posts.** The same user posting anonymously in
  another thread gets a different tag — cross-post tracking is not
  possible from the client.
- **Not reversible** without the server's user table, so the tag alone
  cannot be used to recover an identity.

Display recommendation: `Anonymous · #a8f3`.

### Comment
```ts
{
  id: number;
  post: number;
  parent: number | null;
  body: string;
  author: User | null;     // null when the post's branch is incognito
  anon_id: string | null;  // 4-char hex, set iff the branch is incognito
  score: number;
  upvotes: number;
  downvotes: number;
  my_vote: -1 | 0 | 1;
  replies: Comment[];
  created_at: string;
  updated_at: string;
}
```

Comments inherit anonymity from the **branch**, not from the post.
In an `incognito` branch every comment's `author` is `null` and
`anon_id` carries the same stable-within-thread, unique-across-threads
semantics as on `Post` above (based on `(post_id, author_id)`).

### Notification
```ts
{
  id: number;
  verb: "post_liked" | "post_disliked" | "comment_liked"
      | "post_commented" | "comment_replied" | "user_followed"
      | "mentioned" | "reposted";
  actor: User;              // who did it
  target_type: "post" | "comment" | "user";
  target_id: number;
  target_preview: string;   // body snippet
  is_read: boolean;
  created_at: string;
}
```

### Report
```ts
{
  id: number;
  reporter: User;
  target_type: "post" | "comment";
  target_id: number;
  reason: "spam" | "harassment" | "hate" | "nsfw" | "other";
  details: string;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
}
```

### Conversation
```ts
{
  id: number;
  other_user: User;                 // the other participant (1:1 only)
  last_message: DirectMessage | null;
  unread_count: number;             // for the current user
  is_muted: boolean;                // current user muted this convo
  created_at: string;
  updated_at: string;               // bumped on each new message
}
```

### DirectMessage
```ts
{
  id: number;
  conversation: number;
  author: User;
  body: string;                     // may be empty if media present
  media: Media[];
  reactions: {                      // aggregated per emoji
    emoji: string;
    count: number;
    mine: boolean;                  // current user reacted with this
  }[];
  read_at: string | null;           // when the other participant read it
  edited_at: string | null;
  deleted_at: string | null;        // tombstone if deleted
  created_at: string;
}
```

### PaginatedX
```ts
{ count: number; next: string | null; previous: string | null; results: X[]; }
```

---

## 17. Errors

Standard DRF shapes:

- `400` validation — `{ "field": ["msg"] }` or `{ "detail": "..." }`
- `401` — `{ "detail": "Authentication credentials were not provided." }`
- `403` — `{ "detail": "You do not have permission to perform this action." }`
- `404` — `{ "detail": "Not found." }`
- `429` — rate limit: `{ "detail": "Request was throttled." }`

---

## 18. Endpoints summary

### Auth
| Method | Path | Auth |
|---|---|---|
| POST | `/auth/register/` | no |
| POST | `/auth/login/` | no |
| POST | `/auth/logout/` | yes |
| POST | `/auth/refresh/` | no |
| GET | `/auth/me/` | yes |
| PATCH | `/auth/me/` | yes |
| POST | `/auth/change-password/` | yes |

### Users
| Method | Path | Auth |
|---|---|---|
| GET | `/users/` | no |
| GET | `/users/{username}/` | no |
| GET | `/users/{username}/posts/` | no |
| GET | `/users/{username}/comments/` | no |
| POST | `/users/{username}/follow/` | yes |
| DELETE | `/users/{username}/follow/` | yes |
| GET | `/users/{username}/followers/` | no |
| GET | `/users/{username}/following/` | no |
| POST | `/users/{username}/block/` | yes |
| DELETE | `/users/{username}/block/` | yes |

### Branches
| Method | Path | Auth |
|---|---|---|
| GET | `/branches/` | no |
| POST | `/branches/` | yes |
| GET | `/branches/{slug}/` | no |
| PATCH | `/branches/{slug}/` | yes |
| DELETE | `/branches/{slug}/` | yes |
| POST | `/branches/{slug}/subscribe/` | yes |
| DELETE | `/branches/{slug}/subscribe/` | yes |
| GET | `/branches/{slug}/posts/` | no |
| GET | `/branches/trending/` | no |
| GET | `/branches/{slug}/moderators/` | no |

### Posts / Reposts / Bookmarks
| Method | Path | Auth |
|---|---|---|
| GET | `/posts/` | no |
| POST | `/posts/` | yes |
| GET | `/posts/{id}/` | no |
| PATCH | `/posts/{id}/` | yes |
| DELETE | `/posts/{id}/` | yes |
| POST | `/posts/{id}/pin/` | yes |
| DELETE | `/posts/{id}/pin/` | yes |
| POST | `/posts/{id}/view/` | yes |
| POST | `/posts/{id}/repost/` | yes |
| DELETE | `/posts/{id}/repost/` | yes |
| GET | `/posts/{id}/reposts/` | no |
| POST | `/posts/{id}/bookmark/` | yes |
| DELETE | `/posts/{id}/bookmark/` | yes |
| GET | `/me/bookmarks/` | yes |
| GET | `/me/liked-posts/` | yes |

### Comments
| Method | Path | Auth |
|---|---|---|
| GET | `/posts/{id}/comments/` | no |
| POST | `/posts/{id}/comments/` | yes |
| GET | `/comments/{id}/` | no |
| PATCH | `/comments/{id}/` | yes |
| DELETE | `/comments/{id}/` | yes |

### Votes
| Method | Path | Auth |
|---|---|---|
| POST | `/posts/{id}/vote/` | yes |
| GET | `/posts/{id}/voters/` | no |
| POST | `/comments/{id}/vote/` | yes |

### Tags / Search / Feed
| Method | Path | Auth |
|---|---|---|
| GET | `/tags/` | no |
| GET | `/tags/trending/` | no |
| GET | `/tags/{name}/` | no |
| GET | `/tags/{name}/posts/` | no |
| GET | `/search/` | no |
| GET | `/feed/` | yes |
| GET | `/feed/trending/` | no |
| GET | `/feed/explore/` | yes |

### Notifications / Media / Reports
| Method | Path | Auth |
|---|---|---|
| GET | `/notifications/` | yes |
| GET | `/notifications/unread-count/` | yes |
| POST | `/notifications/{id}/read/` | yes |
| POST | `/notifications/read-all/` | yes |
| POST | `/media/upload/` | yes |
| POST | `/media/upload-url/` | yes |
| POST | `/media/confirm/` | yes |
| GET | `/media/{id}/` | no |
| DELETE | `/media/{id}/` | yes |
| POST | `/posts/{id}/report/` | yes |
| POST | `/comments/{id}/report/` | yes |
| GET | `/reports/` | admin |
| PATCH | `/reports/{id}/` | admin |

### Direct messages
| Method | Path | Auth |
|---|---|---|
| GET | `/dms/` | yes |
| POST | `/dms/` | yes |
| GET | `/dms/{id}/` | yes |
| DELETE | `/dms/{id}/` | yes |
| POST | `/dms/{id}/mute/` | yes |
| DELETE | `/dms/{id}/mute/` | yes |
| GET | `/dms/{id}/messages/` | yes |
| POST | `/dms/{id}/messages/` | yes |
| PATCH | `/dms/messages/{id}/` | yes |
| DELETE | `/dms/messages/{id}/` | yes |
| POST | `/dms/messages/{id}/react/` | yes |
| POST | `/dms/{id}/read/` | yes |
| GET | `/dms/unread-count/` | yes |
