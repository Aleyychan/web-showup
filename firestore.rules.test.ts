/**
 * Phase 0 Security Test Specification for Firestore Rules
 * Verifies the "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  collection: string;
  docId: string;
  operation: 'create' | 'update' | 'delete' | 'get';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Write to Characters_DB',
    collection: 'Characters_DB',
    docId: 'char_unauth_1',
    operation: 'create',
    auth: null,
    payload: { id: 'char_unauth_1', category_id: 'cat-dark-romance', name: 'Evil', image_url: '/a.png', slogan: 'x', tag: 'y', authorUid: 'anon' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-Admin Verified User Write',
    collection: 'Characters_DB',
    docId: 'char_user_1',
    operation: 'create',
    auth: { uid: 'user_random', email: 'attacker@gmail.com', email_verified: true },
    payload: { id: 'char_user_1', category_id: 'cat-dark-romance', name: 'Evil', image_url: '/a.png', slogan: 'x', tag: 'y', authorUid: 'user_random' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email Spoofing (email_verified=false)',
    collection: 'Characters_DB',
    docId: 'char_spoof_1',
    operation: 'create',
    auth: { uid: 'spoof_uid', email: 'lnmthuong0110@gmail.com', email_verified: false },
    payload: { id: 'char_spoof_1', category_id: 'cat-dark-romance', name: 'Spoof', image_url: '/a.png', slogan: 'x', tag: 'y', authorUid: 'spoof_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Self-Assigned Admin Privilege',
    collection: 'admins',
    docId: 'user_random',
    operation: 'create',
    auth: { uid: 'user_random', email: 'attacker@gmail.com', email_verified: true },
    payload: { uid: 'user_random', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection',
    collection: 'Characters_DB',
    docId: 'char_shadow_1',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'lnmthuong0110@gmail.com', email_verified: true },
    payload: { id: 'char_shadow_1', category_id: 'cat-dark-romance', name: 'Ok', image_url: '/a.png', slogan: 'x', tag: 'y', authorUid: 'admin_1', isFeatured: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning (invalid characters / length)',
    collection: 'Characters_DB',
    docId: 'bad id!@#$%'.repeat(20),
    operation: 'create',
    auth: { uid: 'admin_1', email: 'lnmthuong0110@gmail.com', email_verified: true },
    payload: { id: 'bad', category_id: 'cat-dark-romance', name: 'Ok', image_url: '/a.png', slogan: 'x', tag: 'y', authorUid: 'admin_1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Oversized String Exhaustion',
    collection: 'Characters_DB',
    docId: 'char_big_1',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'lnmthuong0110@gmail.com', email_verified: true },
    payload: { id: 'char_big_1', category_id: 'cat-dark-romance', name: 'A'.repeat(200), image_url: '/a.png', slogan: 'x', tag: 'y', authorUid: 'admin_1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Forged Client Timestamp',
    collection: 'Characters_DB',
    docId: 'char_time_1',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'lnmthuong0110@gmail.com', email_verified: true },
    payload: { id: 'char_time_1', category_id: 'cat-dark-romance', name: 'Ok', image_url: '/a.png', slogan: 'x', tag: 'y', authorUid: 'admin_1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Author Identity Spoofing',
    collection: 'Characters_DB',
    docId: 'char_author_1',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'lnmthuong0110@gmail.com', email_verified: true },
    payload: { id: 'char_author_1', category_id: 'cat-dark-romance', name: 'Ok', image_url: '/a.png', slogan: 'x', tag: 'y', authorUid: 'someone_else' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Orphaned Sub-Record in Stories_DB',
    collection: 'Stories_DB',
    docId: 'story_orphan',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'lnmthuong0110@gmail.com', email_verified: true },
    payload: { id: 'story_orphan', character_id: 'char_does_not_exist', story_content: 'Orphan story', authorUid: 'admin_1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unbounded Array Poisoning in NPCs_DB',
    collection: 'NPCs_DB',
    docId: 'npc_poison',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'lnmthuong0110@gmail.com', email_verified: true },
    payload: { id: 'npc_poison', character_id: 'char_1', npc_list_data: Array(50).fill('bad'), authorUid: 'admin_1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable Field Tampering on Update',
    collection: 'Stories_DB',
    docId: 'story_1',
    operation: 'update',
    auth: { uid: 'admin_1', email: 'lnmthuong0110@gmail.com', email_verified: true },
    payload: { character_id: 'char_hijacked' },
    expected: 'PERMISSION_DENIED',
  },
];
