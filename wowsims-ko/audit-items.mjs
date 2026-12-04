import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { clean, data, isKo, link } from '../research/game-data-v2.mjs';

const { values: args } = parseArgs({ options: {
 db: { type: 'string', default: 'research/source/assets/database/db.json' },
 previous: { type: 'string', default: 'research/source/assets/database/db.json' },
 manifest: { type: 'string', default: 'wowsims-ko/verified-names.json' },
 'baseline-manifest': { type: 'string' },
 'baseline-ref': { type: 'string' },
 'tooltip-evidence': { type: 'string', default: 'research/item-tooltip-checks-v296.json' },
 observed: { type: 'string' },
 out: { type: 'string' },
} });
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const db = read(args.db);
const previous = read(args.previous);
const current = read(args.manifest);
const baseline = args['baseline-ref']
 ? JSON.parse(execFileSync('git', ['show', `${args['baseline-ref']}:wowsims-ko/verified-names.json`], { encoding: 'utf8', maxBuffer: 20_000_000 }))
 : args['baseline-manifest'] ? read(args['baseline-manifest']) : current;
const observations = args.observed ? read(args.observed) : {};
const prior = read('research/item-localization-audit-v295.json');
const evidence = read('research/item-localization-v296.json');
const tips = read(args['tooltip-evidence']);
const tipChecks = new Map(tips.rows.map(([id, ...states]) => [id, states]));
const catalogChecks = new Map(evidence.catalogChecks);
const lootChecks = new Map(evidence.lootChecks.map(([kind,id,en,reason,source]) => [`${kind}:${id}|${clean(en)}`, { reason, source }]));
const priorReasons = new Map(prior.missingNames.map(row => Array.isArray(row) ? [row[0], row[3]] : [row.id, row.reason]));
const catalog = new Map(db.items.map(item => [item.id, item]));
const older = new Map(previous.items.map(item => [item.id, item]));
const dbNames = { en: data('items', 'en'), ko: data('items', 'ko') };
const sourceChecks = {
 'forever-db2': [link('items', 'enUS'), link('items')],
 'endgame-catalog': evidence.catalog.urls,
 'v295-gear-audit': ['research/item-localization-audit-v295.json'],
 'wowhead-tooltip': [tips.source],
};
const grades = ['하급', '일반', '고급', '희귀', '영웅', '전설', '유물', '계승품', '토큰'];
const slots = ['기타', '머리', '목', '어깨', '등', '가슴', '손목', '손', '허리', '다리', '발', '손가락', '장신구', '무기', '원거리'];
const hands = ['', '주장비', '한손', '보조장비', '양손'];
const keyFor = (id, name) => `item:${id}|${clean(name)}`;
const itemNames = manifest => new Map(manifest.entries.filter(row => /^item:\d+$/.test(row.key))
 .map(row => [`${row.key}|${clean(row.en)}`, row]));
const knownIds = new Set(current.entries.filter(row => /^item:\d+$/.test(row.key)).map(row => Number(row.key.slice(5))));
const beforeNames = itemNames(baseline);
const afterNames = itemNames(current);
const live = Object.fromEntries(Object.entries(observations).map(([environment, runs]) =>
 [environment, Object.fromEntries(Object.entries(runs).map(([phase, rows]) => [phase, new Map(rows.map(row => [row.id, row]))]))]));
const stringify = value => JSON.stringify(value);
const canonical = value => {
 if (Array.isArray(value)) return value.map(canonical);
 if (!value || typeof value !== 'object') return value;
 return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
};
const catalogHash = items => createHash('sha256').update(stringify(items)).digest('hex');
const totals = {}, sourceCounts = {}, unresolvedNames = [], unresolvedTooltips = [], changedItems = [], applicationGaps = [];
const nameStatus = row => row?.name === true ? 'korean' : row?.name === false ? 'english' : 'unchecked';
const tipStatus = row => row?.tooltip ?? 'unchecked';
const normalizedItem = item => stringify(canonical(item));
const bundled = read('research/source/assets/database/db.json');
const checkedCatalog = [bundled, previous, db].find(source => catalogHash(source.items) === tips.catalogSha256);
const checkedItems = new Map((checkedCatalog?.items ?? []).map(item => [item.id, normalizedItem(item)]));
const bundledItems = new Map(bundled.items.map(item => [item.id, normalizedItem(item)]));
const namedLoot = new Set(current.lootSourceNames.map(({ kind, id, en }) => `${kind}:${id}|${clean(en)}`));
const entityNames = Object.fromEntries(['zones', 'npcs', 'factions'].map(kind => [kind, new Map(db[kind].map(row => [row.id, row.name]))]));
const missingLoot = new Map();

