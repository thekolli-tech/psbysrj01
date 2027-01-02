# Property Studio — BOT API WhatsApp OTP Integration Report

**Status:** **STOPPED AFTER PHASE 1 — PROVIDER API SPECIFICATION & OTP TEMPLATE MISSING IN DASHBOARD**  
**Dashboard Inspected:** `https://bot.greentickapi.com` (Account: `propertystudio`, User ID: `1258107578`, Key Name: `Auth API PS`)  
**Backend Repository:** `C:\Users\ADMIN\Downloads\psbysrj01` (`thekolli-tech/psbysrj01`)  
**Strict Safety Compliance:** No source code, database schemas, environment variables, Git history, or provider settings were modified. Full API keys were never exposed or screenshotted.

---

## 1. Phase 1 — Observed Provider Dashboard Findings (`bot.greentickapi.com`)

Inspection of the logged-in BOT API dashboard (`https://bot.greentickapi.com/dashboard/dashboard-all` and sub-pages) confirmed the following exact state:

### 1.1 Account & WhatsApp Business Configuration
- **Account / Username:** `propertystudio` (`userId`: `1258107578`)
- **Display Name:** `Property Studio by Swamy Reddy Javidi` (`CONNECTED`, tier `TIER_250/24hr`)
- **Sender Phone Number:** `+919550018222` (India)
- **WABA ID:** `30472542482348464`
- **Phone Number ID (`waNumberId`):** `1566289916563336`
- **Business ID:** `1378632788673505`

### 1.2 API Key Configuration (`Developer -> Api Key`, `/system/apikey?id=1258107578`)
- **Key Name:** `Auth API PS`
- **Masked Key Prefix:** `L7v4**************************` *(full key intentionally omitted)*
- **Status:** `Active` (Created `Dec 19, 2026`)
- **Allowed IPs:** `—` (optional IP allowlist toggle available)
- **Observed Gap:** The `Developer` module contains **only** the `Api Key` management page (`Copy API Key`, `Edit API Key`, `Delete API Key`). There is **no API documentation, API playground, cURL generator, or authentication header reference** anywhere inside `bot.greentickapi.com` (routes `/docs`, `/api-docs`, `/swagger`, `/developer/docs` render only the empty Angular SPA shell).

