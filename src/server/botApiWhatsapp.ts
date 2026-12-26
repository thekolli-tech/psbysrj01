/**
 * GreenTick / AOC Portal WhatsApp OTP Adapter
 *
 * Supports:
 * 1. AOC Portal / BOT API (https://api.aoc-portal.com/v1/whatsapp)
 *    - Docs: https://developers.aoc-portal.com/whatsapp/whatsapp-send-temp
 *    - Auth: `apikey: <BOT_API_KEY>` header
 *    - Authentication template payload:
 *      { from, campaignName, to, templateName, otp, type: "template", language: { code } }
 * 2. Official GreenTick Developer API (https://api.greentick.ai/v1/messages)
 *    - Used automatically when BOT_API_KEY starts with `gt_live_`.
 *
 * Security:
 * - Reads BOT_API_KEY exclusively from process.env on the server.
 * - Never logs, serializes, or returns BOT_API_KEY or OTP values.
 */

export interface BotApiConfigStatus {
  apiKeyConfigured: boolean;
  officialKeyFormat: boolean;
  sendEndpointConfigured: boolean;
  authHeaderConfigured: boolean;
  otpTemplateConfigured: boolean;
  phoneNumberRefConfigured: boolean;
  readyForLiveDispatch: boolean;
  missingRequirements: string[];
}

export interface GreenTickDispatchResult {
  success: boolean;
  provider: string;
  providerMessageId?: string;
  error?: string;
  statusCode?: number;
}

interface GreenTickPhoneNumber {
  ref?: string;
  id?: string;
  displayPhoneNumber?: string;
  phoneNumber?: string;
}

interface GreenTickTemplateVariable {
  name?: string;
  example?: string;
}

interface GreenTickTemplate {
  id?: string;
  name?: string;
  language?: string;
  status?: string;
  category?: string;
  variables?: GreenTickTemplateVariable[];
  requiresCopyCodeVariable?: boolean;
}

interface ResolvedTemplateMeta {
  name: string;
  language: string;
  variableName: string;
  requiresCopyCodeVariable: boolean;
}

const DEFAULT_AOC_WHATSAPP_URL = 'https://api.aoc-portal.com/v1/whatsapp';
const DEFAULT_GREENTICK_BASE_URL = 'https://api.greentick.ai/v1';
const DEFAULT_OTP_TEMPLATE_NAME = 'property_studio_otp';
const DEFAULT_OTP_TEMPLATE_LANGUAGE = 'en';
const DEFAULT_SENDER_E164 = '+919550018222';
const DEFAULT_SENDER_DIGITS = '919550018222';
const DEFAULT_CAMPAIGN_NAME = 'property-studio-otp';
const REQUEST_TIMEOUT_MS = 10_000;

let cachedPhoneNumberRef: string | null = null;
let cachedTemplateMeta: ResolvedTemplateMeta | null = null;

function safeEnv(name: string): string {
  const val = process.env[name];
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || /[\r\n]/.test(trimmed)) return '';
  return trimmed;
}

function getBaseUrl(): string {
  const custom = safeEnv('BOT_API_BASE_URL');
  return (custom || DEFAULT_GREENTICK_BASE_URL).replace(/\/+$/, '');
}

function getAocWhatsAppUrl(): string {
  return safeEnv('BOT_API_WHATSAPP_URL') || DEFAULT_AOC_WHATSAPP_URL;
}

function resolveBotApiKey(): string {
  return safeEnv('BOT_API_WHATSAPP_API_KEY') || safeEnv('BOT_API_KEY');
}

export function isBotApiKeyConfigured(): boolean {
  return resolveBotApiKey().length > 0;
}

export function isOfficialGreenTickKey(): boolean {
  return resolveBotApiKey().startsWith('gt_live_');
}

export function clearGreenTickDiscoveryCache(): void {
  cachedPhoneNumberRef = null;
  cachedTemplateMeta = null;
}

export function getBotApiConfigStatus(): BotApiConfigStatus {
  const apiKeyConfigured = isBotApiKeyConfigured();
  const officialKeyFormat = isOfficialGreenTickKey();
  const phoneNumberRefConfigured = safeEnv('BOT_API_PHONE_NUMBER_REF').length > 0;
  const otpTemplateConfigured = true; // Defaults to property_studio_otp when BOT_API_OTP_TEMPLATE_NAME is unset
  const sendEndpointConfigured = true; // Defaults to https://api.aoc-portal.com/v1/whatsapp (or https://api.greentick.ai/v1/messages for gt_live_)
  const authHeaderConfigured = apiKeyConfigured;

  const missingRequirements: string[] = [];
  if (!apiKeyConfigured) {
    missingRequirements.push('BOT_API_KEY is not configured.');
  }

  return {
    apiKeyConfigured,
    officialKeyFormat,
    sendEndpointConfigured,
    authHeaderConfigured,
    otpTemplateConfigured,
    phoneNumberRefConfigured,
    readyForLiveDispatch: apiKeyConfigured,
    missingRequirements,
  };
}

