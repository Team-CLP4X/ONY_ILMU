# Community Field Types — assumed types per document

> Compare these with your real documents in the Firebase Console
> (Firestore → collection → document → fields). Every field is normalized at
> the snapshot boundary now, so a mismatch degrades gracefully instead of
> crashing — but correct types are still better (they keep real data visible).

## `globeUsers/{uid}` (node)

| Field | Assumed type | If wrong → |
|---|---|---|
| `id` | number > 0 | fallback: deterministic number from uid |
| `ownerUid` | string | fallback: doc id |
| `moodGlow` | "bright" \| "soft" \| "dim" \| "neutral" | invalid → "neutral" (**was: node silently dropped from the map — fixed**) |
| `moodKey` | string (calm/great/good/okay/low/difficult) | missing/non-string → undefined → "okay" orb |
| `moodLabel` | string ≤60 | number → String(); missing → "none" |
| `discoverable` | boolean | non-bool → false (node hidden) |
| `acceptsMessages` | boolean | missing → true |
| `minLevel` | number ≥ 0 | → 0 |
| `lon` | number −180..180 | string coerced; invalid → 101.6869 (KL) |
| `lat` | number −85..85 | string coerced; invalid → 3.139 (KL) |
| `regionName` | string ≤120 | object/missing → undefined |
| `updatedAt` | ISO string / Timestamp / epoch | any → ISO string |

**Check in Console:** `moodGlow` is a string on every visible node; `lon`/`lat`
are numbers (not strings); no `recordType` field on user nodes.

## `communityMessages/{id}`

| Field | Assumed type | If wrong → |
|---|---|---|
| `toUserId`, `fromUserId` | string | empty → message unreachable |
| `senderAnonymous` | string ≤80 | → "Anonymous Member" |
| `recipientAnonymous` | string ≤80 | → "Anonymous Member" |
| `kind` | "text" \| "voice" | anything else → "text" |
| `text` | string ≤2200 | number/object → String/capped |
| `audioUrl` | https URL | non-http → dropped (security) |
| `audioDuration` | number ≥ 0 | → 0 |
| `createdAt` | ISO/Timestamp/epoch | → now |
| `isRead` | boolean | "true" coerced |
| `toUserMood` | string | non-string → undefined |

## `communityPosts/{id}`

| Field | Assumed type | If wrong → |
|---|---|---|
| `author` | string ≤80 | → "Anonymous" |
| `authorId` | string | — |
| `title` | string ≤200 | huge capped |
| `body` | string ≤4000 | huge capped |
| `category` | string ≤60 | → "General" |
| `likes` | number ≥ 0 | → 0 |
| `likeRecords` | array of {userId, userName, reaction?, createdAt} | garbage → [] |
| `comments` | array (broken items dropped) | → [] |
| `media` | "image" \| "voice" | → undefined |
| `imageUrl`/`audioUrl` | https URL | non-http → dropped |
| `createdAt` | ISO/Timestamp/epoch | → now |
| `moderationStatus` | "visible" \| "flagged_review" | → "visible" |
| `crisisFlagged` | boolean | — |

### Comment / reply objects (embedded arrays)

`id` required (dropped without one); `text` ≤2000; `replies` filtered the same
way; `likes` = `likeRecords.length`.
