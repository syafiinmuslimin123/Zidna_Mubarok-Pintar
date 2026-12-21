# Security Specification — Guru Pintar

## 1. Data Invariants
1. User profiles (`/users/{userId}`) contain PII (`email`); only the owning user (`request.auth.uid == userId`) or a verified admin (`isAdmin()`) may read them.
2. Users cannot self-assign `role: "admin"` during profile creation or escalate their `role` during updates.
3. The `/admins/{userId}` collection is strictly read-only from clients (managed solely via Firebase Console).
4. Subcollection documents (`perangkat`, `materi`, `bankSoal`) under `/users/{userId}` require `ownerId == request.auth.uid` on create, immutable `ownerId` and `createdAt` on update, and `resource.data.ownerId == request.auth.uid` on list (or `isAdmin()`).
5. All document IDs (`userId`, `docId`) must satisfy `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
6. Timestamps (`createdAt`, `updatedAt`) are enforced to match `request.time`.
7. Unknown/shadow fields are rejected via `keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `get` on `/users/u1`
2. Non-owner `get` on `/users/u2` (PII leak attempt)
3. Non-admin `list` on `/users` (bulk PII scrape attempt)
4. User `create` on `/users/u1` with `role: "admin"` (privilege escalation)
5. User `update` on `/users/u1` changing `role` from `"guru"` to `"admin"`
6. User `create` on `/users/u1` with shadow field `isVerified: true`
7. User `create` on `/admins/u1` (direct admin hijack)
8. User `create` on `/users/u1/perangkat/bad$id` (invalid path ID)
9. User `create` on `/users/u1/perangkat/p1` with `ownerId: "u2"` (identity spoofing)
10. User `update` on `/users/u1/perangkat/p1` modifying `createdAt` or `ownerId` (immortal field tampering)
11. User `create` on `/users/u1/materi/m1` with `slideCount: 999` or invalid `theme: "neon"`
12. Spoofed admin email with `email_verified: false` attempting `list` on `/users`
