import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const assetName = 'wowsims-forever-ko.user.js';
const downloadURL = `https://github.com/96ghdrl-web/wowsims-forever-ko/releases/latest/download/${assetName}`;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function metadata(source, key) {
  const header = source.replace(/\r\n/g, '\n').match(/^\/\/ ==UserScript==\n([\s\S]*?)\n\/\/ ==\/UserScript==$/m)?.[1];
  if (!header) throw new Error('Missing userscript header');
  const values = [...header.matchAll(/^\/\/ @([\w]+)(?:[ \t]+([^\n]*))?$/gm)]
    .filter(match => match[1] === key)
    .map(match => match[2]?.trim());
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

export function checkRelease({ candidate, current, latest, knownTags, changelog }) {
  const version = metadata(candidate, 'version');
  if (!versionPattern.test(version)) throw new Error('Invalid @version; use major.minor.patch');
  const tag = `v${version}`;
  const installed = current.toString('utf8');
  for (const name of ['updateURL', 'downloadURL']) {
    if (metadata(candidate, name) !== downloadURL || metadata(installed, name) !== downloadURL) {
      throw new Error(`Changed @${name} or the live update address serves an unexpected script`);
    }
  }
  if (metadata(candidate, 'namespace') !== metadata(installed, 'namespace')) {
    throw new Error('Changed @namespace');
  }
  if (metadata(candidate, 'name') !== metadata(installed, 'name')) {
    throw new Error('Changed @name; the update button requires the same script identity');
  }
  const currentVersion = metadata(installed, 'version');
  const asset = latest.assets?.find(file => file.name === assetName);
  if (!versionPattern.test(currentVersion) || latest.tag_name !== `v${currentVersion}` || !asset) {
    throw new Error('Latest download does not match the published release');
  }
  if (asset.size !== current.length ||
      (asset.digest && asset.digest !== `sha256:${createHash('sha256').update(current).digest('hex')}`)) {
    throw new Error('Latest download failed the asset integrity check');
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
  const directory = process.argv[2];
  const readJSON = file => JSON.parse(readFileSync(join(directory, file), 'utf8'));
  const releases = readJSON('releases.json').flat();
  const gitTags = execFileSync('git', ['tag', '--list'], { encoding: 'utf8' }).trim().split(/\r?\n/);
  const { tag, notes } = checkRelease({
    candidate: readFileSync(assetName, 'utf8'),
    current: readFileSync(join(directory, 'current.user.js')),
    latest: readJSON('latest.json'),
    knownTags: [...gitTags, ...releases.map(release => release.tag_name)],
    changelog: readFileSync('CHANGELOG.md', 'utf8'),
  });
  writeFileSync(join(directory, 'release-notes.md'), `${notes}\n`);
  appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\n`);
  console.log(`Validated ${tag}`);
}