for (const item of [...db.items].sort((a, b) => a.id - b.id)) {
 const { id, name: en, quality = 0 } = item;
 const original = older.get(id);
 const change = !original ? 'new' : normalizedItem(original) === normalizedItem(item) ? 'existing' : 'changed';
 const sameEvidence = checkedItems.get(id) === normalizedItem(item);
 const slot = item.type === 13 ? hands[item.handType] || '무기' : slots[item.type ?? 0] ?? `부위 ${item.type}`;
 const old = beforeNames.get(keyFor(id, en));
 const added = afterNames.get(keyFor(id, en));
 const nameRegistered = Boolean(added);
 const [beforeTip, afterTip] = sameEvidence ? tipChecks.get(id) ?? [] : [];
 const tooltip = {
  before: baseline.version === tips.beforeVersion ? beforeTip ?? 'unchecked' : 'unchecked',
  after: current.version === tips.afterVersion ? afterTip ?? 'unchecked' : 'unchecked',
  beforeLocaleRoute: baseline.version === tips.beforeVersion ? tips.beforeKoreanQuality.includes(quality) : null,
  afterLocaleRoute: bundledItems.has(id),
 };
 if (tooltip.before === 'complete' && !tooltip.beforeLocaleRoute) tooltip.before = 'unchecked';
 const seen = Object.fromEntries(Object.entries(live).map(([environment, phases]) =>
  [environment, Object.fromEntries(Object.entries(phases).map(([phase, rows]) => {
   const row = rows.get(id);
   return [phase, row?.en === en ? { name: nameStatus(row), tooltip: tipStatus(row) } : { name: 'unchecked', tooltip: 'unchecked' }];
  }))]));
 const grade = grades[quality] ?? `등급 ${quality}`;
 const count = totals[quality] ??= {
  grade, total: 0, beforeMissing: 0, added: 0, dataCorrections: 0, displayCorrections: 0, afterMissing: 0,
  tooltipEvidence: { before: { complete: 0, partial: 0, unchecked: 0 }, after: { complete: 0, partial: 0, unchecked: 0 } },
  browser: {},
 };
 count.total++;
 count.beforeMissing += Number(!old);
 count.afterMissing += Number(!added);
 if (!old && added) {
  count.added++;
  sourceCounts[added.method] = (sourceCounts[added.method] ?? 0) + 1;
 }
 if (old && added && old.ko !== added.ko) count.dataCorrections++;
 if (old && Object.values(seen).some(phases => phases.before?.name === 'english' && phases.after?.name === 'korean')) count.displayCorrections++;
 for (const phase of ['before', 'after']) count.tooltipEvidence[phase][tooltip[phase]]++;
 for (const [environment, phases] of Object.entries(seen)) {
  for (const [phase, result] of Object.entries(phases)) {
   const counts = (count.browser[environment] ??= {})[phase] ??= { name: {}, tooltip: {} };
   for (const kind of ['name', 'tooltip']) counts[kind][result[kind]] = (counts[kind][result[kind]] ?? 0) + 1;
  }
 }
 const identity = { id, en, quality, grade, slot, change, nameRegistered };
 for (const [environment, phases] of Object.entries(seen)) {
  if (old && phases.before?.name === 'english') applicationGaps.push({ ...identity, environment, phase: 'before', expected: old.ko });
  if (added && phases.after?.name === 'english') applicationGaps.push({ ...identity, environment, phase: 'after', expected: added.ko });
 }
 if (change !== 'existing') changedItems.push({ ...identity, tooltip: tooltip.after, koreanTooltipRoute: tooltip.afterLocaleRoute });
 if (!added) {
  const checkedSources = { 'forever-db2': !dbNames.en.has(id) ? 'no-id' : clean(dbNames.en.get(id)) !== clean(en) ? 'english-mismatch' : isKo(dbNames.ko.get(id)) ? 'korean-not-registered' : 'no-korean' };
  if (sameEvidence && catalogChecks.has(id)) checkedSources['endgame-catalog'] = catalogChecks.get(id);
  if (sameEvidence && priorReasons.has(id)) checkedSources['v295-gear-audit'] = priorReasons.get(id);
  if (tooltip.after !== 'unchecked') checkedSources['wowhead-tooltip'] = tooltip.after;
  const special = sameEvidence && evidence.targeted[id];
  if (special) checkedSources.targeted = special.sources;
  const reason = special?.reason ?? (knownIds.has(id) ? '같은 ID에 한국어 이름이 있으나 현재 WoWSims 영문명과 일치하지 않음'
   : checkedSources['forever-db2'] === 'korean-not-registered' || checkedSources['endgame-catalog'] === 'korean'
   ? '한국어 후보가 사전에 반영되지 않아 재확인 필요'
   : checkedSources['endgame-catalog'] === 'english-fallback' ? '포에버 한국어 카탈로그에서 영문 대체값 반환'
   : priorReasons.get(id) && sameEvidence ? priorReasons.get(id) : '현재 자료에서 ID와 영문명이 일치하는 한국어 이름 미확인');
  unresolvedNames.push({ ...identity, tooltip: tooltip.after, checkedSources, reason });
 }
 if (tooltip.after !== 'complete') unresolvedTooltips.push({
  ...identity, tooltip: tooltip.after,
  koreanTooltipRoute: tooltip.afterLocaleRoute,
  checkedSources: tooltip.after === 'partial' ? ['wowhead-tooltip'] : [],
  reason: tooltip.after === 'partial' ? '정확한 이름 교체 후에도 원문에 라틴 문자가 포함된 줄이 남음' : '현재 아이템의 한국어 툴팁 원문 미검사',
 });
 const registerSource = (kind, sourceId, sourceName) => {
  if (!sourceId || !sourceName) return;
  const key = `${kind}:${sourceId}|${clean(sourceName)}`;
  if (namedLoot.has(key)) return;
  if (!missingLoot.has(key)) missingLoot.set(key, { kind, id: sourceId, en: sourceName,
   reason: lootChecks.get(key)?.reason ?? '같은 ID와 영어 이름의 포에버 한국어 표기 미확인',
   checkedSources: lootChecks.has(key) ? [lootChecks.get(key).source] : [],
   itemIds: new Set(),
  });
  missingLoot.get(key).itemIds.add(id);
 };
 for (const { quest, drop, rep, soldBy } of item.sources ?? []) {
  if (quest) registerSource('quest', quest.id, quest.name);
  if (drop) {
   registerSource('zone', drop.zoneId, entityNames.zones.get(drop.zoneId));
   registerSource('npc', drop.npcId, entityNames.npcs.get(drop.npcId));
  }
  if (rep) registerSource('faction', rep.repFactionId, entityNames.factions.get(rep.repFactionId));
  if (soldBy) registerSource('npc', soldBy.npcId, soldBy.npcName);
 }
}

