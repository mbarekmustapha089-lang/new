# Security Specification & Payload-First TDD

## Data Invariants
1. **User Profiles (`/users/{userId}`)**: Contains PII (`email`, `phone`, `street`). Only the owner (`request.auth.uid == userId`) or a verified admin may read or write. Users cannot assign admin privileges or alter `uid` or `createdAt`.
2. **Orders (`/orders/{orderId}`)**: Every order belongs to an authenticated user (`userId == request.auth.uid`). Shipping fees and totals are bounded (`subtotal > 0`, `total >= 0`), raw card numbers/CVCs are strictly forbidden (no shadow fields allowed), and once an order reaches `status == 'delivered'`, non-admins cannot mutate its state.
3. **Reviews (`/reviews/{reviewId}`)**: Publicly readable without exposing PII (`email` forbidden). Only verified authenticated users may create reviews with `userId == request.auth.uid` and `rating` between 1 and 5.
4. **Notifications (`/notifications/{notificationId}`)**: Owned by `userId`. Only owner can read/list their own notifications and mark `read` as `true`.
5. **Support Chats (`/supportChats/{chatId}/messages/{messageId}`)**: Master Gate enforces that the parent `supportChats/{chatId}` document exists and is owned by `request.auth.uid` (or admin).

## Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Order Creation**: Anonymous/null auth attempts `create` on `/orders/ord-1`.
2. **Identity Spoofing on Order**: Authenticated user A creates `/orders/ord-2` with `userId: "user-B"`.
3. **Shadow Field Injection on Order**: Authenticated user includes `"cardNumber": "4111..."` or `"isAdmin": true` in `/orders/ord-3`.
4. **Path ID Poisoning**: Creating `/orders/invalid$id!with#chars` or 200-char ID.
5. **PII Cross-User Read**: User A attempts `get` on `/users/user-B`.
6. **Query Scraping on Orders**: User A executes unfiltered `list` on `/orders` without `where('userId', '==', uidA)`.
7. **Temporal Forgery**: User A creates order with backdated `createdAt` instead of `request.time`.
8. **Terminal State Bypass**: User A attempts to update `/orders/ord-delivered` after `status == 'delivered'`.
9. **Rating Out-of-Bounds**: User A submits review with `rating: 99` or `rating: 0`.
10. **PII Leak in Review**: User A injects `"email": "victim@example.com"` into `/reviews/rev-1`.
11. **Orphaned Chat Message**: User A writes to `/supportChats/chat-of-B/messages/msg-1` where parent belongs to User B.
12. **Unverified Email Spoof**: User with `email_verified: false` claims admin email `fatih.hilal5454@gmail.com` to read another user's order.
