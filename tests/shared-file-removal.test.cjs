const assert = require('node:assert/strict');
const test = require('node:test');
const createLoader = require('./load-app-module.cjs');
const hookHost = require('./hook-host.cjs');

function fixture(ownerId = 'owner') {
  const host = hookHost();
  const file = { id: 'file', name: 'photo.png', owner: { id: ownerId } };
  let files = [file], recent = [file], failRequest = false, failCache = false;
  const calls = [], errors = [];
  const load = createLoader({
    react: host.react,
    'expo-document-picker': {},
    '../lib/api/files': {
      deleteFile: async (...args) => { calls.push(['delete', ...args]); if (failRequest) throw Error('Denied'); },
      leaveSharedFile: async (...args) => { calls.push(['leave', ...args]); if (failRequest) throw Error('Denied'); },
    },
    '../lib/cache/clearAccountCaches': {
      clearAccountCaches: async (id) => { calls.push(['clear', id]); if (failCache) throw Error('Disk error'); },
    },
  });
  const { useCloudenceFileActions } = load('src/data/useCloudenceFileActions.ts');
  const actions = host.start(() => useCloudenceFileActions({
    userId: 'viewer', getAccessToken: async () => 'token',
    getFiles: () => files, setFiles: next => { files = next; },
    getRecentFiles: () => recent, setRecentFiles: next => { recent = next; },
    persistFiles: async (_id, next) => { calls.push(['persist', next.length]); return null; },
    refreshData: async force => { calls.push(['refresh', force]); return true; },
    invalidateUsage: () => {}, setError: error => errors.push(error),
  }));
  return { actions, calls, errors, get files() { return files; }, get recent() { return recent; },
    failRequest: () => { failRequest = true; }, failCache: () => { failCache = true; } };
}

test('recipient removes own access and clears account caches before persisting the new list', async () => {
  const f = fixture();
  await f.actions.remove('file');
  assert.deepEqual(f.calls, [['leave', 'token', 'file'], ['clear', 'viewer'], ['persist', 0], ['refresh', true]]);
  assert.equal(f.files.length, 0);
  assert.equal(f.recent.length, 0);
});

test('owners retain permanent deletion without clearing unrelated cached downloads', async () => {
  const f = fixture('viewer');
  await f.actions.remove('file', false);
  assert.deepEqual(f.calls, [['delete', 'token', 'file'], ['persist', 0]]);
});

test('failed access removal restores optimistic lists and keeps caches', async () => {
  const f = fixture();
  f.failRequest();
  await assert.rejects(f.actions.remove('file'), /Denied/);
  assert.equal(f.files.length, 1);
  assert.equal(f.recent.length, 1);
  assert.deepEqual(f.calls, [['leave', 'token', 'file']]);
});

test('cache failure after server success never restores revoked files', async () => {
  const f = fixture();
  f.failCache();
  await f.actions.remove('file');
  assert.equal(f.files.length, 0);
  assert.equal(f.recent.length, 0);
  assert.match(f.errors[0], /could not finish clearing/);
  assert.deepEqual(f.calls.at(-1), ['refresh', true]);
});
