# Depp Society — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every `fanClubApplications`, `privateMedia`, `meetGreetBookings`, `orders`, `supportTickets`, and `users` document belongs to a single verified `ownerUid` (`request.auth.uid` with `email_verified == true`) and may only be read or listed by that owner or a verified administrator (`isAdmin()`).
2. **State Integrity**: Applicants and customers can only create records in their initial pending state (`status == 'pending_review'`, `status == 'pending_availability'`, `paymentStatus == 'awaiting_verification'`, `orderStatus == 'pending_payment'`, `status == 'open'`). Only administrators (`isAdmin()`) may approve, verify payments, sign `managementSignature`, or mutate `siteConfig`.
3. **Immutable Audit Fields**: `ownerUid`, `referenceCode`/`orderReference`/`ticketReference`, and `createdAt` cannot be modified after creation. All `createdAt`/`updatedAt` timestamps must equal `request.time`.
4. **No Shadow Fields or Oversized Payloads**: Every collection validates exact required and allowed keys (`hasAll` + `hasOnly`), string `.size()` limits, bounded arrays, and regex-guarded document IDs (`isValidId`).
5. **Private 2x2 Passport Photography**: Applicant photos are stored in `/fanClubApplications/{applicationId}/privateMedia/passport`, verified against parent application existence and ownership, and never exposed publicly.

## 2. The "Dirty Dozen" Payloads (Expected `PERMISSION_DENIED`)
1. Unauthenticated read of `/fanClubApplications/app_1`.
2. Authenticated non-owner reading another user's `/fanClubApplications/app_2/privateMedia/passport`.
3. Authenticated user creating `/fanClubApplications/app_3` with `status: 'approved'` (state shortcutting).
4. Authenticated user creating `/fanClubApplications/app_4` with `ownerUid: 'other_uid'` (identity spoofing).
5. Authenticated user creating `/orders/ord_1` with `paymentStatus: 'verified'` (bypassing QV manual verification).
6. Authenticated user adding an extra shadow field `isVipAdmin: true` on `/users/{uid}`.
7. Authenticated user updating `/orders/ord_1` to change `paymentStatus` or `totalAmount`.
8. Unverified email user (`email_verified: false`) attempting to create `/meetGreetBookings/mg_1`.
9. Non-admin user modifying `/siteConfig/global` to alter `hourlyRate` or `membershipInitialFee`.
10. Unbounded `list` query on `/orders` without filtering by `ownerUid == request.auth.uid`.
11. Injecting a 200-character invalid ID into `/supportTickets/{ticketId}`.
12. Mutating `createdAt` or `ownerUid` during a cancellation update on `/fanClubApplications/app_1`.
