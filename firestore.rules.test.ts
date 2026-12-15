/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Spec)
 * Run against Firebase Emulator if available, or review alongside firestore.rules.
 */
export const dirtyDozenCases = [
  { id: 1, name: 'Unauthenticated Order Create', path: '/orders/ord_1', auth: null, expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Order Identity Spoofing', path: '/orders/ord_2', auth: 'userA', payloadUserId: 'userB', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow Field Injection (cardNumber)', path: '/orders/ord_3', auth: 'userA', extraField: 'cardNumber', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Path ID Poisoning', path: '/orders/bad$id', auth: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'PII Cross-User Read', path: '/users/userB', auth: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Unfiltered Order List Scraping', path: '/orders', auth: 'userA', queryFilter: null, expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Temporal Forgery on Order', path: '/orders/ord_4', auth: 'userA', clientTimestamp: '2020-01-01T00:00:00Z', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Terminal State Bypass (delivered)', path: '/orders/ord_delivered', auth: 'userA', updateStatus: 'confirmed', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Review Rating Out-of-Bounds', path: '/reviews/rev_1', auth: 'userA', rating: 10, expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Review Shadow PII Injection', path: '/reviews/rev_2', auth: 'userA', extraField: 'email', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Orphaned Support Message Write', path: '/supportChats/chat_B/messages/msg_1', auth: 'userA', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Unverified Email Admin Spoof', path: '/orders/ord_B', auth: { email: 'fatih.hilal5454@gmail.com', email_verified: false }, expected: 'PERMISSION_DENIED' },
];