const percent = (numerator, denominator) => Number((100 * numerator / denominator).toFixed(2));
for (const total of Object.values(totals)) {
 total.nameCoveragePercent = {
  before: percent(total.total - total.beforeMissing, total.total),
  after: percent(total.total - total.afterMissing, total.total),
 };
 total.sourceTooltipCoveragePercent = Object.fromEntries(Object.entries(total.tooltipEvidence).map(([phase, row]) => [phase, percent(row.complete, total.total)]));
 for (const phases of Object.values(total.browser)) for (const row of Object.values(phases)) {
  const names = (row.name.korean ?? 0) + (row.name.english ?? 0);
  const tooltips = (row.tooltip.complete ?? 0) + (row.tooltip.partial ?? 0);
  row.nameCoveragePercent = names ? percent(row.name.korean ?? 0, names) : null;
  row.tooltipCoveragePercent = tooltips ? percent(row.tooltip.complete ?? 0, tooltips) : null;
 }
}
const optionNames = new Map((current.randomOptions ?? []).map(([id, en, ko]) => [id, { en, ko }]));
const usedOptionIds = new Set(db.items.flatMap(item => item.randomSuffixOptions ?? []));
const missingOptions = db.randomSuffixes.filter(row => usedOptionIds.has(row.id) && clean(optionNames.get(row.id)?.en) !== clean(row.name))
 .map(({ id, name: en }) => ({ id, en, reason: '현재 영문명과 일치하는 한국어 사전 항목 미확인' }));
const report = {
 versions: { before: baseline.version, after: current.version },
 catalog: { items: catalog.size, sha256: catalogHash(db.items) },
 sourceChecks,
 totals,
 sourceCounts,
 changes: { items: changedItems, removedIds: [...older.keys()].filter(id => !catalog.has(id)).sort((a, b) => a - b) },
 applicationGaps,
 suffixes: { total: usedOptionIds.size, missing: missingOptions },
 unresolvedLoot: [...missingLoot.values()].map(row => ({ ...row, itemIds: [...row.itemIds] })),
 unresolvedNames,
 unresolvedTooltips,
};
if (args.out) {
 const lines = (rows, key) => [`  "${key}": [`, rows.map(row => `    ${stringify(row)}`).join(',\n'), '  ]'].filter(Boolean).join('\n');
 const { unresolvedLoot, unresolvedNames, unresolvedTooltips, ...summary } = report;
 const output = JSON.stringify(summary, null, 2).slice(0, -2) + ',\n' +
  [lines(unresolvedLoot, 'unresolvedLoot'), lines(unresolvedNames, 'unresolvedNames'), lines(unresolvedTooltips, 'unresolvedTooltips')].join(',\n') +
  '\n}\n';
 fs.writeFileSync(args.out, output);
}
console.log(JSON.stringify({ versions: report.versions, totals, sourceCounts, unresolvedNames: unresolvedNames.length, unresolvedTooltips: unresolvedTooltips.length, unresolvedLoot: missingLoot.size, missingOptions: missingOptions.length, new: changedItems.filter(item => item.change === 'new').length, changed: changedItems.filter(item => item.change === 'changed').length, removed: report.changes.removedIds.length }, null, 2));
