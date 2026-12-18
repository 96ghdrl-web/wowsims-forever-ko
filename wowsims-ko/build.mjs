import fs from 'node:fs';
import { clean, data, enchantPoints, isKo, link } from '../research/game-data-v2.mjs';

const scriptFile = 'wowsims-forever-ko.user.js';
const manifestFile = 'wowsims-ko/verified-names.json';
const readText = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const metadata = readText(scriptFile).match(/^\/\/ ==UserScript==\n[\s\S]*?\n\/\/ ==\/UserScript==$/m)?.[0];
if (!metadata) throw new Error('유저스크립트 헤더가 없습니다.');

const base = JSON.parse(fs.readFileSync('research/verification.json', 'utf8'));
const db = JSON.parse(fs.readFileSync('research/source/assets/database/db.json', 'utf8'));
const descriptions = JSON.parse(fs.readFileSync('research/source/assets/enchants/descriptions.json', 'utf8'));
const supplement = JSON.parse(fs.readFileSync('research/v2/supplement.json', 'utf8'));
const pickerNames = JSON.parse(fs.readFileSync('research/v2/picker-names.json', 'utf8'));
const pickerSearchNames = JSON.parse(fs.readFileSync('research/v2/picker-item-search-names.json', 'utf8'));
const pickerTooltips = JSON.parse(fs.readFileSync('research/v2/picker-tooltips.json', 'utf8'));
const consumables = JSON.parse(fs.readFileSync('research/v24/consumables.json', 'utf8'));
const presets = JSON.parse(fs.readFileSync('research/v24/presets.json', 'utf8'));
const epics = JSON.parse(fs.readFileSync('research/v25/epics.json', 'utf8'));
const rareTooltips = JSON.parse(fs.readFileSync('research/v26/rare-tooltips.json', 'utf8'));
const noticeEffects = JSON.parse(fs.readFileSync('research/v26/notice-effects.json', 'utf8'));
const talentData = JSON.parse(fs.readFileSync('research/talents/verified.json', 'utf8'));
const localizationData = JSON.parse(fs.readFileSync('research/v29/verified.json', 'utf8'));
const damageAudit = JSON.parse(fs.readFileSync('research/v29/damage-audit.json', 'utf8'));
const gearLocalization = JSON.parse(fs.readFileSync('research/item-localization-v295.json', 'utf8'));
const gearAudit = JSON.parse(fs.readFileSync('research/item-localization-audit-v295.json', 'utf8'));
const remainingGear = JSON.parse(readText('research/item-localization-v296.json'));
const pickerScope = fs.readFileSync('research/v2/phase1-picker.txt','utf8')
 .split(/\r?\n/).filter(line=>line&&!line.startsWith('#')).map(line=>line.split('|')[1]);
const pickerItems = new Set(pickerScope.filter(s=>!s.startsWith('=')).flatMap(s=>s.split(',').map(Number)));
const items = { en:data('items','en'), ko:data('items','ko') };
const spells = { en:data('spells','en'), ko:data('spells','ko') };
const effects = { en:data('enchants','en'), ko:data('enchants','ko') };
const points = enchantPoints();
const entries = new Map();
const ambiguous = new Set();
const version = metadata.match(/^\/\/ @version[ \t]+([^\n]+)$/m)?.[1]?.trim();

function add(record, prefer = false) {
 if (!record.en || !isKo(record.ko)) return;
 const index = `${record.key}|${clean(record.en)}`;
 if (ambiguous.has(index)) return;
 const existing = entries.get(index);
 if (existing && existing.ko !== record.ko && !prefer) return;
 if (!existing || prefer) entries.set(index, record);
}
const fromDb = (table,id,expectedEnglish) => {
 const t = { items, spells, enchants:effects }[table];
 const en = t.en.get(id), ko = t.ko.get(id);
 if (clean(en) === clean(expectedEnglish) && isKo(ko)) return {en,ko,source:link(table),sourceId:id,method:'Forever client DB2'};
};

