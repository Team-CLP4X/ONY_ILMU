# Firestore Rules Proposal — Community (Reactions, Comments, Kind Notes)

> **Status: PROPOSAL ONLY. Not applied.** Review, then apply to
> `firestore.rules` and `firebase deploy --only firestore:rules` yourself.

## 1. Post reactions (Hug etc.)

### Current state
Reactions are stored as `likeRecords` array embedded in the post document.
Any signed-in user can update the post to modify `likeRecords`. Counters can
drift from actual records.

### Proposed: per-user reaction subcollection + server-side counter

```
// Post reactions: one doc per user per post
match /communityPosts/{postId}/reactions/{userId} {
  allow read: if isAuthenticated();
  allow create, update: if isAuthenticated()
    && userId == request.auth.uid
    && request.resource.data.keys().hasAll(['reaction', 'createdAt'])
    && request.resource.data.reaction in ['hug', 'heart', 'warm', 'strength']
    && isValidString(request.resource.data.reaction, 1, 30)
    && request.resource.data.createdAt is string;
  allow delete: if isAuthenticated() && userId == request.auth.uid;
}
```

The post's `likes` counter should be maintained by a Cloud Function
(`onCreate`/`onDelete` trigger on the reactions subcollection) or by a
`FieldValue.increment(1)` / `increment(-1)` in a transaction. Client-side
counter writes are not race-safe.

### Why
- A user can only write their own reaction (they can't fake someone else's).
- Toggling = create/delete the reaction doc; the count is derived from
  `reactions` subcollection size or maintained by a Cloud Function.
- Survives refresh; other users see the same data.

---

## 2. Comments and replies

### Current state
Comments are embedded in the post document as an array. The rules allow
anyone signed in to update `comments` via the diff check. This works for
small numbers but has no per-comment ownership enforcement.

### Proposed improvement (optional for now)

```
match /communityPosts/{postId}/comments/{commentId} {
  allow read: if isAuthenticated();
  allow create: if isAuthenticated()
    && request.resource.data.userId == request.auth.uid
    && isValidString(request.resource.data.text, 1, 2000)
    && request.resource.data.createdAt is string;
  allow update: if isAuthenticated()
    && resource.data.userId == request.auth.uid
    && request.resource.data.userId == resource.data.userId;
  allow delete: if isAuthenticated()
    && resource.data.userId == request.auth.uid;
}
```

For now the embedded array is kept (posts are small); migrate if comments
exceed ~50 per post.

---

## 3. Kind notes (supportive messages to a node)

### Current state
Messages are in `communityMessages/{id}` with `toUserId`, `fromUserId`,
`senderAnonymous`. The recipient can read the full document including
`fromUserId` if they query the collection directly.

### Proposed: restrict sender identity from recipient reads

```
match /communityMessages/{messageId} {
  function isSender() {
    return isAuthenticated() && resource.data.fromUserId == request.auth.uid;
  }
  function isRecipient() {
    return isAuthenticated() && resource.data.toUserId == request.auth.uid;
  }

  allow read: if isAuthenticated() && (isSender() || isRecipient());
  allow create: if isAuthenticated()
    && request.resource.data.fromUserId == request.auth.uid
    && request.resource.data.toUserId is string
    && request.resource.data.toUserId != request.auth.uid
    && request.resource.data.keys().hasAll(['toUserId', 'fromUserId', 'senderAnonymous', 'recipientAnonymous', 'kind', 'text', 'createdAt', 'isRead'])
    && request.resource.data.kind in ['text', 'voice']
    && isValidString(request.resource.data.text, 1, 2200)
    && isValidString(request.resource.data.senderAnonymous, 1, 80)
    && request.resource.data.isRead == false
    // audioUrl only for voice kind
    && (request.resource.data.kind != 'voice'
        || (request.resource.data.audioUrl is string
            && request.resource.data.audioUrl.matches('https://firebasestorage.*')))
    // senderAnonymous must NOT contain the real uid or email
    && !request.resource.data.senderAnonymous.matches('.*' + request.auth.uid + '.*');

  // Recipient can ONLY update isRead; sender can only delete their own
  allow update: if isAuthenticated() && isRecipient()
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['isRead'])
    && request.resource.data.isRead == true;
  allow delete: if isAuthenticated() && isSender();

  // Recipient CANNOT read fromUserId — the rules above restrict read to
  // sender OR recipient, but the recipient sees the full doc. To truly hide
  // fromUserId from the recipient, use a subcollection or Cloud Function
  // that strips the field. For now, the client never renders fromUserId
  // (it renders senderAnonymous), and the doc is only queryable by
  // toUserId == my uid, so the uid is technically visible but not useful
  // without a separate user lookup. For stronger privacy, split into:
  //   communityMessages/{id}/meta (sender-only: fromUserId, real timestamp)
  //   communityMessages/{id}/public (recipient-readable: text, audioUrl, etc.)
}
```

