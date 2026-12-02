const assert = require('node:assert/strict');
const test = require('node:test');
const createLoader = require('./load-app-module.cjs');
const hookHost = require('./hook-host.cjs');

const element = (type, props) => ({ type, props: props || {} });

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
  for (const child of Object.values(node.props || {})) {
    const found = findElement(child, predicate);
    if (found) return found;
  }
  return null;
}

function textContent(node) {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(textContent).join('');
  return node && typeof node === 'object'
    ? Object.values(node.props || {}).map(textContent).join('')
    : '';
}

test('deleted files refresh from the list pull gesture', async () => {
  const host = hookHost(), requests = [];
  const run = async operation => operation('token');
  const load = createLoader({
    react: host.react,
    'react/jsx-runtime': { jsx: element, jsxs: element },
    'lucide-react-native': { Archive: 'Archive' },
    'react-native': {
      FlatList: 'FlatList',
      Pressable: 'Pressable',
      RefreshControl: 'RefreshControl',
      Text: 'Text',
      View: 'View',
    },
    '../../../lib/api/library': {
      listTrash: async (token, cursor) => {
        requests.push({ token, cursor });
        return { files: [], nextCursor: null };
      },
      purgeTrash: async () => undefined,
      restoreTrash: async () => undefined,
    },
    '../../../utils/fileUtils': { convertFileSize: () => '1 KB' },
    '../ConfirmDialog': { __esModule: true, default: 'ConfirmDialog' },
    './LibrarySheet': { __esModule: true, default: 'LibrarySheet' },
    './library.styles': { libraryStyles: {} },
    './useLibraryRequest': { useLibraryRequest: () => ({
      busy: false,
      error: '',
      run,
    }) },
  });
  const TrashPanel = load('src/components/cloudence/library/TrashPanel.tsx').default;
  host.start(() => TrashPanel({ onClose() {} }));
  await host.flush();

  const tree = host.render();
  const list = findElement(tree, node => node.type === 'FlatList');
  assert.ok(list);
  assert.equal(findElement(list.props.refreshControl, node => node.type === 'RefreshControl') !== null, true);
  assert.equal(textContent(tree).includes('Reload deleted files'), false);
  assert.match(textContent(tree), /No deleted files/);

  const refreshControl = list.props.refreshControl;
  refreshControl.props.onRefresh();
  await host.flush();
  assert.deepEqual(requests, [{ token: 'token', cursor: undefined }, { token: 'token', cursor: undefined }]);
  host.unmount();
});
