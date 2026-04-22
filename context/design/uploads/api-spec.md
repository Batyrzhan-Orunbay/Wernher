# Wernher API Spec

Social network for KBTU students. Reddit + Facebook style.
Users post into branches (communities). Some branches are official
(main, incognito, lost_and_found, home, work, help, dorm_life,
side_hustles, tournaments, student_life). Users can create custom branches.

- **Base URL**: `http://localhost:8000/api`
- **Auth**: JWT (Bearer token in `Authorization` header)
- **Content-Type**: `application/json`
- **Pagination**: `?page=1&page_size=20`

---

## Table of Contents

1. [Auth](#auth)
2. [Branches](#branches)
3. [Posts](#posts)
4. [Comments](#comments)
5. [Votes](#votes)
6. [Users](#users)
7. [Feed](#feed)
8. [Data Models](#data-models)
9. [Errors](#errors)

---

## Auth

### POST `/auth/register/`

Register a new user.

**Auth**: none

**Request**
```json
{
  "username": "alikhan",
  "email": "alikhan@kbtu.kz",
  "password": "secret12345",
  "display_name": "Alikhan B."
}
```

**Response `201`**
```json
{
  "access": "eyJhbGci...",
  "refresh": "eyJhbGci...",
  "user": {
    "id": 1,
    "username": "alikhan",
    "email": "alikhan@kbtu.kz",
    "display_name": "Alikhan B.",
    "avatar_url": null,
    "created_at": "2026-04-22T10:00:00Z"
  }
}
```

**Errors**: `400` validation (duplicate username/email, weak password)

---

### POST `/auth/login/`

Obtain JWT pair.

**Auth**: none

**Request**
```json
{ "username": "alikhan", "password": "secret12345" }
```

**Response `200`**
```json
{
  "access": "eyJ...",
  "refresh": "eyJ...",
  "user": { "id": 1, "username": "alikhan", "...": "..." }
}
```

**Errors**: `401` invalid credentials

---

### POST `/auth/logout/`

Blacklist the refresh token.

**Auth**: Bearer

**Request**
```json
{ "refresh": "eyJ..." }
```

**Response `205`** — empty body.

---

### POST `/auth/refresh/`

Refresh the access token.

**Auth**: none

**Request**
```json
{ "refresh": "eyJ..." }
```

**Response `200`**
```json
{ "access": "eyJ..." }
```

---

### GET `/auth/me/`

Current authenticated user.

**Auth**: Bearer

**Response `200`** — [`User`](#user)

---

## Branches

Branches are communities. Official branches are created by admins
(`is_official=true`) and cannot be edited or deleted by users.
The incognito branch forces all posts to be anonymous.

**Official slugs** (seeded on first run):
`main`, `incognito`, `lost_and_found`, `home`, `work`, `help`,
`dorm_life`, `side_hustles`, `tournaments`, `student_life`.

### GET `/branches/`

List branches.

**Auth**: none

**Query params**
| name | type | description |
|------|------|-------------|
| `official` | bool | filter by official flag |
| `search` | string | search by name or slug |
| `ordering` | string | `name`, `-name`, `created_at`, `-created_at`, `subscribers_count`, `-subscribers_count` |
| `page`, `page_size` | int | pagination |

**Response `200`** — [`PaginatedBranches`](#paginatedbranches)

---

### POST `/branches/`

Create a user branch. Created branches are always `is_official=false`.

**Auth**: Bearer

**Request**
```json
{
  "slug": "ml_club",
  "name": "ML Club",
  "description": "For people who love ML."
}
```

Slug must match `^[a-z0-9_]{3,40}$` and be unique.

**Response `201`** — [`Branch`](#branch)

**Errors**: `400` validation, `401` unauthorized

---

### GET `/branches/{slug}/`

Get a branch by slug.

**Auth**: none

**Response `200`** — [`Branch`](#branch)

**Errors**: `404`

---

### PATCH `/branches/{slug}/`

Update a branch. Only the creator of a non-official branch can edit.

**Auth**: Bearer

**Request**
```json
{ "name": "New Name", "description": "New description" }
```

**Response `200`** — [`Branch`](#branch)

**Errors**: `403` not owner or branch is official, `404`

---

### DELETE `/branches/{slug}/`

Delete a branch. Only the creator of a non-official branch.

**Auth**: Bearer

**Response `204`** — empty.

**Errors**: `403`, `404`

---

### POST `/branches/{slug}/subscribe/`

Subscribe the current user to a branch.

**Auth**: Bearer

**Response `201`** — empty (idempotent).

---

### DELETE `/branches/{slug}/subscribe/`

Unsubscribe.

**Auth**: Bearer

**Response `204`** — empty.

---

### GET `/branches/{slug}/posts/`

List posts in a branch.

**Auth**: none

**Query params**: `ordering` (`created_at`, `-created_at`, `score`, `-score`), `page`, `page_size`

**Response `200`** — [`PaginatedPosts`](#paginatedposts)

---

## Posts

### GET `/posts/`

List all posts (global feed, newest first by default).

**Auth**: none

**Query params**
| name | type | description |
|------|------|-------------|
| `branch` | string | filter by branch slug |
| `author` | string | filter by author username |
| `search` | string | full-text on title/body |
| `ordering` | string | `created_at`, `-created_at`, `score`, `-score` |
| `page`, `page_size` | int | pagination |

**Response `200`** — [`PaginatedPosts`](#paginatedposts)

---

### POST `/posts/`

Create a post.

**Auth**: Bearer

**Request**
```json
{
  "title": "Lost AirPods in dorm 2",
  "body": "Left them in the lobby near the vending machine.",
  "branch": "lost_and_found",
  "is_anonymous": false
}
```

`is_anonymous` is forced `true` when the branch slug is `incognito`.
The post `author` is `null` in responses for anonymous posts.

**Response `201`** — [`Post`](#post)

**Errors**: `400` validation, `401`

---

### GET `/posts/{id}/`

Get a post.

**Auth**: none

**Response `200`** — [`Post`](#post)

---

### PATCH `/posts/{id}/`

Update a post. Author only.

**Auth**: Bearer

**Request**
```json
{ "title": "Updated", "body": "Updated body" }
```

**Response `200`** — [`Post`](#post)

**Errors**: `403`, `404`

---

### DELETE `/posts/{id}/`

Delete a post. Author only.

**Auth**: Bearer

**Response `204`** — empty.

---

## Comments

### GET `/posts/{id}/comments/`

List comments for a post, threaded (replies nested under parents).

**Auth**: none

**Response `200`**
```json
[
  {
    "id": 1,
    "post": 10,
    "parent": null,
    "body": "nice post",
    "author": { "id": 2, "username": "dina", "...": "..." },
    "score": 3,
    "my_vote": 1,
    "replies": [
      { "id": 2, "parent": 1, "body": "thanks", "replies": [] }
    ],
    "created_at": "2026-04-22T10:05:00Z"
  }
]
```

---

### POST `/posts/{id}/comments/`

Create a comment.

**Auth**: Bearer

**Request**
```json
{ "body": "great idea", "parent": null }
```

`parent` is the id of the comment you reply to (or `null` for top-level).

**Response `201`** — [`Comment`](#comment)

---

### PATCH `/comments/{id}/`

Edit a comment. Author only.

**Auth**: Bearer

**Request**
```json
{ "body": "edited text" }
```

**Response `200`** — [`Comment`](#comment)

---

### DELETE `/comments/{id}/`

Delete a comment. Author only.

**Auth**: Bearer

**Response `204`** — empty.

---

## Votes

Votes are `{ value: -1 | 0 | 1 }`. `0` clears the user's vote.
Same endpoint shape for posts and comments.

### POST `/posts/{id}/vote/`

**Auth**: Bearer

**Request**
```json
{ "value": 1 }
```

**Response `200`**
```json
{ "score": 12, "upvotes": 14, "downvotes": 2, "my_vote": 1 }
```

---

### POST `/comments/{id}/vote/`

Same as above but for comments.

---

## Users

### GET `/users/{username}/`

Public profile.

**Auth**: none

**Response `200`** — [`UserProfile`](#userprofile)

---

## Feed

### GET `/feed/`

Posts from branches the current user is subscribed to, newest first.

**Auth**: Bearer

**Query params**: `page`, `page_size`

**Response `200`** — [`PaginatedPosts`](#paginatedposts)

---

## Data Models

### User
```ts
{
  id: number;
  username: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string; // ISO
}
```

### UserProfile
`User` + `{ bio, posts_count, comments_count }`.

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
  is_subscribed: boolean; // for the current user, false if anonymous
  created_at: string;
}
```

### Post
```ts
{
  id: number;
  title: string;
  body: string;
  branch: Branch;
  author: User | null; // null when is_anonymous
  is_anonymous: boolean;
  score: number;       // upvotes - downvotes
  upvotes: number;
  downvotes: number;
  comments_count: number;
  my_vote: -1 | 0 | 1;
  created_at: string;
  updated_at: string;
}
```

### Comment
```ts
{
  id: number;
  post: number;
  parent: number | null;
  body: string;
  author: User | null;
  score: number;
  my_vote: -1 | 0 | 1;
  replies: Comment[];
  created_at: string;
}
```

### PaginatedBranches
```ts
{
  count: number;
  next: string | null;
  previous: string | null;
  results: Branch[];
}
```

### PaginatedPosts
```ts
{
  count: number;
  next: string | null;
  previous: string | null;
  results: Post[];
}
```

---

## Errors

Standard DRF shape:

- `400` validation — `{ "field": ["error msg"] }` or `{ "detail": "..." }`
- `401` `{ "detail": "Authentication credentials were not provided." }`
- `403` `{ "detail": "You do not have permission to perform this action." }`
- `404` `{ "detail": "Not found." }`

---

## Summary of endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/auth/register/` | no | Register |
| POST | `/auth/login/` | no | Login (JWT pair) |
| POST | `/auth/logout/` | yes | Blacklist refresh |
| POST | `/auth/refresh/` | no | Refresh access |
| GET | `/auth/me/` | yes | Current user |
| GET | `/branches/` | no | List branches |
| POST | `/branches/` | yes | Create user branch |
| GET | `/branches/{slug}/` | no | Branch detail |
| PATCH | `/branches/{slug}/` | yes | Update (owner) |
| DELETE | `/branches/{slug}/` | yes | Delete (owner) |
| POST | `/branches/{slug}/subscribe/` | yes | Subscribe |
| DELETE | `/branches/{slug}/subscribe/` | yes | Unsubscribe |
| GET | `/branches/{slug}/posts/` | no | Posts in branch |
| GET | `/posts/` | no | Global post list |
| POST | `/posts/` | yes | Create post |
| GET | `/posts/{id}/` | no | Post detail |
| PATCH | `/posts/{id}/` | yes | Update post |
| DELETE | `/posts/{id}/` | yes | Delete post |
| POST | `/posts/{id}/vote/` | yes | Vote on post |
| GET | `/posts/{id}/comments/` | no | Comments tree |
| POST | `/posts/{id}/comments/` | yes | Create comment |
| PATCH | `/comments/{id}/` | yes | Update comment |
| DELETE | `/comments/{id}/` | yes | Delete comment |
| POST | `/comments/{id}/vote/` | yes | Vote on comment |
| GET | `/users/{username}/` | no | User profile |
| GET | `/feed/` | yes | Personal feed |
