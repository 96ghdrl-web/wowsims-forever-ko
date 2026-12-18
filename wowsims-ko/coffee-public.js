  function mountCoffee(controls){
    const {url,key}=/*__COFFEE_CONFIG__*/;
    const interval=300_000+Math.floor(Math.random()*15_001);
    let settings=null,nextDue=0,timer,checking=false;
    const fields=['button','message','thanks','bank','holder','account'];
    function readSettings(data){
      if(data?.shown!==true||Object.keys(data).length!==7||
        !fields.every(field=>typeof data[field]==='string'&&[...data[field]].length<=80)||
        !['button','bank','holder'].every(field=>data[field].trim())||
        data.account.length>32||!/^\d+(?:-\d+)*$/.test(data.account)||
        data.account.replaceAll('-','').length<4)return null;
      return data;
    }

    const coffeeDialog=document.createElement('dialog');
    coffeeDialog.className='coffee-dialog';
    coffeeDialog.setAttribute('aria-labelledby','wowsims-ko-coffee-title');
    const heading=document.createElement('h2');
    heading.id='wowsims-ko-coffee-title';
    const thanks=document.createElement('p');
    thanks.className='coffee-thanks';
    const coffeeIcon=document.createElement('div');
    coffeeIcon.innerHTML="<svg width=\"64\" height=\"64\" viewBox=\"0 0 56 56\" aria-hidden=\"true\"><path d=\"M22 16c-7-6 8-7 3-13m9 13c-6-5 7-7 3-12\" fill=\"none\" stroke=\"#e9c9a5\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M41 25c17-3 14 16-1 13\" fill=\"none\" stroke=\"#e6bd90\" stroke-width=\"4\"/><path d=\"M10 25h33l-3 18c-4 9-22 9-26 0z\" fill=\"#f2d3ad\"/><ellipse cx=\"26.5\" cy=\"25\" rx=\"16.5\" ry=\"5\" fill=\"#825039\"/><circle cx=\"21\" cy=\"36\" r=\"1.6\" fill=\"#483126\"/><circle cx=\"32\" cy=\"36\" r=\"1.6\" fill=\"#483126\"/><ellipse cx=\"17.8\" cy=\"40\" rx=\"2.5\" ry=\"1.6\" fill=\"#ed9294\"/><ellipse cx=\"35.2\" cy=\"40\" rx=\"2.5\" ry=\"1.6\" fill=\"#ed9294\"/><path d=\"M24 39q3 4 6 0\" fill=\"none\" stroke=\"#483126\" stroke-width=\"1.3\" stroke-linecap=\"round\"/></svg>";
    const closeButton=button('×',()=>coffeeDialog.close());
    closeButton.className='coffee-close';
    closeButton.setAttribute('aria-label','닫기');

    const details=document.createElement('dl');
    const values=new Map();
    for(const [label,key] of [['은행명','bank'],['예금주','holder'],['후원 계좌','account']]){
      const term=document.createElement('dt');
      term.textContent=label;
      const detail=document.createElement('dd');
      values.set(key,detail);
      details.append(term,detail);
    }
    const status=document.createElement('p');
    status.className='coffee-status';
    status.setAttribute('role','status');
    const copyButton=button('계좌번호 복사',async()=>{
      if(!settings)return;
      try{
        await navigator.clipboard.writeText(settings.account);
        status.textContent='계좌번호를 복사했습니다.';
      }catch{
        status.textContent='계좌번호를 선택해 복사해 주세요.';
      }
    });
    let pressedOutside=false;
    const outside=event=>{
      const box=coffeeDialog.getBoundingClientRect();
      return event.target===coffeeDialog&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom);
    };
    coffeeDialog.addEventListener('pointerdown',event=>{pressedOutside=outside(event);});
    coffeeDialog.addEventListener('click',event=>{
      if(pressedOutside&&outside(event))coffeeDialog.close();
      pressedOutside=false;
    });
    const openButton=button('',()=>{
      if(!settings)return;
      status.textContent='';
      if(!coffeeDialog.open)coffeeDialog.showModal();
    });
    openButton.className='coffee-button';
    openButton.setAttribute('aria-haspopup','dialog');
    coffeeDialog.addEventListener('close',()=>{if(settings)openButton.focus();});
    closeButton.autofocus=true;
    coffeeDialog.append(closeButton,coffeeIcon,heading,thanks,details,copyButton,status);
    function render(data){
      settings=data;
      if(!data){
        if(coffeeDialog.open)coffeeDialog.close();
        openButton.remove();
        coffeeDialog.remove();
        for(const detail of values.values())detail.textContent='';
        return;
      }
      openButton.textContent=data.button;
      heading.textContent=data.message;
      heading.hidden=!data.message;
      if(heading.hidden){
        coffeeDialog.removeAttribute('aria-labelledby');
        coffeeDialog.setAttribute('aria-label',data.button);
      }else{
        coffeeDialog.removeAttribute('aria-label');
        coffeeDialog.setAttribute('aria-labelledby',heading.id);
      }
      thanks.textContent=data.thanks;
      thanks.hidden=!data.thanks;
      for(const [field,detail] of values){
        if(detail.textContent!==data[field])status.textContent='';
        detail.textContent=data[field];
      }
      if(!openButton.isConnected)controls.append(openButton);
      if(!coffeeDialog.isConnected)shadow.append(coffeeDialog);
    }

    async function refreshCoffee(){
      clearTimeout(timer);
      if(document.hidden||checking)return;
      const now=Date.now();
      if(now>=nextDue){
        checking=true;
        nextDue=now+interval;
        try{
          const response=await fetch(url,{headers:{apikey:key},credentials:'omit',referrerPolicy:'no-referrer',
            cache:'no-store',redirect:'error',signal:AbortSignal.timeout(4000)});
          const body=response.ok?await response.text():'';
          render(Date.now()<nextDue&&body.length&&body.length<=4096?readSettings(JSON.parse(body)):null);
        }catch{
          render(null);
        }finally{
          checking=false;
        }
      }
      if(!document.hidden)timer=setTimeout(refreshCoffee,Math.max(0,nextDue-Date.now()));
    }
    function resumeCoffee(){
      if(!document.hidden&&Date.now()>=nextDue)render(null);
      void refreshCoffee();
    }
    document.addEventListener('visibilitychange',resumeCoffee);
    window.addEventListener('pageshow',event=>{if(event.persisted)resumeCoffee();});
    void refreshCoffee();
  }
