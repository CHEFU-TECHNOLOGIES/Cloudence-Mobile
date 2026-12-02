const assert = require('node:assert/strict');
const test = require('node:test');
const createLoader = require('./load-app-module.cjs');
const hookHost = require('./hook-host.cjs');

const element = (type, props) => ({ type, props: props || {} });

async function setup({
  sessionStatus = 'unauthenticated',
  savedValue = null,
  authenticate,
  isEnrolled = true,
  readError = false,
} = {}) {
  const host = hookHost();
  const calls = [];
  let stateListener = null;
  const appState = { currentState: 'active' };
  const store = { value: savedValue };
  const authResult = authenticate || (() => ({ success: true }));
  const load = createLoader({
    react: {
      ...host.react,
      createContext: value => ({ Provider: 'Context.Provider', value }),
      useContext: context => context.value,
    },
    'react/jsx-runtime': { jsx: element, jsxs: element },
    'react-native': {
      AppState: Object.assign(appState, {
        addEventListener: (_event, listener) => {
          stateListener = listener;
          return { remove: () => { stateListener = null; } };
        },
      }),
      Platform: { OS: 'android' },
    },
    'expo-local-authentication': {
      authenticateAsync: async options => {
        calls.push(options);
        return authResult(options, calls.length);
      },
      hasHardwareAsync: async () => true,
      isEnrolledAsync: async () => isEnrolled,
    },
    'expo-secure-store': {
      getItemAsync: async () => {
        if (readError) throw new Error('Secure storage unavailable');
        return store.value;
      },
      setItemAsync: async (_key, value) => { store.value = value; },
      deleteItemAsync: async () => { store.value = null; },
    },
    './SessionContext': {
      useSession: () => ({
        status: sessionStatus,
        user: sessionStatus === 'authenticated' ? { id: 'user-a' } : null,
      }),
    },
  });
  const AppLockStateProvider = load('src/auth/AppLockContext.tsx').AppLockStateProvider;
  host.start(() => AppLockStateProvider({ children: null, sessionStatus }));
  await host.flush();

  return {
    calls,
    host,
    store,
    setAppState: nextState => {
      appState.currentState = nextState;
      stateListener?.(nextState);
    },
    value: () => host.render().props.value,
  };
}

test('enabling app lock verifies enrollment, authenticates, then persists the setting', async () => {
  const state = await setup();
  const result = await state.value().enable();
  await state.host.flush();

  assert.equal(result.success, true);
  assert.equal(state.store.value, 'enabled');
  assert.equal(state.value().enabled, true);
  assert.equal(state.calls.length, 1);
  assert.equal(state.calls[0].disableDeviceFallback, false);
  assert.equal(state.calls[0].promptMessage, 'Enable Cloudence app lock');
  state.host.unmount();
});

test('canceling the enrollment prompt leaves app lock disabled', async () => {
  const state = await setup({
    authenticate: () => ({ success: false, error: 'user_cancel' }),
  });
  const result = await state.value().enable();
  await state.host.flush();

  assert.equal(result.success, false);
  assert.equal(state.store.value, null);
  assert.equal(state.value().enabled, false);
  state.host.unmount();
});

test('enabling without enrolled biometrics does not authenticate or persist the setting', async () => {
  const state = await setup({ isEnrolled: false });
  const result = await state.value().enable();

  assert.equal(result.success, false);
  assert.equal(state.calls.length, 0);
  assert.equal(state.store.value, null);
  state.host.unmount();
});

test('disabling app lock requires authentication before removing its setting', async () => {
  const state = await setup({ savedValue: 'enabled' });
  const result = await state.value().disable();
  await state.host.flush();

  assert.equal(result.success, true);
  assert.equal(state.store.value, null);
  assert.equal(state.value().enabled, false);
  assert.equal(state.calls[0].promptMessage, 'Turn off Cloudence app lock');
  state.host.unmount();
});

test('canceling the disable prompt keeps the persisted lock enabled', async () => {
  const state = await setup({
    savedValue: 'enabled',
    authenticate: () => ({ success: false, error: 'user_cancel' }),
  });
  const result = await state.value().disable();
  await state.host.flush();

  assert.equal(result.success, false);
  assert.equal(state.store.value, 'enabled');
  assert.equal(state.value().enabled, true);
  state.host.unmount();
});

test('secure-storage read failures remain visible and keep the lock state untrusted', async () => {
  const state = await setup({ sessionStatus: 'authenticated', readError: true });

  assert.equal(state.value().settingsStatus, 'error');
  assert.match(state.value().settingsError, /couldn't check the app lock/i);
  assert.equal(state.value().locked, true);
  state.host.unmount();
});

test('a canceled resume prompt keeps content locked until a later successful prompt', async () => {
  const state = await setup({
    sessionStatus: 'authenticated',
    savedValue: 'enabled',
    authenticate: (_options, call) =>
      call === 1 ? { success: false, error: 'user_cancel' } : { success: true },
  });

  assert.equal(state.calls.length, 1);
  assert.equal(state.value().locked, true);
  state.setAppState('background');
  state.setAppState('active');
  await state.host.flush();

  assert.equal(state.calls.length, 2);
  assert.equal(state.value().locked, false);
  state.host.unmount();
});
