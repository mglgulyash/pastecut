import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanPrompt, estimateTokens } from '../src/pastecut.js';

test('hides api keys and passwords', () => {
  const r = cleanPrompt('key sk-proj-1234567890abcdefghij\npassword: hunter2secret');
  assert.ok(!r.text.includes('sk-proj-1234567890'));
  assert.ok(!r.text.includes('hunter2secret'));
  assert.ok(r.stats.secrets >= 2);
});
test('hides JWTs', () => {
  const jwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  const r = cleanPrompt(`auth ${jwt} done`);
  assert.ok(!r.text.includes(jwt));
  assert.ok(r.text.includes('[REDACTED_JWT]'));
});
test('hides connection-string passwords, keeps host', () => {
  const r = cleanPrompt('db postgres://app:s3cr3tpass@db.example.com:5432/prod and redis://default:hunter2pw@cache.example.com:6379');
  assert.ok(!r.text.includes('s3cr3tpass'));
  assert.ok(!r.text.includes('hunter2pw'));
  assert.ok(r.text.includes('db.example.com'));
  assert.ok(r.text.includes('cache.example.com'));
});
test('removes duplicate long blocks', () => {
  const block = 'This is a very long repeated paragraph about project goals and deadlines and users.';
  const r = cleanPrompt([block, block, block].join('\n\n'));
  assert.equal(r.stats.duplicateBlocks, 2);
  assert.ok(r.savedPercent > 40);
});
test('safe mode keeps duplicates', () => {
  const block = 'This is a very long repeated paragraph about project goals and deadlines and users.';
  const r = cleanPrompt([block, block].join('\n\n'), 'safe');
  assert.equal(r.stats.duplicateBlocks, 0);
});
test('token estimate grows with text', () => {
  assert.ok(estimateTokens('hello world '.repeat(100)) > estimateTokens('hello'));
});
test('empty input stays empty', () => {
  assert.equal(cleanPrompt('').text, '');
});
