import test from 'node:test';
import assert from 'node:assert/strict';
import { handleAdvisorRequest, handleSheetsProxyRequest } from './handlers';

test('handleAdvisorRequest rejects empty or overly short questions', async () => {
  const res = await handleAdvisorRequest({ question: 'a' });
  assert.equal(res.status, 400);
  assert.ok(typeof res.body.error === 'string');
});

test('handleSheetsProxyRequest rejects non-Apps-Script hosts and /dev URLs', async () => {
  const badHost = await handleSheetsProxyRequest({
    webhookUrl: 'https://example.com/hook',
    payload: { kind: 'ping' },
  });
  assert.equal(badHost.status, 400);

  const devUrl = await handleSheetsProxyRequest({
    webhookUrl: 'https://script.google.com/macros/s/AKfycb123/dev',
    payload: { kind: 'ping' },
  });
  assert.equal(devUrl.status, 400);
});
