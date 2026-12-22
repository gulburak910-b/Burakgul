# Security Specification — Sahife

## Data Invariants
1. Every document under `/users/{userId}` and its subcollections is strictly private to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. Zero PII (email, phone, address) is stored in Firestore. Display name and avatar come solely from Firebase Auth client state.
3. Every `ownerId` field must equal `request.auth.uid` on create and remain immutable on update.
4. Every `createdAt` timestamp must equal `request.time` on create and remain immutable on update. Every `updatedAt` and `lastReadAt` timestamp must equal `request.time` on write.
5. Every `customBooks/{bookId}/chapters/{chapterId}` document requires its parent `customBooks/{bookId}` document to exist (`existsAfter` on create to support atomic batch creation, `exists` on get/update/delete).
6. All document IDs (`userId`, `bookId`, `chapterId`, `bookmarkId`, `noteId`, `dateKey`) must match strict regex and length limits (`<= 128` chars, `^[a-zA-Z0-9_\-]+$`, and `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` for `dateKey`).
7. All strings enforce `.size()` bounds, all numeric metrics enforce min/max bounds, and all enum fields enforce exact allowlists.
8. Every `allow list` rule enforces `isOwner(userId) && resource.data.ownerId == request.auth.uid`.
9. Every `allow update` begins with `isValid[Entity](incoming())` and uses named action branches with `incoming().diff(existing()).affectedKeys().hasOnly([...])`.

## Dirty Dozen Adversarial Payloads
1. **Identity Spoofing (Create LibraryEntry)**: `{ ownerId: "victimUid", bookId: "bogaz-kis", status: "reading", ... }` -> PERMISSION_DENIED
2. **Unverified Email Write**: Auth token with `email_verified: false` creating `/users/{uid}/notes/n1` -> PERMISSION_DENIED
3. **Shadow Field Injection (Preferences)**: Valid UserPreferences plus `isAdmin: true` -> PERMISSION_DENIED
4. **Cross-User Read (Notes)**: User B calling `get` or `list` on `/users/userA/notes` -> PERMISSION_DENIED
5. **Poisoned Document ID**: Creating `/users/{uid}/bookmarks/` with a 500-char ID or invalid chars -> PERMISSION_DENIED
6. **Immutable Owner Tampering**: Updating `LibraryEntry` with `ownerId` changed to another UID -> PERMISSION_DENIED
7. **Timestamp Forgery**: Creating `ReadingNote` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> PERMISSION_DENIED
8. **Orphan Chapter Creation**: Creating `/users/{uid}/customBooks/missingBook/chapters/c1` without parent doc -> PERMISSION_DENIED
9. **Value Poisoning on Update**: Updating `UserPreferences.dailyGoalMinutes` to `999999` or `"ten"` -> PERMISSION_DENIED
10. **Oversized Quote Injection**: Creating `ReadingNote` with `quote` length > 1500 characters -> PERMISSION_DENIED
11. **Malformed DateKey**: Writing `/users/{uid}/readingLogs/not-a-date` with `dateKey: "not-a-date"` -> PERMISSION_DENIED
12. **Blanket List Scraping**: Listing `/users/{uid}/library` as another authenticated user -> PERMISSION_DENIED
