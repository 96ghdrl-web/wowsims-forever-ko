/*__METADATA__*/

/* Names checked 2026-12-04 against Forever client DB2, Wowhead and Forever Assist.
 * Full provenance: verified-names.json shipped beside this file.
 * Site: https://github.com/wowsims/forever (MIT).
 * Optional coffee display reads public settings. Gear IDs and simulation inputs are read-only.
 * The gear picker extends its transient search index. Wowhead still loads its own tooltips.
 */
(() => {
  'use strict';
  if(window.top!==window.self)return;
  const officialReleases='https://github.com/wowsims/forever/releases';
  const officialReleasePath=new URL(officialReleases).pathname;
  const officialLatest=`${officialReleases}/latest`;
  const windowsAsset='wowsimforever_windows_amd64.zip';
  const officialWindowsDownload=`${officialLatest}/download/${windowsAsset}`;
  const officialVersion=value=>typeof value==='string'&&/^v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(value)
    ? `v${value.replace(/^v/,'')}` : '';
  function isForeverReleasePath(path){
    return /^\/wowsims\/forever\/releases(?:\/(?:latest|tag\/[\w.-]+))?\/?$/.test(path);
  }
  if(location.origin==='https://github.com'&&isForeverReleasePath(location.pathname)){
    localizeForeverReleases();
    return;
  }
  /*__GITHUB_RELEASES__*/
  const officialSite=['https://www.wowsims.com','https://wowsims.com'].includes(location.origin);
  const loopback=['localhost','127.0.0.1'].includes(location.hostname)&&['http:','https:'].includes(location.protocol);
  if(!officialSite&&!loopback)return;
  const classPage = /^\/forever\/(druid|hunter|mage|paladin|priest|rogue|shaman|warlock|warrior)(?:\/([a-z][a-z0-9-]*))?\/?$/;
  const isLanding=/^\/forever\/?$/.test(location.pathname);
  if(!isLanding&&!classPage.test(location.pathname))return;
  // Loopback ports are shared by unrelated programs. Before modifying the page,
  // require the released simulator's mount point, icon and route-specific entry.
  if(loopback&&!isLocalForeverPage())return;
  if (document.getElementById('wowsims-ko-controls')) return;
  function isLocalForeverPage(){
    const sameOriginPath=(element,attribute)=>{
      const raw=element.getAttribute(attribute);
      if(!raw||!URL.canParse(raw,location.href))return '';
      const asset=new URL(raw,location.href);
      return asset.origin===location.origin?asset.pathname:'';
    };
    const icon=[...document.querySelectorAll('head link[rel~="icon"][href]')].some(link=>
      sameOriginPath(link,'href')==='/forever/assets/favicon_io/favicon.ico');
    const entry=isLanding
      ? /^\/forever\/bundle\/(?:ui\/index\.html|landing_entry)-[\w-]+\.entry\.js$/
      : /^\/forever\/bundle\/spec_entry-[\w-]+\.entry\.js$/;
    return icon&&!!document.querySelector('#root')&&[...document.querySelectorAll('head script[type="module"][src]')].some(script=>
      entry.test(sameOriginPath(script,'src')));
  }
  const DATA = /*__VERIFIED_DATA__*/;
  const enchantTooltips = /*__ENCHANT_TOOLTIPS__*/;
  const consumableTooltips = new Set(/*__CONSUMABLE_TOOLTIPS__*/);
  const localizedGearTooltips = new Set(/*__GEAR_TOOLTIPS__*/);
  const randomAffixes = new Map(/*__RANDOM_AFFIXES__*/.map(([id,en,ko])=>[id,{en,ko}]));
  const gearTooltipNames = new Map(/*__GEAR_TOOLTIP_NAMES__*/.map(([key,previous,current])=>[key,{previous,current}]));
  const verifiedEffects = /*__TOOLTIP_EFFECTS__*/;
  const talentTooltipRanks = /*__TALENT_TOOLTIP_RANKS__*/;
  const talentTooltipOverrides = new Map(Object.entries(/*__TALENT_TOOLTIP_OVERRIDES__*/));
  const lootSourceNames = /*__LOOT_SOURCE_NAMES__*/;
  const localizedSkillTooltips = new Set(/*__SKILL_TOOLTIP_IDS__*/);
  const correctedDamage = /*__CORRECTED_DAMAGE__*/;
  const ITEM_TYPES = /*__ITEM_TYPES__*/;
  const UI = new Map(Object.entries(/*__UI_DATA__*/));
  const landingUI = new Map(Object.entries(/*__LANDING_UI__*/));
  const tooltipStatNames = /*__TOOLTIP_STATS__*/;
  // WoW Forever uses the 야성 tree for both of WoWSims' druid forms.
  // DPS and Healer name simulator roles, so they don't imply a talent tree.
  const specMenus = new Map(Object.entries({
    'druid/balance': '조화', 'druid/feralcat': '야성 (표범)',
    'druid/feralbear': '야성 (곰)', 'druid/restoration': '회복',
    'paladin/holy': '신성', 'paladin/protection': '보호', 'paladin/retribution': '징벌',
    'priest/dps': '공격 담당', 'priest/healer': '치유 담당',
    'shaman/elemental': '정기', 'shaman/enhancement': '고양', 'shaman/restoration': '복원',
    'warrior/dps': '공격 담당', 'warrior/protection': '방어',
  }));
  const talentTrees = new Map(Object.entries({
    Balance:'조화','Feral Combat':'야성',Restoration:'회복',
    'Beast Mastery':'야수',Marksmanship:'사격',Survival:'생존',
    Arcane:'비전',Fire:'화염',Frost:'냉기',Holy:'신성',Protection:'보호',Retribution:'징벌',
    Discipline:'수양',Shadow:'암흑',Assassination:'암살',Combat:'전투',Subtlety:'잠행',
    Elemental:'정기',Enhancement:'고양',Affliction:'고통',Demonology:'악마',Destruction:'파괴',Arms:'무기',Fury:'분노',
  }));
  const launchStatuses = new Map([
    ['Alpha', '알파'], ['Beta', '베타'], ['Gear Planner', '장비 계획'],
    ['Launched', '지원 중'], ['Not Yet Supported', '아직 미지원'],
  ]);
  const settingsPresets = new Map(Object.entries({
    Default:'기본 설정', 'Pre-BiS':'공격대 입장 전 추천', 'Pre-raid':'공격대 입장 전',
    'SV Weave':'생존 (근접 공격 섞기)', MM:'사격', BM:'야수', SV:'생존', 'SV Melee':'생존 (근접)',
    'Unsealed Wrath':'분노 봉인 해제', 'Holy Shock':'신성 충격',
    'Asn Muti':'암살 (절단)', 'Combat SS':'전투 (사악한 일격)', 'Combat BS':'전투 (기습)',
    'Subtlety Hemo':'잠행 (과다출혈)', 'Combat Venom':'전투 (독)', 'Hemo Seal Fate':'과다출혈·운명의 낙인',
    'Arcane Fire':'비전·화염', FFB:'냉기화염 화살', 'Frost Incin':'냉기·소각', 'Frost Med':'냉기·명상',
    Destro:'파괴', 'SM/Ruin':'암흑 마법 전문화·붕괴', 'Aff (Wrack)':'고통 (괴멸)',
    'Demo (Fire Brand)':'악마 (Fire Brand)', 'Demo (Shadow Brand)':'악마 (Shadow Brand)',
  }));
  const byKey = new Map();
  for (const [key,en,ko] of DATA) {
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push({en,ko});
  }
  const getPref = (key, fallback) => {
    try { return typeof GM_getValue === 'function' ? GM_getValue(key, fallback) : fallback; } catch { return fallback; }
  };
  let enabled = getPref('enabled', true) === true;
  let bilingual = getPref('bilingual', false) === true;
  const savePref = (key,value) => { try { if (typeof GM_setValue === 'function') GM_setValue(key,value); } catch { /* presentation still works */ } };
  const normalize = s => s.normalize('NFC').replace(/’/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
  const lootById=new Map(), lootByName=new Map();
  for(const [kind,id,en,ko] of lootSourceNames){
    lootById.set(`${kind}:${id}|${normalize(en)}`,ko);
    const key=normalize(en);
    const previous=lootByName.get(key);
    lootByName.set(key,previous===undefined||previous===ko?ko:null);
  }
  const noticeText = new Map();
  const noticeTemplates = [];
  const noticeMarkup = [];
  for(const [en,ko] of /*__ITEM_NOTICES__*/){
    if(en.includes('<span ')){
      noticeMarkup.push([en.split(/<[^>]+>/),ko.split(/<[^>]+>/)]);
    }else if(en.includes('{{')){
      const fields=[];
      const pattern=en.split(/(\{\{\w+\}\})/g).map(part=>{
        const field=part.match(/^\{\{(\w+)\}\}$/)?.[1];
        if(!field)return part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
        fields.push(field);
        return field==='rate'||field==='pieces'?'([\\d.,]+)':'(.+?)';
      }).join('');
      noticeTemplates.push({pattern:new RegExp(`^${pattern}$`,'i'),fields,ko});
    }else noticeText.set(normalize(en),ko);
  }
  const stats = new Map(Object.entries(tooltipStatNames).map(([en,ko])=>[normalize(en),ko]));
  const protectedSelector = 'script,style,noscript,textarea,input,select,option,code,pre,[contenteditable]:not([contenteditable="false"]),.monaco-editor';
  const entitySelector = 'a[href*="wowhead.com/"], [data-wowhead],[data-item-tooltip],[data-spell-tooltip]';
  const gameLabelSelector = '[data-testid="item-picker-name"],[data-testid="selector-modal-list-item-name"],[data-testid="metrics-action-name"],[data-testid="talent-picker-points"]';
  const uiRoots = '#root,[data-testid="sim-title-popup"],[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"],[role="tooltip"],[role="status"],[role="alert"]';
  const landingRoots = '#homepage,head > title,.ui-landing-language-popup';
  const textStates = new WeakMap();
  const attributeStates = new WeakMap();
  const changedTexts = new Set();
  const changedElements = new Set();
  const localizedTooltips = new Map();
  const enchantRowSelector = '#gear-picker-selector-modal-enchants [data-testid="selector-modal-list-item-link"]';
  const consumeScope = '[data-block="consumes-settings"], [data-testid="consumes-swap-imbue"], [data-testid="consumes-swap-weapon-imbue"], [data-testid="icon-enum-picker-menu"]';
  const lootScope='[data-testid="selector-modal-list-item-source-container"]';
  const settingsIconScope='[data-testid="buff-settings"],[data-block="player-settings"],[data-testid="icon-enum-picker-menu"]';
  const wowheadTooltipSelector = '.wowhead-tooltip,.ui-game-tooltip';
  const talentIconSelector='[data-testid="talent-picker-root"],.ui-talent-picker-root';
  const resultActionLabels=new Map([['Melee','근접 자동 공격'],['Auto Attack','자동 공격'],['Shoot','사격']]);
  const tooltipLabels = new Map(Object.entries({
    'Binds when picked up':'획득 시 귀속', 'Binds when equipped':'착용 시 귀속',
    'Binds when used':'사용 시 귀속', 'Binds to account':'계정 귀속',
    'Unique-Equipped':'고유 장착', Unique:'고유 아이템', 'Quest Item':'퀘스트 아이템',
    'Conjured Item':'창조 아이템', 'Main Hand':'주장비', 'Off Hand':'보조장비',
    'One-Hand':'한손 장비', 'Two-Hand':'양손 장비', 'Held In Off-hand':'보조장비',
    'One-Handed':'한손 무기', 'Two-Handed':'양손 무기',
    Head:UI.get('Head'), Neck:UI.get('Neck'), Shoulder:UI.get('Shoulders'), Shoulders:UI.get('Shoulders'),
    Back:UI.get('Back'), Chest:UI.get('Chest'), Wrist:UI.get('Wrist'), Hands:UI.get('Hands'),
    Waist:UI.get('Waist'), Legs:UI.get('Legs'), Feet:UI.get('Feet'),
    Shirt:'속옷', Tabard:'휘장', Finger:'손가락', Trinket:'장신구', Ranged:'원거리 장비',
    Cloth:'천', Leather:'가죽', Mail:'사슬', Plate:'판금', Shield:'방패',
    Axe:'도끼', Dagger:'단검', Mace:'둔기', Sword:'검', Staff:'지팡이', Polearm:'장창',
    'Fist Weapon':'장착 무기', Bow:'활', Crossbow:'석궁', Gun:'총', Wand:'마법봉',
    Relic:'성물', Idol:'우상', Libram:'성서', Totem:'토템',
    Offhand:'보조장비', 'Held In Off Hand':'보조장비', Thrown:'투척 무기', 'Fishing Pole':'낚싯대', 'Miscellaneous':'기타',
    Bullet:'총알', Arrow:'화살', Projectile:'투사체', Quiver:'화살통', 'Ammo Pouch':'탄약 주머니',
    'Already known':'이미 배움', 'Binds to Blizzard account':'블리자드 계정 귀속',
    'Battle.net Account Bound':'Battle.net 계정 귀속', 'Account Bound':'계정 귀속',
    '<Random enchantment>':'<무작위 마법부여>', 'Socket Bonus:':'보석 장착 보너스:',
    'Red Socket':'붉은색 보석 홈', 'Blue Socket':'푸른색 보석 홈', 'Yellow Socket':'노란색 보석 홈', 'Meta Socket':'얼개 보석 홈',
    'Requires:':'요구 사항:', 'Requires':'요구 사항:', 'Requires Riding':'요구 사항: 탈것 타기',
    'Charges':'충전 횟수', 'Requires Enchanting':'요구 사항: 마법부여', 'Set :':'세트 :', 'Set:':'세트:',
    'Requires Level':'요구 레벨', 'Item Level':'아이템 레벨', Durability:'내구도',
    'Sell Price:':'판매 가격:', 'Dropped by:':'획득처 (드랍):', 'Drop Chance:':'드랍 확률:',
    'Contained in:':'획득처 (상자):', 'Reward from:':'퀘스트 보상:', 'Sold by:':'판매처:',
    'Classes:':'직업:', 'Races:':'종족:', 'Made by:':'제작:', 'Speed':'속도',
  }));
  const tooltipSources = /^(Dropped by:|Contained in:|Reward from:|Sold by:|Made by:)( .+)$/;
  const splitSpellStats = new Map([
    ['increases damage and healing done by magical spells and effects by up to','주문 공격력 및 치유량 최대'],
    ['increases healing done by up to','치유량 최대'],
  ]);
  const tooltipEffectLabels = {Equip:'착용 효과', Use:'사용 효과', 'Chance on hit':'발동 효과'};
  const commonEffectStats = new Map(Object.entries({
    'chance to hit':'적중률', 'hit chance':'적중률', 'chance to hit with spells':'주문 적중률',
    'chance to get a critical strike':'치명타 및 극대화율',
    'chance to get a critical strike with spells':'주문 극대화율',
    'chance to critically hit with spells':'주문 극대화율', 'spell critical strike chance':'주문 극대화율',
    'chance to dodge an attack':'회피율', 'chance to parry an attack':'무기 막기 확률',
    'chance to block an attack':'방패 막기 확률',
    'chance to be dodged or parried':'공격이 회피되거나 무기로 막힐 확률',
    'chance to be dodged':'공격이 회피될 확률', 'chance to be parried':'공격이 무기로 막힐 확률',
    'chance to be critically hit':'치명타에 적중당할 확률',
    'effective stealth level':'유효 은신 레벨', 'threat generated':'생성되는 위협 수준',
  }));
  const tooltipAmount = '[+-]?\\d+(?:[.,]\\d+)*%?';
  const statChange = new RegExp(`^(increases?|improves?|reduces?|decreases?) (?:your )?(.+?) by (up to )?(${tooltipAmount})\\.?$`,'i');
  const spellEffect = new RegExp(`^Increases (damage and healing|healing|damage) done(?: by (?:(magical|arcane|fire|frost|holy|nature|shadow) )?spells(?: and effects)?)? by (up to )?(${tooltipAmount})\\.?$`,'i');
  const periodicRecovery = new RegExp(`^Restores? (${tooltipAmount}) (mana|health) (?:per|every) (\\d+(?:[.,]\\d+)?) sec(?:onds)?\\.?$`,'i');
  const flatStatBonus = new RegExp(`^(${tooltipAmount}) ([A-Za-z][A-Za-z '()-]+)\\.?$`);
  const gearSearchSelector = '[data-testid="selector-modal-tab-pane"]:is([id$="-items"],[id$="-enchants"],[id$="-randomsuffix"])[data-active] input[data-testid="selector-modal-search"]';
  const pageDocument = typeof unsafeWindow === 'object' ? unsafeWindow.document : document;
  let searchIndex, tooltipAnchor;
  let visitedTexts, visitedElements;

  function identity(el) {
    if (!(el instanceof Element) || el.closest(protectedSelector)) return null;
    const href=el.getAttribute('href');
    if (href) {
      try {
        const u=new URL(href,location.href);
        if (!['wowhead.com','www.wowhead.com','ko.wowhead.com'].includes(u.hostname)) return null;
        const match=u.pathname.match(/^\/forever\/(?:[a-z]{2}\/)?(item|spell)=(\d+)(?:\/|$)/);
        if (!match) return null;
        // Bonus/random-suffix items may carry a different full name. Do not infer it.
        const def=u.searchParams.get('def');
        return `${match[1]}:${match[2]}${def?':'+def:''}`;
      } catch { return null; }
    }
    for(const kind of ['item','spell']){
      const id=el.getAttribute('data-'+kind+'-tooltip');
      if(id&&/^\d+$/.test(id))return kind+':'+id;
    }
    const raw=el.getAttribute('data-wowhead');
    if (!raw) return null;
    const params=new URLSearchParams(raw);
    if (!(params.get('dataEnv')==='16'||/^(?:[a-z]{2}\.)?forever$/.test(params.get('domain')||''))) return null;
    const kind=params.has('item')?'item':params.has('spell')?'spell':null;
    const id=kind&&params.get(kind);
    if (!id || !/^\d+$/.test(id)) return null;
    const def=params.get('def');
    return `${kind}:${id}${def?':'+def:''}`;
  }
  function translate(raw, entries) {
    if (!enabled || !entries) return raw;
    const leading=raw.match(/^\s*/)[0], trailing=raw.match(/\s*$/)[0];
    const body=raw.trim();
    for (const entry of entries) {
      if (normalize(body)===normalize(entry.en)) return leading+entry.ko+(bilingual?` (${entry.en})`:'')+trailing;
      // WoWSims decorates action names with ranks, hand, proc tags, etc. Preserve
      // those exact suffixes; never replace a substring inside a sentence.
      if (normalize(body.slice(0,entry.en.length))===normalize(entry.en)) {
        const suffix=body.slice(entry.en.length);
        if (/^(?: \([^()\n]+\))+$/.test(suffix)) return leading+entry.ko+(bilingual?` (${entry.en})`:'')+suffix+trailing;
      }
    }
    return raw;
  }
  function simMenuLabel(body, el) {
    if(el?.matches('[data-testid="launch-status-label"]')){
      const phase=body.match(/^Phase (\d+) - (.+)$/);
      const status=phase && launchStatuses.get(phase[2]);
      return status ? `${phase[1]}단계 · ${status}` : launchStatuses.get(body);
    }
    if(!el?.matches('[data-testid="sim-link-title"]')) return;
    const control=el.closest('[data-testid="sim-link"]');
    if(!control) return;
    if(control.matches('a[href]')){
      const href=control.getAttribute('href');
      if(!URL.canParse(href,document.baseURI)) return;
      const url=new URL(href,document.baseURI);
      if(url.origin!==document.location.origin) return;
      const match=url.pathname.match(classPage);
      if(!match) return;
      if(body==='All Specializations') return '모든 전문화';
      return specMenus.get(`${match[1]}/${match[2]}`);
    }
    if(control.closest('[data-testid="sim-link-dropdown"]') && !control.closest('[data-testid="sim-title-popup"]')){
      const match=location.pathname.match(classPage);
      const name=match && specMenus.get(`${match[1]}/${match[2]}`);
      if(name){
        const job=match[1];
        return `${name} ${UI.get(job[0].toUpperCase()+job.slice(1))}`;
      }
    }
  }
  function landingLabel(body,el){
    if(!isLanding||!el?.closest(landingRoots))return;
    const spec=el.closest('a[data-testid="spec-link"][href]');
    if(spec&&body&&!el.matches('img')){
      const url=new URL(spec.href);
      const match=url.origin===document.location.origin&&url.pathname.match(classPage);
      if(match)return body==='All Specializations'?landingUI.get(body):specMenus.get(`${match[1]}/${match[2]}`);
    }
    if(el.closest('[data-testid="class-card"]')&&launchStatuses.has(body))return launchStatuses.get(body);
    if(el.closest('#languageDropdown,.ui-landing-language-popup')&&body==='English')return '영어';
    const release=body.match(/^Game ([\w.]+) · Built (\d{4}-\d{2}-\d{2})(?: ·)?$/);
    if(release)return `게임 버전 ${release[1]} · 빌드 날짜 ${release[2]}${body.endsWith('·')?' ·':''}`;
    const releasePart=body.match(/^(Game|Built) ([\w.-]+)$/);
    if(releasePart)return `${landingUI.get(releasePart[1])} ${releasePart[2]}`;
    const commit=body.match(/^View commit ([a-f0-9]+) on GitHub$/i);
    if(commit)return `GitHub에서 커밋 ${commit[1]} 보기`;
    const copyright=body.match(/^© (\d{4})[-–](\d{4}) WoWSims team$/);
    if(copyright)return `© ${copyright[1]}-${copyright[2]} WoWSims 팀`;
    return landingUI.get(body);
  }
  function translateUi(raw, el) {
    if (!enabled) return raw;
    const body=raw.trim().replace(/\s+/g,' ');
    const preset=el?.closest('[data-testid="saved-data-presets"]');
    const translatedPreset=preset&&(preset.closest('[data-testid="settings-presets"]')
      ||preset.closest('[role="tabpanel"]')?.querySelector('[data-testid="talent-tree-title"]'));
    let korean=landingLabel(body,el) || simMenuLabel(body,el) || talentTreeLabel(body,el) || (translatedPreset&&settingsPresets.get(body)) || UI.get(body);
    if (!korean) {
      const under=body.match(/^Under by(\s+[-+\d.,]+%?)?$/);
      if(under)korean='부족'+(under[1]||'');

      const points=body.match(/^Points Remaining\s*:\s*(\d+)$/);
      const tree=body.match(/^(Elemental|Enhancement|Restoration)\s+(\d+)$/);
      const filters=body.match(/^Filters \((\d+)\)$/);
      const sort=el?.closest('[data-testid="selector-modal"]')&&body.match(/^(Item|ILvl|Item Level|EP), sorted (ascending|descending)$/);
      const sortDetail=el?.closest('[data-testid="selector-modal-list-labels"]')&&body.match(/^(, )?sorted (ascending|descending)$/);
      const seed=body.match(/^Last used RNG seed:\s*(\d+)$/);
      const bonus=body.match(/^Bonus (.+?)( \(Points\)| \(%\))?$/);
      const attack=body.match(/^(Faster|Slower) Attack (\d+): ([+-]?[\d.]+%?) attack speed$/);
      const target=body.match(/^Target (\d+)$/);
      const healTarget=body.match(/^Heal Target (\d+)$/);
      const deleteTalents=body.match(/^Delete saved talents '(.+)'\?$/);
      const duplicateTalents=body.match(/^Talents with name (.+) already exists\.$/);
      const edit=body.match(/^Edit (Head|Neck|Shoulders|Back|Chest|Wrist|Hands|Waist|Legs|Feet|Ring [12]|Trinket [12]|Main Hand|Off Hand|Ranged)$/);
      if(points) korean=`남은 특성 포인트: ${points[1]}`;
      else if(tree) korean=`${UI.get(tree[1])} ${tree[2]}`;
      else if(filters) korean=`필터 (${filters[1]})`;
      else if(sort) korean=`${UI.get(sort[1])||sort[1]}, ${sort[2]==='ascending'?'오름차순':'내림차순'}`;
      else if(sortDetail) korean=`${sortDetail[1]||''}${sortDetail[2]==='ascending'?'오름차순':'내림차순'}`;
      else if(el?.matches('[data-testid="item-source-more"]')&&/^\d+ more sources?$/.test(body))korean=`추가 획득처 ${body.split(' ')[0]}개`;
      else if(deleteTalents)korean=`저장한 특성 ‘${deleteTalents[1]}’을 삭제할까요?`;
      else if(duplicateTalents)korean=`‘${duplicateTalents[1]}’ 이름으로 저장한 특성이 이미 있습니다.`;
      else if(seed) korean=`마지막 난수 값: ${seed[1]}`;
      else if(bonus && el?.closest('[data-testid="character-stats-root"],[role="dialog"],[role="tooltip"]') && UI.has(bonus[1])) {
        const name=bonus[1]==='Crit'?'치명타 및 극대화율':UI.get(bonus[1]);
        korean=`추가 ${name}${bonus[2]===' (Points)'?' (점수)':bonus[2]||''}`;
      }else if(attack) korean=`공격 속도 ${attack[1]==='Faster'?'증가':'감소'} ${attack[2]}단계 · ${attack[3]}`;
      else if(target && el?.closest('[data-testid="targets-picker"]')) korean=`대상 ${target[1]}`;
      else if(target&&el?.closest('[role="tabpanel"],[role="listbox"]'))korean=`대상 ${target[1]}`;
      else if(healTarget)korean=`치유 대상 ${healTarget[1]}`;
      else if(edit) korean=`${UI.get(edit[1])} 편집`;
    }
    const lead=isLanding&&el?.closest('#description')&&body.startsWith('is a fan-made open-source project')?'':raw.match(/^\s*/)[0];
    return korean ? lead+korean+raw.match(/\s*$/)[0] : raw;
  }
  function talentTreeLabel(body,el){
    if(!el?.matches('[data-testid="talent-tree-title"]'))return;
    const job=location.pathname.match(classPage)?.[1];
    if(job==='shaman'&&body==='Restoration')return '복원';
    if(job==='warrior'&&body==='Protection')return '방어';
    return talentTrees.get(body);
  }
  function setText(node, entries, ui = false) {
    visitedTexts?.add(node);
    if (!node.parentElement || node.parentElement.closest(protectedSelector)) return;
    const old=textStates.get(node);
    const original=old&&node.data===old.applied?old.original:node.data;
    const next=typeof ui==='function'?ui(original,node):ui?translateUi(original,node.parentElement):translate(original,entries);
    if (node.data!==next) node.data=next; // Keep the exact Text node React owns.
    if (next!==original) {
      textStates.set(node,{original,applied:next}); changedTexts.add(node);
    } else { textStates.delete(node); changedTexts.delete(node); }
  }
  function setAttribute(el,name,entries,fallback,ui = false) {
    visitedElements?.add(el);
    let states=attributeStates.get(el);
    if (!states) { states=new Map(); attributeStates.set(el,states); }
    const old=states.get(name), current=el.getAttribute(name);
    const original=old&&current===old.applied?old.original:current;
    let next=original===null?null:ui?translateUi(original,el):translate(original,entries);
    if (enabled && original===null && fallback) next=fallback;
    if (next!==current) { if(next===null)el.removeAttribute(name);else el.setAttribute(name,next); }
    if (next!==original) {states.set(name,{original,applied:next});changedElements.add(el);}
    else {states.delete(name);if(!states.size)changedElements.delete(el);}
  }
  function itemEntries(key,el) {
    const base=byKey.get(key);
    if(!el||!key?.startsWith('item:'))return base;
    const href=el.getAttribute('href')||'';
    const dataset=el.getAttribute('data-wowhead')||'';
    const bonus=href.match(/[?&]bonus=(\d+)(?:&|$)/)?.[1]||dataset.match(/(?:^|&)bonus=(\d+)(?:&|$)/)?.[1];
    const affix=randomAffixes.get(Number(bonus));
    if(!affix)return base;
    const variants=(base||[]).flatMap(({en,ko})=>[
      {en:`${en} ${affix.en}`,ko:`${ko} ${affix.ko}`},
      {en:`[${en}] ${affix.ko}`,ko:`${ko} ${affix.ko}`},
    ]);
    return [...variants,affix,...(base||[])];
  }
  function processEntity(el) {
    if(el.closest(wowheadTooltipSelector))return;
    const source=el.getAttribute('href')?.match(/^https?:\/\/(?:www\.|ko\.)?wowhead\.com\/forever\/(?:[a-z]{2}\/)?(npc|zone|quest|faction)=(\d+)(?:[/?#]|$)/);
    const key=identity(el);
    const equipped=el.matches('[data-testid="item-picker-enchant"]') && key;
    const gearIcon=equipped && el.closest('[data-testid="item-picker-root"]')?.querySelector('[data-testid="item-picker-icon"]');
    const itemId=gearIcon && identity(gearIcon)?.match(/^item:(\d+)$/)?.[1];
    const itemType=itemId && ITEM_TYPES[itemId];
    const entries=equipped ? [
      ...(byKey.get(`equipped-type:${key}:${itemType}`)||[]),
      ...(byKey.get(`equipped:${key}`)||[]),
      ...(byKey.get(key)||[]),
    ] : itemEntries(key,el);
    let matched;
    const visit=node=>{
      const prior=textStates.get(node);
      const raw=prior&&node.data===prior.applied?prior.original:node.data;
      matched ||= entries?.find(entry=>{
        const body=raw.trim();
        return normalize(body)===normalize(entry.en)||(normalize(body.slice(0,entry.en.length))===normalize(entry.en)&&/^(?: \([^()\n]+\))+$/.test(body.slice(entry.en.length)));
      });
      if(source||el.closest(lootScope))setText(node,null,raw=>translateLootSource(raw,source));
      else setText(node,entries);
    };
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    let node;
    while ((node=walker.nextNode())) {
      // Nested anchors/datasets own their own identity.
      if (node.parentElement.closest(entitySelector)===el) visit(node);
    }
    // APL choice menus put the name immediately AFTER an icon anchor.
    // Only adjacent text nodes belong to that icon. Never walk the whole row.
    for (let sibling=el.nextSibling;sibling&&sibling.nodeType===Node.TEXT_NODE;sibling=sibling.nextSibling) visit(sibling);
    // Current React UI: result labels and buff labels are sibling spans, not
    // anchor children. Bind only these observed component-specific pairs.
    const labels=[];
    if(el.matches('[data-testid="metrics-action-icon"]')){
      const label=el.parentElement?.querySelector(':scope > [data-testid="metrics-action-name"]');
      if(label)labels.push(label);
    }
    if(el.matches('[data-testid="icon-picker-root"]')){
      const field=el.closest('[data-testid="input-root"]');
      const label=field?.querySelector(':scope > [data-testid="form-label"]');
      if(label)labels.push(label);
    }
    for(const label of labels){
      const labelWalker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);let n;
      while((n=labelWalker.nextNode())){
        if(el.matches('[data-testid="metrics-action-icon"]')&&resultActionLabels.has(n.data.trim())){
          setText(n,null,raw=>enabled?raw.replace(raw.trim(),resultActionLabels.get(raw.trim())):raw);
        }else visit(n);
      }
      setAttribute(label,'title',entries);
    }
    const talent=el.matches(talentIconSelector);
    const entry=matched||((talent||!el.textContent.trim())?entries?.[0]:undefined);
    const points=talent?` · ${el.getAttribute('data-points')||'0'}/${el.getAttribute('data-max-points')||'?'}`:'';
    const hint=entry?`${entry.ko} (${entry.en})${points}`:undefined;
    setAttribute(el,'title',entries,hint);
    // Add a name only to icon-only controls. Existing accessible labels retain
    // their purpose (e.g. "Edit Head"), and rank text itself is never replaced.
    setAttribute(el,'aria-label',entries,entry&&(talent||!el.textContent.trim())?hint:undefined);
  }
  function translateLootSource(raw,source){
    if(!enabled)return raw;
    const body=raw.trim().replace(/\s+/g,' ');
    const [name,...suffix]=body.split(' - ');
    const key=normalize(name);
    const full=source&&lootById.get(`${source[1]}:${source[2]}|${normalize(body)}`);
    if(full)return raw.replace(raw.trim(),full);
    const proper=source&&lootById.get(`${source[1]}:${source[2]}|${key}`);
    const parenthetical=name.match(/^(?:(.+) )?\((Dungeon|Raid)\)$/);
    const zone=parenthetical?.[1];
    const difficulty=parenthetical&&UI.get(parenthetical[2]);
    const translated=proper||lootByName.get(key)||UI.get(name)||(difficulty&&
      `${zone?(lootByName.get(normalize(zone))||zone)+' ':''}(${difficulty})`);
    const translatedSuffix=suffix.map(word=>UI.get(word)||word);
    if(!translated&&translatedSuffix.every((word,index)=>word===suffix[index]))return raw;
    const parts=[translated||name,...translatedSuffix];
    return raw.match(/^\s*/)[0]+parts.join(' - ')+raw.match(/\s*$/)[0];
  }
  function restoreTooltip(el, state) {
    // The site's update wins if a virtual row has been reassigned in the meantime.
    if(el.getAttribute('data-wowhead')!==state.localized) return;
    if(state.original===null) el.removeAttribute('data-wowhead');
    else el.setAttribute('data-wowhead',state.original);
  }
  function refreshGameTooltips(entities) {
    const rows = new Map();
    if(enabled) for(const el of entities){
      if(el.closest(wowheadTooltipSelector)||el.matches("[data-item-tooltip],[data-spell-tooltip]"))continue;
      const key=identity(el);
      if(el.matches(talentIconSelector)){
        const rank=Math.max(1,Number(el.getAttribute('data-points')||0));
        if(talentTooltipRanks[key]?.includes(rank))rows.set(el,key);
      }else if(el.matches(enchantRowSelector)){
        const target=enchantTooltips[key];
        if(target)rows.set(el,target);
      }else if(key){
        const itemId=key.match(/^item:(\d+)(?::\d+)?$/)?.[1];
        const spellId=key.match(/^spell:(\d+)$/)?.[1];
        if(localizedGearTooltips.has(Number(itemId)) || (consumableTooltips.has(key)&&el.closest(consumeScope))){
          rows.set(el,key.split(':').slice(0,2).join(':'));
        }else if(localizedSkillTooltips.has(Number(spellId))&&(el.closest(settingsIconScope)||el.matches('[data-testid^="metrics-action"], [data-testid^="timeline-"]')||el.closest('[data-testid^="metrics-action"]'))){
          rows.set(el,key);
        }
      }
    }
    for(const [el,state] of localizedTooltips){
      if(rows.has(el))continue;
      restoreTooltip(el,state);
      localizedTooltips.delete(el);
    }
    for(const [el,target] of rows){
      const current=el.getAttribute('data-wowhead');
      const state=localizedTooltips.get(el);
      const original=current===state?.localized?state.original:current;
      const params=new URLSearchParams(original||'');
      const [kind,id,definition]=target.split(':');
      params.set('domain','ko.forever');
      params.set('dataEnv','16');
      params.delete(kind==='item'?'spell':'item');
      params.set(kind,id);
      if(definition){
        params.set('def',definition);
        params.set('rank',String(Math.max(1,Number(el.getAttribute('data-points')||0))));
      }
      const href=el.getAttribute('href');
      if(href&&URL.canParse(href)){
        const url=new URL(href);
        // Some picker anchors only carry these modifiers in their href.
        for(const [source,destination] of [['level','lvl'],['def','def'],['rank','rank'],['buff','buff'],['ench','ench'],['pcs','pcs'],['bonus','bonus']]){
          const value=url.searchParams.get(source);
          if(value&&!params.has(destination))params.set(destination,value);
        }
      }
      const localized=params.toString();
      if(current!==localized)el.setAttribute('data-wowhead',localized);
      localizedTooltips.set(el,{original,localized});
    }
  }
  function rememberTooltipAnchor(event){
    const el=event.target instanceof Element && event.target.closest(entitySelector);
    if(el&&el!==tooltipAnchor&&!el.closest(wowheadTooltipSelector)&&identity(el)){
      tooltipAnchor=el;
      schedule();
    }
  }
  function searchTab(input){
    if(!input)return;
    const handle=Object.getOwnPropertyNames(input).find(key=>key.startsWith('__reactFiber$'));
    const pane=input.closest('[data-testid="selector-modal-tab-pane"]');
    const label=pane?.id.endsWith('-enchants')?'Enchants':pane?.id.endsWith('-randomsuffix')?'Random Suffix':'Items';
    for(let fiber=handle&&input[handle];fiber;fiber=fiber.return){
      const tab=fiber.memoizedProps?.tab;
      if(tab?.label===label&&Array.isArray(tab.itemData))return tab;
    }
  }
  function syncGearSearch(){
    const tab=searchTab(pageDocument.querySelector(gearSearchSelector));
    const rows=tab?.itemData;
    if(rows===searchIndex?.rows)return;
    for(const [row,original,localized] of searchIndex?.changes||[]){
      if(row.searchText===localized)row.searchText=original;
    }
    searchIndex=rows&&{rows,changes:[]};
    if(!searchIndex)return;
    for(const row of rows){
      const original=row?.searchText;
      const item=row?.item;
      if(typeof original!=='string'||typeof item?.name!=='string')continue;
      // Use the same Wowhead identity as the displayed row. Enchant row IDs are effect IDs.
      const name=normalize(item.name);
      const aliases=[];
      if(tab.label==='Random Suffix'){
        const affix=randomAffixes.get(row.id);
        if(row.id===item.id&&affix&&normalize(affix.en)===name)aliases.push(affix.ko);
      }else{
        const key=tab.label==='Enchants'
          ? row.id===item.effectId&&(item.itemId?`item:${item.itemId}`:item.spellId&&`spell:${item.spellId}`)
          : row.id===item.id&&`item:${row.id}`;
        const alias=key&&byKey.get(key)?.find(entry=>normalize(entry.en)===name)?.ko;
        if(alias)aliases.push(alias);
        if(tab.label==='Items'&&row.id===item.id&&item.randomSuffixOptions?.length){
          for(const id of item.randomSuffixOptions){
            const affix=randomAffixes.get(id);
            if(affix)aliases.push(affix.ko,affix.en);
          }
        }
      }
      if(!aliases.length||!Object.getOwnPropertyDescriptor(row,'searchText')?.writable)continue;
      const localized=`${original} ${[...new Set(aliases)].join(' ')}`;
      row.searchText=localized;
      searchIndex.changes.push([row,original,localized]);
    }
  }
  document.addEventListener('pointerover',rememberTooltipAnchor,true);
  document.addEventListener('focusin',rememberTooltipAnchor,true);
  document.addEventListener('input',event=>{
    if(event.target instanceof Element&&event.target.matches(gearSearchSelector))syncGearSearch();
  },true);
  const nativeLines=new Map(Object.entries(/*__NATIVE68__*/));
  const nativeSetNames=new Map(Object.entries(/*__SET85__*/));
  const raidNames=new Map();
  for(const [key,entries] of byKey)if(key.startsWith('item:'))for(const {en,ko} of entries){
    if(!raidNames.has(en)||raidNames.get(en)===ko)raidNames.set(en,ko);else raidNames.set(en,null);
  }
  const variableLines=new Map();
  for(const [en,ko] of /*__PATTERNS68__*/){
    const start=en.split('#')[0].slice(0,6);
    if(start.length<6)continue;
    const pattern=en.split('#').map(s=>s.replace(/[.*+?^$()|[\]{}\\]/g,'\\$&')).join('([+-]?\\d+(?:[.,]\\d+)*)');
    if(!variableLines.has(start))variableLines.set(start,[]);
    variableLines.get(start).push([new RegExp('^'+pattern+'$'),ko]);
  }
  function gameLine(text){
    if(nativeLines.has(text))return nativeLines.get(text);
    for(const [pattern,ko] of variableLines.get(text.slice(0,6))||[]){
      const match=text.match(pattern);
      if(match)return ko.replace(/#(\d+)/g,(_,i)=>match[Number(i)+1]);
    }
  }
  const nativeLabels=new Map(Object.entries({'Well Fed':'포만감','Food':'음식','Drink':'음료','Reagents:':'재료:','Talent':'특성','Next rank':'다음 등급','View on Wowhead':'Wowhead에서 보기','Instant':'즉시 시전','Self':'자신','Passive':'지속효과','Set:':'세트 효과:'}));
  /*__FOOD_EFFECTS__*/
  function nativeText(text){
    const rank=text.match(/^Rank (\d+)$/);if(rank)return rank[1]+' 레벨';
    const yards=text.match(/^(\d+) yd range$/);if(yards)return '사정거리 '+yards[1]+'미터';
    const hint=text.match(/^(Ctrl|Alt|Shift|Cmd)\+click to view on Wowhead$/);if(hint)return hint[1]+'+클릭으로 Wowhead에서 보기';
    const mobNames={'Elementals':'정령','Plants':'식물','Undead':'언데드','Beasts':'야수','Demons':'악마','Dragonkin':'용족','Giants':'거인','Humanoids':'인간형','Mechanical units':'기계'};
    const attack=text.match(/^\+([\d.,]+) (Attack Power|ranged Attack Power) against (.+)\.$/);
    if(attack&&mobNames[attack[3]])return mobNames[attack[3]]+' 대상 '+(attack[2]==='Attack Power'?'전투력':'원거리 전투력')+' +'+attack[1];
    const defense=text.match(/^Increased Defense \+([\d.,]+)\.$/);
    if(defense)return '방어 숙련도 +'+defense[1];
    const damage=text.match(/^Deal(s)? ([\d.,]+) to ([\d.,]+) (Nature|Fire|Frost|Shadow|Holy|Arcane) damage to the target and their nearest ally\.$/);
    if(damage)return '대상과 대상의 가장 가까운 아군에게 '+damage[2]+'~'+damage[3]+'의 '+(UI.get(damage[4])||damage[4])+' 피해를 입힙니다.';
    const multiple=text.match(/^Deals ([\d.,]+) times as much damage to (\w+) and (\w+)\.$/);
    if(multiple&&mobNames[multiple[2]]&&mobNames[multiple[3]])return mobNames[multiple[2]]+'과(와) '+mobNames[multiple[3]]+'에게 '+multiple[1]+'배의 피해를 입힙니다.';
    const wind=text.match(/^Imbue the Shaman's weapon with wind\. Each hit has a (\d+)% chance of granting you (\d+) extra attacks with ([\d.,]+) extra melee attack power\. Lasts for (\d+) minutes\.$/);
    if(wind)return '주술사의 무기에 바람의 기운을 부여합니다. 매 공격 시 '+wind[1]+'%의 확률로 근접 전투력이 '+wind[3]+'만큼 증가한 상태에서 '+wind[2]+'회의 추가 공격을 가합니다. '+wind[4]+'분 동안 지속됩니다.';
    const formula=text.match(/^Formula: (.+)$/);
    if(formula)return '주문식: '+formula[1];
    const mountainous=text.match(/^Strength increased by ([\d.,]+) in Mountainous areas\.$/);
    if(mountainous)return '산악 지역에서 힘이 '+mountainous[1]+'만큼 증가합니다.';
    const vengeance=text.match(/^Increases Attack Power by ([\d.,]+) for ([\d.,]+) sec\. This effect is doubled against Demons\.$/);
    if(vengeance)return vengeance[2]+'초 동안 전투력이 '+vengeance[1]+'만큼 증가합니다. 악마를 상대할 때 효과가 두 배가 됩니다.';
    const demon=text.match(/^Melee and ranged attacks against Demons have a chance to deal ([\d.,]+) to ([\d.,]+) Shadowflame damage\.$/);
    if(demon)return '악마를 근접 또는 원거리 공격할 때 일정 확률로 '+demon[1]+'~'+demon[2]+'의 암흑불길 피해를 입힙니다.';
    const flame=text.match(/^Deals ([\d.,]+) to ([\d.,]+) Shadowflame damage\.$/);
    if(flame)return flame[1]+'~'+flame[2]+'의 암흑불길 피해를 입힙니다.';
    const tree=text.match(/^Talent · (.+)$/);
    if(tree)return '특성 · '+((tree[1]==='Restoration'&&location.pathname.includes('/shaman/')?'복원':null)||talentTrees.get(tree[1])||tree[1]);
    const set=text.match(/^(.+) (\(\d+\/\d+\))$/);
    if(set&&nativeLines.has(set[1]))return nativeLines.get(set[1])+' '+set[2];
    const effect=text.match(/^(?:(?:\(\d+\) )?Set: |Equip: |Use: |Chance on hit: )?(.+?)( \([\d.]+ (?:Min|Sec|Hour) Cooldown\))?$/i);
    const detail=effect&&(gameLine(effect[1])||foodEffect(effect[1]));
    if(detail){
      return text.slice(0,text.indexOf(effect[1])).replace('Set:','세트 효과:').replace('Equip:','착용 효과:').replace('Use:','사용 효과:').replace('Chance on hit:','발동 효과:')+detail+(effect[2]?effect[2].replace('Min Cooldown','분 재사용 대기시간').replace('Sec Cooldown','초 재사용 대기시간').replace('Hour Cooldown','시간 재사용 대기시간'):'');
    }
    return nativeLabels.get(text)||nativeSetNames.get(text)||raidNames.get(text)||lootByName.get(normalize(text))||UI.get(text);
  }
  function translateTooltipLine(raw,node){
    if(!enabled)return raw;
    const body=raw.trim().replace(/\s+/g,' ');
    const parent=node.parentElement;
    let korean;
    const tooltipKey=tooltipAnchor?.isConnected&&identity(tooltipAnchor);
    if(parent.closest('.ui-game-tooltip')){
      if(parent.matches('.ui-game-tooltip-name')){
        const key=identity(parent.closest('.ui-game-tooltip').querySelector('a[href*="wowhead.com"]'))||tooltipKey;
        const localized=translate(raw,itemEntries(key,tooltipAnchor)||byKey.get(key?.split(':').slice(0,2).join(':')));
        return localized!==raw?localized:(nativeSetNames.get(body)||raidNames.get(body)||(/^Formula: /.test(body)?body.replace(/^Formula: /,'주문식: '):raw));
      }
      const value=nativeText(body);
      if(value)return raw.replace(body,()=>value);
    }
    if(tooltipKey&&!parent.closest('.ui-game-tooltip')){
      const correction=correctedDamage.find(row=>tooltipKey===`item:${row.itemId}`||tooltipKey===`spell:${row.spellId}`);
      if(correction&&(body===correction.en||body===correction.oldKo))return raw.replace(raw.trim(),correction.ko);
    }
    if(parent.matches('b.whtt-name')||(parent.matches('b')&&parent.previousSibling?.nodeType===Node.COMMENT_NODE&&parent.previousSibling.data==='nstart')){
      const entries=tooltipAnchor?.isConnected&&itemEntries(identity(tooltipAnchor),tooltipAnchor);
      const original=body.replace(/^\[([^\[\]]+)\]$/,'$1');
      const rename=gearTooltipNames.get(tooltipKey);
      if(rename?.previous===original)return raw.replace(raw.trim(),rename.current);
      const display=translate(original,entries);
      return display===original?raw:raw.replace(raw.trim(),display);
    }
    korean=talentTooltipOverrides.get(body);
    if(!korean&&parent.closest('.wowhead-tooltip-requirements')){
      const level=body.match(/^Requires level (\d+)$/i);
      const job=body.match(/^Requires (Druid|Hunter|Mage|Paladin|Priest|Rogue|Shaman|Warlock|Warrior)$/);
      if(level)korean=`요구 레벨 ${level[1]}`;
      else if(job)korean=`${UI.get(job[1])} 필요`;
    }
    const effect=verifiedEffects[normalize(body.replace(/^\[([^\[\]]+)\]$/,'$1'))];
    if(!korean&&effect){
      const equipped=node.previousSibling?.nodeType===Node.COMMENT_NODE&&/^ee\d+:/.test(node.previousSibling.data);
      const ids=new URLSearchParams(tooltipAnchor?.getAttribute('data-wowhead')||'').get('ench')?.split(':')||[];
      korean=equipped&&(ids.map(id=>effect.byId[id]).find(Boolean)||effect.equipped)||effect.short;
    }
    const split=!korean&&splitStatText(node,body);
    korean ||= split || tooltipLabels.get(body) || stats.get(normalize(body));
    if(!korean&&parent.closest('[role="tooltip"]')&&!parent.closest(wowheadTooltipSelector)){
      korean=translateSettingsHelp(body,node)||translateItemNotice(body,node);
    }
    if(!korean && parent.closest('.wowhead-tooltip-item-classes,.wowhead-tooltip-item-races')){
      korean=UI.get(body);
    }
    if(!korean){
      const prefix=body.match(/^(Equip|Use|Chance on hit):(?: (.+))?$/);
      if(prefix){
        const detail=prefix[2]&&(translateTooltipDetail(prefix[2])||nativeText(prefix[2]));
        korean=`${tooltipEffectLabels[prefix[1]]}:${prefix[2]?' '+(detail||prefix[2]):''}`;
      }else korean=translateTooltipDetail(body)||nativeText(body);
    }
    return korean?raw.match(/^\s*/)[0]+korean+(split&&split.endsWith('+')?'':raw.match(/\s*$/)[0]):raw;
  }
  function translateSettingsHelp(body,node){
    const start={
      'Buffs provided by':'강화 효과 제공자:',
      'Debuffs applied by':'약화 효과 부여자:',
      'Major damage cooldowns provided by':'주요 공격 효과 제공자:',
      'Major defensive cooldowns provided by':'주요 생존기 효과 제공자:',
    };
    if(Object.hasOwn(start,body))return start[body];
    const line=node.parentElement.nextSibling?.textContent?.trim();
    if(body==='other'&&/^(party|raid)(?:\/raid)? members\.$/.test(line||''))return '다른';
    if(body==='party/raid members.')return '파티원 또는 공격대원.';
    if(body==='party members.')return '파티원.';
    if(body==='raid members.')return '공격대원.';
    const rank=body.match(/^Click to cycle (.+)\. The first needs no class book; the second does\.$/);
    if(rank)return `클릭하여 ${rank[1]} 사이를 전환합니다. 첫 번째 등급은 직업 기술책이 필요 없으며 두 번째 등급은 필요합니다.`;
  }
  function translateItemNotice(body,node){
    const exact=noticeText.get(normalize(body));
    if(exact)return exact;
    for(const {pattern,fields,ko} of noticeTemplates){
      const match=body.match(pattern);
      if(!match)continue;
      const values=Object.fromEntries(fields.map((field,index)=>[field,match[index+1]]));
      return ko.replace(/\{\{(\w+)\}\}/g,(_,field)=>displayNoticeValue(field,values[field]));
    }
    for(const [en,ko] of noticeMarkup){
      const parent=node.parentElement;
      const line=parent.matches('p')?parent:parent.closest('p');
      const parts=line&&[line.firstChild,line.querySelector('.font-bold')?.firstChild,line.lastChild];
      if(parts?.every((part,i)=>part&&normalize(originalNodeText(part))===normalize(en[i]))){
        const index=parts.indexOf(node);
        if(index!==-1)return ko[index].trim();
      }
    }
    const chunks=body.split(', ');
    const amounts=chunks.map(part=>translateTooltipDetail(part));
    if(amounts.every(Boolean))return amounts.join(', ');
    if(body.endsWith(':')) {
      const label=UI.get(body.slice(0,-1));
      if(label)return label+':';
    }
  }
  function displayNoticeValue(field,value){
    if(field==='when'){
      const relative=value.match(/^(\d+) (minute|hour|day|week|month|year)s? ago$/i);
      if(relative){
        const units={minute:'분',hour:'시간',day:'일',week:'주',month:'개월',year:'년'};
        return `${relative[1]}${units[normalize(relative[2])]} 전`;
      }
    }
    if(field==='date'){
      const date=Date.parse(value.replace(/(\d+)(?:st|nd|rd|th)\b/g,'$1'));
      if(Number.isFinite(date))return new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',timeZone:'UTC'}).format(date);
    }
    return value;
  }
  function originalNodeText(node){
    const state=node&&textStates.get(node);
    return state&&node.data===state.applied?state.original:node?.textContent||'';
  }
  function splitStatText(node,body){
    const before=node.previousSibling, after=node.nextSibling;
    const rating=n=>n?.nodeType===Node.COMMENT_NODE&&/^rtg\d+$/.test(n.data);
    if(rating(after)){
      if(body==='Equip: Increased Defense +')return '착용 효과: 방어 숙련도 +';
      if(body==='Equip: Your spells pierce')return '착용 효과: 주문 관통력 +';
      if(body==='Restores +'){
        const recovery=body.concat(originalNodeText(after.nextSibling)).match(periodicRecovery);
        if(recovery)return `${recovery[3]}초마다 ${normalize(recovery[2])==='mana'?'마나':'생명력'} +`;
      }
    }
    if(rating(before)){
      const prefix=originalNodeText(before.previousSibling).trim();
      if(prefix==='Equip: Your spells pierce')return body.match(/^(\d+(?:[.,]\d+)*) Magical Resistance\.?$/i)?.[1];
      if(prefix==='Restores +'){
        const amount=body.match(/^(\d+(?:[.,]\d+)*) (?:mana|health) (?:per|every) /i)?.[1];
        if(amount)return `${amount} 회복`;
      }
    }
    if(after?.nodeType===Node.ELEMENT_NODE&&rating(after.firstChild)){
      const prefix=body.replace(/^Equip: /,'');
      const stat=splitSpellStats.get(normalize(prefix));
      if(stat)return (prefix===body?'':'착용 효과: ')+stat;
    }
    if(body==='.'&&before?.nodeType===Node.ELEMENT_NODE&&rating(before.firstChild)){
      const prefix=originalNodeText(before.previousSibling).trim().replace(/^Equip: /,'');
      if(splitSpellStats.has(normalize(prefix)))return ' 증가';
    }
  }
  function translateTooltipDetail(body){
    const numberFirst=body.match(flatStatBonus);
    const numberFirstStat=numberFirst && stats.get(normalize(numberFirst[2]));
    if(numberFirst?.[2]==='Block'&&!numberFirst[1].endsWith('%'))return `방패 피해 방어량 ${numberFirst[1]}`;
    if(numberFirstStat)return `${numberFirstStat} ${numberFirst[1]}`;
    const nameFirst=body.match(/^(.+?) ([+-]?[\d,.]+%?)$/);
    const nameFirstStat=nameFirst && stats.get(normalize(nameFirst[1]));
    if(nameFirstStat)return `${nameFirstStat} ${nameFirst[2]}`;
    const effect=commonStatEffect(body);
    if(effect)return effect;
    const source=body.match(tooltipSources);
    if(source)return `${tooltipLabels.get(source[1])} ${lootByName.get(normalize(source[2]))||source[2].trim()}`;
    const suffix=body.match(/^(.*?)\s*\(((?:Proc chance:|[\d.,]+\s*(?:ms|s|sec|m|min|h|hr)\s+Cooldown)[^()]*)\)$/i);
    if(suffix){
      const detail=tooltipTiming(suffix[2]);
      if(detail)return `${suffix[1]?(commonStatEffect(suffix[1])||suffix[1])+' ':''}(${detail})`;
    }
    const charges=body.match(/^(\d+) Charges?$/i);
    if(charges)return `충전 횟수: ${charges[1]}`;
    const reputation=body.match(/^Requires (.+?) - (Friendly|Honored|Revered|Exalted)$/i);
    if(reputation){
      const ranks={friendly:'약간 우호적',honored:'우호적',revered:'매우 우호적',exalted:'확고한 동맹'};
      return `${lootByName.get(normalize(reputation[1]))||reputation[1]} - ${ranks[normalize(reputation[2])]} 평판 필요`;
    }
    const damage=body.match(/^(\d[\d,.]*\s*[-–]\s*\d[\d,.]*) (?:(Arcane|Fire|Frost|Holy|Nature|Shadow) )?Damage$/);
    if(damage)return `${damage[2]?UI.get(damage[2])+'계 ':''}공격력 ${damage[1]}`;
    const dps=body.match(/^\(([\d,.]+) damage per second\)$/i);
    if(dps)return `(초당 공격력 ${dps[1]})`;
    const metadata=body.match(/^(Item Level|Requires Level|Durability|Speed|Drop Chance:) (\d.*)$/);
    if(metadata)return `${tooltipLabels.get(metadata[1])} ${metadata[2]}`;
    const set=body.match(/^\((\d+)\) Set\s*:\s*(.*)$/);
    if(set)return `(${set[1]}) 세트 :${set[2]?' '+(translateTooltipDetail(set[2])||set[2]):''}`;
    const unique=body.match(/^Unique-Equipped (\(.+\))$/);
    if(unique)return `고유 장착 ${unique[1]}`;
    const skill=body.match(/^Requires (Alchemy|Blacksmithing|Enchanting|Engineering|Herbalism|Inscription|Leatherworking|Mining|Skinning|Tailoring) (\(\d+\))$/);
    if(skill&&UI.has(skill[1]))return `요구 사항: ${UI.get(skill[1])} ${skill[2]}`;
  }
  function tooltipTiming(body){
    const parts=body.split(/,\s+(?=\d)/);
    const localized=parts.map(part=>{
      const chance=part.match(/^Proc chance: (\d+(?:[.,]\d+)*%)$/i);
      if(chance)return `효과 발동 확률: ${chance[1]}`;
      const cooldown=part.match(/^(\d+(?:[.,]\d+)*)\s*(ms|s|sec|m|min|h|hr)\s+Cooldown$/i);
      if(cooldown){
        const units={ms:'밀리초',s:'초',sec:'초',m:'분',min:'분',h:'시간',hr:'시간'};
        return `${cooldown[1]}${units[normalize(cooldown[2])]} 재사용 대기시간`;
      }
    });
    if(localized.every(Boolean))return localized.join(', ');
  }
  function commonStatEffect(body){
    const change=body.match(statChange);
    if(change){
      const [,verb,description,maximum,value]=change;
      const key=normalize(description);
      const label=commonEffectStats.get(key)||stats.get(key);
      if(label)return `${label} ${maximum?'최대 ':''}${value} ${/^(reduce|decrease)/i.test(verb)?'감소':'증가'}`;
    }
    const spell=body.match(spellEffect);
    if(spell){
      const [,kind,school,maximum,value]=spell;
      const label={'damage and healing':'주문 공격력 및 치유량',healing:'치유량',damage:'주문 공격력'}[normalize(kind)];
      const schoolName=school&&UI.get(school[0].toUpperCase()+school.slice(1).toLowerCase());
      return `${schoolName?schoolName+' ':''}${label} ${maximum?'최대 ':''}${value} 증가`;
    }
    const recovery=body.match(periodicRecovery);
    if(recovery){
      const [,value,resource,seconds]=recovery;
      return `${seconds}초마다 ${normalize(resource)==='mana'?'마나':'생명력'} ${value} 회복`;
    }
    const pierce=body.match(/^Your spells pierce (\d+(?:[.,]\d+)*) Magical Resistance\.?$/i);
    if(pierce)return `주문 관통력 +${pierce[1]}`;
    const procMana=body.match(/^Your (spellcasts|melee and ranged autoattacks) have a (\d+(?:[.,]\d+)*%) chance to energize you for (\d+(?:[.,]\d+)*) mana\.$/i);
    if(procMana){
      const trigger=normalize(procMana[1])==='spellcasts'?'주문 시전':'근접 및 원거리 자동 공격';
      return `${trigger} 시 ${procMana[2]} 확률로 마나를 ${procMana[3]}만큼 회복합니다.`;
    }
    const procHeal=body.match(/^Your spellcasts have a (\d+(?:[.,]\d+)*%) chance to heal you for (\d+(?:[.,]\d+)*) to (\d+(?:[.,]\d+)*)\.$/i);
    if(procHeal)return `주문 시전 시 ${procHeal[1]} 확률로 생명력을 ${procHeal[2]}~${procHeal[3]}만큼 회복합니다.`;
    const procSpellPower=body.match(/^Chance on melee autoattack and spellcast to increase your damage and healing done by magical spells and effects by up to (\d+) for (\d+) sec\.$/i);
    if(procSpellPower)return `근접 자동 공격 및 주문 시전 시 일정 확률로 ${procSpellPower[2]}초 동안 주문 공격력 및 치유량이 최대 ${procSpellPower[1]}만큼 증가합니다.`;
    const procEnergy=body.match(/^Chance on melee attack to restore (\d+) Energy\.$/i);
    if(procEnergy)return `근접 공격 시 일정 확률로 기력을 ${procEnergy[1]}만큼 회복합니다.`;
    const removeControl=body.match(/^When struck in combat,? has a (\d+(?:[.,]\d+)*%) chance to remove a (Disarm|Snare|Root) effect from yourself\. Can only occur once every (\d+) sec\.$/i);
    if(removeControl){
      const control={disarm:'무장 해제',snare:'이동 속도 감소',root:'이동 불가'};
      return `전투 중 공격을 받으면 ${removeControl[1]} 확률로 자신에게 걸린 ${control[normalize(removeControl[2])]} 효과를 제거합니다. ${removeControl[3]}초에 한 번만 발동합니다.`;
    }
  }
  function processTooltipText(){
    if(!enabled)return;
    for(const tip of document.querySelectorAll(`${wowheadTooltipSelector},[role="tooltip"]`)){
      const walker=document.createTreeWalker(tip,NodeFilter.SHOW_TEXT);
      for(let node=walker.nextNode();node;node=walker.nextNode()){
        if(!visitedTexts.has(node)&&node.data.trim()&&(textStates.has(node)||translateTooltipLine(node.data,node)!==node.data)){
          setText(node,null,translateTooltipLine);
        }
      }
    }
  }
  function processUi() {
    const roots=isLanding?`${uiRoots},${landingRoots}`:uiRoots;
    const title=document.querySelector('head > title')?.firstChild;
    if(isLanding&&title?.nodeType===Node.TEXT_NODE)setText(title,null,true);
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(visitedTexts.has(node)||!node.data.trim())continue;
      const parent=node.parentElement;
      if(!parent?.closest(roots)||parent.closest(`${protectedSelector},${entitySelector},${gameLabelSelector},.wowhead-tooltip`))continue;
      if(textStates.has(node)||translateUi(node.data,parent)!==node.data)setText(node,null,true);
    }
    const attributes=isLanding?['title','aria-label','placeholder','alt']:['title','aria-label','placeholder'];
    for(const el of document.querySelectorAll(attributes.map(name=>`[${name}]`).join(','))){
      if(!el.closest(roots)||visitedElements.has(el)||el.closest(`${entitySelector},${gameLabelSelector},.wowhead-tooltip`))continue;
      for(const name of attributes){
        if(!el.hasAttribute(name)&&!attributeStates.get(el)?.has(name))continue;
        setAttribute(el,name,null,undefined,true);
      }
    }
  }
  function refreshLandingBadges(){
    for(const link of document.querySelectorAll('#homepage a.ui-landing-nav-badge')){
      const image=link.querySelector('img');
      const text=image?.getAttribute('alt');
      const label=enabled&&[landingUI.get('Download the WoWSims Exporter addon'),landingUI.get('Become a Patron!')].includes(text);
      let caption=link.querySelector(':scope > .wowsims-ko-badge-caption');
      if(label){
        if(!caption){
          caption=document.createElement('span');
          caption.className='wowsims-ko-badge-caption';
          caption.setAttribute('aria-hidden','true');
          link.append(caption);
        }
        const title=/Patreon/.test(text)?'Patreon 후원':'애드온 받기';
        if(caption.textContent!==title)caption.textContent=title;
      }else caption?.remove();
    }
  }
  function refresh() {
    scheduled=false;
    observer.disconnect();
    // Release detached virtual-list rows so a long session cannot retain them.
    for(const node of changedTexts) if(!node.isConnected)changedTexts.delete(node);
    for(const el of changedElements) if(!el.isConnected)changedElements.delete(el);
    visitedTexts=new Set();visitedElements=new Set();
    const entities=document.querySelectorAll(entitySelector);
    for(const el of entities)processEntity(el);
    refreshGameTooltips(entities);
    syncGearSearch();
    processTooltipText();
    processUi();
    if(isLanding)refreshLandingBadges();
    // Restore names moved out of their entity. Unchanged nodes are never written
    // again, preventing churn in React and other mutation observers.
    for(const node of [...changedTexts])if(!visitedTexts.has(node))setText(node,null);
    for(const el of [...changedElements])if(!visitedElements.has(el))for(const name of [...attributeStates.get(el).keys()])setAttribute(el,name,null);
    visitedTexts=visitedElements=null;
    observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,
      attributeFilter:['href','data-wowhead','title','aria-label','placeholder','data-points','data-max-points',...(isLanding?['alt']:[])]});
  }
  let scheduled=false;
  function schedule() { if(!scheduled){scheduled=true;requestAnimationFrame(refresh);} }
  const observer=new MutationObserver(schedule);
  if(isLanding){
    const badges=document.createElement('style');
    badges.textContent='#homepage a.ui-landing-nav-badge:has(.wowsims-ko-badge-caption){display:inline-flex;gap:.35rem;align-items:center;flex-shrink:0;color:white;background:#24242b;border:1px solid #565665;border-radius:.4rem;padding:.32rem .5rem}#homepage a.ui-landing-nav-badge:has(.wowsims-ko-badge-caption) img{width:1.3rem;height:1.3rem;object-fit:cover;object-position:left center}#homepage .wowsims-ko-badge-caption{font-size:.8rem;white-space:nowrap;pointer-events:none}';
    document.head.append(badges);
  }

  // Keep the controls outside WoWSims' dialogs and mobile navigation.
  const host=document.createElement('div');host.id='wowsims-ko-controls';
  const layout=document.createElement('style');
  layout.textContent=`
    body:has([role="dialog"][data-open], [role="dialog"][aria-modal="true"]:not([hidden]), dialog[open], [data-testid="sim-dock-sheet"][data-open]) > #wowsims-ko-controls {
      visibility: hidden;
    }
    body:has([data-testid="sim-dock"]) > #wowsims-ko-controls {
      bottom: calc(var(--spacing-sim-dock, 5.75rem) + 8px);
    }
    body:has(> #wowsims-ko-controls):has([data-testid="sim-dock"]) [data-testid="sim-ui"] {
      max-height: calc(var(--spacing-sim-dock-inset-h, 100dvh - 5.75rem) - var(--wowsims-ko-controls-space, 0px));
    }
    body:has(> #wowsims-ko-controls) > #root:has(#homepage) {
      max-height: calc(100dvh - var(--wowsims-ko-controls-space, 0px));
      overflow-y: auto;
    }
  `;
  document.head.append(layout);
  const shadow=host.attachShadow({mode:'open'});
  const style=document.createElement('style');
  style.textContent=`
    :host{position:fixed;right:12px;bottom:12px;z-index:210;display:grid;justify-items:end;max-width:calc(100vw - 24px);font:13px/1.4 system-ui,sans-serif;color:#eee;pointer-events:none}
    *{box-sizing:border-box}
    button,input{font:inherit}
    button{cursor:pointer;border:1px solid #5b6575;border-radius:6px;background:#182130;color:#fff;padding:4px 7px}
    button:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid #79c5ff}
    .controls,.panel{background:#101927;border:1px solid #4c5a6d;border-radius:8px;pointer-events:auto}
    .controls{max-width:100%;padding:5px;box-shadow:0 2px 8px #0008}
    .bar{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px}
    .version{margin:4px 3px;text-align:right;color:#b8c5d7;font-size:11px}
    .version a{color:#bedcff;text-decoration:underline;text-underline-offset:2px}
    .official-version{margin-top:0}
    .update-row{display:flex;justify-content:flex-end;padding:4px 2px 1px;border-top:1px solid #344154}
    .update-link{padding:3px 7px;border-radius:5px;background:#203652;color:#e1efff;font-size:12px;text-align:center;text-decoration:none}
    .update-link:hover{background:#2c496d}
    .panel{width:min(380px,calc(100vw - 24px));max-height:50dvh;overflow:auto;margin:0 0 7px;padding:12px}
    .controls-body[hidden],.panel[hidden]{display:none}
    .panel-fold-row{display:flex;justify-content:flex-end;margin-bottom:4px}
    .panel-fold-row button{width:24px;height:20px;padding:0;font-size:10px;line-height:1}
    .coffee-button{display:block;margin:7px 0 0 auto}
    .coffee-dialog{position:fixed;box-sizing:border-box;width:min(250px,calc(100vw - 24px));max-height:calc(100dvh - 32px);overflow:auto;border:1px solid #57708a;border-radius:10px;background:#182638;color:#edf4ff;padding:15px;text-align:center}
    .coffee-dialog::backdrop{background:#080f1c77}
    .coffee-close{position:absolute;right:8px;top:8px}
    .coffee-dialog h2{font-size:15px;margin:0}
    .coffee-dialog [hidden]{display:none}
    .coffee-thanks{font-size:11px;color:#b8c9df;margin:4px 0 12px}
    .coffee-dialog dl{border-top:1px solid #40516a;padding-top:8px;margin:0 0 10px}
    .coffee-dialog dt{font-size:11px;color:#b8c9df}
    .coffee-dialog dd{margin:0 0 6px;overflow-wrap:anywhere;user-select:text}
    .coffee-status{font-size:11px;margin:6px 0 0}.coffee-status:empty{display:none}
    .panel[hidden]{display:none}
    input{width:100%;padding:7px;border:1px solid #718096;border-radius:4px;background:#fff;color:#111}
    .note{color:#b8c5d7;font-size:12px;margin:6px 0}
    .entry{padding:8px 0;border-bottom:1px solid #344154}
    .en{font-size:12px;color:#afc7e5;overflow-wrap:anywhere}
    .copy{margin-top:4px;font-size:12px}
  `;
  shadow.append(style);
  const panel=document.createElement('section');panel.className='panel';panel.hidden=true;panel.setAttribute('aria-label','검증된 명칭 사전');
  const note=document.createElement('p');note.className='note';note.textContent='장비 선택창에서는 한국어와 영어로 이름을 검색할 수 있습니다.';
  const input=document.createElement('input');input.type='search';input.placeholder='예: 우레, 성전사, Stormstrike';input.setAttribute('aria-label','한국어·영어 명칭 찾기');
  const list=document.createElement('div');const message=document.createElement('p');message.className='note';message.setAttribute('role','status');
  panel.append(note,input,message,list);shadow.append(panel);
  const controls=document.createElement('div');controls.className='controls';
  const bar=document.createElement('div');bar.className='bar';
  function button(text,handler){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',handler);return b;}
  const toggle=button('',()=>{enabled=!enabled;savePref('enabled',enabled);updateControls();refresh();});
  const both=button('',()=>{bilingual=!bilingual;savePref('bilingual',bilingual);updateControls();refresh();});
  const search=button('이름 찾기',()=>{panel.hidden=!panel.hidden;search.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden){renderList();input.focus();}});
  search.setAttribute('aria-expanded','false');bar.append(toggle,both,search);
  const version=typeof GM_info==='object' ? GM_info?.script?.version : undefined;
  const versionLine=document.createElement('p');versionLine.className='version';
  const releaseNotes=document.createElement('a');
  releaseNotes.href='https://github.com/96ghdrl-web/wowsims-forever-ko/releases';
  releaseNotes.target='_blank';
  releaseNotes.rel='noopener noreferrer';
  releaseNotes.textContent='업데이트 내역';
  versionLine.append(version ? `한글패치 v${version} · ` : '한글패치 · ',releaseNotes);
  const officialLine=document.createElement('p');officialLine.className='version official-version';
  const runningVersion=document.createElement('span');
  const officialLink=document.createElement('a');
  officialLink.href=officialLatest;
  officialLink.target='_blank';
  officialLink.rel='noopener noreferrer';
  officialLink.textContent='WoWSims 공식 최신 릴리스';
  officialLine.append(runningVersion,officialLink);
  const updateRow=document.createElement('div');updateRow.className='update-row';
  const updateLink=document.createElement('a');
  updateLink.className='update-link';
  updateLink.href='https://github.com/96ghdrl-web/wowsims-forever-ko/releases/latest/download/wowsims-forever-ko.user.js';
  updateLink.target='_blank';
  updateLink.rel='noopener noreferrer';
  updateLink.textContent='최신 버전으로 업데이트';
  updateRow.append(updateLink);
  /*__COFFEE__*/
  const contents=document.createElement('div');
  contents.className='controls-body';
  contents.id='wowsims-ko-panel-content';
  contents.append(bar,versionLine,officialLine,updateRow);
  const foldRow=document.createElement('div');
  foldRow.className='panel-fold-row';
  let folded=getPref('panelCollapsed',false)===true;
  const fold=button('',()=>{
    folded=!folded;
    savePref('panelCollapsed',folded);
    if(folded){panel.hidden=true;search.setAttribute('aria-expanded','false');}
    showFold();
  });
  function showFold(){
    fold.textContent=folded?'▼':'▲';
    fold.title=folded?'펼치기':'접기';
    fold.setAttribute('aria-label',fold.title);
    fold.setAttribute('aria-expanded',String(!folded));
    contents.hidden=folded;
  }
  fold.setAttribute('aria-controls',contents.id);
  showFold();
  foldRow.append(fold);
  controls.append(foldRow,contents);
  shadow.append(controls);
  mountCoffee(controls);
  // The local host serves its own version. GitHub provides release information
  // when the user opens the official latest release link.
  if(loopback){
    fetch('/version',{redirect:'error',signal:AbortSignal.timeout(4000)})
      .then(response=>response.ok?response.json():null)
      .then(info=>{
        const current=officialVersion(info?.version);
        if(current)runningVersion.textContent=`실행 중 ${current} · `;
      })
      .catch(()=>{});
  }
  // Measure the collapsed controls so the mobile strip fits wrapped buttons too.
  new ResizeObserver(() => {
    const height=Math.ceil(controls.getBoundingClientRect().height);
    document.body.style.setProperty('--wowsims-ko-controls-space',`${height+16}px`);
  }).observe(controls);
  function updateControls(){toggle.textContent=enabled?'한국어 명칭 켜짐':'한국어 명칭 꺼짐';toggle.setAttribute('aria-pressed',String(enabled));both.textContent=bilingual?'한·영 함께':'한국어만';both.setAttribute('aria-pressed',String(bilingual));}
  let dictionary;
  function renderList(){
    dictionary??=[...new Map(DATA.filter(([key])=>!key.startsWith('equipped')).map(([,en,ko])=>[en+'|'+ko,{en,ko,search:normalize(en+' '+ko)}])).values()].sort((a,b)=>a.ko.localeCompare(b.ko,'ko'));
    const query=normalize(input.value);const hits=dictionary.filter(r=>r.search.includes(query));
    message.textContent=`${hits.length}개 명칭${hits.length>40?' · 처음 40개 표시':''}`;list.replaceChildren();
    for(const r of hits.slice(0,40)){
      const row=document.createElement('div');row.className='entry';
      const ko=document.createElement('div');ko.textContent=r.ko;
      const en=document.createElement('div');en.className='en';en.textContent=r.en;
      const copy=button('영문 복사',async()=>{try{await navigator.clipboard.writeText(r.en);message.textContent='복사됨: '+r.en;}catch{message.textContent='영어 이름을 직접 선택하여 복사하세요: '+r.en;}});copy.className='copy';
      row.append(ko,en,copy);list.append(row);
    }
  }
  input.addEventListener('input',renderList);
  document.body.append(host);updateControls();refresh();
  if(typeof GM_registerMenuCommand==='function'){
    GM_registerMenuCommand('한국어 명칭 켜기/끄기',()=>toggle.click());
    GM_registerMenuCommand('한국어·영어 함께 표시 전환',()=>both.click());
    GM_registerMenuCommand('검증된 명칭 찾기',()=>search.click());
  }
})();
