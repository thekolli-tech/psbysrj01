# Property Studio — BOT API WhatsApp OTP Integration Audit

**Status:** **STOPPED AT PHASE 2 (AWAITING OFFICIAL BOT API DOCUMENTATION)**  
**Provider:** BOT API (Account: `propertystudio`, API Key Name: `Auth API PS`)  
**Workspace Audited:** `c:\Users\ADMIN\Downloads\psbysrj01` *(Note: target repo named in brief is `thekolli-tech/ps_apk`; no separate `capacitor` or `android` directory exists in this workspace)*  
**Strict Safety Compliance:** No source code, database schemas, environment variables, Git history, or Vercel production settings were modified. No endpoints, headers, or payloads were fabricated.

---

## 1. Executive Summary

Property Studio already has a complete, cryptographically hardened OTP generation, storage, rate-limiting, and single-use verification architecture backed by PostgreSQL (`otps` table) and Upstash Redis. Phone verification currently supports **2Factor.in SMS OTP** (`src/server/twoFactorOtp.ts`) as the primary provider, with **Gupshup** and **Meta WhatsApp Cloud API** (`src/server/whatsappOtp.ts`) as WhatsApp fallbacks.

**Blocker:** Official API documentation for **BOT API** (account `propertystudio`, key `Auth API PS`) is **not present** in the repository and could not be unambiguously verified from public sources. Per Phase 2 rules, provider-specific implementation is **stopped** until the exact BOT API specification is supplied.

---

## 2. Existing OTP & Phone Verification Architecture (Phase 1)

### 2.1 Core OTP Generation, Hashing & Single-Use Claim
- **Crypto & Policy Constants** (`src/server/otpCrypto.ts`):
  - `OTP_TTL_MS = 10 * 60 * 1000` (10 minutes).
  - `OTP_RESEND_COOLDOWN_MS = 60 * 1000` (60 seconds; throws `OtpCooldownError` with HTTP `429`).
  - `OTP_MAX_ATTEMPTS = 5`.
  - `generateOtpCode()`: 6-digit code via `crypto.randomInt(100000, 1000000)`.
  - `sealOtp(code)` & `otpMatches(stored, code)`: 16-byte random salt + HMAC-SHA256 using `process.env.OTP_HASH_SECRET` as pepper, verified with `crypto.timingSafeEqual`.
- **Atomic Verification & Grant Issuance** (`src/server/otpClaim.ts`):
  - `claimOtpProof()` selects the latest unconsumed row (`FOR UPDATE` in PostgreSQL), checks `attempt_count >= OTP_MAX_ATTEMPTS` and `now > expires_at`, increments `attempt_count` on mismatch (consuming on 5th failure), marks `is_verified = 1` + `consumed_at` atomically on match, and issues a single-use `PHONE_REGISTRATION_GRANT` (for `PHONE_VERIFICATION`) or `REGISTRATION_GRANT` (for `EMAIL_VERIFICATION`).

### 2.2 Database Schema (`otps` table)
Defined in `src/server/postgres.ts` (lines 185–198) and `src/server/db.ts` (line 1907):
- `id VARCHAR(64) PRIMARY KEY`
- `target VARCHAR(255) NOT NULL` (normalized phone or lowercase email)
- `type VARCHAR(64) NOT NULL` (`PHONE_VERIFICATION`, `PHONE_REGISTRATION_GRANT`, `EMAIL_VERIFICATION`, `REGISTRATION_GRANT`)
- `otp_hash VARCHAR(128) NOT NULL` (`<salt>.<hmac>`)
- `otp_raw VARCHAR(32)` (set `NULL` for grants)
- `expires_at BIGINT NOT NULL`
- `attempt_count SMALLINT DEFAULT 0`
- `is_verified SMALLINT DEFAULT 0`
- `consumed_at TIMESTAMPTZ`
- `created_at TIMESTAMPTZ DEFAULT NOW()`
- Index: `idx_otps_target_type ON otps(target, type)`

### 2.3 Existing Phone OTP Endpoints & Routing (`server.ts`)
- **`POST /api/auth/send-phone-otp`** (`server.ts:1377–1486`):
  - Normalizes Indian mobile via `normalizeIndianMobile(req.body?.phone)`.
  - Enforces rate limit via `rejectIfRateLimitedAsync(req, res, 'phone-otp', ...)` (`RATE_LIMIT_TIERS.OTP_DISPATCH`: **3 requests per 5 minutes** in `src/server/rateLimit.ts:364`, backed by Upstash Redis with memory fallback).
  - Checks duplicate phone ownership (`isPhoneTaken` on registration, `findUserByPhone` for authenticated users).
  - Requires `OTP_HASH_SECRET`.
  - Dispatch order:
    1. **2Factor.in SMS** (`isTwoFactorConfigured()` → `sendTwoFactorOtp(phone, 'sms', otp)`).
    2. **WhatsApp Gateway Fallback** (`configuredWhatsAppProviders().length > 0` → `sendWhatsAppOtp(phone, otp)` in `src/server/whatsappOtp.ts`).
  - On provider failure, calls `discardUnconsumedOtp(phone, 'PHONE_VERIFICATION')` so no orphan OTP remains active.
