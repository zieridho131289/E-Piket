# Security Specification — E-Piket Sekolah

## 1. Data Invariants
1. **No Self-Assigned Privilege**: Only the bootstrapped Superadmin (`zieridho13@gmail.com`) or an active `SUPERADMIN` in `/authorized_users` can create or modify `/accounts` and `/authorized_users`. Standard users (`GURU_PIKET`) cannot elevate their role or register themselves.
2. **Public Branding vs PII Isolation**: `/settings/public_branding` contains zero personal PII (only school name, NPSN, jenjang, address, logoUrl, backgroundUrl, tahunAjaran) and allows single-document `get` (no `list`) for the login screen. Full school contact details (`telepon`, `email`, `kepalaSekolah`, `nipKepalaSekolah`) live in `/settings/school_profile` and require verified authorized staff access.
3. **Authorized Staff Gate**: All operational school collections (`guru`, `kelas`, `siswa`, `jadwal_piket`, `absensi_siswa`, `pelanggaran_siswa`, `buku_tamu`, `guru_absen`, `logs`) require `request.auth != null && request.auth.token.email_verified == true` AND active membership in `/authorized_users` (or bootstrapped Superadmin).
4. **Immutable Ownership & Server Timestamps**: Every document enforces `createdBy == request.auth.uid`, `createdAt == request.time`, and `updatedAt == request.time` on creation, and immutability of `createdBy` / `createdAt` on update.
5. **Path ID & Size Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string/list field has explicit `.size()` bounds.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read on `/siswa/S001`**: No `request.auth` -> `PERMISSION_DENIED`.
2. **Unverified email write on `/absensi_siswa/A1`**: `email_verified: false` -> `PERMISSION_DENIED`.
3. **Unauthorized Google user list on `/guru`**: Signed-in Gmail user not in `/authorized_users` -> `PERMISSION_DENIED`.
4. **Self-privilege escalation on `/authorized_users/hacker_gmail_com`**: Non-superadmin creating `{ role: "SUPERADMIN", status: "AKTIF" }` -> `PERMISSION_DENIED`.
5. **Shadow ghost field on `/guru/G1`**: Valid fields plus `{ isSuperVerified: true }` -> `PERMISSION_DENIED` (blocked by `hasOnly`).
6. **Spoofed `createdBy` on `/absensi_siswa/A1`**: `createdBy: "someone_else_uid"` != `request.auth.uid` -> `PERMISSION_DENIED`.
7. **Forged client timestamp on `/pelanggaran_siswa/P1`**: `createdAt: "2020-01-01T00:00:00Z"` != `request.time` -> `PERMISSION_DENIED`.
8. **Mutating immutable `createdAt` on update `/kelas/K01`**: Changing `createdAt` during update -> `PERMISSION_DENIED`.
9. **ID Poisoning on `/siswa/../../etc/passwd`** or 500-char ID -> `PERMISSION_DENIED` (`isValidId`).
10. **PII scrape via `list` on `/settings` or `/authorized_users` by `GURU_PIKET`** -> `PERMISSION_DENIED`.
11. **Guru Piket deleting master `/guru/G001`** (Admin/Superadmin only) -> `PERMISSION_DENIED`.
12. **Resource exhaustion 1MB+ string in `namaSekolah` or `deskripsi`** -> `PERMISSION_DENIED` (blocked by `.size()`).
