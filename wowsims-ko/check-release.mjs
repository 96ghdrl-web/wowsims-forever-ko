import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const assetName = 'wowsims-forever-ko.user.js';
const metaName = 'wowsims-forever-ko.meta.js';
const latestURL = 'https://github.com/96ghdrl-web/wowsims-forever-ko/releases/latest/download/';
const downloadURL = latestURL + assetName;
const updateURL = latestURL + metaName;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function metadataFile(source) {
  const header = source.replace(/\r\n/g, '\n').match(/^\/\/ ==UserScript==\n(?:\/\/[^\n]*\n)*?\/\/ ==\/UserScript==(?=\n|$)/)?.[0];
  if (!header) throw new Error('Missing userscript header');
  return header + '\n';
}

function valuesFor(source, key) {
  return [...metadataFile(source).matchAll(/^\/\/ @([\w-]+)(?:[ \t]+([^\n]*))?$/gm)]
    .filter(match => match[1] === key)
    .map(match => match[2]?.trim());
}

function metadata(source, key) {
  const values = valuesFor(source, key);
  if (values.length !== 1 || !values[0]) throw new Error(`Expected exactly one @${key}`);
  return values[0];
}

function compareVersions(a, b) {
  const right = b.split('.').map(BigInt);
  for (const [index, left] of a.split('.').map(BigInt).entries()) {
    if (left < right[index]) return -1;
    if (left > right[index]) return 1;
  }
  return 0;
}

export function verifyMetadata(script, meta) {
  if (!Buffer.from(metadataFile(script.toString('utf8'))).equals(meta)) {
    throw new Error('Metadata asset must contain exactly the full script header');
  }
}

export function verifyAsset(release, name, bytes) {
  const asset = release.assets?.find(file => file.name === name);
  if (!asset || (asset.state && asset.state !== 'uploaded') || asset.size !== bytes.length ||
      (asset.digest && asset.digest !== `sha256:${createHash('sha256').update(bytes).digest('hex')}`)) {
    throw new Error(`${name} failed the asset integrity check`);
  }
}

export function checkRelease({ candidate, current, currentMeta, latest, knownTags, changelog }) {
  const version = metadata(candidate, 'version');
  if (!versionPattern.test(version)) throw new Error('Invalid @version; use major.minor.patch');
  const tag = `v${version}`;
  const installed = current.toString('utf8');
  if (metadata(candidate, 'downloadURL') !== downloadURL || metadata(installed, 'downloadURL') !== downloadURL) {
    throw new Error('Changed @downloadURL');
  }
  const installedUpdateURL = metadata(installed, 'updateURL');
  if (metadata(candidate, 'updateURL') !== updateURL || ![updateURL, downloadURL].includes(installedUpdateURL)) {
    throw new Error('Unexpected @updateURL');
  }
  if (metadata(candidate, 'namespace') !== metadata(installed, 'namespace')) {
    throw new Error('Changed @namespace');
  }
  if (metadata(candidate, 'name') !== metadata(installed, 'name')) {
    throw new Error('Changed @name; the update button requires the same script identity');
  }
  for (const key of ['match', 'include', 'exclude', 'exclude-match', 'grant', 'connect', 'require', 'resource', 'webRequest', 'run-at', 'run-in', 'sandbox', 'noframes', 'unwrap']) {
    if (JSON.stringify(valuesFor(candidate, key).sort()) !== JSON.stringify(valuesFor(installed, key).sort())) {
      throw new Error(`Changed @${key} across a compatible update`);
    }
  }
  const currentVersion = metadata(installed, 'version');
  if (!versionPattern.test(currentVersion) || latest.tag_name !== `v${currentVersion}` || latest.draft || latest.prerelease) {
    throw new Error('Latest download does not match the published release');
  }
  verifyAsset(latest, assetName, current);
  if (installedUpdateURL === updateURL) {
    if (!currentMeta) throw new Error('Latest release is missing its metadata download');
    verifyAsset(latest, metaName, currentMeta);
    verifyMetadata(current, currentMeta);
  }
  const tags = new Set([...knownTags, latest.tag_name]);
  if (tags.has(tag)) throw new Error(`Version already exists: ${tag}`);
  for (const existing of tags) {
    const other = existing.replace(/^v/, '');
    if (versionPattern.test(other) && compareVersions(version, other) <= 0) {
      throw new Error(`Version must be newer than ${existing}`);
    }
  }
  const sections = changelog.replace(/\r\n/g, '\n').split(/^## /m).slice(1);
  const section = sections.find(entry => entry.split('\n', 1)[0].trim() === tag);
  const notes = section?.slice(tag.length).trim();
  if (!notes) throw new Error(`Missing changelog notes for ${tag}`);
  return { tag, notes: `${tag} 업데이트 내역\n\n${notes}` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [directory, mode] = process.argv.slice(2);
  const readJSON = file => JSON.parse(readFileSync(join(directory, file), 'utf8'));
  if (mode === '--verify-assets') {
    const script = readFileSync(join(directory, assetName));
    const meta = readFileSync(join(directory, metaName));
    verifyMetadata(script, meta);
    if (!script.equals(readFileSync(assetName))) throw new Error('Downloaded script differs from the build');
    console.log('Verified both downloaded assets against the build');
    process.exit(0);
  }
  const releases = readJSON('releases.json').flat();
  const gitTags = execFileSync('git', ['tag', '--list'], { encoding: 'utf8' }).trim().split(/\r?\n/);
  const candidate = readFileSync(assetName, 'utf8');
  const latest = readJSON('latest.json');
  const { tag, notes } = checkRelease({
    candidate,
    current: readFileSync(join(directory, 'current.user.js')),
    currentMeta: latest.assets?.some(asset => asset.name === metaName) ? readFileSync(join(directory, 'current.meta.js')) : undefined,
    latest,
    knownTags: [...gitTags, ...releases.map(release => release.tag_name)],
    changelog: readFileSync('CHANGELOG.md', 'utf8'),
  });
  const meta = Buffer.from(metadataFile(candidate));
  verifyMetadata(Buffer.from(candidate), meta);
  writeFileSync(join(directory, metaName), meta);
  writeFileSync(join(directory, 'release-notes.md'), `${notes}\n`);
  appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\n`);
  console.log(`Validated ${tag}`);
}