function normalizeRecipientDigits(toPhone: string): string | null {
  const digits = String(toPhone || '').replace(/\D/g, '').replace(/^0+/, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length === 12 && /^91[6-9]\d{9}$/.test(digits)) {
    return digits;
  }
  return null;
}

function formatSenderE164(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return DEFAULT_SENDER_E164;
  return `+${digits}`;
}

export async function sendAocPortalWhatsAppOtp(
  toPhone: string,
  otp: string,
  fetchImpl: typeof fetch = fetch
): Promise<GreenTickDispatchResult> {
  const apiKey = resolveBotApiKey();
  if (!apiKey) {
    return {
      success: false,
      provider: 'aoc_whatsapp',
      error: 'BOT_API_KEY is not configured.',
    };
  }

  const toDigits = normalizeRecipientDigits(toPhone);
  if (!toDigits) {
    return {
      success: false,
      provider: 'aoc_whatsapp',
      error: 'A valid Indian mobile number is required.',
    };
  }

  const fromE164 = formatSenderE164(safeEnv('BOT_API_SENDER_PHONE') || DEFAULT_SENDER_E164);
  const templateName = safeEnv('BOT_API_OTP_TEMPLATE_NAME') || DEFAULT_OTP_TEMPLATE_NAME;
  const templateLanguage = safeEnv('BOT_API_OTP_TEMPLATE_LANGUAGE') || DEFAULT_OTP_TEMPLATE_LANGUAGE;
  const campaignName = safeEnv('BOT_API_CAMPAIGN_NAME') || DEFAULT_CAMPAIGN_NAME;

  try {
    const res = await fetchImpl(getAocWhatsAppUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        apikey: apiKey,
      },
      body: JSON.stringify({
        from: fromE164,
        campaignName,
        to: `+${toDigits}`,
        templateName,
        otp,
        type: 'template',
        language: { code: templateLanguage },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    let parsed: {
      id?: string;
      data?: Array<{ recipient?: string; messageId?: string }>;
      message?: string;
      error?: unknown;
    } = {};
    try {
      parsed = (await res.json()) as typeof parsed;
    } catch {
      parsed = {};
    }

    const hasError =
      parsed.error !== undefined &&
      parsed.error !== null &&
      parsed.error !== false;

    if (!res.ok || hasError) {
      return {
        success: false,
        provider: 'aoc_whatsapp',
        statusCode: res.status,
        error:
          typeof parsed.message === 'string' && parsed.message.trim()
            ? parsed.message.trim()
            : `AOC WhatsApp API returned HTTP ${res.status}.`,
      };
    }

    const providerMessageId =
      (Array.isArray(parsed.data) && parsed.data[0]?.messageId) ||
      (typeof parsed.id === 'string' ? parsed.id : undefined);

    if (!providerMessageId) {
      return {
        success: false,
        provider: 'aoc_whatsapp',
        statusCode: res.status,
        error: 'AOC WhatsApp API did not return a message identifier.',
      };
    }

    return {
      success: true,
      provider: 'aoc_whatsapp',
      providerMessageId,
      statusCode: res.status,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AOC WhatsApp request failed.';
    return {
      success: false,
      provider: 'aoc_whatsapp',
      error: message,
    };
  }
}

async function resolvePhoneNumberRef(
  apiKey: string,
  baseUrl: string,
  fetchImpl: typeof fetch
): Promise<{ ref?: string; error?: string; statusCode?: number }> {
  const explicit = safeEnv('BOT_API_PHONE_NUMBER_REF');
  if (explicit) return { ref: explicit };
  if (cachedPhoneNumberRef) return { ref: cachedPhoneNumberRef };

  const res = await fetchImpl(`${baseUrl}/phone-numbers`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!res.ok) {
    return {
      error: `GreenTick phone-numbers discovery failed (HTTP ${res.status}).`,
      statusCode: res.status,
    };
  }

  const body = (await res.json()) as { success?: boolean; data?: GreenTickPhoneNumber[] };
  const lines = Array.isArray(body?.data) ? body.data : [];
  if (lines.length === 0) {
    return { error: 'No connected WhatsApp phone numbers found in GreenTick account.' };
  }

  const preferredDigits = (safeEnv('BOT_API_SENDER_PHONE') || DEFAULT_SENDER_DIGITS).replace(/\D/g, '');
  const matched =
    lines.find((l) => {
      const candidate = `${l.displayPhoneNumber || ''} ${l.phoneNumber || ''}`.replace(/\D/g, '');
      return candidate.includes(preferredDigits);
    }) || lines[0];

  if (!matched?.ref) {
    return { error: 'GreenTick phone number entry is missing a valid ref.' };
  }

  cachedPhoneNumberRef = matched.ref;
  return { ref: matched.ref };
}

async function resolveOtpTemplate(
  apiKey: string,
  baseUrl: string,
  fetchImpl: typeof fetch
): Promise<{ meta?: ResolvedTemplateMeta; error?: string; statusCode?: number }> {
  const templateName = safeEnv('BOT_API_OTP_TEMPLATE_NAME') || DEFAULT_OTP_TEMPLATE_NAME;
  const templateLanguage = safeEnv('BOT_API_OTP_TEMPLATE_LANGUAGE') || DEFAULT_OTP_TEMPLATE_LANGUAGE;
  const explicitVar = safeEnv('BOT_API_OTP_VARIABLE_NAME');

  if (explicitVar) {
    return {
      meta: {
        name: templateName,
        language: templateLanguage,
        variableName: explicitVar,
        requiresCopyCodeVariable: safeEnv('BOT_API_COPY_CODE_ENABLED') !== 'false',
      },
    };
  }

  if (cachedTemplateMeta && cachedTemplateMeta.name === templateName) {
    return { meta: cachedTemplateMeta };
  }

  const url = `${baseUrl}/templates?status=APPROVED&name=${encodeURIComponent(templateName)}`;
  const res = await fetchImpl(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!res.ok) {
    return {
      error: `GreenTick template discovery failed (HTTP ${res.status}).`,
      statusCode: res.status,
    };
  }

  const body = (await res.json()) as { success?: boolean; data?: GreenTickTemplate[] };
  const templates = Array.isArray(body?.data) ? body.data : [];
  const exact =
    templates.find(
      (t) =>
        t.name === templateName &&
        (!t.language || t.language === templateLanguage || t.language.startsWith(templateLanguage))
    ) || templates.find((t) => t.name === templateName);

  if (!exact) {
    return { error: `Approved GreenTick template "${templateName}" was not found.` };
  }

  const firstNamedVar = Array.isArray(exact.variables)
    ? exact.variables.find((v) => typeof v?.name === 'string' && v.name.trim().length > 0)?.name?.trim()
    : undefined;

  if (!firstNamedVar) {
    return {
      error: `Approved template "${templateName}" does not expose a named variable for GreenTick Developer API.`,
    };
  }

  const resolved: ResolvedTemplateMeta = {
    name: exact.name || templateName,
    language: exact.language || templateLanguage,
    variableName: firstNamedVar,
    requiresCopyCodeVariable: Boolean(exact.requiresCopyCodeVariable),
  };

  cachedTemplateMeta = resolved;
  return { meta: resolved };
}

export async function sendGreenTickOtp(
  toPhone: string,
  otp: string,
  fetchImpl: typeof fetch = fetch
): Promise<GreenTickDispatchResult> {
  const apiKey = resolveBotApiKey();
  if (!apiKey) {
    return {
      success: false,
      provider: 'greentick',
      error: 'BOT_API_KEY is not configured.',
    };
  }

  if (!apiKey.startsWith('gt_live_')) {
    return sendAocPortalWhatsAppOtp(toPhone, otp, fetchImpl);
  }

  const toDigits = normalizeRecipientDigits(toPhone);
  if (!toDigits) {
    return {
      success: false,
      provider: 'greentick',
      error: 'A valid Indian mobile number is required.',
    };
  }

  const baseUrl = getBaseUrl();

  try {
    const phoneResult = await resolvePhoneNumberRef(apiKey, baseUrl, fetchImpl);
    if (!phoneResult.ref) {
      return {
        success: false,
        provider: 'greentick',
        error: phoneResult.error || 'Unable to resolve GreenTick phoneNumberRef.',
        statusCode: phoneResult.statusCode,
      };
    }

    const templateResult = await resolveOtpTemplate(apiKey, baseUrl, fetchImpl);
    if (!templateResult.meta) {
      return {
        success: false,
        provider: 'greentick',
        error: templateResult.error || 'Unable to resolve approved GreenTick OTP template.',
        statusCode: templateResult.statusCode,
      };
    }

    const templatePayload: Record<string, unknown> = {
      name: templateResult.meta.name,
      language: templateResult.meta.language,
      variables: {
        [templateResult.meta.variableName]: otp,
      },
    };

    if (templateResult.meta.requiresCopyCodeVariable) {
      templatePayload.copyCodeVariable = otp;
    }

    const res = await fetchImpl(`${baseUrl}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        to: toDigits,
        type: 'template',
        phoneNumberRef: phoneResult.ref,
        template: templatePayload,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    let parsed: {
      success?: boolean;
      code?: string;
      message?: string;
      data?: { messageId?: string; wamid?: string; conversationId?: string };
    } = {};
    try {
      parsed = (await res.json()) as typeof parsed;
    } catch {
      parsed = {};
    }

    if (!res.ok || parsed.success === false) {
      if (res.status === 400 || res.status === 404) {
        clearGreenTickDiscoveryCache();
      }
      return {
        success: false,
        provider: 'greentick',
        statusCode: res.status,
        error: parsed.message || parsed.code || `GreenTick API returned HTTP ${res.status}.`,
      };
    }

    const providerMessageId = parsed.data?.wamid || parsed.data?.messageId;
    if (!providerMessageId) {
      return {
        success: false,
        provider: 'greentick',
        statusCode: res.status,
        error: 'GreenTick API did not return a message identifier.',
      };
    }

    return {
      success: true,
      provider: 'greentick',
      providerMessageId,
      statusCode: res.status,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'GreenTick request failed.';
    return {
      success: false,
      provider: 'greentick',
      error: message,
    };
  }
}
