const { test } = require('node:test');
const assert = require('node:assert/strict');
const createLoader = require('./load-app-module.cjs');
const hookHost = require('./hook-host.cjs');

test('only an active Pro entitlement raises the queue ceiling to 100 MB', () => {
  const { maxUploadBytes } = createLoader()('src/lib/uploads/uploadLimits.ts');
  const now = Date.now(), MB = 1024 * 1024;
  assert.equal(maxUploadBytes(null, now), 50 * MB);
  assert.equal(maxUploadBytes({ plan: 'free' }, now), 50 * MB);
  assert.equal(maxUploadBytes({ plan: '50gb', expiresAt: new Date(now + 60000).toISOString() }, now), 100 * MB);
  assert.equal(maxUploadBytes({ plan: '100gb', expiresAt: new Date(now + 60000).toISOString() }, now), 250 * MB);
  for (const expiresAt of [null, 'invalid', new Date(now - 1).toISOString(), new Date(now).toISOString()]) {
    assert.equal(maxUploadBytes({ plan: '50gb', expiresAt }, now), 50 * MB);
  }
});

test('queued files react to upgrades and downgrades without being reselected or losing names', () => {
  const host = hookHost();
  let usage = { plan: 'free' };
  const context = { Provider: 'Provider' };
  const load = createLoader({
    react: { ...host.react, createContext: () => context, useMemo: factory => factory() },
    '../../data/CloudenceDataProvider': { useCloudenceData: () => ({ usage }) },
  });
  const { FileUploadQueueProvider } = load('src/components/cloudence/FileUploadQueueContext.tsx');
  host.start(() => FileUploadQueueProvider({ children: null }));
  const render = () => host.render().props.value;
  const asset = { name: 'video.mp4', mimeType: 'video/mp4', uri: 'file://video', size: 80 * 1024 * 1024 };
  render().addAssetsToQueue([asset]);
  assert.equal(render().queue[0].status, 'invalid');
  usage = { plan: '50gb', expiresAt: new Date(Date.now() + 60000).toISOString() };
  assert.equal(render().queue[0].status, 'queued');
  render().setQueue(items => items.map(item => ({ ...item, uploadName: 'Holiday video' })));
  assert.equal(render().queue[0].uploadName, 'Holiday video');
  usage = { plan: 'free' };
  assert.equal(render().queue[0].status, 'invalid');
  usage = { plan: '50gb', expiresAt: new Date(Date.now() + 60000).toISOString() };
  assert.equal(render().queue[0].status, 'queued');
  assert.equal(render().queue[0].uploadName, 'Holiday video');
});