### 1.3 WhatsApp Endpoint, Method, Headers & Payload
- **Actual API Endpoint & HTTP Method:** **NOT EXPOSED** in `bot.greentickapi.com`.
  - *(Note: The dashboard SPA's own internal UI API calls go to `https://aggregate.aoc-portal.com/api/v1/...`, which are internal portal endpoints rather than documented external developer sending endpoints.)*
- **Authentication Format:** **NOT EXPOSED** in `bot.greentickapi.com` (header name vs query/body parameter is undocumented in the UI).
- **Request Headers & Body Schema:** **NOT EXPOSED** in `bot.greentickapi.com`.
- **Sample Success / Failure Responses:** **NOT EXPOSED** in `bot.greentickapi.com`. *(Outbound logs in `WA Message Logs` show Meta `wamid.*` IDs, internal UUIDs, and `CONV...` conversation IDs.)*

### 1.4 Recipient Phone Number Format
- **Observed Format:** **E.164 with leading `+` and country code** (e.g., `+919030057488`).
  - `WA Create Campaign` (`/whatsapp-app/quick-send?id=1258107578`) placeholder: `"Insert numbers here with Country Code (Mandatory Ex (+91))"`.
  - `WA Message Logs` records recipients in `+91XXXXXXXXXX` format.
  - Matches Property Studio's existing `normalizeIndianMobile()` output (`+91XXXXXXXXXX`).

### 1.5 Template Configuration & OTP Template Status
- **Approved OTP / Authentication Template:** **NONE EXISTS ON ACCOUNT.**
- `Utility & Template -> Manage Templates` (`/whatsapp-app/wa-utility-manager/manage-wa-template?id=1258107578`) currently contains only 2 templates:
  1. `img_88` (`id`: `1911572357639787`, `templateId`: `7384214182`, `category`: `marketing`, `headerType`: `IMAGE`, `language`: `en`, `status`: `APPROVED` with `statusDescription: "Template suspended due to category change"`, 9 body variables).
  2. `img_1` (`id`: `2029002001105184`, `category`: `utility`, `headerType`: `IMAGE`, `language`: `en`, `status`: `APPROVED`, 9 body variables).
- `Add WA Templates` (`/whatsapp-app/wa-utility-manager/add-wa-templates?id=1258107578`) supports creating a new **`Authentication`** category template with **`One-Time Passcode`** type.

### 1.6 Delivery Status & Webhook Capabilities
- **Webhooks (`/whatsapp-app/wa-utility-manager/wa-webhook?id=1258107578`):**
  - Currently configured webhooks: **None** (`No data found`).
  - Configurable fields: `Webhook Name*`, `From Id*` (`+919550018222`), `Provider*` (`Generic`, `Clevertap`, `Moengage`, `Webengage`), `End Point*`, `Subscribe to Template Webhook`, and custom `Headers` (`Key` / `Value` pairs; no built-in HMAC secret field).
  - Supported Events: `status_update` (sent, delivered, read), `status_failed`, `button_reply`, `list_reply`, `location_message`, `user_initiated_messages(Text)`, `user_initiated_messages(Image)`.
  - `Sample Curl` displays `"Kindly create an endpoint"` until a webhook is created, so live event payload schemas were not exposed.
- **MIS / Log Statuses:** `Initiated`, `Sent`, `Delivered`, `Read`, `Failed`, `Reply` (`Response Received`).

---

## 2. Required Environment Variables (Once API Spec Is Supplied)

| Variable | Purpose | Notes |
|---|---|---|
| `BOT_API_KEY` | `Auth API PS` credential (`L7v4...`) | Server-side only; never commit or expose to React/APK |
| `BOT_API_BASE_URL` / `BOT_API_SEND_URL` | Official BOT API send endpoint URL | Pending provider API doc |
| `BOT_API_WA_NUMBER_ID` | `1566289916563336` (or sender `+919550018222`) | Confirm required field from API doc |
| `BOT_API_OTP_TEMPLATE_NAME` / `_ID` | Approved `Authentication` (`One-Time Passcode`) template | Must be created & approved in `Add WA Templates` |
| `BOT_API_OTP_TEMPLATE_LANGUAGE` | e.g., `en` or `en_US` | Must match approved template |
| `BOT_API_WEBHOOK_SECRET` | Custom header token configured in `Add Headers` on `wa-webhook` | For timing-safe webhook verification |

---

## 3. Files Changed

- **Application Code:** **None** (paused per Phase 5 rule: provider dashboard does not expose the sending endpoint, auth header, or request/response schema, and no `Authentication` OTP template exists yet).
- **Report Created:** `BOT_API_INTEGRATION_REPORT.md`

---

## 4. Tests Performed & Results

- **Browser Dashboard Inspection (`bot.greentickapi.com`):** Completed (verified account `propertystudio`, sender `+919550018222`, `Auth API PS` key presence, existing templates, and webhook events).
- **Live OTP Send / Verify Tests:** **Not executed** (blocked on missing API send specification and missing approved `Authentication` OTP template).

---

## 5. Vercel Deployment Configuration (Target)

Once the BOT API spec is supplied and `src/server/botApiWhatsapp.ts` is implemented in `C:\Users\ADMIN\Downloads\psbysrj01`:
- Set `BOT_API_KEY` and required BOT API template/endpoint environment variables in Vercel Project **`psbysrj01`** (`https://psbysrj01.vercel.app`) for **Production** (and Preview if testing in staging).
- Keep `TWO_FACTOR_API_KEY`, `RESEND_API_KEY`, `OTP_HASH_SECRET`, `DATABASE_URL`, and `UPSTASH_REDIS_REST_*` intact.
- Both the website (`https://psbysrj01.vercel.app`) and Android APK (`org.propertystudio.app` via `src/lib/nativeApi.ts`) share these same Vercel backend endpoints.

---

## 6. Remaining Blockers (Action Required Before Implementation)

1. **Missing BOT API Developer Documentation:** Obtain the official BOT API / AOC Portal WhatsApp Send API documentation or working cURL from your BOT API account manager/support (exact URL, HTTP method, auth header name for `Auth API PS`, JSON body schema, and success/error response fields).
2. **Missing Approved OTP Template:** Create and get Meta approval for an **`Authentication` → `One-Time Passcode`** template under `Whatsapp App -> Utility & Template -> Add WA Templates` (`id=1258107578`) in `bot.greentickapi.com`.
3. **Controlled Test Number:** Provide a test WhatsApp number once the above two items are ready so live delivery and verification can be tested end-to-end.
