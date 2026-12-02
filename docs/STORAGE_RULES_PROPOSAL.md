# Storage Rules Proposal — Community Voice Notes

> **Status: PROPOSAL ONLY.** Do not edit or deploy from this task — apply
> yourself after review.

## Current rules (repo, storage.rules — verified present)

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
with `isAllowedAudio()` = size ≤ 10 MB and `contentType.matches('audio/.*')`.

## Verdict for the reported voice-note bug

The rules **already allow** signed-in users to upload audio under their own
`communityMedia/{uid}/voice/` path, and the client picks `audio/webm;codecs=opus`
→ `audio/webm` → `audio/mp4` via `MediaRecorder.isTypeSupported`
(`src/services/voiceService.ts:223-241`), which passes `audio/.*`. So a rules
block is **unlikely** to be the reported "Send greyed" cause. The confirmed
root cause was a client state race (fixed in code): `voice` was set to
`"ready"` before `recorder.stop()` resolved, so the sheet showed "Audio ready"
while `recordedVoice` was still null and the send handler silently
early-returned.

**If uploads still fail on your device after this fix**, the console error
from `uploadCommunityMedia` will name the exact denial. Two hardened-rule
options below are worth applying regardless.

## Proposed hardened rules (replace the communityMedia block)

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
    // fileName must look like the client-generated id (letters/digits + safe ext)
    && fileName.matches('media_[A-Za-z0-9_-]{6,32}\\.(webm|mp4|m4a|ogg|wav|jpg|jpeg|png|webp)');
}
```

What this adds over the current rules:
1. **Content-type + size enforced per-write** (previously size/type only for
   audio; images had no explicit size cap).
2. **File-name shape validation** — blocks arbitrary path junk inside a user's
   own folder.
3. **Explicit audio extensions** matching what `MediaRecorder` produces across
   Chrome Android (`webm`), iOS Safari (`mp4`/`m4a`), Firefox (`ogg`).

## Deployment checklist (you)

1. Review the block above; merge into `storage.rules` in place of the current
   `communityMedia` match.
2. `firebase deploy --only storage` (or paste into Console → Storage → Rules →
   Publish).
3. Verify: signed-in user can upload a ≤10 MB `audio/webm` to
   `communityMedia/{ownUid}/voice/…`; cannot write to another uid's path;
   cannot write `text/plain` or a 20 MB file.

## Also fixed in code (same bug, client side)

- `handleStopVoice` now sets `voice: "ready"` **only after** `stop()` resolves
  with a non-empty blob; empty/rejected recordings drop to idle with a message.
- Send flow: explicit `uploading` (spinner + status), `error` (danger send
  button doubles as Retry) and a visible 60s per-recipient cooldown countdown
  shared by text and voice (never a silent disable).
