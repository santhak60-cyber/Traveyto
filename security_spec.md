# Traveyto Firestore Security Specification

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified collection and operation is denied by `match /{document=**} { allow read, write: if false; }`.
2. **Public Submission, Zero Public Read (PII Isolation)**: Travelers may submit new `bookings`, `enquiries`, and `newsletter` records without signing in, but NO unauthenticated or non-admin user may `get`, `list`, `update`, or `delete` any document in those collections (emails, phone numbers, and travel plans are strictly private to verified admins).
3. **Strict Initial State**: Every newly created `booking` or `enquiry` MUST start with `status == 'new'` and `createdAt == request.time`.
4. **No Shadow Fields**: Create payloads must satisfy both `keys().hasAll(...)` and `keys().hasOnly(...)` matching `firebase-blueprint.json` verbatim.
5. **Immutable Audit Fields**: On admin updates to `bookings` or `enquiries`, only `['status', 'updatedAt']` may change, `updatedAt` must equal `request.time`, and `createdAt` remains untouched.
6. **Verified Admin Identity**: Admin access requires `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped owner email (`santhak60@gmail.com`) or an existing `/admins/{uid}` document. Clients cannot write to `/admins/{uid}`.
7. **Path & Value Bounds**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), every string enforces `.size()` limits, every array enforces `.size() <= 10` plus element type check on index `0` when non-empty, and `whatsappUrl` must begin with `https://wa.me/`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field on Booking Create**: Valid booking payload plus `"isAdmin": true` -> `PERMISSION_DENIED`.
2. **Status Shortcutting on Booking Create**: Valid booking payload with `"status": "confirmed"` instead of `"new"` -> `PERMISSION_DENIED`.
3. **Spoofed CreatedAt Timestamp**: Booking create with client-supplied ISO/past timestamp instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
4. **Invalid WhatsApp Redirect URL**: Booking create with `"whatsappUrl": "https://evil.example/phish"` -> `PERMISSION_DENIED`.
5. **Oversized Notes Payload**: Booking create with `notes` string of `1001+` characters -> `PERMISSION_DENIED`.
6. **Unbounded Add-Ons Array**: Booking create with `addons` list containing `11` items -> `PERMISSION_DENIED`.
7. **Type-Poisoned Array Element**: Booking create with `preferences: [12345]` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Booking create targeting doc ID containing spaces or > 128 chars -> `PERMISSION_DENIED`.
9. **Unverified Admin Email Spoof**: Read `/bookings` with `email: "santhak60@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
10. **Non-Admin PII Scraping**: Signed-in non-admin user running `getDocs(collection(db, 'bookings'))` or `newsletter` -> `PERMISSION_DENIED`.
11. **Admin Privilege Escalation**: Signed-in user attempting `setDoc(doc(db, 'admins', uid), { role: 'admin' })` -> `PERMISSION_DENIED`.
12. **Mutation of Core Booking Fields on Update**: Admin update modifying `estimatedTotal` or `email` instead of only `['status', 'updatedAt']` -> `PERMISSION_DENIED`.

## 3. Verification Note
All 12 payloads are covered in `DRAFT_firestore.rules` -> `firestore.rules`, validated with `@firebase/eslint-plugin-security-rules`, and enforced by `firestore.rules.test.ts`.