for(const r of base.results.filter(r=>r.verified)){
 add({key:`${r.kind}:${r.id}${r.def?':'+r.def:''}`,en:r.en,ko:r.ko,category:r.category,source:r.sources[1].url,method:'Wowhead Forever'});
}
for(const record of supplement) add(record);
for(const record of pickerNames) add(record);
for(const record of pickerSearchNames) add(record);
for(const record of presets.records) add(record);
for(const record of epics.records) add(record);
for(const record of talentData.records) add(record,true);
for(const record of localizationData.spellNames)add(record);
const requestedEpicNames = [
 {id:20134,en:'Skyfury Helm',ko:'성난하늘 투구',source:'https://azeroth.wiki/ko/forever/아이템/성난하늘-투구'},
 {id:1263,en:'Brain Hacker',ko:'파쇄의 도끼',source:'https://wow.kraplo.com/item?item_id=1263'},
];
for(const {id,en,ko,source} of requestedEpicNames){
 const item=db.items.find(row=>row.id===id&&row.quality===4&&clean(row.name)===clean(en));
 if(item)add({key:`item:${id}`,en:item.name,ko,source,sourceId:id,category:'epic-item-override',method:'User-supplied name corroborated by item reference'},true);
}
for(const record of consumables.names) add(record);
for(const item of db.items){
 const record = fromDb('items',item.id,item.name);
 if (record) add({...record,key:`item:${item.id}`,en:item.name,category:'item'},true);
}
const expandableGear = db.items.filter(item=>item.quality===2||item.quality===3);
const expandableById = new Map(expandableGear.map(item=>[item.id,item]));
for(const [id,en,ko,origin] of gearLocalization.names){
 const item=expandableById.get(id);
 const source=gearLocalization.sources[origin];
 if(!item||clean(item.name)!==clean(en)||!source)throw new Error(`Invalid gear localization record ${id}`);
 add({key:`item:${id}`,en,ko,source:source.replace('{id}',id),sourceId:id,category:'expanded-gear',method:origin},
   origin==='postmaster');
}
const gearById = new Map(db.items.map(item=>[item.id,item]));
for(const [id,en,ko,origin] of remainingGear.names){
 const item=gearById.get(id);
 const source=remainingGear.sources[origin];
 if(!item||clean(item.name)!==clean(en)||!isKo(ko)||!source)throw new Error(`Invalid remaining gear record ${id}`);
 add({key:`item:${id}`,en:item.name,ko,source:source.replace('{id}',id),sourceId:id,category:'remaining-gear',method:origin});
}

