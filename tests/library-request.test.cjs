const assert = require('node:assert/strict');
const test = require('node:test');
const createLoader = require('./load-app-module.cjs');
const hookHost = require('./hook-host.cjs');
function fixture() {
  const host = hookHost(), events = [];
  let uid = 'owner', failRefresh = false;
  const getAccessToken = async () => 'token';
  const refresh = async () => { events.push('refresh'); if (failRefresh) throw Error('offline'); return true; };
  const load = createLoader({
    react: host.react,
    '../../../auth/SessionContext': { useSession: () => ({ user: { id: uid }, getAccessToken }) },
    '../../../data/CloudenceDataProvider': { useCloudenceData: () => ({ refresh }) },
    '../../../lib/cache/metadataCache': { invalidateUserMetadataCache: async id => events.push(`metadata:${id}`) },
    '../../../lib/cache/cachePolicy': { invalidateAccountCaches: id => events.push(`invalidate:${id}`) },
  });
  const { useLibraryRequest } = load('src/components/cloudence/library/useLibraryRequest.ts');
  host.start(useLibraryRequest);
  return { host, events, get actions() { return host.render(); }, set uid(value) { uid = value; host.render(); }, set failRefresh(value) { failRefresh = value; } };
}
test('library mutations invalidate metadata and refresh without clearing downloaded media', async () => {
  const f = fixture();
  const result = await f.actions.run(async () => ({ status: 'success' }), true);
  assert.equal(result.status, 'success');
  assert.deepEqual(f.events, ['invalidate:owner', 'metadata:owner', 'refresh']); f.host.unmount();
});
test('a committed change remains successful when the subsequent refresh fails', async () => {
  const f = fixture(); f.failRefresh = true;
  assert.equal(await f.actions.run(async () => 'committed', true), 'committed');
  assert.match(f.actions.error, /change was saved/); f.host.unmount();
});
test('a previous account response cannot invalidate the next account or refresh its workspace', async () => {
  const f = fixture(); let finish;
  const pending = f.actions.run(() => new Promise(resolve => { finish = resolve; }), true);
  await f.host.flush(); f.uid = 'other'; finish('old-response');
  assert.equal(await pending, undefined); assert.deepEqual(f.events, []); f.host.unmount();
});
test('metadata mutation invalidation preserves the native database and encryption key', async () => {
  const events = [];
  const database = { execAsync: async () => {}, runAsync: async sql => events.push(sql), closeAsync: async () => events.push('close') };
  const load = createLoader({
    'expo-crypto': { CryptoDigestAlgorithm: { SHA256: 'SHA256' }, digestStringAsync: async () => 'account-hash' },
    'expo-secure-store': { getItemAsync: async () => 'key', deleteItemAsync: async () => events.push('delete-key') },
    'expo-sqlite': { openDatabaseAsync: async () => { events.push('open'); return database; }, deleteDatabaseAsync: async () => events.push('delete-db') },
  });
  const { invalidateUserMetadataCache } = load('src/lib/cache/metadataCache.native.ts');
  await invalidateUserMetadataCache('owner'); await invalidateUserMetadataCache('owner');
  assert.deepEqual(events, ['open', 'DELETE FROM metadata_cache', 'DELETE FROM metadata_cache']);
});
