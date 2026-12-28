# Property Studio — Neon Production Migration & Launch Report

**Date:** 2026-12-28  
**Repository:** `thekolli-tech/psbysrj01`  
**Production URL:** https://psbysrj01.vercel.app

---

## 1. Final Architecture
- **Frontend:** React + Vite SPA (`dist/`)
- **Backend:** Express + TypeScript serverless API (`api/index.ts` / `dist-server/index.mjs`)
- **Primary Database:** Neon Lakebase Postgres (`neondb`, PostgreSQL 18.7, pooled + unpooled)
- **Rate Limiting:** Upstash Redis (`upstash_redis`)
- **Phone OTP:** AOC Portal / GreenTick WhatsApp API (`https://api.aoc-portal.com/v1/whatsapp`, `property_studio_otp`)
- **Email OTP:** Resend (`RESEND_API_KEY`)
- **Android Client:** Capacitor APK (`thekolli-tech/ps_apk`, pointing to `https://psbysrj01.vercel.app`)

## 2. Neon Project & Branch Verification
- **Neon Account:** `propertystudioinfo@gmail.com`
- **Organization ID:** `org-holy-field-15578338` (`property`)
- **Project ID:** `red-snow-09697750` (`property studio`)
- **Branch:** `production` (`br-curly-king-bsnnjx9v`)
- **Pooled Endpoint Host:** `ep-dark-thunder-bsxve1ru-pooler.c-7.ap-southeast-1.aws.neon.tech` (`neondb`, `sslmode=require`)
- **Unpooled Endpoint Host:** `ep-dark-thunder-bsxve1ru.c-7.ap-southeast-1.aws.neon.tech` (`neondb`, `sslmode=require`)

## 3. Database Schema Audit
- `runPostgresMigrations()` and `ESSENTIAL_CONFIG_SQL` executed cleanly on `neondb` (PostgreSQL 18.7).
- **Schema Readiness:** `schemaReady: true`, `missingRequiredTables: []`
- **Counts:** **42** public tables, **124** indexes, **33** foreign keys.
- **Coupon & Promotional Wallet Schema (`src/server/platformSchema.ts`):**
  - `promotional_coupons`: `id` (PK), `code` (`UNIQUE`), `reward_amount` (`CHECK > 0`), `status` (`AVAILABLE | ASSIGNED | REDEEMED`), `batch_key`, `assigned_user_id` (FK → `users.id`), `redeemed_by_user_id` (FK → `users.id`), `created_at`, `assigned_at`, `redeemed_at`, `wallet_tx_ref`, plus partial unique index `uq_promotional_coupons_redeemed_user` enforcing at most 1 coupon redemption per user.
  - `users.promotional_wallet_balance`: `NUMERIC(14, 2) DEFAULT 0.00` (kept strictly separate from real-money `users.wallet_balance`).

## 4. Environment Configuration Status
- Vercel Production (`thekolli/psbysrj01`) `DATABASE_URL` and `DATABASE_URL_UNPOOLED` updated as **Sensitive Secret** variables pointing to Neon `red-snow-09697750` (`production`).
- Preserved all unrelated environment variables (`BOT_API_WHATSAPP_API_KEY`, `BOT_API_KEY`, `RESEND_API_KEY`, `OTP_HASH_SECRET`, `EMAIL_FROM`, `TWO_FACTOR_API_KEY`, Upstash Redis, Google OAuth, Google Drive).

## 5. Backend & Frontend Compatibility Changes
- `src/server/platformSchema.ts`: Added `promotional_coupons`, `uq_promotional_coupons_redeemed_user`, and `users.promotional_wallet_balance` (Postgres + SQLite).
- `src/server/coupons.ts`: Implemented CSPRNG `PS-XXXXXXXX` coupon generation, idempotent `INITIAL_1000` batch seeding (`pg_advisory_xact_lock`), role eligibility (`isCouponEligibleRole`), atomic `FOR UPDATE SKIP LOCKED` assignment on registration, and atomic `FOR UPDATE` redemption with `wallet_ledger` (`PROMOTIONAL_COUPON_CREDIT`) recording.
- `server.ts`:
  - `POST /api/auth/register`: Assigns 1 `AVAILABLE` coupon to newly registered eligible accounts and returns `assignedCoupon`.
  - `GET /api/wallet/coupons`: Returns `couponEligible`, `promotionalWalletBalance`, `assignedCoupon`, and `redeemedCoupon`.
  - `POST /api/wallet/coupons/redeem`: Atomically redeems another user's assigned coupon (`+₹2,000` promotional credits only; creator receives no reward; blocks self-redemption, duplicates, and `PROPERTY_SEEKER`).
  - `GET /api/admin/coupons/summary`: Super Admin inventory summary endpoint.
- `src/components/common/LoginModal.tsx`: Post-registration celebratory popup displaying the assigned `PS-XXXXXXXX` code and a working **Copy Coupon Code** button.
- `src/components/modals/WalletModal.tsx`: Displays **Promotional Credits** separately from **Real-Money Balance**, shows the user's shareable coupon with Copy button, and provides coupon redemption for eligible roles.

