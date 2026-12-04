function localizeForeverReleases() {
  const bannerId='wowsims-ko-windows-download';
  if(document.getElementById(bannerId))return;
  const latestPath=`${officialReleasePath}/latest`;
  const downloadPrefix=`${officialReleasePath}/download/`;
  const labels=new Map(Object.entries({
    Releases:'릴리스', Tags:'태그', Assets:'다운로드 파일', Latest:'최신 버전',
    'Pre-release':'시험 버전', 'On this page':'이 페이지의 버전', 'Collapse sidebar':'사이드바 접기',
    'Expand sidebar':'사이드바 펼치기', 'Find a release':'버전 검색', Compare:'비교',
    'Choose a tag to compare':'비교할 태그 선택', 'View all tags':'모든 태그 보기',
    'More items':'더 보기', "What's Changed":'변경 사항', 'Full Changelog':'전체 변경 내역',
    'New Contributors':'새 기여자', Contributors:'기여자', Previous:'이전', Next:'다음',
    'Source code (zip)':'소스 코드 (zip)', 'Source code (tar.gz)':'소스 코드 (tar.gz)',
    'Source code':'소스 코드', Loading:'불러오는 중', 'Loading…':'불러오는 중…',
    'No results found':'검색 결과가 없습니다', 'All reactions':'모든 반응', Verified:'확인됨',
    'Immutable release. Only release title and notes can be modified.':'배포 파일이 고정된 릴리스입니다. 제목과 설명만 수정할 수 있습니다.',
    'There was an error while loading.':'파일을 불러오지 못했습니다.',
    'Please reload this page':'페이지를 새로고침해 주세요',
    'Sorry, something went wrong.':'문제가 발생했습니다.',
    'Uh oh!':'문제가 발생했습니다.',
  }));
  const notes=new Map(Object.entries({
    '[DB] Extract ContentTuning and ContentTuningXExpected':'[데이터] ContentTuning 및 ContentTuningXExpected 추출',
    '[SpellData] Read SpellProcsPerMinute; the scepter and the brooch price spell casts on cast time':'[주문 데이터] 분당 발동률 데이터를 읽고, 홀과 브로치의 발동을 주문 시전 시간에 따라 계산',
    '[Items] Icy Chill procs at 1 proc per minute (EV-0250)':'[아이템] 냉기 한기 효과의 발동률을 분당 1회로 적용 (EV-0250)',
    '[DB] Update items to 1.60.1.71139 with hotfixes as of 2026-12-03':'[데이터] 아이템을 1.60.1.71139 빌드와 2026-12-03까지의 긴급 수정 사항으로 갱신',
    '[Core] Troll Regeneration in combat, and leech heals as heal spells':'[시뮬레이션] 트롤의 재생을 전투 중에도 적용하고, 생명력 흡수로 인한 회복을 치유 주문으로 집계',
    '[UI][Core] EP falls back to a rating only on the channels the spec shows':'[화면·시뮬레이션] 전문화에 표시되는 항목에 한해 능력치 점수를 대체값으로 사용',
    '[Druid] A cast Clearcasting makes free keeps Poised':'[드루이드] 번뜩임으로 비용 없이 시전한 주문은 침착 상태를 유지',
    '[Items] Scourge Invasion boss drops and rune rewards leave phase 1':'[아이템] 스컬지 침공 우두머리 전리품과 룬 보상을 1단계에서 제외',
    "[Items] Arcane Missiles' channel start rolls cast-time procs":'[아이템] 신비한 화살의 정신 집중이 시작될 때 시전 시 발동 효과를 판정',
    '[UI] Consumable options drop the name tooltip the Wowhead tooltip covers':'[화면] Wowhead 툴팁에 이름이 표시되는 소모품은 별도의 이름 안내를 제거',
    '[Core] One precision engine for the single sim, stat weights, the stat sweep and Batch':'[시뮬레이션] 단일 계산, 능력치 가중치, 능력치 범위 분석, 일괄 비교에 같은 정밀도 계산 방식을 사용',
    'Auto-update .deployedprotoversion file due to API version increase':'API 버전 상승에 맞춰 .deployedprotoversion 파일을 자동 갱신',
    '[Rogue] Poised comes back when energy refills before the pull':'[도적] 전투 시작 전에 기력이 다시 차면 침착 상태가 돌아오도록 수정',
    '[Hunter] Weigh Spirit in stat weights, measure the EP presets':'[사냥꾼] 정신력 가중치를 계산하고 기본 EP 설정을 측정',
    '[Shaman] Weigh Spirit for Enhancement and measure its EP on the Default build':'[주술사] 고양의 정신력 가중치를 반영하고 기본 세팅의 EP를 측정',
    "[Evidence] EV-0254: Last Stand's raise and the health percentage across forms":'[검증] EV-0254: 최후의 저항의 생명력 증가량과 형태 전환 시 생명력 비율',
    '[Warlock] Implement Destructive Reach':'[흑마법사] 파괴의 테두리 구현',
    "[Shaman] Elemental's default elixirs add Elixir of Fire Power":'[주술사] 정기 기본 비약에 화염 강화의 비약 추가',
    '[UI] Fix three stale spec notes':'[화면] 세 전문화의 오래된 안내 문구 수정',
    '[Core] Spirit mana regen is Spirit/4 a second up to 50 Spirit':'[시뮬레이션] 정신력 50까지 초당 마나 회복량을 정신력의 1/4로 계산',
  }));
  function translate(text, inNotes=false) {
    const key=text.trim().replace(/\s+/g,' ');
    let ko=labels.get(key);
    const show=key.match(/^Show all (\d+) assets$/i);
    if(show)ko=`파일 ${show[1]}개 모두 보기`;
    const heading=key.match(/^Assets (\d+)$/i);
    if(heading)ko=`다운로드 파일 ${heading[1]}개`;
    if(inNotes&&!ko){
      const suffix=key.match(/ by(?: (@[^ ]+) in)?$/);
      const note=suffix?key.slice(0,-suffix[0].length):key;
      if(notes.has(note))ko=notes.get(note)+(suffix?.[1]?` · 작성자 ${suffix[1]} ·`:suffix?' · 작성자':'');
      else if(key==='in')ko=' · ';
    }
    return ko?text.match(/^\s*/)[0]+ko+text.match(/\s*$/)[0]:text;
  }
  const style=document.createElement('style');
  style.textContent=`
    #${bannerId}{margin:0 0 1rem;padding:1rem;border:1px solid var(--borderColor-accent-emphasis,#0969da);border-radius:8px;background:var(--bgColor-accent-muted,#ddf4ff);color:var(--fgColor-default,#1f2328)}
    #${bannerId} p{margin:0 0 .5rem}
    #${bannerId} a{display:inline-block;padding:.35rem .65rem;border-radius:6px;background:var(--bgColor-accent-emphasis,#0969da);color:var(--fgColor-onEmphasis,#fff);font-weight:600}
    li.wowsims-ko-windows-file{border-inline-start:4px solid var(--borderColor-accent-emphasis,#0969da);background:var(--bgColor-accent-muted,#ddf4ff)}
    .wowsims-ko-file-mark{margin-inline-start:.5rem;color:var(--fgColor-accent,#0969da);font-weight:600}
  `;
  document.head.append(style);
  let pending=false;
  const observer=new MutationObserver(()=>{
    if(pending)return;
    pending=true;
    requestAnimationFrame(refresh);
  });
  function refresh() {
    pending=false;
    observer.disconnect();
    if(!isForeverReleasePath(location.pathname))return;
    const main=document.querySelector('main,[role="main"]');
    if(main){
      const badge=main.querySelector(`a:is([href="${latestPath}"],[href="${officialLatest}"]) .Label--success`);
      const latestCard=badge?.closest('section[data-release-anchor], [data-hpc]');
      const latestTag=latestCard&&officialVersion(
        latestCard.getAttribute('data-release-anchor')?.replace(/^release-/,'') ||
        (location.pathname.startsWith(`${officialReleasePath}/tag/`) ? location.pathname.split('/')[5] : '')
      );
      const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
      for(let node=walker.nextNode();node;node=walker.nextNode()){
        const parent=node.parentElement;
        if(!node.data.trim()||parent.closest('script,style,textarea,pre,code,[contenteditable],#'+bannerId))continue;
        const translated=translate(node.data, !!parent.closest('.markdown-body li'));
        if(translated!==node.data)node.data=translated;
      }
      for(const el of main.querySelectorAll('[aria-label],[placeholder],[title]')){
        for(const name of ['aria-label','placeholder','title']){
          const original=el.getAttribute(name);
          if(original){
            const translated=translate(original);
            if(translated!==original)el.setAttribute(name,translated);
          }
        }
      }
      for(const link of main.querySelectorAll(`a[href^="${downloadPrefix}"],a[href^="https://github.com${downloadPrefix}"]`)){
        const path=new URL(link.getAttribute('href'),officialReleases).pathname;
        const [tag,asset]=path.slice(downloadPrefix.length).split('/');
        if(asset!==windowsAsset||!officialVersion(tag))continue;
        const row=link.closest('li');
        if(!row)continue;
        row.classList.add('wowsims-ko-windows-file');
        if(!row.querySelector('.wowsims-ko-file-mark')){
          const label=document.createElement('span');
          label.className='wowsims-ko-file-mark';
          label.textContent='Windows 64비트 로컬판';
          link.after(label);
        }
      }
      let banner=main.querySelector(`#${bannerId}`);
      if(!banner){
        banner=document.createElement('aside');
        banner.id=bannerId;
        banner.setAttribute('aria-label','WoWSims Windows 다운로드');
        const summary=document.createElement('p');
        const download=document.createElement('a');
        download.href=officialWindowsDownload;
        download.textContent=`${windowsAsset} 다운로드`;
        banner.append(summary,download);
        main.prepend(banner);
      }
      const summary=banner.querySelector('p');
      const title=`WoWSims 공식 최신 릴리스 · Windows 64비트${latestTag?` · ${latestTag}`:''}`;
      if(summary.textContent!==title)summary.textContent=title;
    }
    observer.observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  refresh();
}
