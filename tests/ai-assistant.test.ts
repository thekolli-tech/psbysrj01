import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAiAssistantReply, getConfiguredAiProviders } from '../src/server/aiAssistant.ts';

test('AI Assistant: getConfiguredAiProviders returns booleans without leaking keys', () => {
  const status = getConfiguredAiProviders();
  assert.equal(typeof status.openai, 'boolean');
  assert.equal(typeof status.gemini, 'boolean');
});

test('AI Assistant: recommends only items present in Property Studio catalog when keys are absent', async () => {
  const prevGemini = process.env.GEMINI_API_KEY;
  const prevOpenai = process.env.OPENAI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.OPENAI_API_KEY;

  try {
    const res = await generateAiAssistantReply({
      message: 'Which properties are available in Neopolis & Kokapet?',
      corridor: 'Neopolis & Kokapet',
      provider: 'auto',
      catalog: {
        properties: [
          { id: 'p1', title: 'PS Neopolis Sovereign Tower', location: 'Neopolis & Kokapet', propertyType: 'Apartment' }
        ],
        communities: [
          { id: 'c1', name: 'Kokapet Neopolis Circle', category: 'Gated Community', memberCount: 42 }
        ],
        discussions: [],
        mediaAndPrograms: []
      }
    });
    assert.equal(res.providerUsed, 'corridor_intelligence');
    assert.equal(res.corridor, 'Neopolis & Kokapet');
    assert.match(res.reply, /PS Neopolis Sovereign Tower/);
    assert.match(res.reply, /Kokapet Neopolis Circle/);
  } finally {
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
    if (prevOpenai !== undefined) process.env.OPENAI_API_KEY = prevOpenai;
  }
});
