import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBotApiSmsConfigStatus,
  isBotApiSmsConfigured,
  sendBotApiSmsOtp,
} from '../src/server/botApiSms.ts';

function withSmsEnv(fn: () => Promise<void> | void) {
  return async () => {
    const keys = [
      'BOT_API_KEY',
      'BOT_API_SMS_GATEWAY_TYPE',
      'BOT_API_SMS_SENDER_NAME',
      'BOT_API_SMS_TEMPLATE_ID',
      'BOT_API_SMS_MESSAGE_TEMPLATE',
      'BOT_API_SMS_URL',
    ];
    const saved = new Map<string, string | undefined>();
    for (const k of keys) saved.set(k, process.env[k]);
    try {
      await fn();
    } finally {
      for (const k of keys) {
        const v = saved.get(k);
        if (v !== undefined) process.env[k] = v;
        else delete process.env[k];
      }
    }
  };
}

test(
  'BOT API SMS config fails closed when required DLT/gateway settings are missing and never exposes apiKey',
  withSmsEnv(() => {
    delete process.env.BOT_API_KEY;
    delete process.env.BOT_API_SMS_GATEWAY_TYPE;
    delete process.env.BOT_API_SMS_SENDER_NAME;
    delete process.env.BOT_API_SMS_TEMPLATE_ID;

    assert.equal(isBotApiSmsConfigured(), false);
    const missingAll = getBotApiSmsConfigStatus();
    assert.equal(missingAll.readyForLiveDispatch, false);
    assert.equal(missingAll.missingRequirements.length, 4);

    const secret = 'L7v4TestSecretNeverExpose';
    process.env.BOT_API_KEY = secret;
    assert.equal(isBotApiSmsConfigured(), false);
    const partial = getBotApiSmsConfigStatus();
    assert.equal(partial.apiKeyConfigured, true);
    assert.equal(partial.readyForLiveDispatch, false);
    assert.equal(JSON.stringify(partial).includes(secret), false);

    process.env.BOT_API_SMS_GATEWAY_TYPE = 'transactional';
    process.env.BOT_API_SMS_SENDER_NAME = 'PSTUDI';
    process.env.BOT_API_SMS_TEMPLATE_ID = '1107123456789012345';
    assert.equal(isBotApiSmsConfigured(), true);
    assert.equal(getBotApiSmsConfigStatus().readyForLiveDispatch, true);
  })
);

test(
  'sendBotApiSmsOtp calls POST /api/v1/sms/apiSMS with Swagger query parameters and handles success/failure safely',
  withSmsEnv(async () => {
    process.env.BOT_API_KEY = 'L7v4MockKey123';
    process.env.BOT_API_SMS_GATEWAY_TYPE = 'transactional';
    process.env.BOT_API_SMS_SENDER_NAME = 'PSTUDI';
    process.env.BOT_API_SMS_TEMPLATE_ID = '1107123456789012345';

    let capturedUrl = '';
    let capturedMethod = '';

    const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedUrl = String(input);
      capturedMethod = init?.method || 'GET';
      return new Response(
        JSON.stringify({
          data: { messageId: 'sms_msg_001' },
          error: null,
          message: 'Message sent successfully',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch;

    const ok = await sendBotApiSmsOtp('+91 98765 43210', '482910', mockFetch);
    assert.equal(ok.success, true);
    assert.equal(ok.provider, 'greentick_sms');
    assert.equal(ok.messageId, 'sms_msg_001');
    assert.equal(capturedMethod, 'POST');

    const parsed = new URL(capturedUrl);
    assert.equal(`${parsed.origin}${parsed.pathname}`, 'https://aggregate.aoc-portal.com/api/v1/sms/apiSMS');
    assert.equal(parsed.searchParams.get('apiKey'), 'L7v4MockKey123');
    assert.equal(parsed.searchParams.get('numbers'), '9876543210');
    assert.equal(parsed.searchParams.get('gatewayType'), 'transactional');
    assert.equal(parsed.searchParams.get('senderName'), 'PSTUDI');
    assert.equal(parsed.searchParams.get('templateId'), '1107123456789012345');
    assert.match(parsed.searchParams.get('message') || '', /482910/);

    const failFetch = (async () => {
      throw new Error('fetch failed for https://aggregate.aoc-portal.com/api/v1/sms/apiSMS?apiKey=L7v4MockKey123');
    }) as typeof fetch;

    const failed = await sendBotApiSmsOtp('9876543210', '482910', failFetch);
    assert.equal(failed.success, false);
    assert.equal((failed.error || '').includes('L7v4MockKey123'), false, 'Must never leak apiKey on network errors');
  })
);
