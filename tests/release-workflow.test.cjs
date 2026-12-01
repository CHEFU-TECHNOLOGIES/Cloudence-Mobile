const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const yaml = require('js-yaml');

const workflow = yaml.load(fs.readFileSync('.github/workflows/android-release.yml', 'utf8'));
const steps = workflow.jobs.build.steps;
const versionStep = steps.find(step => step.id === 'release-version');
const syncStep = steps.find(step => step.name === 'Sync released version back to app.json');

function version({ base = '1.0.7', code = 6, savedCode = code, savedVersion = base, tag } = {}) {
  let config;
  let output;
  const script = versionStep.run.split("node <<'NODE'\n")[1].split('\nNODE')[0];
  vm.runInNewContext(script, {
    require: () => ({
      readFileSync: () => JSON.stringify({ expo: { version: base, android: { versionCode: code } } }),
      writeFileSync: (_, content) => { config = JSON.parse(content); },
      appendFileSync: (_, content) => { output = content; },
    }),
    process: { env: { SAVED_ANDROID_VERSION_CODE: String(savedCode), SAVED_APP_VERSION: savedVersion, GITHUB_REF_TYPE: tag ? 'tag' : 'branch', GITHUB_REF_NAME: tag, GITHUB_OUTPUT: 'output' } },
    console: { log() {} },
  });
  return { config, output };
}

test('manual builds advance the saved patch once and export the built values', () => {
  const result = version();
  assert.equal(result.config.expo.version, '1.0.8');
  assert.equal(result.config.expo.android.versionCode, 7);
  assert.equal(result.output, 'version=1.0.8\nversion-code=7\n');
  const next = version({ base: '1.0.8', code: 7 });
  assert.equal(next.config.expo.version, '1.0.9');
  assert.equal(next.config.expo.android.versionCode, 8);
});

test('stale checkouts use the latest saved name and code; the Play baseline is never lowered', () => {
  const stale = version({ base: '1.0.1', code: 2, savedVersion: '1.0.7', savedCode: 6 });
  assert.equal(stale.config.expo.version, '1.0.8');
  assert.equal(stale.config.expo.android.versionCode, 7);
  const behind = version({ savedVersion: '1.0.1', savedCode: 2 });
  assert.equal(behind.config.expo.version, '1.0.8');
  assert.equal(behind.config.expo.android.versionCode, 7);
});

test('tag builds use the tag name and code advances past a larger saved code', () => {
  const result = version({ tag: 'v2.3.4', code: 2, savedCode: 50 });
  assert.equal(result.config.expo.version, '2.3.4');
  assert.equal(result.config.expo.android.versionCode, 51);
  assert.throws(() => version({ tag: 'vbad' }));
  assert.throws(() => version({ tag: 'v1.0.6' }), /older/);
  assert.throws(() => version({ savedVersion: 'invalid' }), /major.minor.patch/);
  assert.throws(() => version({ savedCode: 'invalid' }), /integer/);
  assert.throws(() => version({ code: 2100000000 }));
});

async function sync({ currentVersion = '1.0.1', currentCode = 2, conflict = false, failure } = {}) {
  const writes = [];
  let reads = 0;
  const script = new (Object.getPrototypeOf(async function () {}).constructor)(
    'github', 'context', 'core', 'process', 'Buffer', syncStep.with.script,
  );
  await script({ rest: { repos: {
    getContent: async () => ({ data: {
      sha: `sha-${++reads}`,
      content: Buffer.from(JSON.stringify({ expo: {
        version: currentVersion, android: { versionCode: currentCode, package: 'preserved' },
        name: `Latest name ${reads}`,
      } })).toString('base64'),
    } }),
    createOrUpdateFileContents: async args => {
      writes.push(args);
      if (failure || (conflict && writes.length === 1)) throw Object.assign(new Error('write failed'), { status: failure || 409 });
    },
  } } }, { repo: { owner: 'owner', repo: 'repo' } }, { info() {}, warning() {} }, {
    env: { TARGET_BRANCH: 'main', RELEASE_VERSION: '1.0.2', RELEASE_VERSION_CODE: '20' },
  }, Buffer);
  return writes;
}

test('sync updates only version fields on the latest branch config and retries conflicts', async () => {
  const writes = await sync({ conflict: true });
  assert.equal(writes.length, 2);
  const config = JSON.parse(Buffer.from(writes[1].content, 'base64'));
  assert.equal(config.expo.version, '1.0.2');
  assert.equal(config.expo.android.versionCode, 20);
  assert.equal(config.expo.android.package, 'preserved');
  assert.equal(config.expo.name, 'Latest name 2');
  assert.equal(writes[1].sha, 'sha-2');
  assert.equal(writes[1].branch, 'main');
});

test('sync is idempotent, rejects a newer release, and surfaces write permission failures', async () => {
  assert.equal((await sync({ currentVersion: '1.0.2', currentCode: 20 })).length, 0);
  await assert.rejects(sync({ currentCode: 25 }), /Cannot save release/);
  await assert.rejects(sync({ currentVersion: '2.0.0' }), /Cannot save release/);
  await assert.rejects(sync({ failure: 403 }), /Allow GitHub Actions contents: write/);
  await assert.rejects(sync({ failure: 500 }), /write failed/);
});

test('sync runs after signature verification and before uploading or publishing release assets', () => {
  assert.equal(syncStep.if, '${{ success() }}');
  assert.ok(steps.indexOf(syncStep) > steps.findIndex(step => step.name === 'Verify release signatures'));
  assert.ok(steps.indexOf(syncStep) < steps.findIndex(step => step.id === 'release-artifacts'));
  assert.ok(steps.indexOf(syncStep) < steps.findIndex(step => step.name === 'Publish GitHub release assets'));
  assert.equal(workflow.permissions.contents, 'write');
  assert.equal(workflow.concurrency['cancel-in-progress'], false);
});

test('a failed build consumes neither the saved patch nor the saved Android code', () => {
  const saved = { base: '1.0.1', code: 2 };
  const failedAttempt = version(saved);
  // A failed build never reaches signature verification or the success-only commit.
  const retry = version(saved);
  assert.equal(retry.config.expo.version, failedAttempt.config.expo.version);
  assert.equal(retry.config.expo.android.versionCode, failedAttempt.config.expo.android.versionCode);
  assert.ok(steps.slice(0, -1).every(step => !step['continue-on-error']));
});