- **`POST /api/auth/verify-phone-otp`** (`server.ts:1612–1760`):
  - Rate-limited via `'phone-otp-verify'` (`OTP_DISPATCH` tier).
  - Validates 4–6 digit numeric format, verifies via 2Factor session if `isTwoFactorConfigured()`, or falls back to local cryptographic verification `verifyOtp(phone, 'PHONE_VERIFICATION', otp)`.
  - Marks phone verified (`markPhoneOtpVerifiedByProvider`), associates phone with logged-in user (`associateVerifiedPhone`), and returns `sanitizeSessionUser(associatedUser)`.
- **`GET /api/auth/phone-otp-status`** (`server.ts:1538–1560`):
  - Queries `getAsyncOtpDeliveryStatus()` from `src/server/otpDeliveryTracker.ts` (`QUEUED` → `SUBMITTED` → `SENT` → `DELIVERED` / `FAILED`).
- **Delivery Status Webhook** (`server.ts:1563–1610`):
  - `handleGupshupCallback` verifies webhook secret (`verifyWebhookSecret`), timestamp freshness (`isValidWebhookTimestamp`), and deduplicates delivery receipts.

### 2.4 Existing WhatsApp Provider Implementation (`src/server/whatsappOtp.ts`)
- Currently supports:
  1. **Gupshup** (`gupshupSettings()`): `GUPSHUP_API_KEY`, `GUPSHUP_WHATSAPP_NUMBER`/`GUPSHUP_SOURCE_NUMBER`, `GUPSHUP_APP_ID`, `GUPSHUP_APP_NAME`, `GUPSHUP_OTP_TEMPLATE_ID`. Dispatches to `https://api.gupshup.io/wa/api/v1/template/msg`.
  2. **Meta WhatsApp Cloud API** (`whatsAppSettings()`): `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_OTP_TEMPLATE_NAME`, `WHATSAPP_GRAPH_API_VERSION`, `WHATSAPP_OTP_TEMPLATE_LANGUAGE`. Dispatches to `https://graph.facebook.com/{version}/{phoneNumberId}/messages`.
- Exports `configuredWhatsAppProviders()`, `sendWhatsAppOtp()`, and `sendWhatsAppModerationAlert()`.

### 2.5 Frontend & Mobile Call Sites
- `src/components/common/LoginModal.tsx` (lines `768`, `935`): Calls `POST /api/auth/send-phone-otp` and `POST /api/auth/verify-phone-otp`.
- `src/components/leads/LeadMarketplace.tsx` (lines `96`, `122`): Calls `POST /api/auth/send-phone-otp` and `POST /api/auth/verify-phone-otp`.
- `src/server/health.ts` (lines `17–37`): Reports boolean configuration flags for `TWO_FACTOR_API_KEY` and `WHATSAPP_*` variables without leaking secrets.

---

## 3. Missing BOT API Documentation (Phase 2 Blocker)

Before writing any BOT API HTTP client code, the following official **BOT API** specifications for account `propertystudio` (`Auth API PS`) must be provided:

1. **API Base URL** (production HTTPS base URL and any sandbox URL).
2. **Authentication Header Format** (e.g., `Authorization: Bearer <key>`, `X-API-Key: <key>`, or custom header name for `Auth API PS`).
3. **WhatsApp Message-Sending Endpoint & HTTP Method** (exact path and method, e.g., `POST /...`).
4. **Required Request Parameters & Schema** (JSON vs form-urlencoded, field names for sender/instance ID, recipient, message type, etc.).
5. **Recipient Phone Number Format** (E.164 with `+`, digits-only `91XXXXXXXXXX`, or `@c.us` / `@s.whatsapp.net`).
6. **Message / Template Format & OTP Template Requirements** (whether Meta-approved Authentication Template name/ID/language/variables are required or plain-text/dedicated OTP endpoint is used).
7. **Success & Failure Response Formats** (HTTP status codes, JSON keys for provider `messageId`, `status`, `error`, and error codes).
8. **Delivery Status / Webhook Support** (webhook URL configuration, signature/secret header format, payload schema for `SENT`/`DELIVERED`/`FAILED`, and whether a polling status endpoint exists).
9. **Rate Limits, Quotas & Timeout Guidance** (requests/sec, per-number cooldowns, and retry-safe error codes).

---

## 4. Proposed Integration & Adapter Design (Phase 4)

Once documentation is provided, BOT API should be integrated **without creating a second OTP system**:

1. **Dedicated Adapter (`src/server/botApiWhatsapp.ts`):**
   - `botApiSettings()`: Reads `BOT_API_KEY` (and any required `BOT_API_BASE_URL` / sender/template env vars), rejecting values with CR/LF or missing required fields.
   - `sendBotApiWhatsAppOtp(toPhone, otp, fetchImpl)`:
     - Normalizes recipient via `normalizeIndianMobile(toPhone)`.
     - Calls `recordOtpQueued(mobile, 'bot_api_whatsapp')`.
     - Dispatches with `AbortSignal.timeout(10_000)` and `redirect: 'manual'` (matching `whatsappOtp.ts` SSRF/redirect hardening).
     - Never logs `BOT_API_KEY` or `otp`.
     - Requires explicit provider acceptance + `messageId` before calling `recordOtpSubmitted(...)`; otherwise calls `recordOtpFailed(...)` and returns `{ success: false, provider: 'bot_api', error }`.
