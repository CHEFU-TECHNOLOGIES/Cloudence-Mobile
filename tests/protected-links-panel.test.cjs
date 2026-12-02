const assert = require('node:assert/strict');
const test = require('node:test');
const createLoader = require('./load-app-module.cjs');
const hookHost = require('./hook-host.cjs');

const element = (type, props) => ({ type, props: props || {} });

function textContent(node) {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(textContent).join('');
  return node && typeof node === 'object' ? textContent(node.props?.children) : '';
}

function findElement(node, predicate) {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, predicate);
      if (found) return found;
    }
    return null;
  }
  if (!node || typeof node !== 'object') return null;
  if (predicate(node)) return node;
  const children = node.props?.children;
  for (const child of Array.isArray(children) ? children : [children]) {
    const found = findElement(child, predicate);
    if (found) return found;
  }
  return null;
}

function fixture() {
  const host = hookHost(), calls = [];
  const link = {
    id: 'link-id',
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
    downloads: 0,
    maxDownloads: 10,
    revoked: false,
  };
  const load = createLoader({
    react: host.react,
    'react/jsx-runtime': { jsx: element, jsxs: element },
    'react-native': {
      ActivityIndicator: 'ActivityIndicator',
      Pressable: 'Pressable',
      Share: { share: async () => ({}) },
      Text: 'Text',
      TextInput: 'TextInput',
      View: 'View',
    },
    '../ConfirmDialog': { __esModule: true, default: 'ConfirmDialog' },
    '../../../lib/api/library': {
      createLink: async () => ({ url: 'https://files.example.test/s/token' }),
      listLinks: async () => ({ links: [link] }),
      revokeLink: async (...args) => { calls.push(args); return { status: 'success' }; },
    },
    './useLibraryRequest': { useLibraryRequest: () => ({
      busy: false,
      error: null,
      run: async operation => operation('token'),
    }) },
    './library.styles': { libraryStyles: {} },
  });
  const ProtectedLinksPanel = load('src/components/cloudence/library/ProtectedLinksPanel.tsx').default;
  host.start(() => ProtectedLinksPanel({ fileId: 'file-id' }));
  return { host, calls, render: () => host.render() };
}

test('revoking a protected link requires explicit confirmation', async () => {
  const f = fixture();
  await f.host.flush();

  const revokeButton = findElement(f.render(), node =>
    node.type === 'Pressable' && textContent(node) === 'Revoke link');
  assert.ok(revokeButton);
  revokeButton.props.onPress();
  await f.host.flush();

  const dialog = findElement(f.render(), node => node.type === 'ConfirmDialog');
  assert.ok(dialog);
  assert.equal(dialog.props.visible, true);
  assert.equal(dialog.props.destructive, true);
  assert.deepEqual(f.calls, []);

  dialog.props.onConfirm();
  await f.host.flush();
  assert.equal(f.calls.length, 1);
  assert.deepEqual(f.calls[0], ['token', 'file-id', 'link-id']);
  f.host.unmount();
});