const verifiedNames = (key, en) => entries.get(`${key}|${clean(en)}`);
const equipped = new Map();
const tooltipEffectAliases = new Map();
const renderEffect = (name,id) => name?.replace(/\$k([1-3])/g,(token,n)=>points.get(id)?.[Number(n)-1] ?? token);
for(const enchant of db.enchants){
 const {itemId, spellId, effectId, name} = enchant;
 const spellIds = [...new Set([...(enchant.applySpellIds || []), spellId].filter(Boolean))];
 const itemName = items.en.get(itemId);
 const itemRecord = itemName && fromDb('items',itemId,itemName);
 if(itemRecord) add({...itemRecord,key:`item:${itemId}`,category:'enchant-item'},true);

 let nameRecord;
 for(const spell of spellIds){
  const record = fromDb('spells',spell,name) || verifiedNames(`spell:${spell}`,name);
  if (!record) continue;
  add({...record,key:`spell:${spell}`,category:'enchant'},true);
  nameRecord ||= record;
 }
 nameRecord ||= verifiedNames(`item:${itemId}`,name);
 // Formula items can be the link target for learnable enchants. Their verified
 // full names explicitly contain the English and Korean enchant names.
 if(!nameRecord){
  const formula = verifiedNames(`item:${itemId}`,`Formula: ${name}`);
  if(formula?.ko.startsWith('주문식: ')) nameRecord={...formula,en:name,ko:formula.ko.slice('주문식: '.length),sourceId:itemId};
 }
 if(nameRecord){
  for(const key of [`item:${itemId}`,`spell:${spellId}`].filter(k=>!k.endsWith(':0'))){
   add({...nameRecord,key,en:name,category:'enchant-picker',effectId,linkSourceId:nameRecord.sourceId || nameRecord.key});
  }
 }

 const originalEffect = renderEffect(effects.en.get(effectId),effectId);
 const shortEn = descriptions[effectId] || originalEffect;
 const shortKo = renderEffect(effects.ko.get(effectId),effectId);
 const numbers = s => (s.match(/[-+]?\d+/g)||[]).sort().join(',');
 const verifiedEffect = shortEn && isKo(shortKo) && !/\$|%s|%d/u.test(shortKo) && numbers(shortEn)===numbers(shortKo);
 if(!shortEn || (!verifiedEffect&&!nameRecord)) continue;
 const effectText = verifiedEffect ? shortKo : shortEn;
 const full = nameRecord?.ko;
 const display = !full || full===effectText || full.endsWith(` - ${effectText}`)
  ? full||effectText : `${full} · ${effectText}`;
 if(verifiedEffect){
  for(const alias of new Set([shortEn,originalEffect,shortKo].filter(Boolean).map(clean))){
   if(!tooltipEffectAliases.has(alias))tooltipEffectAliases.set(alias,new Map());
   tooltipEffectAliases.get(alias).set(effectId,{short:shortKo,display});
  }
 }
 // The short text is looked up via effectId by WoWSims. Scope this alias to
 // equipped enchant controls because picker labels use the spell/recipe name.
 for(const linkKey of [...spellIds.map(id=>`spell:${id}`),...(itemId?[`item:${itemId}`]:[])]){
  const key = `equipped:${linkKey}`;
  const record = {
   key,en:shortEn,ko:display,category:'equipped-enchant',
   source:verifiedEffect?link('enchants'):nameRecord.source,sourceId:effectId,
   method:verifiedEffect?'Forever client DB2':nameRecord.method,
   ...(full?{fullName:full,nameSource:nameRecord.source,nameSourceId:nameRecord.sourceId ?? nameRecord.key}:{}),
  };
  for(const type of [enchant.type,...(enchant.extraTypes||[])]){
   const byType = `equipped-type:${linkKey}:${type}`;
   const index = `${byType}|${clean(shortEn)}`;
   if(equipped.has(index)&&equipped.get(index).ko!==display) ambiguous.add(index);
   else equipped.set(index,{...record,key:byType});
  }
  const index = `${key}|${clean(shortEn)}`;
  const previous = equipped.get(index);
  if(previous&&previous.ko!==display){
   if(verifiedEffect&&previous.sourceId===effectId){
    equipped.set(index,{key,en:shortEn,ko:shortKo,category:'equipped-enchant',source:link('enchants'),sourceId:effectId,method:'Forever client DB2'});
   }else ambiguous.add(index);
  }else equipped.set(index,record);
 }
}
for(const record of equipped.values()) add(record);
// Keep the earlier release's global Crusader shorthand for contexts without a
// component identifier. The literal is separately confirmed in the effect table.
const crusader = fromDb('enchants',1900,'Crusader');
if(crusader) add({...crusader,key:'spell:20007',category:'enchant-short-name'});