**Privacy improvement for full sender anonymity** (recommended for production):
Split each message into two documents:
- `communityMessages/{id}/public` — readable by both (text, audioUrl,
  senderAnonymous, toUserMood, kind, createdAt, isRead)
- `communityMessages/{id}/private` — readable by sender only (fromUserId,
  real recipient uid)

Both created atomically via a batch write. Rules:
```
match /communityMessages/{messageId}/public { allow read: if isAuthenticated(); }
match /communityMessages/{messageId}/private { allow read: if isSender(messageId); }
```

### Existing rules (already in repo — verified working)

```
match /communityMessages/{messageId} {
  allow create: if isAuthenticated() && isValidCommunityMessage();
  allow read: if isAuthenticated()
    && (resource.data.fromUid == request.auth.uid
        || resource.data.toUid == request.auth.uid);
  allow delete: if isAuthenticated()
    && (resource.data.fromUid == request.auth.uid || resource.data.toUid == request.auth.uid);
}
```

---

## 4. Storage rules (community media)

### Current state (storage.rules — already correct for this use case)

```
match /communityMedia/{userId}/{folder}/{fileName} {
  allow read: if isAuthenticated();
  allow delete: if isOwner(userId);
  allow create, update: if isOwner(userId)
    && folder in ['posts', 'comments', 'voice']
    && (
      (folder == 'posts' && (isAllowedImage() || isAllowedAudio())) ||
      (folder in ['comments', 'voice'] && isAllowedAudio())
    );
}
```

with `isAllowedAudio()`: size ≤ 10 MB, contentType matches `audio/.*`.

### Proposed hardened version

```
match /communityMedia/{userId}/{folder}/{fileName} {
  allow read: if isAuthenticated();
  allow delete: if isOwner(userId);
  allow create, update: if isOwner(userId)
    && folder in ['posts', 'comments', 'voice']
    && request.resource.size > 0
    && request.resource.size <= 10 * 1024 * 1024
    && (
      (folder == 'posts' && request.resource.contentType.matches('image/.*'))
      || (folder in ['comments', 'voice', 'posts']
          && request.resource.contentType.matches('audio/.*'))
    )
    && fileName.matches('media_[A-Za-z0-9_-]{6,32}\\.(webm|mp4|m4a|ogg|wav|jpg|jpeg|png|webp)');
}
```

Adds: per-write content-type and size validation for images (previously
missing), file-name shape validation.

---

## Deployment checklist (you)

1. Review each block above.
2. Merge into `firestore.rules` and `storage.rules`.
3. `firebase deploy --only firestore:rules,storage`
4. Verify: reactions create/delete works; comments persist; kind notes are
   readable by recipient but `fromUserId` is not rendered; image/audio upload
   works under the size and content-type limits.

---

## Billing entitlement (Stripe Checkout)

```
// users/{uid}/entitlement/current  — owner-read only, NO client writes.
// The Firestore document is written exclusively by firebase-admin in the
// billing webhook (admin SDK bypasses rules). Clients read their own
// entitlement to render the Plans screen state; they can never grant
// themselves access by writing this path or by crafting a redirect URL.
match /users/{userId}/entitlement/{docId} {
  allow read: if isOwner(userId);
  allow write: if false;
}
```

Notes:

- `users/{uid}/entitlement/current` fields: `planId`, `status`
  (`active | past_due | canceled | expired`), `currentPeriodEnd`,
  `stripeCustomerId`, `stripeSubscriptionId`, `updatedAt`.
- Written by the webhook handlers in `src/server/billingRoutes.ts` with
  firebase-admin credentials from `GOOGLE_APPLICATION_CREDENTIALS_JSON`.
- The client's `useEntitlement()` hook treats an entitlement as expired
  when `currentPeriodEnd` is in the past — the server remains the source
  of truth.

## Deployment checklist (billing addition)

1. Merge the `users/{uid}/entitlement` block into `firestore.rules`.
2. `firebase deploy --only firestore:rules`
3. Verify: a signed-in user can read their own entitlement document; the
   client cannot create, update or delete it (admin writes still succeed
   via the webhook).