2. **Unified WhatsApp Dispatcher (`src/server/whatsappOtp.ts`):**
   - Add `botApiSettings()` to `configuredWhatsAppProviders()` and `sendWhatsAppOtp()`.
   - Preserve `2Factor.in` SMS and `emailOtp.ts` as non-disabled fallbacks until BOT API live delivery is verified.
   - If `sendWhatsAppOtp` fails, `server.ts` already calls `discardUnconsumedOtp(phone, 'PHONE_VERIFICATION')`, preventing stale unverified OTPs and duplicate sends.
3. **Health Visibility (`src/server/health.ts`):**
   - Report boolean `BOT_API_CONFIGURED` only (never expose key values).
4. **Webhook Correlation (if supported by BOT API):**
   - Add a dedicated callback route authenticated via timing-safe secret verification (`verifyWebhookSecret` pattern) + timestamp freshness + deduplication, updating `otpDeliveryTracker.ts`.

---

## 5. Required Environment Variables (Draft — Pending Documentation)

| Variable | Purpose | Required |
|---|---|---|
| `BOT_API_KEY` | Server-side credential (`Auth API PS` for account `propertystudio`) | Yes |
| `BOT_API_BASE_URL` | Official BOT API HTTPS base URL (if not fixed or varies by region) | Confirm via docs |
| `BOT_API_SENDER_ID` / `BOT_API_INSTANCE_ID` | Sender/WhatsApp channel identifier if required by BOT API | Confirm via docs |
| `BOT_API_OTP_TEMPLATE` | Approved OTP template name/ID if template-based | Confirm via docs |
| `BOT_API_WEBHOOK_SECRET` | Shared secret / HMAC key to authenticate delivery callbacks | If webhooks supported |

*Security Rule:* Never prefix any BOT API variable with `VITE_` or bundle it into React / Capacitor client builds.

---

## 6. Security Considerations (Phase 3 & Phase 6)

- **Server-Side Secret Isolation:** `BOT_API_KEY` stays strictly in Node/Vercel server environment variables; never exposed in `/api/health`, `/api/auth/config`, logs, React, or Capacitor.
- **Zero OTP / Secret Logging:** Console logs record only sanitized HTTP status and provider `messageId`, never `otp` or `Authorization` / `API Key` headers.
- **Existing Protections Preserved:**
  - 10-minute OTP expiry (`OTP_TTL_MS`), 60-second resend cooldown (`OTP_RESEND_COOLDOWN_MS`), 5-attempt lockout (`OTP_MAX_ATTEMPTS`), and atomic PostgreSQL `FOR UPDATE` single-use claim (`claimOtpProof`).
  - Upstash Redis distributed rate limiting (`RATE_LIMIT_TIERS.OTP_DISPATCH`: 3 requests / 5 min per IP + phone).
  - Existing `emailOtp.ts`, `twoFactorOtp.ts`, PostgreSQL user/session data, roles, and `thekolli-tech/ps_apk` API contracts (`/api/auth/send-phone-otp`, `/api/auth/verify-phone-otp`, `/api/auth/phone-otp-status`) remain intact.

---

## 7. Verification & Test Plan (Phase 5)

After BOT API documentation is received and the adapter is implemented:
1. **Unit & Mocked Provider Tests** (extended `tests/`):
   - Valid Indian WhatsApp number formatting & dispatch acceptance (`messageId` returned).
   - Invalid phone number rejected (`400`, no provider HTTP call).
   - Provider `401`/`403` auth failure, `5xx`, redirect (`3xx`), and network timeout (`AbortSignal`) discard unconsumed OTP and return `502`.
   - Provider `429` rate limit handling without duplicate retries.
   - Expired OTP, wrong OTP, reused OTP, >5 verification attempts, and 60s resend cooldown enforced by `claimOtpProof` & `generateOtp`.
2. **End-to-End Auth Flows:**
   - Registration flow (`intent: 'register'` + `PHONE_REGISTRATION_GRANT`).
   - Login / phone association flow (`associateVerifiedPhone`).
   - Mobile/Android (`ps_apk`) flow compatibility against `/api/auth/send-phone-otp`, `/api/auth/verify-phone-otp`, `/api/auth/phone-otp-status`.
3. **Live Sandbox Delivery Verification:**
   - Send to a controlled test WhatsApp number and confirm actual delivery status (via BOT API delivery webhook/status query), not merely HTTP `200` submission.

---

## 8. Implementation Readiness Verdict

**NOT READY TO IMPLEMENT PROVIDER CODE — BLOCKED ON BOT API DOCUMENTATION.**

Please provide the official **BOT API** documentation (base URL, auth header, endpoint, request/response JSON schema, template rules, and webhook/delivery-status spec) so implementation of `src/server/botApiWhatsapp.ts` can proceed cleanly and safely.
