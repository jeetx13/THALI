# Security Specification — THALI Shared Ratings

## 1. Data Invariants
1. **Anonymous Identity Ownership**: Every write requires `request.auth != null` (Anonymous Authentication enabled in Firebase Console). Document ID must strictly equal `{request.auth.uid}_{dateIso}_{mealId}`.
2. **Exact Field Allowlist**: Every document at `/ratings/{ratingId}` contains **only** these 5 fields: `floorId`, `mealId`, `dateIso`, `score`, `updatedAt`. No free-text `note` or shadow fields are permitted.
3. **Domain & Range Integrity**:
   - `floorId` in `['floor-0', 'floor-1', 'floor-2', 'floor-3', 'floor-4']`
   - `mealId` in `['breakfast', 'lunch', 'dinner']`
   - `dateIso` matches `^\d{4}-\d{2}-\d{2}$` (length 10)
   - `score` is an integer between `1` and `5` inclusive
   - `updatedAt` equals `request.time` (serverTimestamp only)
4. **Overwrite Semantics**: Updating an existing rating for the same `{uid}_{dateIso}_{mealId}` may only change `floorId`, `score`, and `updatedAt`. `dateIso` and `mealId` are immutable.
5. **No Deletes / No Other Collections**: All deletes on `/ratings/{ratingId}` are denied, and all other paths are denied by the global catch-all rule.
6. **Public-Safe Shared Reads**: Ratings contain no PII (no email, name, phone, or IP). Authenticated visitors (including anonymous users) may read ratings to compute live averages and floor verdicts for the current Asia/Kolkata week. `list` queries are bounded by `dateIso` in the client (`>= mondayIso`, `<= sundayIso`, `limit(500)`) and constrained in rules to valid rating schemas.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated Write**: `request.auth == null` writing to `/ratings/anon1_2026-12-26_lunch`.
2. **UID Spoofing (Wrong Doc ID)**: User `uidA` writing to `/ratings/uidB_2026-12-26_lunch`.
3. **Date/ID Mismatch**: Doc ID `uidA_2026-12-25_lunch` with body `dateIso: "2026-12-26"`.
4. **Meal/ID Mismatch**: Doc ID `uidA_2026-12-26_breakfast` with body `mealId: "lunch"`.
5. **Shadow / Extra Field (`note`)**: Payload includes `note: "free text"` alongside the 5 required fields.
6. **Shadow / Privilege Field**: Payload includes `isAdmin: true` or `verified: true`.
7. **Invalid Floor ID**: `floorId: "floor-99"` or `floorId: "terrace-wing"`.
8. **Score Out of Range (High / Low)**: `score: 6` or `score: 0`.
9. **Score Wrong Type (Float / String)**: `score: 4.5` or `score: "5"`.
10. **Client-Spoofed Timestamp**: `updatedAt: "2026-12-26T00:00:00Z"` or client `Timestamp` != `request.time`.
11. **Oversized / Invalid Doc ID**: Doc ID containing spaces, slashes, or length > 128 characters.
12. **Immutable Field Tampering on Update**: Updating `dateIso` or `mealId` on an existing rating, or attempting `delete`.
