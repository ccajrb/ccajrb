# Security Specification & Hardened Firestore Rules Verification

## 1. Data Invariants
1. **Default Deny**: No Firestore document is readable or writable unless explicitly permitted by a matching rule.
2. **Verified Identity Gate**: All authenticated writes and PII reads require `request.auth != null && request.auth.token.email_verified == true`.
3. **Bootstrap & Admin Isolation**: Initial admin authority is anchored to `ccajrbking@gmail.com` (`email_verified == true`) or an explicit document in `/admins/{request.auth.uid}`. Self-promotion to `admin` or `active: true` during self-signup is strictly blocked.
4. **PII Isolation**: `/users/{uid}` (email, phoneRaw, phoneDisplay) is readable only by the owner (`uid == request.auth.uid`) or an `admin`. Listing `/users` is strictly limited to `admin`.
5. **Recovery Ticket Privacy**: Any user may submit a new `pendiente` recovery ticket into `/recoveryRequests/{requestId}`, but reading, listing, updating, or deleting tickets is restricted strictly to `admin`.
6. **Temporal Integrity & Immutability**: All `createdAt` and `updatedAt` fields must equal `request.time`; `createdAt`, `uid`, and `createdByUid` are immutable after creation.
7. **Campus-Scoped Staff Access**: Only verified active staff (`role in ['admin', 'secretaria', 'asesor'] && active == true`) may read or mutate `/secondaryProspects/{prospectId}` within their assigned campus (`ambos` or matching `plantel`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Yield PERMISSION_DENIED)
1. **Self-Admin Registration**: Unprivileged user creates `/users/{uid}` with `role: "admin"`, `active: true`.
2. **Privilege Escalation Update**: Active `asesor` updates their own `/users/{uid}` setting `role: "admin"` or `active: true`.
3. **Shadow Ghost Field Injection**: User creates `/secondaryProspects/{id}` adding an unexpected field `isVerified: true`.
4. **Unverified Email Spoof**: User with `email: "ccajrbking@gmail.com"` and `email_verified: false` attempts admin read on `/users`.
5. **Cross-User PII Read**: Active `secretaria` calls `get` on another staff member's `/users/{otherUid}`.
6. **Public Recovery Scraping**: Unauthenticated or non-admin user calls `list` or `get` on `/recoveryRequests`.
7. **Pre-Resolved Recovery Ticket**: Unauthenticated caller creates `/recoveryRequests/{id}` with `status: "atendido"`.
8. **ID Poisoning**: User writes `/secondaryProspects/bad..id$with%20spaces` or >128 char document ID.
9. **Client Timestamp Forgery**: Active staff creates `/secondaryProspects/{id}` with a backdated `createdAt` instead of `request.time`.
10. **Immutable Owner Rewrite**: Active staff updates `/secondaryProspects/{id}` changing `createdByUid` to another user.
11. **Cross-Campus Unauthorized Read**: Staff assigned exclusively to `saltillo` queries or reads a `ramos-arizpe` prospect.
12. **Terminal State Bypass**: Non-admin user attempts to change status or bypass allowed action fields on `/recoveryRequests/{id}`.
