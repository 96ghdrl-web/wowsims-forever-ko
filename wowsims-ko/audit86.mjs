import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const [dbFile,tooltipsFile,previousFile,previousTipsFile,output]=process.argv.slice(2);
if(!output)throw Error('Expected v1.0.86 db, tooltip data, v1.0.85 db, tooltip data and output.');
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const db=read(dbFile),tips=read(tooltipsFile),previous=read(previousFile),previousTips=read(previousTipsFile);
const manifest=read('wowsims-ko/verified-names.json'),ui=read('wowsims-ko/ui-ko.json'),landing=read('wowsims-ko/landing-ko.json');
const audit85=read('research/audit85.json');
const name=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const keys=new Set(manifest.entries.map(r=>r.key+'|'+name(r.en)));
const byLoot=new Set(manifest.lootSourceNames.map(r=>r.kind+':'+r.id+'|'+name(r.en)));
const measure=(list,predicate)=>({total:list.length,direct:list.filter(predicate).length});
const hasName=kind=>row=>keys.has(kind+':'+row.id+'|'+name(row.name));
const itemKnown=hasName('item');
const group=(list,predicate)=>Object.fromEntries([...new Set(list.map(i=>i.quality))].sort().map(q=>[q,measure(list.filter(i=>i.quality===q),predicate)]));
const delta={};
for(const [kind,rows] of Object.entries(db)){
 if(!Array.isArray(rows))continue;
 const key=x=>x.id??x.effectId;
 const old=new Map((previous[kind]||[]).map(x=>[key(x),x]));
 delta[kind]={total:rows.length,added:rows.filter(x=>!old.has(key(x))).map(x=>[key(x),x.name]),
   changed:rows.filter(x=>old.has(key(x))&&JSON.stringify(x)!==JSON.stringify(old.get(key(x)))).length};
}
const nativeResources=Object.entries(tips.spells).filter(([,row])=>row.d?.some(value=>typeof value==='string'&&/Must remain seated while (?:eating|drinking)/.test(value)));
const translated=runInNewContext(readFileSync('wowsims-ko/food-effects.js','utf8')+'\nfoodEffect;');
const food=nativeResources.map(([id,t])=>[id,t.d.map(p=>typeof p==='string'?p:'123').join('').replace(/\s+/g,' ').trim()]);
const changedTooltips=Object.fromEntries(Object.entries(tips).map(([kind,rows])=>[kind,
 Object.keys(rows).filter(id=>JSON.stringify(rows[id])!==JSON.stringify(previousTips[kind]?.[id]))]));
const quests=[...new Map(db.items.flatMap(row=>(row.sources||[]).flatMap(s=>s.quest?[[s.quest.id,s.quest]]:[]))).values()];
const coverage={
  inventory:measure(db.items,itemKnown),quality:group(db.items,itemKnown),
  consumables:measure(db.consumables,itemKnown),
  spellNames:measure(db.spellIcons,hasName('spell')),
  enchants:measure(db.enchants,r=>keys.has('item:'+r.itemId+'|'+name(r.name))||keys.has('spell:'+r.spellId+'|'+name(r.name))),
  sources:Object.fromEntries([['zone',db.zones],['npc',db.npcs],['quest',quests]].map(([kind,rows])=>[kind,measure(rows,row=>byLoot.has(kind+':'+row.id+'|'+name(row.name)))])),
  suffixes:db.randomSuffixes.length,
  sets:Object.keys(tips.sets).length,
  talentRankReference:audit85.talentRanks,
  uiEntries:Object.keys(ui).length,
  landingEntries:Object.keys(landing).length,
  foodRules:measure(food,([,line])=>Boolean(translated(line))),
};
const previousMissing=new Set(audit85.inventory.missing.map(([id])=>id));
const updatedMissing=db.items.filter(row=>!itemKnown(row)).map(row=>[row.id,row.name,previousMissing.has(row.id)?'같은 ID·원문에서 검증된 한국어 표기 미확보':'새 ID 또는 변경 원문의 한국어 표기 미확보']);
writeFileSync(output,JSON.stringify({upstream:'v1.0.86',delta,changedTooltips,coverage,
  remainingItems:updatedMissing,foodRulesMissing:food.filter(([,line])=>!translated(line)),
  priorMissingReviewed:db.items.filter(row=>previousMissing.has(row.id)).length},null,2)+'\n');
console.log(coverage);
