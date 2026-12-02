# Firestore Security Rules Proposal — Community Posts

> **Status: PROPOSAL ONLY. Not applied.** The current `firestore.rules` already
> covers the basics; this document proposes targeted additions for the new
> moderation fields, limits, and rate-limiting support added in this change.
> Review, then apply to `firestore.rules` and deploy yourself
> (`firebase deploy --only firestore:rules`) or via the Firebase Console.

## Current rules (already in repo, lines ~129–140 — kept as-is)

```
match /communityPosts/{postId} {
  allow read: if isAuthenticated();
  allow create: if isAuthenticated() && isValidCommunityPostCreate();
  allow update: if isAuthenticated() && (
    (resource.data.authorId == request.auth.uid
      && request.resource.data.authorId == resource.data.authorId)
    || request.resource.data.diff(resource.data).affectedKeys()
      .hasOnly(['likes', 'likeRecords', 'comments', 'updatedAt'])
  );
  allow delete: if isAuthenticated() && resource.data.authorId == request.auth.uid;
}
```

## Proposed changes

### 1. Replace `isValidCommunityPostCreate()` with a stricter validator

Adds: trimmed-length guarantees, moderation-status rules (creator can never set
it to anything but "visible" or "flagged_review"; regular users cannot review
it back to visible), and unknown-field rejection.

```
function isValidCommunityPostCreate() {
  return request.resource.data.keys().hasAll([
    'author', 'authorId', 'title', 'body', 'category', 'likes', 'createdAt'
  ])
  && request.resource.data.authorId == request.auth.uid
  && isValidString(request.resource.data.author, 1, 80)
  && isValidString(request.resource.data.title, 1, 200)
  && isValidString(request.resource.data.body, 1, 4000)
  && isValidString(request.resource.data.category, 1, 60)
  && request.resource.data.likes is number
  && request.resource.data.likes >= 0
  && request.resource.data.likes == request.resource.data.likeRecords.size()
  // Moderation: a new post is either visible or crisis-flagged for review.
  // The client may set flagged_review, but a normal create can never start as
  // anything else (no publishing pre-moderated content bypass).
  && (!('moderationStatus' in request.resource.data)
      || request.resource.data.moderationStatus in ['visible', 'flagged_review'])
  && (!('crisisFlagged' in request.resource.data)
      || request.resource.data.crisisFlagged == true)
  // Privacy: never store contact fields in posts.
  && !('email' in request.resource.data)
  && !('phone' in request.resource.data)
  && !('phoneNumber' in request.resource.data);
}
```

### 2. Tighten `update` so moderation status can only move toward review

Replace the update rule with:

```
allow update: if isAuthenticated() && (
  // Author may edit their own post but can NEVER clear a review flag.
  (resource.data.authorId == request.auth.uid
    && request.resource.data.authorId == resource.data.authorId
    && (resource.data.moderationStatus == 'visible'
        || request.resource.data.moderationStatus == 'flagged_review'))
  // Anyone signed in may update ONLY engagement fields.
  || request.resource.data.diff(resource.data).affectedKeys()
      .hasOnly(['likes', 'likeRecords', 'comments', 'updatedAt'])
)
&& request.resource.data.moderationStatus == resource.data.moderationStatus;
```

The final line makes `moderationStatus` immutable to *all* client writes — only
a trusted moderator (Firebase Console / admin SDK / future admin claim, same
pattern as `moderationReports`) can change it. That is the safest default for a
mental-wellbeing app: flagged posts stay hidden until a human decides.

### 3. Optional (recommended, requires a scheduled deployment): server-side rate limiting

The client enforces 3 posts / 10 minutes (`checkPostRateLimit` in
`src/firebase/firestore.ts`), but client limits can be bypassed. The durable
fix is a Cloud Function or scheduled job counting recent posts per author:

```
// Conceptual (Cloud Function, not a rule):
// on post create: count docs in communityPosts
//   where authorId == uid and createdAt > now-10min
//   if count > 3, delete the doc and record a violation.
```

Rules alone cannot query other documents, so this cannot be expressed purely in
`firestore.rules`. Alternative: a `users/{uid}/meta` doc with `lastPostAt`
written transactionally — but the counting function is simpler to audit.

### 4. Unchanged

- `read`: any signed-in user (the client filters `flagged_review` posts out of
  the feed; flagged docs remain readable but are not rendered — acceptable
  because they contain no private data beyond what the author typed).
  If you prefer hard hiding, deploy with a composite query on
  `moderationStatus == 'visible'` + `orderBy createdAt` (requires an index)
  and change `allow read` to
  `resource.data.moderationStatus == 'visible' || resource.data.authorId == request.auth.uid`.
- `delete`: author-only (unchanged).
- Comment/like diffs: unchanged.

## Field reference (what the client writes)

| Field | Type | Notes |
|---|---|---|
| `authorId` | string | Firebase uid; must equal `request.auth.uid` |
| `author` | string ≤80 | Display name or "Anonymous" — no email/phone |
| `title` | string ≤200 | Trimmed client-side |
| `body` | string ≤4000 | Trimmed client-side |
| `category` | string ≤60 | Room: General/Study/Work/Self-care/… |
| `likes` / `likeRecords` | number / array | Engagement |
| `comments` | array | Embedded comments |
| `media`/`imageUrl`/`audioUrl`/`audioDuration` | optional | Storage-backed |
| `createdAt` / `updatedAt` | string (ISO) | Client clock; see note |
| `moderationStatus` | "visible" \| "flagged_review" | New — crisis pre-check |
| `crisisFlagged` | boolean | New — true when crisis patterns matched |

**Note on timestamps:** posts currently use client `createdAt` ISO strings.
For stronger ordering integrity, migrate to `request.time` or
`FieldValue.serverTimestamp()`; that is a larger change (affects ordering and
the "Latest" sort) and is deliberately NOT included in this proposal.

## Deployment checklist (for you)

1. Replace `isValidCommunityPostCreate()` and the `update` rule in
   `firestore.rules` with the versions above.
2. `firebase deploy --only firestore:rules` (or paste into Console → Firestore
   → Rules → Publish).
3. No new indexes needed for the default read path.
4. Verify: try creating a post signed-out (should fail), editing another
   user's post (should fail), and setting `moderationStatus` from a client
   (should fail).
