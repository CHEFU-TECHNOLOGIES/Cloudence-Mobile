const { test } = require('node:test');
const assert = require('node:assert/strict');
const createLoader = require('./load-app-module.cjs');
const hookHost = require('./hook-host.cjs');
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };
function fixture() {
  const host = hookHost(), deleted = [], processed = [], saved = [];
  let allowed = true, processor = async uri => output(uri), saver = async image => { saved.push(image.uri); return 'uploaded'; };
  const output = uri => ({ uri: `file:///cache/background-removal/${uri.split('/').at(-1)}.png`, name: 'result.png', size: 100, mimeType: 'image/png' });
  const load = createLoader({
    react: host.react,
    'react-native': { ActivityIndicator: 'ActivityIndicator', Pressable: 'Pressable', ScrollView: 'ScrollView', Text: 'Text', View: 'View', StyleSheet: { create: value => value } },
    'expo-file-system': { Paths: { cache: { uri: 'file:///cache/' } }, File: class { constructor(uri) { this.uri = uri; this.exists = true; this.size = 100; } delete() { deleted.push(this.uri); } } },
    'expo-document-picker': { getDocumentAsync: async () => ({ canceled: false, assets: ['one', 'two'].map(name => ({ uri: `file:///${name}`, name, size: 100, mimeType: 'image/jpeg' })) }) },
    '../../auth/SessionContext': { useSession: () => ({ getAccessToken: async () => 'access-token' }) },
    '../../lib/api/client': { apiRequest: async () => { if (!allowed) throw Error('Pro Plus required'); return { allowed: true }; } },
    '../../utils/removeBackground': { getBackgroundRemovalUnsupportedReason: () => null, removeImageBackground: async uri => { processed.push(uri); return processor(uri); } },
  });
  const Component = load('src/components/background-remover/BatchBackgroundRemover.tsx').default;
  host.start(() => Component({ onSave: image => saver(image) }));
  const nodes = tree => !tree || typeof tree !== 'object' ? [] : Array.isArray(tree) ? tree.flatMap(nodes) : [tree, ...nodes(tree.props?.children)];
  const label = tree => typeof tree === 'string' || typeof tree === 'number' ? String(tree) : Array.isArray(tree) ? tree.map(label).join('') : label(tree?.props?.children || '');
  const tap = async text => {
    const node = nodes(host.render()).find(node => node.type === 'Pressable' && label(node.props.children) === text);
    assert.ok(node, `Button exists: ${text}`); assert.ok(!node.props.disabled, `Button enabled: ${text}`);
    node.props.onPress(); await host.flush();
  };
  return { host, processed, saved, deleted, output, tap, set allowed(value) { allowed = value; },
    set processor(value) { processor = value; }, set saver(value) { saver = value; } };
}
test('batch work is sequential and cancellation stops before processing the next image', async () => {
  const f = fixture(), pending = deferred();
  await f.tap('Choose images'); f.processor = () => pending.promise;
  await f.tap('Process / retry'); assert.equal(f.processed.length, 1);
  await f.tap('Stop after current image'); pending.resolve(f.output('file:///one')); await f.host.flush();
  assert.equal(f.processed.length, 1);
  await f.tap('Save 1 results'); assert.equal(f.saved.length, 1);
  f.host.unmount();
});
test('a failed image does not stop the batch and retry does not process completed outputs twice', async () => {
  const f = fixture(); await f.tap('Choose images');
  f.processor = async uri => { if (uri.endsWith('one')) throw Error('No subject'); return f.output(uri); };
  await f.tap('Process / retry'); assert.equal(f.processed.length, 2);
  f.processor = async uri => f.output(uri);
  await f.tap('Process / retry'); assert.equal(f.processed.length, 3);
  await f.tap('Save 2 results'); assert.equal(f.saved.length, 2);
  f.host.unmount();
});
test('closing during upload delays generated-file deletion until the upload settles', async () => {
  const f = fixture(); await f.tap('Choose images'); await f.tap('Process / retry');
  const pending = deferred(); f.saver = () => pending.promise;
  await f.tap('Save 2 results'); f.host.unmount();
  assert.ok(!f.deleted.includes(f.output('file:///one').uri));
  pending.resolve('uploaded'); await f.host.flush();
  assert.ok(f.deleted.includes(f.output('file:///one').uri));
});
test('server entitlement denial prevents image selection and native processing', async () => {
  const f = fixture(); f.allowed = false; await f.tap('Choose images');
  assert.equal(f.processed.length, 0); assert.equal(f.saved.length, 0); f.host.unmount();
});
