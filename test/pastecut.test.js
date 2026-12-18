import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanPrompt, estimateTokens } from '../src/pastecut.js';

test('hides api keys and passwords', () => {
  const r = cleanPrompt('key sk-proj-1234567890abcdefghij\npassword: hunter2secret');
  assert.ok(!r.text.includes('sk-proj-1234567890'));
  assert.ok(!r.text.includes('hunter2secret'));
  assert.ok(r.stats.secrets >= 2);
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
