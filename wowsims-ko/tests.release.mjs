import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { checkRelease, metadataFile, verifyMetadata } from './check-release.mjs';

const candidate = readFileSync(new URL('../wowsims-forever-ko.user.js', import.meta.url), 'utf8');
const tag = (candidate.match(/^\/\/ @version\s+(.+)$/m)?.[1] ?? '').trim();
const withVersion = (source, version) => source.replace(/^\/\/ @version[ \t]+[^\r\n]+/m, `// @version ${version}`);
const fixture = (currentVersion, nextVersion) => {
  const legacyHeader = withVersion(candidate, currentVersion).replace('wowsims-forever-ko.meta.js', 'wowsims-forever-ko.user.js');
  const current = Buffer.from(legacyHeader);
  return {
    candidate: withVersion(candidate, nextVersion),
    current,
    latest: {
      tag_name: `v${currentVersion}`,
      assets: [{
        name: 'wowsims-forever-ko.user.js',
        size: current.length,
        digest: `sha256:${createHash('sha256').update(current).digest('hex')}`,
      }],
    },
    knownTags: ['v2.9.0'],
    changelog: `# Changes\n\n## v${nextVersion}\n\n- Release notes.\n`,
  };
};

test('validates a higher version and extracts only its notes', () => {
  const data = fixture('2.9.9', '2.9.10');
  data.changelog += '\n## v2.9.9\n\n- Older notes.\n';
  assert.deepEqual(checkRelease(data), {
    tag: 'v2.9.10',
    notes: 'v2.9.10 업데이트 내역\n\n- Release notes.',
  });
});

test('generates a header-only metadata file and rejects mismatched or executable content', () => {
  const file = metadataFile(candidate);
  assert.equal(file, metadataFile(candidate.replace(/\n/g, '\r\n')));
  assert.match(file, /^\/\/ ==UserScript==\n(?:\/\/[^\n]*\n)+\/\/ ==\/UserScript==\n$/);
  verifyMetadata(Buffer.from(candidate), Buffer.from(file));
  assert.throws(() => verifyMetadata(Buffer.from(candidate), Buffer.from(withVersion(file, '0.0.0'))), /exactly/);
  assert.throws(() => verifyMetadata(Buffer.from(candidate), Buffer.from(file + 'console.log(0);')), /exactly/);
});

test('checks the live metadata on releases after the legacy transition', () => {
  const data = fixture('2.9.7', '2.9.8');
  data.current = Buffer.from(withVersion(candidate, '2.9.7'));
  data.latest.assets[0] = { name: 'wowsims-forever-ko.user.js', size: data.current.length };
  assert.throws(() => checkRelease(data), /missing its metadata/);
  data.currentMeta = Buffer.from(metadataFile(data.current.toString()));
  data.latest.assets.push({ name: 'wowsims-forever-ko.meta.js', size: data.currentMeta.length });
  assert.equal(checkRelease(data).tag, 'v2.9.8');
  data.currentMeta = Buffer.from(withVersion(data.currentMeta.toString(), '2.9.6'));
  assert.throws(() => checkRelease(data), /exactly/);
});

test('blocks changes to matching URLs and permissions in the update', () => {
  for (const key of ['match', 'grant']) {
    const data = fixture('2.9.6', '2.9.7');
    data.candidate = data.candidate.replace(new RegExp(`^// @${key}.+\\r?\\n`, 'm'), '');
    assert.throws(() => checkRelease(data), new RegExp(`Changed @${key}`));
  }
});

test('blocks a duplicate release, even when not latest', () => {
  const data = fixture('2.9.1', '2.9.2');
  data.knownTags.push('v2.9.2');
  assert.throws(() => checkRelease(data), /already exists/);
});

test('blocks a rollback behind any existing version', () => {
  const data = fixture('2.9.1', '2.9.2');
  data.knownTags.push('v2.10.0');
  assert.throws(() => checkRelease(data), /newer than/);
});

test('rejects invalid and duplicate @version headers', () => {
  const data = fixture('2.9.1', '02.9.2');
  assert.throws(() => checkRelease(data), /Invalid @version/);
  data.candidate = data.candidate.replace('// @version', '// @version 2.9.2\n// @version');
  assert.throws(() => checkRelease(data), /exactly one @version/);
});

test('rejects a different update or download URL', () => {
  for (const key of ['updateURL', 'downloadURL']) {
    const data = fixture('2.9.1', '2.9.2');
    data.candidate = data.candidate.replace(new RegExp(`^// @${key}.+$`, 'm'), `// @${key} https://example.org/script.js`);
    assert.throws(() => checkRelease(data), new RegExp(`@${key}`));
  }
});

test('rejects a namespace change', () => {
  const data = fixture('2.9.1', '2.9.2');
  data.candidate = data.candidate.replace(/^\/\/ @namespace.+$/m, '// @namespace changed');
  assert.throws(() => checkRelease(data), /@namespace/);
});

test('rejects a name change that could duplicate an installed script', () => {
  const data = fixture('2.9.3', '2.9.4');
  data.candidate = data.candidate.replace(/^\/\/ @name[ \t]+.+$/m, '// @name Changed name');
  assert.throws(() => checkRelease(data), /Changed @name/);
});

test('rejects a stale latest download or mismatched asset digest', () => {
  const data = fixture('2.9.1', '2.9.2');
  data.latest.tag_name = 'v2.9.0';
  assert.throws(() => checkRelease(data), /does not match/);
  data.latest.tag_name = 'v2.9.1';
  data.latest.assets[0].digest = 'sha256:incorrect';
  assert.throws(() => checkRelease(data), /integrity/);
});

test('requires changelog notes for the candidate', () => {
  const data = fixture('0.0.0', tag);
  data.changelog = '# Changes';
  assert.throws(() => checkRelease(data), /Missing changelog/);
  data.changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
  assert.equal(checkRelease({ ...data, knownTags: [] }).tag, `v${tag}`);
});