// Settings uses explicit ActionIds for buffs, debuffs, and several spec controls.
// Add canonical names by ID. A missing Korean DB2 entry keeps the site's text.
const settingsSource = 'research/v24/ui/features/settings/model';
const settingsSpells = new Set();
for(const file of fs.readdirSync(settingsSource).filter(file=>file.endsWith('.ts'))){
 const source=fs.readFileSync(`${settingsSource}/${file}`,'utf8');
 for(const [,id] of source.matchAll(/ActionId\.fromSpellId\((\d+)\)/g))settingsSpells.add(Number(id));
}
for(const id of settingsSpells){
 const record=fromDb('spells',id,spells.en.get(id));
 if(record)add({...record,key:`spell:${id}`,category:'settings-spell'});
}
// Some controls link to the seal or form that applies the listed effect.
for(const [linkId,sourceId,en] of [
 [20308,20188,'Judgement of the Crusader'],
 [20349,20185,'Judgement of Light'],
 [20357,20186,'Judgement of Wisdom'],
 [24858,24907,'Moonkin Aura'],
]){
 const record=fromDb('spells',sourceId,en);
 if(record)add({...record,key:`spell:${linkId}`,category:'settings-spell'});
}

const native68=JSON.parse(readText('research/native68.json'));
for(const [type,table,list] of [['spell','SpellName',native68.records],['item','ItemSparse',[[12450,'Juju Flurry','돌풍의 부적'],[20520,'Dark Rune','암흑의 룬'],[21177,'Symbol of Kings','왕의 징표']]]]){
 for(const [id,en,ko] of list)if(!verifiedNames(type+':'+id,en))add({key:type+':'+id,en,ko,sourceId:id,category:type,method:'Forever DB2 '+native68.build,source:'https://wago.tools/db2/'+table+'/csv?build='+native68.build+'&locale=koKR'});
}
const raidSource='https://www.inven.co.kr/board/wow/6567/37883';
const raid68=JSON.parse(readText('research/raid-names68.json'));
const raidIds=new Set();
for(const {id,en,ko,method} of raid68){
 if(!Number.isSafeInteger(id)||!isKo(ko)||!en||raidIds.has(id)||verifiedNames('item:'+id,en))throw Error('Raid source conflict '+id);
 raidIds.add(id);
 add({key:'item:'+id,en,ko,category:'raid-gear',source:raidSource,sourceId:id,method:'Forever 1.0.68 + KR raid table · '+method});
}
const coffee=JSON.parse(readText('wowsims-ko/coffee-public.json'));
if(Object.keys(coffee).length!==2||
 !/^https:\/\/[a-z0-9]{20}\.supabase\.co\/rest\/v1\/rpc\/ko_coffee_prod_v1$/.test(coffee.url)||
 !/^sb_publishable_[\w-]{16,}$/.test(coffee.key)){
 throw new Error('Invalid public coffee endpoint');
}
const native85=JSON.parse(readText('research/native85.json'));
for(const [type,id,en,ko,source] of native85.entries)if(!verifiedNames(type+':'+id,en)){
 add({key:type+':'+id,en,ko,source,sourceId:id,category:type,method:'Forever v1.0.85 + Korean source'});
}
const rows = [...entries.values()];
const coveredItems = new Set(db.items.filter(i=>verifiedNames(`item:${i.id}`,i.name)).map(i=>i.id));
const coveredEnchants = db.enchants.filter(e=>verifiedNames(`item:${e.itemId}`,e.name)||verifiedNames(`spell:${e.spellId}`,e.name));
const coveredEffects = new Set(rows.filter(r=>r.category==='equipped-enchant').map(r=>r.sourceId));
const ui = JSON.parse(fs.readFileSync('wowsims-ko/ui-ko.json','utf8'));
const landingUi = JSON.parse(fs.readFileSync('wowsims-ko/landing-ko.json','utf8'));
const lootNames=[...localizationData.loot,{kind:'zone',id:16597,en:'Hyjal Summit',ko:'하이잘 정상',source:'https://wago.tools/db2/AreaTable/csv?build=1.60.1.71427&locale=koKR'}];
for(const [id,en,ko] of [[16871,'The Barrow Deeps','지하굴'],[2159,"Onyxia's Lair",'오닉시아의 둥지']]){
 if(!lootNames.some(r=>r.kind==='zone'&&r.id===id))lootNames.push({kind:'zone',id,en,ko,source:'https://wago.tools/db2/AreaTable/csv?build=1.60.1.71427&locale=koKR'});
}
for(const [kind,id,en,ko] of JSON.parse(readText('research/raid68.json'))){
 if(!lootNames.some(r=>r.kind===kind&&r.id===id))lootNames.push({kind,id,en,ko,source:id===10184?'https://nether.wowhead.com/forever/tooltip/npc/10184?locale=1':raidSource});
}
for(const row of native85.loot)if(!lootNames.some(e=>e.kind===row.kind&&e.id===row.id))lootNames.push(row);
const questSources=new Map(db.items.flatMap(item=>(item.sources||[]).filter(source=>source.quest).map(({quest})=>[quest.id,quest.name])));
for(const row of remainingGear.loot){
 if(row.kind!=='quest'||clean(questSources.get(row.id))!==clean(row.en)||!isKo(row.ko))throw new Error(`Invalid gear quest localization ${row.id}`);
 lootNames.push(row);
}
const randomOptions=gearLocalization.options.map(([id,en,ko])=>[id,en,ko]);
const knownOptionNames=new Map();
const knownOptionIds=new Set(randomOptions.map(([id])=>id));
for(const [,en,ko] of randomOptions){
 const key=clean(en);
 const previous=knownOptionNames.get(key);
 knownOptionNames.set(key,previous===undefined||previous===ko?ko:null);
}
for(const {id,name} of db.randomSuffixes){
 const ko=knownOptionNames.get(clean(name));
 if(ko&&!knownOptionIds.has(id))randomOptions.push([id,name,ko]);
}
const factionCsv=fs.readFileSync('research/v29/factions-ko.csv','utf8');
const factionNames=new Map([...factionCsv.matchAll(/^(\d+),(?:"([^"]*)"|([^,]*)),/gm)].map(match=>[Number(match[1]),match[2]??match[3]]));
for(const {id,name} of db.factions){
 const ko=factionNames.get(id);
 if(isKo(ko))lootNames.push({kind:'faction',id,en:name,ko,source:'https://wago.tools/db2/Faction/csv?build=1.60.1.71139&locale=koKR'});
}
const originalUi = JSON.parse(fs.readFileSync('research/v24/assets/locales/en/translation.json','utf8'));
const noticeKo = JSON.parse(fs.readFileSync('wowsims-ko/item-notices-ko.json','utf8'));
const noticeCatalog = originalUi.gear_tab.item_notices;
const noticeKeys = (tree,prefix='')=>Object.entries(tree).flatMap(([key,value])=>{
 const path=prefix+key;
 return typeof value==='string'?[path]:noticeKeys(value,path+'.');
});
const noticeTerms=key=>key.match(/\{\{\w+\}\}/g)?.sort().join(' ')||'';
const notices = noticeKeys(noticeCatalog).filter(key=>!key.startsWith('ordinal.')).map(key=>{
 const en=key.split('.').reduce((entry,part)=>entry[part],noticeCatalog);
 const ko=noticeKo[key];
 if(!ko||noticeTerms(en)!==noticeTerms(ko))throw Error(`Missing notice translation or token mismatch: ${key}`);
 return [en,ko];
});
const spellNoticeText = new Map();
const noticeOverrides = JSON.parse(fs.readFileSync('wowsims-ko/notice-effect-overrides-ko.json','utf8'));
const translatedNoticeEffects = [
 ...noticeEffects.records,
 ...noticeEffects.missing.filter(row=>row.en.trim()).map(row=>{
  const ko=noticeOverrides[row.id];
  if(!ko)throw Error(`Missing warning description: ${row.id} ${row.en}`);
  return {...row,ko,method:'Translation of the original WoWSims notice text'};
 }),
];
for(const {en,ko} of translatedNoticeEffects){
 const key=clean(en);
 if(!spellNoticeText.has(key))spellNoticeText.set(key,new Set());
 spellNoticeText.get(key).add(ko);
}
for(const [en,translations] of spellNoticeText){
 if(translations.size===1)notices.push([en,[...translations][0]]);
}
const tooltipStats = Object.fromEntries(Object.values(originalUi.common.stats).filter(name=>ui[name]).map(name=>[name,ui[name]]));
Object.assign(tooltipStats,{
 'Critical Strike Chance':'치명타율', 'Critical Strike Rating':'치명타 적중도',
 'Critical Strike':'치명타', 'Crit Chance':'치명타율', 'Spell Critical Strike Chance':'주문 극대화율',
 'Melee and Spell Critical Strike':'치명타 및 극대화율', 'Chance to Hit':'적중률',
 'Chance to Dodge':'회피율', 'Chance to Parry':'무기 막기 확률','Chance to Block':'방패 막기 확률',
 'All Resistances':'모든 저항력','All Stats':'모든 능력치',
 'Spell Damage and Healing':'주문 공격력 및 치유량','Healing and Spell Damage':'치유 및 주문 공격력',
 'Health Regeneration':'생명력 회복량','Mana Regeneration':'마나 회복량',
 'Hit Points':'생명력', 'Defense Skill':'방어 숙련도', 'Block Rating':'방패 막기 숙련도', 'Attack Speed':'공격 속도',
 ...Object.fromEntries(['Agility','Stamina','Spirit','Health','Mana','Strength','Intellect','Armor','Attack Power','Spell Damage','Spell Penetration','Spell Power','Weapon Skill','Arcane Resistance','Fire Resistance','Frost Resistance','Nature Resistance','Shadow Resistance'].filter(name=>ui[name]).map(name=>[name,ui[name]])),
});
const tooltipEffects = Object.fromEntries([...tooltipEffectAliases].map(([alias,entries])=>{
 const effects=[...entries.values()];
 const shorts=new Set(effects.map(entry=>entry.short));
 const displays=new Set(effects.map(entry=>entry.display));
 return [alias,{
  short:shorts.size===1?effects[0].short:null,
  equipped:displays.size===1?effects[0].display:null,
  byId:Object.fromEntries([...entries].map(([id,entry])=>[id,entry.display])),
 }];
}));
const talentTooltipOverrides = talentData.missingRanks.map(row=>{
 if(row.key!=='spell:16757:135300'||![1,2].includes(row.rank))throw Error(`Missing Korean talent effect: ${row.key} rank ${row.rank}`);
 const percent=row.rank*10;
 const en=`Increases the range of your Frostbolt, Ice Lance, and Blizzard spells and the radius of your Frost Nova and Cone of Cold spells by ${percent}%.`;
 const ko=`얼음 화살, 얼음창, 눈보라의 사정거리와 얼음 회오리, 냉기 돌풍의 효과 반경이 ${percent}%만큼 증가합니다.`;
 return {...row,en,ko,source:`https://www.wowhead.com/forever/ko/spell=16757?def=135300&rank=${row.rank}`};
});
const talentRanks = new Map();
for(const {key,rank} of [...talentData.tooltips,...talentTooltipOverrides]){
 if(!talentRanks.has(key))talentRanks.set(key,[]);
 talentRanks.get(key).push(rank);
}
const counts = {
 items:coveredItems.size, totalItems:db.items.length,
 enchants:coveredEnchants.length, totalEnchants:db.enchants.length,
 equippedEffects:coveredEffects.size,
 ui:Object.keys(ui).length, entries:rows.length,
 landingUi:Object.keys(landingUi).length,
 pickerItems:pickerItems.size, localizedPickerItems:[...pickerItems].filter(id=>coveredItems.has(id)).length,
 pickerEnchantTooltips:pickerTooltips.coverage.localized,
 consumableNames:consumables.names.length,
 consumableTooltips:consumables.tooltips.length,
 phase1PresetNewItems:presets.records.length,
 phase1PresetItems:presets.eligible,
 epicItems:epics.count,
 epicNewNames:epics.records.length+requestedEpicNames.filter(({id,en})=>verifiedNames(`item:${id}`,en)?.category==='epic-item-override').length,
 epicLocalizedTooltips:epics.tooltips.length,
 rareItems:rareTooltips.count,
 rareKoreanTooltipRoutes:rareTooltips.available.length,
 sharedEnchantEffects:tooltipEffectAliases.size,
 itemNoticeMessages:Object.keys(noticeKo).length,
 itemNoticeSpellEffects:[...spellNoticeText.values()].filter(values=>values.size===1).length,
 talentNames:talentData.records.length, totalTalents:talentData.totalTalents,
 talentTooltipRanks:[...talentRanks.values()].reduce((count,ranks)=>count+ranks.length,0),
 totalTalentRanks:talentData.totalRanks,
 lootSourceNames:lootNames.length, settingsResultsSpells:localizationData.spellNames.length,
 settingsResultsTooltips:localizationData.spellTooltips.length,
 checkedDamageTooltips:damageAudit.examined, correctedDamageTooltips:damageAudit.verified.length,
};
const manifest = {
 version, clientBuild:'1.60.1.71139', sourceCommit:base.sourceCommit,
 checkedAt:'2026-12-04', counts,
 policy:'Match the Forever ID and English identity. Prefer Korean Forever client DB2 and corroborated Forever sources. The gear expansion uses Classic DB2 only for names with matching ID and English identity, never for stats or effects.',
 entries:rows,
 enchantTooltipSources:pickerTooltips.records,
 consumableTooltipSources:consumables.tooltips,
 unverifiedConsumableNames:consumables.missingNames,
 unverifiedConsumableTooltips:consumables.missingTooltips,
 phase1Presets:{
  checked:presets.presets, alreadyLocalized:presets.alreadyLocalized,
  unverified:presets.missing, unresolvedGearReferences:presets.unmatched,
 },
 epicTooltipSources:epics.tooltips,
 unverifiedEpicNames:epics.missing.filter(([id,en])=>!verifiedNames(`item:${id}`,en)),
 unverifiedEpicTooltips:epics.missingTooltips,
 rareTooltipSources:rareTooltips.available,
 expandedGearSource:'research/item-localization-v295.json',
 expandedGearAudit:{path:'research/item-localization-audit-v295.json',counts:gearAudit.counts},
 unverifiedRareTooltips:rareTooltips.missing,
 itemNoticeEffectSources:translatedNoticeEffects,
 talentTooltipSources:talentData.tooltips,
 talentTooltipOverrides,
 unverifiedTalentNames:talentData.missingNames,
 lootSourceNames:lootNames,
 randomOptions,
 unverifiedLootSources:localizationData.missingLoot.filter(row=>!lootNames.some(known=>row.kind===known.kind&&row.id===known.id&&clean(row.en)===clean(known.en))),
 correctedDamageTooltips:damageAudit.verified,
 unverifiedItems: db.items.filter(i=>!coveredItems.has(i.id)).map(({id,name})=>[id,name]),
 unverifiedEnchantOptions: db.enchants.filter(e=>!coveredEnchants.includes(e)).map(({effectId,itemId,spellId,name})=>({effectId,itemId,spellId,name})),
};
const manifestText = JSON.stringify(manifest,null,2)+'\n';
const template = readText('wowsims-ko/userscript.template.js');
const packedNames = rows.map(({key,en,ko})=>`    ${JSON.stringify([key,en,ko])}`).join(',\n');
const packedTypes = Object.entries(Object.fromEntries([...db.items,...raid68.map(i=>({...i,type:i.slot}))].map(i=>[i.id,i.type])));
const typeLines = Array.from({length:Math.ceil(packedTypes.length/16)},(_,i)=>
 `    ${packedTypes.slice(i*16,i*16+16).map(([id,type])=>`${id}:${type}`).join(',')}`);
const output = template.replace('/*__METADATA__*/',()=>metadata)
 .replace('/*__PATTERNS68__*/',()=>JSON.stringify([...new Map([...native68.patterns,...native85.patterns])]))
 .replace('/*__SET85__*/',()=>JSON.stringify(native85.display))
 .replace('/*__FOOD_EFFECTS__*/',()=>readText('wowsims-ko/food-effects.js'))
 .replace('/*__COFFEE__*/',()=>readText('wowsims-ko/coffee-public.js').replace('/*__COFFEE_CONFIG__*/',()=>JSON.stringify(coffee)))
 .replace('/*__NATIVE68__*/',()=>JSON.stringify({...native68.lines,...native85.lines}))
 .replace('/*__VERIFIED_DATA__*/',()=>`[\n${packedNames}\n  ]`)
 .replace('/*__RANDOM_AFFIXES__*/',()=>JSON.stringify(randomOptions))
 .replace('/*__GEAR_TOOLTIP_NAMES__*/',()=>JSON.stringify(gearLocalization.tooltipNameCorrections.map(({id,previous,current})=>[`item:${id}`,previous,current])))
 .replace('/*__GITHUB_RELEASES__*/',()=>readText('wowsims-ko/github-releases.js'))
 .replace('/*__ENCHANT_TOOLTIPS__*/',()=>JSON.stringify(Object.fromEntries(pickerTooltips.records.map(r=>[r.key,r.target])),null,2))
 .replace('/*__CONSUMABLE_TOOLTIPS__*/',()=>JSON.stringify(consumables.tooltips.map(r=>r.key)))
 .replace('/*__GEAR_TOOLTIPS__*/',()=>JSON.stringify(db.items.map(item=>item.id)))
 .replace('/*__TOOLTIP_EFFECTS__*/',()=>JSON.stringify(tooltipEffects))
 .replace('/*__TALENT_TOOLTIP_RANKS__*/',()=>JSON.stringify(Object.fromEntries(talentRanks)))
 .replace('/*__LOOT_SOURCE_NAMES__*/',()=>JSON.stringify(lootNames.map(({kind,id,en,ko})=>[kind,id,en,ko])))
 .replace('/*__SKILL_TOOLTIP_IDS__*/',()=>JSON.stringify(localizationData.spellTooltips))
 .replace('/*__CORRECTED_DAMAGE__*/',()=>JSON.stringify(damageAudit.verified))
 .replace('/*__TALENT_TOOLTIP_OVERRIDES__*/',()=>JSON.stringify(Object.fromEntries(talentTooltipOverrides.map(({en,ko})=>[en,ko]))))
 .replace('/*__ITEM_NOTICES__*/',()=>JSON.stringify(notices))
 .replace('/*__TOOLTIP_STATS__*/',()=>JSON.stringify(tooltipStats))
 .replace('/*__ITEM_TYPES__*/',()=>`{\n${typeLines.join(',\n')}\n  }`)
 .replace('/*__UI_DATA__*/',()=>JSON.stringify(ui,null,2))
 .replace('/*__LANDING_UI__*/',()=>JSON.stringify(landingUi,null,2));
if (process.argv.includes('--check')) {
 for (const [file, expected] of [[scriptFile, output], [manifestFile, manifestText]]) {
  if (readText(file) !== expected) throw new Error(`${file}은 개발 원본에서 생성된 결과와 다릅니다.`);
 }
} else {
 fs.writeFileSync(scriptFile,output);
 fs.writeFileSync(manifestFile,manifestText);
}
console.log(counts);
