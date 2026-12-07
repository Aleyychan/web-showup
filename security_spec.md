# Security Specification — BELONG TO HER _ LSD PARADISE

## 1. Data Invariants
1. **Public Read-Only Catalog**: `Categories_DB`, `Characters_DB`, `Stories_DB`, `Infos_DB`, `NPCs_DB`, and `Links_DB` contain non-PII fictional character catalog data and are publicly readable without login.
2. **Admin-Only Mutations**: Only verified administrators (`request.auth.token.email_verified == true` and authorized admin email or `/admins/{uid}` record) can create, update, or delete any document.
3. **No PII Exposure**: `/admins/{adminId}` is readable only by the admin themselves or another verified admin; never publicly readable.
4. **Relational Atomicity**: `Stories_DB`, `Infos_DB`, `NPCs_DB`, and `Links_DB` documents cannot be created unless their parent `Characters_DB/{character_id}` exists (or is created in the same atomic batch via `existsAfter`).
5. **Identity Integrity**: Every created `Character`, `Story`, `Info`, `NPCList`, and `Link` must bind `authorUid == request.auth.uid`, and `authorUid` + `createdAt` + `id` + `character_id` are immutable on update.
6. **Temporal Integrity**: `Characters_DB.createdAt` must strictly equal `request.time` on create.
7. **Strict Keys & Volumetric Bounds**: No extra shadow fields allowed (`hasAll` + `hasOnly`); every string and list has explicit `.size()` boundaries matching `firebase-blueprint.json`; every document ID matches `^[a-zA-Z0-9_\-]+$` with max 128 chars.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous client attempts to create a `Characters_DB` document.
2. **Non-Admin Signed-In Write**: Random verified Google user attempts to create or delete a `Characters_DB` document.
3. **Email Spoofing (Unverified Admin Email)**: Token claims admin email with `email_verified: false`.
4. **Self-Assigned Admin Privilege**: Non-admin user attempts to create `/admins/{theirUid}`.
5. **Shadow Field Injection**: Admin attempts to create `Characters_DB` with extra ghost field `isFeatured: true`.
6. **ID Poisoning**: Admin attempts to create `Characters_DB` with a 200-char ID or invalid characters (`../hack`).
7. **Oversized String Exhaustion**: Admin attempts to create `Characters_DB` with `name` > 160 chars or `slogan` > 600 chars.
8. **Forged Timestamp**: Admin attempts to create `Characters_DB` with client-supplied past `createdAt` instead of `request.time`.
9. **Identity Spoofing**: Admin attempts to create `Characters_DB` with `authorUid` set to another UID.
10. **Orphaned Sub-Record**: Admin attempts to create `Stories_DB` pointing to a non-existent `character_id`.
11. **Unbounded Array Poisoning**: Admin attempts to create `NPCs_DB` with > 30 items or invalid element type in `npc_list_data`.
12. **Immutable Field Tampering**: Admin attempts to update `Characters_DB.createdAt` or `Stories_DB.character_id`.
