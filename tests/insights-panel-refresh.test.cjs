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

test('storage insights refresh from the sheet pull gesture', async () => {
  const host = hookHost(), requests = [];
  const run = async operation => operation('token');
  const load = createLoader({
    react: host.react,
    'react/jsx-runtime': { jsx: element, jsxs: element },
    'react-native': { RefreshControl: 'RefreshControl', Text: 'Text', View: 'View' },
    '../../../lib/api/library': {
      getInsights: async token => { requests.push(token); return null; },
    },
    '../../../utils/fileUtils': { convertFileSize: () => '1 KB' },
    '../../../constants/theme': { theme: { colors: { brand: '#123456' } } },
    './LibrarySheet': { __esModule: true, default: 'LibrarySheet' },
    './library.styles': { libraryStyles: {} },
    './useLibraryRequest': { useLibraryRequest: () => ({ busy: false, error: '', run }) },
  });
  const InsightsPanel = load('src/components/cloudence/library/InsightsPanel.tsx').default;
  host.start(() => InsightsPanel({ onClose() {} }));
  await host.flush();

  const tree = host.render();
  const sheet = findElement(tree, node => node.type === 'LibrarySheet');
  assert.ok(sheet);
  const refreshControl = findElement(sheet.props.refreshControl, node => node.type === 'RefreshControl');
  assert.ok(refreshControl);
  assert.equal(textContent(tree).includes('Refresh insights'), false);

  refreshControl.props.onRefresh();
  await host.flush();
  assert.deepEqual(requests, ['token', 'token']);
  host.unmount();
});