## 6. Authentication & Registration Verification
- Live `GET /api/auth/phone-otp-status` confirms `provider: "whatsapp"`, `channel: "whatsapp"` (GreenTick / AOC Portal WhatsApp OTP active, no SMS fallback).
- Unauthenticated `GET /api/wallet/coupons` returns `401`; unauthenticated `GET /api/admin/coupons/summary` returns `403`.
- Android APK (`C:\Users\ADMIN\Downloads\ps apk\psbysrj01\src\lib\nativeApi.ts`) targets `https://psbysrj01.vercel.app` and requires no rebuild.

## 7. Wallet & Ledger Verification
- Verified on live Neon `red-snow-09697750` via real PostgreSQL integration test:
  - Promotional credits credit `users.promotional_wallet_balance` (`+₹2,000`) and insert `PROMOTIONAL_COUPON_CREDIT` into `wallet_ledger` with `wallet_tx_ref = promo_cpn_<uuid>`.
  - `users.wallet_balance` (real-money balance) remains `0` and untouched.
  - Coupon issuer receives `0` promotional reward.

## 8. Coupon Implementation Status
- **13 Eligible Roles Mapped:** `RERA_AGENT`, `RERA_CONSULTANCY`, `NON_RERA_BROKER`, `SALES_PROFESSIONAL`, `RESELLER`, `TRADER_INVESTOR`, `LANDOWNER`, `DEVELOPER`, `VENDOR`, `ARCHITECT_ENGINEER`, `INTERIOR_DESIGNER`, `INFLUENCER`, `DIGITAL_MARKETER`.
- **Excluded:** `PROPERTY_SEEKER` (excluded from both generation/assignment and redemption).
- **Concurrency & Safety:** Real Neon `Promise.allSettled` concurrent redemption test passed (`concurrentWinnerCount: 1`, `concurrentLoserCount: 1`, `selfRedemptionBlocked: true`, `seekerExcluded: true`).

## 9. Initial Coupon Inventory (Neon Production)
Verified via `scripts/seed-coupons.ts` against `neondb`:
- **Total:** `1,000` (`uniqueCodes: 1,000`, format `PS-XXXXXXXX`)
- **Available:** `1,000`
- **Assigned:** `0`
- **Redeemed:** `0`
- **Reward Amount:** `₹2,000` each (`totalPoolValueInr: 2,000,000`)
- **Wallet Ledger Entries Altered:** `0` (`walletTxRefsCount: 0`)

## 10. Idempotency Verification
- First run of `seedInitialCouponBatchPostgres()`: `{"inserted": 1000, "skipped": false}`
- Second run of `seedInitialCouponBatchPostgres()`: `{"inserted": 0, "skipped": true, "reason": "Batch \"INITIAL_1000\" already seeded (1000 coupons exist)."}`

## 11. Lint, Typecheck, Test & Build Results
- `npm run lint` (`tsc --noEmit`): **passed**
- `tests/coupons.test.ts` + OTP suite (`tests/bot-api-whatsapp.test.ts`, `tests/otp-crypto.test.ts`, `tests/otp-claim.test.ts`, `tests/whatsapp-otp.test.ts`): **10/10 passed**
- Real Neon PostgreSQL integration & concurrency test: **passed**
- `npm run build` (`vite build` + `esbuild server.ts`): **passed**
- *(Note: full `npm test` has pre-existing UI/copy snapshot assertions from prior redesigns unrelated to Neon/coupons.)*

## 12. Git Commit Hash
- **`9049cd5`** (`9049cd526b92116eef62a776453b5eeb3b1d90ad`) pushed to `thekolli-tech/psbysrj01` (`main`).

## 13. Vercel Deployment URL & Status
- **Production Deployment:** `https://psbysrj01-3c43m58kc-thekolli.vercel.app` (`dpl_FoG6YbtWsjFMwCHhb5fHh3BCAPPa`) — **READY**
- **Production Alias:** https://psbysrj01.vercel.app

## 14. Live Production Health Verification
`GET https://psbysrj01.vercel.app/api/health` returned **HTTP 200**:
- `status: "OK"`
- `authoritativeDatabase: "postgresql"`, `sqliteFallback: false`
- `database.connected: true`, `schemaReady: true`, `missingTables: []`, `latencyMs: 227`
- `database.target.host: "ep-dark-thunder-bsxve1ru-pooler.c-7.ap-southeast-1.aws.neon.tech"`
- `database.target.database: "neondb"`
- `whatsapp: true`, `BOT_API_WHATSAPP_API_KEY: true`, `emailProvider: true`, `otpPepper: true`

## 15. Active Production Database Confirmation
- Confirmed **Neon (`red-snow-09697750`, `neondb`)** is the sole active production database.

## 16. Legacy Prisma Database Status
- The old Prisma Postgres database (`pooled.db.prisma.io`) was **never modified, migrated, or deleted** and remains untouched as an archive.

## 17. Remaining Items
- Because Neon is a fresh start (`0` pre-existing accounts), bootstrap your `SUPER_ADMIN` / `DEVELOPER` accounts on Neon when ready (`npm run bootstrap` or first registration).
