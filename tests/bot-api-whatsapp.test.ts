import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearGreenTickDiscoveryCache,
  getBotApiConfigStatus,
  isBotApiKeyConfigured,
  isOfficialGreenTickKey,
  sendGreenTickOtp,
} from '../src/server/botApiWhatsapp.ts';
import { configuredWhatsAppProviders, sendWhatsAppOtp } from '../src/server/whatsappOtp.ts';
import { environmentPresence } from '../src/server/health.ts';

function withBotEnv(fn: () => Promise<void> | void) {
  return async () => {
    const keys = [
      'BOT_API_KEY',
      'BOT_API_WHATSAPP_API_KEY',
      'BOT_API_BASE_URL',
      'BOT_API_WHATSAPP_URL',
      'BOT_API_SENDER_PHONE',
      'BOT_API_PHONE_NUMBER_REF',
      'BOT_API_OTP_TEMPLATE_NAME',
      'BOT_API_OTP_TEMPLATE_LANGUAGE',
      'BOT_API_OTP_VARIABLE_NAME',
      'BOT_API_COPY_CODE_ENABLED',
    ];
    const saved = new Map<string, string | undefined>();
    for (const k of keys) saved.set(k, process.env[k]);
    clearGreenTickDiscoveryCache();
    try {
      await fn();
    } finally {
      clearGreenTickDiscoveryCache();
      for (const k of keys) {
        const v = saved.get(k);
        if (v !== undefined) process.env[k] = v;
        else delete process.env[k];
      }
    }
  };
}

test(
  'BOT API config check reports boolean presence and never exposes key contents',
  withBotEnv(() => {
    delete process.env.BOT_API_KEY;
    delete process.env.BOT_API_WHATSAPP_API_KEY;
    assert.equal(isBotApiKeyConfigured(), false);
    assert.equal(isOfficialGreenTickKey(), false);
    assert.equal(environmentPresence().BOT_API_KEY, false);
    const unconfigured = getBotApiConfigStatus();
    assert.equal(unconfigured.apiKeyConfigured, false);
    assert.equal(unconfigured.readyForLiveDispatch, false);

    const aocSample = 'yrBe_test_secret_value_never_leak';
    process.env.BOT_API_KEY = aocSample;
    assert.equal(isBotApiKeyConfigured(), true);
    assert.equal(isOfficialGreenTickKey(), false);
    assert.deepEqual(configuredWhatsAppProviders(), ['WhatsApp']);
    const aocStatus = getBotApiConfigStatus();
    assert.equal(aocStatus.readyForLiveDispatch, true);

    const officialSample = 'gt_live_test_secret_value_never_leak';
    process.env.BOT_API_KEY = officialSample;
    const envFlags = environmentPresence();
    assert.equal(envFlags.BOT_API_KEY, true);
    const officialStatus = getBotApiConfigStatus();
    assert.equal(officialStatus.apiKeyConfigured, true);
    assert.equal(officialStatus.officialKeyFormat, true);
    assert.equal(officialStatus.readyForLiveDispatch, true);

    const serialized = JSON.stringify({ envFlags, aocStatus, officialStatus });
    assert.equal(serialized.includes(aocSample), false, 'BOT_API_KEY value must never be exposed');
    assert.equal(serialized.includes(officialSample), false, 'BOT_API_KEY value must never be exposed');
  })
);

test(
  'sendWhatsAppOtp dispatches AOC Portal Authentication template via https://api.aoc-portal.com/v1/whatsapp with apikey header',
  withBotEnv(async () => {
    process.env.BOT_API_WHATSAPP_API_KEY = 'yrBe_mock_aoc_key';
    const calls: Array<{ url: string; method: string; apikey: string | null; auth: string | null; body?: Record<string, unknown> }> = [];

    const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method || 'GET';
      const headers = new Headers(init?.headers);
      const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : undefined;
      calls.push({
        url,
        method,
        apikey: headers.get('apikey'),
        auth: headers.get('Authorization'),
        body,
      });

      return new Response(
        JSON.stringify({
          id: '58d63c02-test',
          data: [{ recipient: '+919876543210', messageId: '58d63c02-test:1' }],
          totalCount: 1,
          message: 'Message Sent Successfully!',
          error: null,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch;

    const result = await sendWhatsAppOtp('+91 98765 43210', '482910', mockFetch);
    assert.equal(result.success, true);
    assert.equal(result.provider, 'whatsapp');
    assert.equal(result.messageId, '58d63c02-test:1');

    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://api.aoc-portal.com/v1/whatsapp');
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].apikey, 'yrBe_mock_aoc_key');
    assert.equal(calls[0].auth, null);
    assert.deepEqual(calls[0].body, {
      from: '+919550018222',
      campaignName: 'property-studio-otp',
      to: '+919876543210',
      templateName: 'property_studio_otp',
      otp: '482910',
      type: 'template',
      language: { code: 'en' },
    });
  })
);

test(
  'sendGreenTickOtp discovers phoneNumberRef and named template variable and sends official /v1/messages payload for gt_live_ keys',
  withBotEnv(async () => {
    process.env.BOT_API_KEY = 'gt_live_mock_key_123456';
    const calls: Array<{ url: string; method: string; auth: string | null; body?: Record<string, unknown> }> = [];

    const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method || 'GET';
      const headers = new Headers(init?.headers);
      const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : undefined;
      calls.push({ url, method, auth: headers.get('Authorization'), body });

      if (url.endsWith('/phone-numbers')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: [{ ref: 'ref_ps_001', displayPhoneNumber: '+91 95500 18222' }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.includes('/templates?status=APPROVED')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                name: 'property_studio_otp',
                language: 'en',
                status: 'APPROVED',
                variables: [{ name: 'otp', example: '123456' }],
                requiresCopyCodeVariable: true,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (url.endsWith('/messages')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: { messageId: 'msg_01', wamid: 'wamid.test.001' },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    const result = await sendWhatsAppOtp('+91 98765 43210', '654321', mockFetch);
    assert.equal(result.success, true);
    assert.equal(result.provider, 'whatsapp');
    assert.equal(result.messageId, 'wamid.test.001');

    assert.equal(calls.length, 3);
    assert.equal(calls[0].auth, 'Bearer gt_live_mock_key_123456');
    assert.equal(calls[2].method, 'POST');
    assert.deepEqual(calls[2].body, {
      to: '919876543210',
      type: 'template',
      phoneNumberRef: 'ref_ps_001',
      template: {
        name: 'property_studio_otp',
        language: 'en',
        variables: { otp: '654321' },
        copyCodeVariable: '654321',
      },
    });
  })
);

test(
  'sendGreenTickOtp fails closed when approved gt_live_ template has no named variables',
  withBotEnv(async () => {
    process.env.BOT_API_KEY = 'gt_live_mock_key_123456';
    process.env.BOT_API_PHONE_NUMBER_REF = 'ref_ps_001';

    const mockFetch = (async () =>
      new Response(
        JSON.stringify({
          success: true,
          data: [
            {
              name: 'property_studio_otp',
              language: 'en',
              status: 'APPROVED',
              variables: [],
              requiresCopyCodeVariable: true,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )) as typeof fetch;

    const result = await sendGreenTickOtp('9876543210', '654321', mockFetch);
    assert.equal(result.success, false);
    assert.match(result.error || '', /named variable/i);
  })
);
