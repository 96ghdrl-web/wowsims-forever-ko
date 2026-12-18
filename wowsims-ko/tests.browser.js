(async()=>{
 const root=document.querySelector('#fixtures'),results=document.querySelector('#results');
 let passed=0,failed=0;
 const flush=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,0))));
 const check=(name,value)=>{const li=document.createElement('li');li.textContent=(value?'PASS: ':'FAIL: ')+name;results.append(li);value?passed++:failed++;};
 const fixture=(tag,attrs,text)=>{const el=document.createElement(tag);for(const[k,v]of Object.entries(attrs))el.setAttribute(k,v);if(text!==undefined)el.textContent=text;root.append(el);return el;};
 const anchor=(id,text,kind='item')=>fixture('a',{href:`https://wowhead.com/forever/${kind}=${id}`},text);
 const text=(el)=>el.textContent;
 const controls=document.querySelector('#wowsims-ko-controls').shadowRoot;
 const buttons=()=>controls.querySelectorAll('.bar button');
 const versionLine=controls.querySelector('.version');
 const releasesLink=versionLine.querySelector('a');
 const updateLink=controls.querySelector('.update-link');
 const officialLine=controls.querySelector('.official-version');
 check('버전 정보가 없는 테스트 환경의 업데이트 링크',versionLine.textContent==='한글패치 · 업데이트 내역'&&
   releasesLink.href==='https://github.com/96ghdrl-web/wowsims-forever-ko/releases'&&releasesLink.target==='_blank');
 check('버전 표시줄이 버튼 아래에 배치됨',buttons()[0].getBoundingClientRect().bottom<=versionLine.getBoundingClientRect().top);
 check('고정 설치 링크가 버전 표시줄 아래에 배치됨',versionLine.getBoundingClientRect().bottom<=updateLink.getBoundingClientRect().top&&
   updateLink.href==='https://github.com/96ghdrl-web/wowsims-forever-ko/releases/latest/download/wowsims-forever-ko.user.js'&&updateLink.target==='_blank');
 check('공식 최신 릴리스 링크와 확인되지 않은 실행 버전 생략',officialLine.textContent==='WoWSims 공식 최신 릴리스'&&
   officialLine.querySelector('a').href==='https://github.com/wowsims/forever/releases/latest');
 const known=anchor(227021,'Face of The Five Thunders');
 const originalNode=known.firstChild;
 let clicked=0;known.addEventListener('click',e=>{e.preventDefault();clicked++;});
 const href=known.href;
 const unknown=anchor(9999998,'Unverified gear');
 const fordring=anchor(15411,'Mark of Fordring');
 const wrongId=anchor(9999999,'Face of The Five Thunders');
 const wrongName=anchor(227021,'Face of Something Else');
 const classic=fixture('a',{href:'https://wowhead.com/classic/item=227021'},'Face of The Five Thunders');
 const impostor=fixture('a',{href:'https://wowhead.com.evil.invalid/forever/item=227021'},'Face of The Five Thunders');
 const nested=anchor(227021,'');const span=document.createElement('span');span.textContent='Face of The Five Thunders';nested.append(span);
 const img=document.createElement('img');img.alt='';nested.prepend(img);
 const rank=anchor(17364,'Stormstrike (Rank 1)','spell');
 const enchant=anchor(20007,'Enchant Weapon - Crusader','spell');
 const shortEnchant=anchor(20007,'Crusader','spell');
 const equipped=anchor(1254772,'Attack Power +10 and Armor +40','spell');
 equipped.dataset.testid='item-picker-enchant';
 const separateSpell=anchor(1254772,'Attack Power +10 and Armor +40','spell');
 const menu=fixture('button',{role:'tab','aria-controls':'unchanged-panel-id'},'Gear');
 const settings=fixture('label',{'for':'sample-search'},'Input Delay');
 const nativeSearch=fixture('input',{id:'sample-search',placeholder:'Search',value:'Gear'});
 const enchantPanel=fixture('div',{id:'gear-picker-selector-modal-enchants'});
 const recipe=anchor(16252,'Enchant Weapon - Crusader');
 recipe.dataset.testid='selector-modal-list-item-link';
 recipe.setAttribute('data-wowhead','domain=forever&lvl=60');
 enchantPanel.append(recipe);
 const recipeOutside=anchor(16252,'Formula: Enchant Weapon - Crusader');
 recipeOutside.dataset.testid='selector-modal-list-item-link';
 const searchPane=(label,rows)=>{
   const pane=fixture('div',{id:`test-${label.toLowerCase().replaceAll(' ','')}`,'data-testid':'selector-modal-tab-pane'});
   const input=document.createElement('input');
   input.dataset.testid='selector-modal-search';
   input.__reactFiber$fixture={return:{memoizedProps:{tab:{label,itemData:rows}}}};
   pane.append(input);
   return {pane,input};
 };
 const row=(id,item)=>({id,item,searchText:item.name});
 const gearSearchRow=row(227021,{id:227021,name:'Face of The Five Thunders'});
 const greenSearchRow=row(10182,{id:10182,name:"Swashbuckler's Breastplate",randomSuffixOptions:[12718,12727]});
 const enchantKit=row(9991,{effectId:9991,itemId:252488,spellId:0,name:'Forceful Rugged Armor Kit'});
 const enchantSpell=row(1900,{effectId:1900,itemId:0,spellId:20007,name:'Enchant Weapon - Crusader'});
 const unknownEnchant=row(9992,{effectId:9992,itemId:252488,spellId:0,name:'Unverified Armor Kit'});
 const itemsSearch=searchPane('Items',[gearSearchRow,greenSearchRow]);
 const enchantsSearch=searchPane('Enchants',[enchantKit,enchantSpell,unknownEnchant]);
 const optionRow=row(12718,{id:12718,name:'of the Eagle'});
 const suffixSearch=searchPane('Random Suffix',[optionRow]);
 const green=anchor(10182,"Swashbuckler's Breastplate");
 const postmaster=anchor(13388,"The Postmaster's Tunic");
 const suffix=fixture('a',{href:'https://wowhead.com/forever/item=10182?bonus=12718','data-testid':'selector-modal-list-item-link'},'of the Eagle');
 const greenEquipped=fixture('a',{href:'https://wowhead.com/forever/item=10182?bonus=12718','data-testid':'item-picker-name-container'},"Swashbuckler's Breastplate");
 greenEquipped.append(' of the Eagle');
 const searchIn=(tab,query)=>{
   for(const {pane} of [itemsSearch,enchantsSearch,suffixSearch])pane.toggleAttribute('data-active',pane===tab.pane);
   tab.input.value=query;
   tab.input.dispatchEvent(new Event('input',{bubbles:true}));
 };
 const tooltipParams=el=>new URLSearchParams(el.getAttribute('data-wowhead'));
 const consumeSettings=fixture('section',{'data-block':'consumes-settings'});
 const consumeMenu=fixture('ul',{'data-testid':'icon-enum-picker-menu',role:'menu'});
 const flask=anchor(13512,'Flask of Supreme Power');
 consumeSettings.append(flask);
 const potion=anchor(13444,'');
 potion.setAttribute('aria-label','Major Mana Potion');
 potion.setAttribute('data-wowhead','item=13444&domain=forever&lvl=60');
 consumeMenu.append(potion);
 const unrelatedPotion=anchor(13444,'Major Mana Potion');
 const stat=fixture('span',{},'Ranged Attack Power');
 const targetLabel=fixture('button',{},'New Target');
 const presetGear=anchor(11815,'Hand of Justice');
 const epic=anchor(252483,'Dawn Armor');
 epic.href+='?level=60';
 epic.setAttribute('data-wowhead','item=252483&domain=forever&dataEnv=16&ilvl=61&ench=8488&pcs=252483:227002');
 epic.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));
 const wowTip=fixture('div',{class:'wowhead-tooltip'});
 wowTip.innerHTML='<table><tr><td><!--nstart--><b class="q4">[Dawn Armor]</b><!--nend--><br><span data-stat><!--stat4-->+17 Strength</span><br><span data-buff>Equip: Increases your critical strike chance by 2%.</span><br><span data-effect class="q2"><!--ee9:0:0:0:0:0-->Attack Power +8 and Armor +32</span><br><span data-unknown>This strange item has an unverified effect.</span></td></tr></table>';
 const commonTip=fixture('div',{role:'tooltip'},'Armor +40');
 const skyfury=anchor(20134,'Skyfury Helm');
 const brainHacker=anchor(1263,'Brain Hacker');
 const statSentences=[
  ['Equip: Improves your chance to hit by 0.6%','착용 효과: 적중률 0.6% 증가'],
  ['Improves your chance to hit by 1%.','적중률 1% 증가'],
  ['Improves your chance to get a critical strike by 1.0%.','치명타 및 극대화율 1.0% 증가'],
  ['Increases your chance to get a critical strike with spells by 2%.','주문 극대화율 2% 증가'],
  ['Increases your attack power by 28.','전투력 28 증가'],
  ['+16 Attack Power.','전투력 +16'],
  ['Reduces chance to be Dodged or Parried by 0.6%.','공격이 회피되거나 무기로 막힐 확률 0.6% 감소'],
  ['Increases healing done by up to 53.','치유량 최대 53 증가'],
  ['Increases damage done by Shadow spells and effects by up to 14.','암흑 주문 공격력 최대 14 증가'],
  ['Restores +7 mana per 5 sec.','5초마다 마나 +7 회복'],
  ['Restores +4 health per 5 sec.','5초마다 생명력 +4 회복'],
  ['Increases your chance to hit by 2% while fighting Undead.','Increases your chance to hit by 2% while fighting Undead.'],
 ].map(([en,ko])=>[fixture('div',{role:'tooltip'},en),en,ko]);
 const rareTip=fixture('div',{class:'wowhead-tooltip'});
 const loot=fixture('a',{href:'https://wowhead.com/forever/npc=9218'});
 loot.append(document.createTextNode('Blackrock Spire'),document.createTextNode(' (Dungeon)'),document.createElement('br'),document.createTextNode('Spirestone Battle Lord'));
 const remainingGear=[
  [279850,'Curio-Adorned Necklace','진귀품 장식 목걸이'],
  [273049,"Archmagister's Faceted Pendant",'고위 마법학자의 다면 펜던트'],
  [14558,"Lady Maye's Pendant",'마예 부인의 펜던트'],
  [1443,'Jeweled Amulet of Cainwyn','케인윈의 보석 아뮬렛'],
  [286614,"Gruff's Tough Tongue","Gruff's Tough Tongue"],
 ].map(([id,en,ko])=>({el:anchor(id,en),ko,id}));
 const questLoot=anchor(94998,'Quest','quest');
 questLoot.append(document.createElement('br'),document.createTextNode('Curios of Curiosity'));
 const manyNpcLoot=anchor(16842,'Multiple NPCs','zone');
 const combinedLoot=anchor(16544,'City of Dalaran (Dungeon)','zone');
 const newQuestLoot=anchor(93971,'Farholde Scouting Report','quest');
 const unknownRep=anchor(999999,'Unknown Reputation Name - Friendly','faction');
 const whiteGear=anchor(2505,'Polished Shortbow');
 const legendaryGear=anchor(19019,'Thunderfury, Blessed Blade of the Windseeker');
 const restoreGear=fixture('p',{},'If the problem persists, save any un-saved data, click the gear icon to open your sim options, then click the "Restore Defaults".');
 const gearModal=fixture('div',{'data-testid':'selector-modal'});
 const sortLabel=fixture('button',{'aria-label':'EP, sorted descending'},'EP, sorted descending');
 const headers=fixture('div',{'data-testid':'selector-modal-list-labels'});
 const sortDetail=fixture('span',{'class':'sr-only'});
 sortDetail.append(document.createTextNode(', '),document.createTextNode('sorted descending'));
 headers.append(sortDetail);
 const moreSources=fixture('button',{'data-testid':'item-source-more','aria-label':'3 more sources'},'+3');
 gearModal.append(sortLabel,headers,moreSources);
 const buffGroup=fixture('div',{'data-testid':'buff-settings'});
 const fortitude=anchor(10938,'Power Word: Fortitude','spell');buffGroup.append(fortitude);
 const buffTip=fixture('div',{role:'tooltip'});
 buffTip.append(document.createTextNode('Buffs provided by '),document.createElement('strong'),document.createTextNode(' party/raid members.'));
 buffTip.querySelector('strong').textContent='other';
 const oldProc='Wounds the target for 2692 damage and deals an additional 350 damage every 1 sec for 10 sec.';
 const gearCorrection=anchor(13285,'The Blackrock Slicer');
 const damageTip=fixture('div',{class:'wowhead-tooltip'},oldProc);
 rareTip.innerHTML='<table><tr><td>Head</td><th>Leather</th></tr><tr><td>Shoulder</td><th>Mail</th></tr><tr><td>Two-Hand</td><th>Axe</th></tr><tr><td>Wrist</td><th>Cloth</th></tr><tr><td>Legs</td><th>Plate</th></tr></table><span data-split>Equip: Increases damage and healing done by magical spells and effects by up to <span><!--rtg41-->8</span>.</span><br><span data-regen>Restores +<!--rtg43-->3 mana per 5 sec.</span><br><span data-defense>Equip: Increased Defense +<!--rtg12-->6.</span><br><span data-pierce>Equip: Your spells pierce <!--rtg47-->3 Magical Resistance.</span><br><span data-source>Dropped by: Atal’arion</span><br><span data-timer>(Proc chance: 2%, 1m cooldown)</span>';
 const splitNumber=rareTip.querySelector('[data-split] span').lastChild;
 const warningTip=fixture('div',{role:'tooltip'});
 warningTip.innerHTML='<p>This item set has the following warnings:</p><ul><li>3-piece: <p>In-game validation needed.</p><p>Assuming that it can proc from Windfury.</p>In-game validation needed. Currently using an observed non-final chance of 10.7%.</li><li>Proc rate: 1.25 PPM</li><li>Lowers the Attack Power of the target by 40 for 1min.</li><li>Harmful spell casts sear the target for 7 Fire damage.</li></ul><p>This item <span class="font-bold">is</span> implemented, but detailed proc behavior will be confirmed on PTR.</p>';
 const mask=anchor(13404,'Mask of the Unforgiven');
 const specFixtures=[
  ['druid/balance','Balance','조화'],['druid/feralcat','Feral Cat','야성 (표범)'],['druid/feralbear','Feral Bear','야성 (곰)'],['druid/restoration','Restoration','회복'],
  ['paladin/holy','Holy','신성'],['paladin/protection','Protection','보호'],['paladin/retribution','Retribution','징벌'],
  ['priest/dps','DPS','공격 담당'],['priest/healer','Healer','치유 담당'],['shaman/elemental','Elemental','정기'],
  ['shaman/enhancement','Enhancement','고양'],['shaman/restoration','Restoration','복원'],['warrior/dps','DPS','공격 담당'],['warrior/protection','Protection','방어'],
  ...['hunter','mage','rogue','warlock'].map(job=>[job+'/dps','All Specializations','모든 전문화']),
 ].map(([path,en,ko])=>{
  const href=`/forever/${path}/`;
  const link=fixture('a',{href,'data-testid':'sim-link',role:'menuitem'});
  const title=fixture('span',{'data-testid':'sim-link-title'},en);
  link.append(title);
  return {link,href,title,en,ko};
 });
 const dpsMetric=fixture('th',{},'DPS');
 const plannerStatus=fixture('span',{'data-testid':'launch-status-label'},'Phase 1 - Gear Planner');
 const newItem=anchor(15062,'Devilsaur Leggings');
 const boot=fixture('div',{'data-testid':'item-picker-root'},'');
 const bootIcon=anchor(273336,'');bootIcon.dataset.testid='item-picker-icon';
 const bootEnchant=anchor(13823,'Agility +7','spell');bootEnchant.dataset.testid='item-picker-enchant';
 boot.append(bootIcon,bootEnchant);
 const unknownGameWord=anchor(9999997,'Haste');
 const metric=fixture('div',{'data-testid':'metrics-action'},'');
 const metricIcon=document.createElement('a');metricIcon.href='https://wowhead.com/forever/spell=17364';metricIcon.dataset.testid='metrics-action-icon';
 const metricName=document.createElement('span');metricName.dataset.testid='metrics-action-name';metricName.textContent='Stormstrike';metric.append(metricIcon,metricName);
 const talent=fixture('a',{href:'https://wowhead.com/forever/spell=16255?def=134214&rank=3','data-testid':'talent-picker-root','data-points':'3','data-max-points':'5'},'3/5');
 const wrongDef=fixture('a',{href:'https://wowhead.com/forever/spell=16255?def=999&rank=3','data-testid':'talent-picker-root'},'3/5');
 const arctic=fixture('a',{href:'https://wowhead.com/forever/spell=16757?def=135300&rank=1','data-testid':'talent-picker-root','data-points':'0','data-max-points':'2'},'0/2');
 const tree=fixture('span',{'data-testid':'talent-tree-title'},'Restoration');
 const arcticTooltip=fixture('div',{class:'wowhead-tooltip'},'Increases the range of your Frostbolt, Ice Lance, and Blizzard spells and the radius of your Frost Nova and Cone of Cold spells by 10%.');
 const area=document.createElement('textarea');area.value='Stormstrike';rank.append(area);
 const edit=document.createElement('span');edit.contentEditable='true';edit.textContent='Stormstrike';rank.append(edit);
 const code=document.createElement('code');code.textContent='Stormstrike';rank.append(code);
 const option=fixture('button',{type:'button'},'');const icon=document.createElement('a');icon.href='https://wowhead.com/forever/spell=8042';option.append(icon,document.createTextNode('Earth Shock (Rank 7)'));
 const attr=anchor(17364,'Stormstrike','spell');attr.title='Stormstrike';attr.setAttribute('aria-label','Edit rotation');
 await flush();
 check('검증된 이름 번역',text(known)==='우레의 안면');
 check('원래 Text 노드 보존',known.firstChild===originalNode);
 check('아이템 링크와 ID 보존',known.href===href);
 check('미확인 한국어 자료는 영어 유지',text(unknown)==='Unverified gear');
 check('게임에서 수집한 자료로 폴드링의 징표 확인',text(fordring)==='폴드링의 징표');
 check('포에버 클라이언트 아이템 표 사용',text(newItem)==='데빌사우루스 다리보호구');
 check('상위 목록에서 추가 확인한 머리 장비',text(mask)==='용서받지 못한 자의 복면');
 check('마법부여 탭의 성전사 툴팁만 한국어 요청',tooltipParams(recipe).get('domain')==='ko.forever'&&tooltipParams(recipe).get('item')==='16252'&&tooltipParams(recipe).get('lvl')==='60'&&!recipeOutside.hasAttribute('data-wowhead'));
 check('소모품 선택 이름과 툴팁, 링크와 레벨 보존',potion.getAttribute('aria-label')==='일급 마나 물약'&&potion.getAttribute('href')==='https://wowhead.com/forever/item=13444'&&tooltipParams(potion).get('domain')==='ko.forever'&&tooltipParams(potion).get('lvl')==='60');
 check('장착 소모품 툴팁과 일반 아이템 툴팁을 구분',text(flask)==='강력한 마력의 영약'&&tooltipParams(flask).get('domain')==='ko.forever'&&!unrelatedPotion.hasAttribute('data-wowhead'));
 check('공통 능력치와 전투 설정 메뉴',text(stat)==='원거리 전투력'&&text(targetLabel)==='대상 추가');
 check('공개 1단계 추천 장비 이름',text(presetGear)==='심판의 손길');
 check('영웅 장비 한국어 툴팁과 장착 구성 보존',tooltipParams(epic).get('domain')==='ko.forever'&&tooltipParams(epic).get('ilvl')==='61'&&tooltipParams(epic).get('ench')==='8488'&&tooltipParams(epic).get('pcs')==='252483:227002');
 check('영웅 툴팁 제목과 공통 능력치·착용 수치 번역',text(wowTip.querySelector('b'))==='여명의 갑옷'&&text(wowTip.querySelector('[data-stat]'))==='힘 +17'&&text(wowTip.querySelector('[data-buff]'))==='착용 효과: 치명타율 2% 증가');
 check('장비 툴팁에서 검증된 장착 효과를 재사용',text(wowTip.querySelector('[data-effect]'))==='강인한 두꺼운 방어구 키트 · 전투력 +8 / 방어도 +32');
 check('일반 툴팁에도 공통 스탯을 적용하고 고유 설명 보존',text(commonTip)==='방어도 +40'&&text(wowTip.querySelector('[data-unknown]'))==='This strange item has an unverified effect.');
 check('공통 효과의 소수·퍼센트·주기 보존과 고유 효과 제외',statSentences.every(([element,,ko])=>text(element)===ko));
 check('성난하늘 투구 및 파쇄의 도끼 이름을 정확한 ID에 적용',text(skyfury)==='성난하늘 투구'&&text(brainHacker)==='파쇄의 도끼');
 check('희귀 장비도 포에버 한국어 툴팁 사용',tooltipParams(mask).get('domain')==='ko.forever'&&tooltipParams(mask).get('item')==='13404');
 check('부위 및 재질과 무기 유형 공통 번역',Array.from(rareTip.querySelectorAll('td,th'),text).join('/')==='머리/가죽/어깨/사슬/양손 장비/도끼/손목/천/다리/판금');
 check('분리된 마법 효과·수치·원래 노드 보존',text(rareTip.querySelector('[data-split]'))==='착용 효과: 주문 공격력 및 치유량 최대 8 증가'&&rareTip.querySelector('[data-split] span').lastChild===splitNumber&&text(rareTip.querySelector('[data-regen]'))==='5초마다 마나 +3 회복'&&text(rareTip.querySelector('[data-defense]'))==='착용 효과: 방어 숙련도 +6.'&&text(rareTip.querySelector('[data-pierce]'))==='착용 효과: 주문 관통력 +3');
 check('획득처 라벨·재사용 대기시간과 고유 이름 보존',text(rareTip.querySelector('[data-source]'))==='획득처 (드랍): Atal’arion'&&text(rareTip.querySelector('[data-timer]'))==='(효과 발동 확률: 2%, 1분 재사용 대기시간)');
 check('세트 경고, 질풍, 10.7% 및 분당 발동 횟수 표시', ['이 아이템 세트의 경고 사항입니다.','3세트:','질풍으로도 발동할 수 있다고 가정합니다.','발동 확률 10.7%','분당 1.25회'].every(value=>text(warningTip).includes(value)));
 check('미구현 효과 원문과 강조가 들어간 정보도 한국어로 표시',text(warningTip).includes('전투력을 40만큼 감소시킵니다')&&text(warningTip).includes('7의 화염 피해')&&text(warningTip.querySelector('.font-bold'))==='구현되어 있으며');
 check('미확인 아이템을 UI 일반 사전으로 번역하지 않음',text(unknownGameWord)==='Haste');
 check('알 수 없는 ID에 이름만으로 번역 금지',text(wrongId)==='Face of The Five Thunders');
 check('ID가 맞아도 다른 이름은 유지',text(wrongName)==='Face of Something Else'&&!wrongName.hasAttribute('title'));
 check('다른 게임 버전은 번역하지 않음',text(classic)==='Face of The Five Thunders');
 check('외부 유사 도메인은 번역하지 않음',text(impostor)==='Face of The Five Thunders');
 check('중첩 요소 및 이미지 보존',nested.firstChild===img&&nested.lastChild===span&&text(span)==='우레의 안면');
 check('주문 등급 접미사 보존',rank.firstChild.data==='폭풍의 일격 (Rank 1)');
 check('마법부여 적용 주문과 효과 ID 연결',text(enchant)==='무기 마법부여 - 성전사'&&enchant.title.includes('성전사'));
 check('장착한 성전사 마법부여 짧은 이름',text(shortEnchant)==='성전사');
 check('장착 마법부여 이름과 포에버 효과 수치',text(equipped)==='강인한 튼튼한 방어구 키트 · 전투력 +10 / 방어도 +40');
 check('장착 마법부여 효과를 다른 주문 표기에 적용하지 않음',text(separateSpell)==='Attack Power +10 and Armor +40');
 check('공유 효과 ID에서 장화 전용 이름 선택',text(bootEnchant)==='장화 마법부여 - 상급 민첩성 · 민첩성 +7');
 check('탭과 설정 번역, 컨트롤 연결 보존',text(menu)==='장비'&&menu.getAttribute('aria-controls')==='unchanged-panel-id'&&text(settings)==='입력 지연'&&settings.htmlFor==='sample-search');
 check('검색 안내만 번역하고 검색값은 보존',nativeSearch.placeholder==='검색'&&nativeSearch.value==='Gear');
 searchIn(enchantsSearch,'튼튼한');
 check('마법부여 한국어 부분 검색과 영어 이름 유지',enchantKit.searchText==='Forceful Rugged Armor Kit 강인한 튼튼한 방어구 키트'&&enchantsSearch.input.value==='튼튼한');
 check('주문으로 연결된 마법부여 검색과 미검증 이름 유지',enchantSpell.searchText==='Enchant Weapon - Crusader 무기 마법부여 - 성전사'&&unknownEnchant.searchText===unknownEnchant.item.name);
 searchIn(itemsSearch,'우레의');
 check('탭 전환 시 이전 검색 목록 복구 및 장비 검색 유지',enchantKit.searchText===enchantKit.item.name&&gearSearchRow.searchText.includes('우레의 안면'));
 check('희귀·고급 신규 이름과 고급 한국어 툴팁',text(green)==='칼잡이 흉갑'&&text(postmaster)==='우체국장의 튜닉'&&tooltipParams(green).get('domain')==='ko.forever');
 check('기본 장비 검색에 실제 가능한 한국어와 영어 옵션 포함',greenSearchRow.searchText.includes('칼잡이 흉갑')&&greenSearchRow.searchText.includes('독수리의')&&greenSearchRow.searchText.includes('of the Eagle'));
 searchIn(suffixSearch,'독수리의');
 check('옵션 탭 한·영 검색과 표시 및 실제 옵션 ID 보존',optionRow.searchText==='of the Eagle 독수리의'&&text(suffix)==='독수리의'&&tooltipParams(suffix).get('bonus')==='12718');
 check('장착된 옵션의 이름과 tooltip 옵션 파라미터 보존',text(greenEquipped)==='칼잡이 흉갑 독수리의'&&tooltipParams(greenEquipped).get('bonus')==='12718');
 check('직업 메뉴 18개 이름과 링크 확인',specFixtures.every(({link,href,title,ko})=>text(title)===ko&&link.getAttribute('href')===href));
 check('메뉴 역할만 번역하고 결과 표 DPS는 유지',text(dpsMetric)==='DPS'&&text(plannerStatus)==='1단계 · 장비 계획');
 check('결과 표의 실제 보이는 주문 이름',text(metricName)==='폭풍의 일격');
 check('획득처 던전·NPC와 원래 링크 유지',text(loot)==='검은바위 첨탑 (던전)뾰족바위일족 전투대장'&&loot.href.endsWith('npc=9218'));
 check('추가한 장비 이름은 ID별로 적용하고 미확인 이름은 원문 유지',
   remainingGear.every(({el,ko,id})=>text(el)===ko&&el.href.endsWith('item='+id)));
 check('퀘스트와 여러 NPC 획득처 및 미확인 평판 이름 보존',
   text(questLoot)==='퀘스트호기심을 부르는 장신구'&&text(manyNpcLoot)==='여러 NPC'&&text(unknownRep)==='Unknown Reputation Name - 약간 우호적');
 check('새로 확인한 퀘스트와 하나의 DOM 문장으로 제공되는 획득처',
   text(newQuestLoot)==='파홀드 정찰 보고서'&&text(combinedLoot)==='달라란 (던전)');
 check('일반·전설 장비도 원래 아이템 링크로 한국어 툴팁을 요청',
   [whiteGear,legendaryGear].every(el=>el.dataset.wowhead.includes('domain=ko.forever')&&!el.href.includes('/ko/')));
 check('장비 선택창의 기본값 복원 안내와 접근성 라벨',
   text(restoreGear).includes('기본값 복원')&&text(sortLabel)==='EP, 내림차순'&&text(sortDetail)===', 내림차순'&&sortLabel.getAttribute('aria-label')==='EP, 내림차순'&&moreSources.getAttribute('aria-label')==='추가 획득처 3개');
 check('버프 이름, 도움말과 결과 주문의 한국어 도메인',text(fortitude).includes('신의 권능: 인내')&&tooltipParams(fortitude).get('domain')==='ko.forever'&&tooltipParams(metricIcon).get('domain')==='ko.forever'&&text(buffTip)==='강화 효과 제공자: 다른 파티원 또는 공격대원.');
 const maelstrom=anchor(272432,'Totem of the Maelstrom');
 const maelstromTip=fixture('div',{class:'wowhead-tooltip'});
 const maelstromTitle=document.createElement('b');
 maelstromTitle.className='whtt-name';
 maelstromTitle.textContent='폭풍의 토템';
 maelstromTip.append(maelstromTitle);
 maelstrom.dispatchEvent(new MouseEvent('pointerover',{bubbles:true}));
 await flush();
 check('희귀 장비 툴팁에 남은 이전 이름 정정',text(maelstromTitle)==='혼돈의 소용돌이 토템');
 gearCorrection.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));await flush();
 check('검은바위 학살자의 피해량 보정',text(damageTip).includes('50~150')&&text(damageTip).includes('13의 추가 피해'));
 recipeOutside.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));await flush();
 check('같은 문장이라도 다른 아이템에는 피해 보정을 적용하지 않음',text(damageTip)===oldProc);
 check('특성 한국어 이름과 포인트 접근성',talent.title.includes('우레의 일격')&&talent.getAttribute('aria-label').includes('3/5')&&text(talent)==='3/5');
 check('특성 툴팁에 정확한 정의와 등급 및 한국어 도메인 적용',tooltipParams(talent).get('def')==='134214'&&tooltipParams(talent).get('rank')==='3'&&tooltipParams(talent).get('domain')==='ko.forever');
 check('0점 특성은 1등급, 혹한의 손길 보완 문구의 수치 보존',tooltipParams(arctic).get('rank')==='1'&&arctic.title.includes('혹한의 손길')&&text(arcticTooltip).includes('10%만큼 증가'));
 check('주술사 복원 특성 트리 표기',text(tree)==='복원');
 check('다른 특성 정의 ID는 추정하지 않음',!wrongDef.hasAttribute('title'));
 check('입력·편집·코드 영역 보존',area.value==='Stormstrike'&&text(edit)==='Stormstrike'&&text(code)==='Stormstrike');
 check('아이콘 옆 회전 메뉴 명칭',option.lastChild.data==='대지 충격 (Rank 7)');
 check('기존 동작 설명 aria-label 보존',attr.getAttribute('aria-label')==='Edit rotation');
 known.click();check('기존 클릭 처리 정상',clicked===1);
 originalNode.data='Face of The Five Thunders';await flush();check('React 재표시 후 다시 번역',text(known)==='우레의 안면');
 recipe.href='https://wowhead.com/forever/item=9999999';await flush();
 check('재사용된 마법부여 줄이 미확인 ID면 툴팁 원복',recipe.getAttribute('data-wowhead')==='domain=forever&lvl=60');
 recipe.href='https://wowhead.com/forever/item=16252';await flush();
 known.href='https://wowhead.com/forever/item=9999999';await flush();check('가상 목록에서 ID 재사용시 원문 복구',text(known)==='Face of The Five Thunders'&&!known.hasAttribute('title'));
 known.href=href;known.firstChild.data='Face of The Five Thunders';await flush();
 buttons()[1].click();await flush();check('한·영 병기',text(known)==='우레의 안면 (Face of The Five Thunders)');
 buttons()[0].click();await flush();check('끄기 원문 복구',text(known)==='Face of The Five Thunders'&&attr.title==='Stormstrike'&&!talent.hasAttribute('title')&&!talent.hasAttribute('aria-label'));
 check('끄면 탭과 검색 안내도 원문 복구',text(menu)==='Gear'&&nativeSearch.placeholder==='Search');
 check('끄면 직업 하위 메뉴도 원문 복구',specFixtures.every(({title,en})=>text(title)===en));
 check('끄면 마법부여 툴팁 설정도 원복',recipe.getAttribute('data-wowhead')==='domain=forever&lvl=60');
 check('끄면 소모품 툴팁과 이름 원복',potion.getAttribute('data-wowhead')==='item=13444&domain=forever&lvl=60'&&potion.getAttribute('aria-label')==='Major Mana Potion'&&!flask.hasAttribute('data-wowhead'));
 check('끄면 영웅 툴팁 주소와 텍스트 원복',tooltipParams(epic).get('domain')==='forever'&&text(wowTip.querySelector('[data-stat]'))==='+17 Strength'&&text(wowTip.querySelector('[data-effect]'))==='Attack Power +8 and Armor +32');
 check('끄면 공통 효과 문장 원복',statSentences.every(([element,en])=>text(element)===en));
 check('끄면 희귀 툴팁 주소와 분리된 문장 원복',!mask.hasAttribute('data-wowhead')&&text(rareTip.querySelector('[data-regen]'))==='Restores +3 mana per 5 sec.');
 check('끄면 특성 툴팁의 원래 주소와 효과 문장 복구',!arctic.hasAttribute('data-wowhead')&&text(arcticTooltip).startsWith('Increases the range'));
 check('끄면 경고·수치·강조에 원래 텍스트 표시',text(warningTip).includes('non-final chance of 10.7%')&&text(warningTip.querySelector('.font-bold'))==='is');
 buttons()[0].click();buttons()[1].click();await flush();
 talent.setAttribute('data-points','4');await flush();check('특성 포인트와 현재 효과 등급 변경 반영',talent.getAttribute('aria-label').includes('4/5')&&tooltipParams(talent).get('rank')==='4');
 const frag=document.createDocumentFragment();for(let i=0;i<1000;i++){const a=document.createElement('a');a.href=href;a.textContent='Face of The Five Thunders';frag.append(a);}const batch=document.createElement('div');batch.append(frag);root.append(batch);await flush();
 check('동적 목록 1000개 처리',Array.from(batch.children).every(el=>text(el)==='우레의 안면'));
 let mutations=0;const observer=new MutationObserver(records=>mutations+=records.length);observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true});await flush();await flush();observer.disconnect();check('반복 갱신 무한 루프 없음',mutations===0);
 batch.remove();await flush();
 buttons()[2].click();const search=controls.querySelector('input');search.value='성전사';search.dispatchEvent(new Event('input'));check('한국어 명칭 사전 검색',controls.querySelector('.entry').textContent.includes('Crusader'));
 const spear=anchor(278202,'Dreampiercer');
 const gameTip=fixture('div',{class:'ui-game-tooltip'});
 gameTip.innerHTML='<span class="ui-game-tooltip-name">Dreampiercer</span><div>Chance on hit: Dispels a magic effect on the current foe.</div><div>Sends a shadowy bolt at the enemy, causing 105 to 175 Shadow damage.</div><div>Unknown buff 78%</div>';
 spear.dispatchEvent(new Event('pointerover',{bubbles:true}));await flush();
 check('1.0.68 장비 및 자체 툴팁',text(spear)==='꿈관통창'&&text(gameTip.firstChild)==='꿈관통창');
 check('최신 발동 효과 및 가변 피해량',text(gameTip).includes('발동 효과: 적의 강화 마법 효과를 무효화합니다.')&&text(gameTip).includes('105~175'));
 check('미확인 효과 원문 유지',text(gameTip.lastChild)==='Unknown buff 78%');
 const nativeExtra=fixture('div',{class:'ui-game-tooltip'});
 nativeExtra.innerHTML='<div>Reduces the cooldown of your Shock spells by 0.4 sec.</div><div>Reduces the cooldown of your Shock spells by 0.6 sec.</div><div>Boots of The Five Thunders</div><div>Increased Defense +5.</div><div>+30 Attack Power against Elementals.</div><div>Deal 105 to 147 Nature damage to the target and their nearest ally.</div><div>Deals 3 times as much damage to Plants and Undead.</div><div>Requires Melee Weapon</div><div>Imbue the Shaman\'s weapon with wind. Each hit has a 20% chance of granting you 2 extra attacks with 315 extra melee attack power. Lasts for 60 minutes.</div>';
 await flush();
 check('산울림 현재 등급과 다음 등급',text(nativeExtra).includes('0.4초만큼 단축')&&text(nativeExtra).includes('0.6초만큼 단축'));
 check('우레 세트 구성품',text(nativeExtra).includes('우레의 장화'));
 check('최신 장비 효과 수치 및 대상',text(nativeExtra).includes('방어 숙련도 +5')&&text(nativeExtra).includes('정령 대상 전투력 +30')&&text(nativeExtra).includes('105~147')&&text(nativeExtra).includes('3배의 피해'));
 check('근접 무기 조건 및 질풍의 무기 설명',text(nativeExtra).includes('근접 무기 필요')&&text(nativeExtra).includes('315만큼'));
 const food=fixture('div',{class:'ui-game-tooltip'});
 food.innerHTML='<div>Use: Restores 531 health over 24 sec. Must remain seated while eating. If you spend at least 10 sec eating, you will become well fed and gain 5 Agility for 15 min.</div><div>Restores 0 mana over 30 sec. Must remain seated while drinking. Also increases your Spirit by 11 for 10 min.</div><div>Restores 2% of your health per second for 25 sec. Must remain seated while eating.</div><div>Deals 104 to 173 Shadowflame damage.</div>';
 await flush();
 check('음식 회복량·지속시간·포만감 수치',/24초.*531.*10초.*15분.*민첩성 5/.test(food.children[0].textContent));
 check('음료 회복량·정신력 수치',/30초.*마나 0.*10분.*정신력 11/.test(food.children[1].textContent));
 check('주기적 음식 효과 수치와 최신 장비 피해 범위',food.children[2].textContent.includes('25초')&&food.children[2].textContent.includes('2%')&&food.children[3].textContent.includes('104~173'));
 const fold=controls.querySelector('.panel-fold-row button');
 fold.click();
 check('한글패치 패널 접기',controls.querySelector('.controls-body').hidden&&fold.getAttribute('aria-expanded')==='false');
 fold.click();
 check('한글패치 패널 펼치기',!controls.querySelector('.controls-body').hidden&&fold.getAttribute('aria-expanded')==='true');
 check('계좌 미승인 구성에서 버튼 및 팝업 숨김',!controls.querySelector('.coffee-button,.coffee-dialog'));
 root.hidden=true;
 const summary=document.createElement('h2');summary.id='test-summary';summary.textContent=`${passed} passed, ${failed} failed`;results.before(summary);document.title=summary.textContent;
})();
