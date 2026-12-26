import { normalizeIndianMobile } from '../shared/indianMobile.ts';
import { recordOtpFailed, recordOtpQueued, recordOtpSubmitted } from './otpDeliveryTracker.ts';

/**
 * GreenTick / AOC Portal SMS OTP Adapter
 *
 * Official Swagger endpoint:
 *   POST https://aggregate.aoc-portal.com/api/v1/sms/apiSMS
 *   Query params: apiKey, numbers, gatewayType, senderName, templateId, message
 *
 * Security:
 * - Reads BOT_API_KEY and SMS DLT settings exclusively from process.env on the server.
 * - Never logs, serializes, or returns apiKey, query URLs containing apiKey, or OTP values.
 */

export interface BotApiSmsConfigStatus {
  apiKeyConfigured: boolean;
  gatewayTypeConfigured: boolean;
  senderNameConfigured: boolean;
  templateIdConfigured: boolean;
  readyForLiveDispatch: boolean;
  missingRequirements: string[];
}

export interface BotApiSmsDispatchResult {
  success: boolean;
  provider: string;
  messageId?: string;
  error?: string;
  statusCode?: number;
}

const DEFAULT_AOC_SMS_URL = 'https://aggregate.aoc-portal.com/api/v1/sms/apiSMS';
const DEFAULT_SMS_MESSAGE_TEMPLATE =
  'Your Property Studio verification code is {{OTP}}. Valid for 10 minutes.';
const REQUEST_TIMEOUT_MS = 10_000;

function safeEnv(name: string): string {
  const val = process.env[name];
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || /[\r\n]/.test(trimmed)) return '';
  return trimmed;
}

export function isBotApiSmsConfigured(): boolean {
  return (
    safeEnv('BOT_API_KEY').length > 0 &&
    safeEnv('BOT_API_SMS_GATEWAY_TYPE').length > 0 &&
    safeEnv('BOT_API_SMS_SENDER_NAME').length > 0 &&
    safeEnv('BOT_API_SMS_TEMPLATE_ID').length > 0
  );
}

export function getBotApiSmsConfigStatus(): BotApiSmsConfigStatus {
  const apiKeyConfigured = safeEnv('BOT_API_KEY').length > 0;
  const gatewayTypeConfigured = safeEnv('BOT_API_SMS_GATEWAY_TYPE').length > 0;
  const senderNameConfigured = safeEnv('BOT_API_SMS_SENDER_NAME').length > 0;
  const templateIdConfigured = safeEnv('BOT_API_SMS_TEMPLATE_ID').length > 0;

  const missingRequirements: string[] = [];
  if (!apiKeyConfigured) missingRequirements.push('BOT_API_KEY');
  if (!gatewayTypeConfigured) missingRequirements.push('BOT_API_SMS_GATEWAY_TYPE');
  if (!senderNameConfigured) missingRequirements.push('BOT_API_SMS_SENDER_NAME');
  if (!templateIdConfigured) missingRequirements.push('BOT_API_SMS_TEMPLATE_ID');

  return {
    apiKeyConfigured,
    gatewayTypeConfigured,
    senderNameConfigured,
    templateIdConfigured,
    readyForLiveDispatch: missingRequirements.length === 0,
    missingRequirements,
  };
}

export async function sendBotApiSmsOtp(
  toPhone: string,
  otp: string,
  fetchImpl: typeof fetch = fetch
): Promise<BotApiSmsDispatchResult> {
  const apiKey = safeEnv('BOT_API_KEY');
  const gatewayType = safeEnv('BOT_API_SMS_GATEWAY_TYPE');
  const senderName = safeEnv('BOT_API_SMS_SENDER_NAME');
  const templateId = safeEnv('BOT_API_SMS_TEMPLATE_ID');

  if (!apiKey || !gatewayType || !senderName || !templateId) {
    return {
      success: false,
      provider: 'greentick_sms',
      error: 'GreenTick SMS service is not fully configured.',
    };
  }

  const mobile = normalizeIndianMobile(toPhone);
  if (!mobile) {
    return {
      success: false,
      provider: 'greentick_sms',
      error: 'A valid Indian mobile number is required.',
    };
  }

  const tenDigitNumber = mobile.replace(/^\+91/, '');
  const templateBody = safeEnv('BOT_API_SMS_MESSAGE_TEMPLATE') || DEFAULT_SMS_MESSAGE_TEMPLATE;
  const message = templateBody.includes('{{OTP}}')
    ? templateBody.replace(/\{\{OTP\}\}/g, otp)
    : `${templateBody} ${otp}`;

  const endpointBase = safeEnv('BOT_API_SMS_URL') || DEFAULT_AOC_SMS_URL;
  const params = new URLSearchParams({
    apiKey,
    numbers: tenDigitNumber,
    gatewayType,
    senderName,
    templateId,
    message,
  });

  recordOtpQueued(mobile, 'greentick_sms');

  try {
    const res = await fetchImpl(`${endpointBase}?${params.toString()}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    let parsed: {
      data?: Record<string, unknown> | null;
      error?: unknown;
      message?: string;
    } = {};
    try {
      parsed = (await res.json()) as typeof parsed;
    } catch {
      parsed = {};
    }

    if (!res.ok || (parsed.error !== undefined && parsed.error !== null)) {
      const errorMsg =
        typeof parsed.message === 'string' && parsed.message.trim()
          ? parsed.message.trim()
          : `GreenTick SMS API returned HTTP ${res.status}.`;
      recordOtpFailed(mobile, errorMsg);
      return {
        success: false,
        provider: 'greentick_sms',
        statusCode: res.status,
        error: errorMsg,
      };
    }

    const rawId =
      parsed.data && typeof parsed.data === 'object'
        ? (parsed.data.messageId as string | undefined) ||
          (parsed.data.id as string | undefined) ||
          (parsed.data.requestId as string | undefined)
        : undefined;
    const messageId = typeof rawId === 'string' && rawId.trim() ? rawId.trim() : `sms_${Date.now()}`;

    recordOtpSubmitted(mobile, messageId, 'greentick_sms');
    return {
      success: true,
      provider: 'greentick_sms',
      messageId,
      statusCode: res.status,
    };
  } catch {
    // Do not include raw error message in case underlying fetch error contains the request URL with apiKey
    const safeError = 'GreenTick SMS request failed before a response was received.';
    recordOtpFailed(mobile, safeError);
    return {
      success: false,
      provider: 'greentick_sms',
      error: safeError,
    };
  }
}
