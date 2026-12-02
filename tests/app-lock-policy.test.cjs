const assert = require('node:assert/strict');
const test = require('node:test');
const createLoader = require('./load-app-module.cjs');

const {
  appLockSessionKey,
  shouldGateAuthenticatedContent,
  shouldLockForAppState,
} = createLoader()('src/auth/appLockPolicy.ts');

test('session identity changes remount the lock state for account switches', () => {
  assert.notEqual(
    appLockSessionKey('authenticated', 'user-a'),
    appLockSessionKey('authenticated', 'user-b'),
  );
  assert.notEqual(
    appLockSessionKey('authenticated', 'user-a'),
    appLockSessionKey('unauthenticated', null),
  );
});

test('authenticated routes stay gated until app-lock settings are checked', () => {
  assert.equal(shouldGateAuthenticatedContent('authenticated', 'loading', false, false), true);
  assert.equal(shouldGateAuthenticatedContent('authenticated', 'error', false, false), true);
  assert.equal(shouldGateAuthenticatedContent('unauthenticated', 'error', false, false), false);
});

test('enabled app lock gates content until authentication succeeds', () => {
  assert.equal(shouldGateAuthenticatedContent('authenticated', 'ready', true, true), true);
  assert.equal(shouldGateAuthenticatedContent('authenticated', 'ready', true, false), false);
  assert.equal(shouldGateAuthenticatedContent('authenticated', 'ready', false, true), false);
});

test('the non-sensitive SSO callback can complete while protected screens stay gated', () => {
  assert.equal(shouldGateAuthenticatedContent('authenticated', 'ready', true, true, true), false);
  assert.equal(shouldGateAuthenticatedContent('authenticated', 'ready', true, true), true);
});

test('leaving the foreground locks only an enabled authenticated session', () => {
  assert.equal(shouldLockForAppState(true, 'authenticated', 'active', 'background'), true);
  assert.equal(shouldLockForAppState(true, 'authenticated', 'active', 'inactive'), true);
  assert.equal(shouldLockForAppState(true, 'authenticated', 'background', 'active'), false);
  assert.equal(shouldLockForAppState(false, 'authenticated', 'active', 'background'), false);
  assert.equal(shouldLockForAppState(true, 'unauthenticated', 'active', 'background'), false);
});
