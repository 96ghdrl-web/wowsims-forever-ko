function foodEffect(text){
  const recovery=text.match(/^Restores ([\d.,]+) (health|mana)(?: and ([\d.,]+) (health|mana))? over ([\d.,]+) sec\. Must remain seated while (eating|drinking)\.(?: (.+))?$/);
  const instant=text.match(/^Instantly heals ([\d.,]+) damage\. Also restores ([\d.,]+) mana over ([\d.,]+) sec\. Must remain seated while drinking\.$/);
  if(instant)return '생명력을 즉시 '+instant[1]+' 회복하고 '+instant[3]+'초에 걸쳐 마나 '+instant[2]+' 회복. 음료를 마시려면 앉아 있어야 합니다.';
  const feast=text.match(/^Serve a delicious feast that lasts for ([\d.,]+) min and serves up to ([\d.,]+) players\.\s+Food(?:\s*(Restores .+))?$/s);
  if(feast){
    const description=feast[3]&&foodEffect(feast[3]);
    if(feast[3]&&!description)return;
    return feast[1]+'분 동안 최대 '+feast[2]+'명이 먹을 수 있는 잔칫상을 차립니다.'+(description?' '+description:'');
  }
  const periodic=text.match(/^Restores ([\d.,]+)% of your (health and mana|health|mana) per second for ([\d.,]+) sec\. Must remain seated while (eating|drinking)\.(?: (.+))?$/);
  const resource={health:'생명력',mana:'마나','health and mana':'생명력과 마나'};
  const activity={eating:'음식을 먹으려면',drinking:'음료를 마시려면'};
  const percent=text.match(/^Restores ([\d.,]+)% health and ([\d.,]+)% Mana over ([\d.,]+) sec\. Must remain seated while drinking\.$/);
  if(percent)return percent[3]+'초에 걸쳐 생명력 '+percent[1]+'% 및 마나 '+percent[2]+'% 회복. 음료를 마시려면 앉아 있어야 합니다.';
  let result,rest;
  if(periodic){
    const [,amount,pool,seconds,action,tail]=periodic;
    result=seconds+'초 동안 매초 '+resource[pool]+'의 '+amount+'%가 회복됩니다. '+activity[action]+' 앉아 있어야 합니다.';
    rest=tail;
  }else if(recovery){
    const [,amount,pool,extra,extraPool,seconds,action,tail]=recovery;
    result=seconds+'초에 걸쳐 '+resource[pool]+' '+amount+(extra?' 및 '+resource[extraPool]+' '+extra:'')+' 회복. '+activity[action]+' 앉아 있어야 합니다.';
    rest=tail;
  }else return;
  const areas={'Warsong Gulch':'전쟁노래 협곡','Arathi Basin':'아라시 분지','Darkspear Islands':'검은창 섬',Westfall:'서부 몰락지대',Hyjal:'하이잘'};
  const limit=rest?.match(/^Usable only inside (.+)\.$/);
  if(limit&&Object.hasOwn(areas,limit[1]))return result+' '+areas[limit[1]]+'에서만 사용할 수 있습니다.';
  if(rest==='You should also probably like the taste of fruitcake.')return result+' 과일 케이크를 좋아하는 편이 좋습니다.';
  const refresh=rest?.match(/^If you spend at least ([\d.,]+) seconds eating you will become refreshed and gain ([\d.,]+) Mana every ([\d.,]+) seconds for ([\d.,]+) min\.$/);
  if(refresh)return result+' '+refresh[1]+'초 이상 먹으면 '+refresh[4]+'분 동안 '+refresh[3]+'초마다 마나 '+refresh[2]+' 회복.';
  const speed=rest?.match(/^If you spend at least ([\d.,]+) sec eating, you will become well fed and gain ([\d.,]+)% movement speed while in (.+) for ([\d.,]+) min\.$/);
  if(speed&&Object.hasOwn(areas,speed[3]))return result+' '+speed[1]+'초 이상 먹으면 포만감을 느끼고 '+speed[4]+'분 동안 '+areas[speed[3]]+'에서 이동 속도 '+speed[2]+'% 증가.';

  if(!rest)return result;
  const stats={Strength:'힘',Agility:'민첩성',Intellect:'지능',Stamina:'체력',Spirit:'정신력','Stamina and Spirit':'체력과 정신력',
    'Attack Power':'전투력','Spell Damage':'주문 공격력','Healing Power':'치유량',Armor:'방어도','Critical Strike chance':'치명타 확률','Fishing Skill':'낚시 숙련도','Herbalism skill':'약초채집 숙련도','Healing done':'치유량'};
  const fed=rest.match(/^If you spend at least ([\d.,]+) sec(?:onds)? (eating|drinking),? you will become well fed and gain ([\d.,]+%?) (.+) for ([\d.,]+) min\.( Also packs quite a kick\.\.\.)?$/);
  const timed=rest.match(/^If you eat for ([\d.,]+) seconds will also increase your (.+) by ([\d.,]+) for ([\d.,]+) min\.$/);
  if(timed&&Object.hasOwn(stats,timed[2]))return result+' '+timed[1]+'초 동안 먹으면 '+timed[4]+'분 동안 '+stats[timed[2]]+' '+timed[3]+' 증가.';
  const combined=rest.match(/^If you spend at least ([\d.,]+) sec eating you will become Well Fed and gain (.+) for ([\d.,]+) min\.$/);
  if(combined){
    const terms=combined[2].split(/,\s*(?:and )?| and /).map(term=>term.match(/^([\d.,]+) (.+)$/));
    if(terms.every(term=>term&&Object.hasOwn(stats,term[2])))return result+' '+combined[1]+'초 이상 먹으면 포만감을 느끼고 '+combined[3]+'분 동안 '+terms.map(term=>stats[term[2]]+' '+term[1]).join(', ')+' 증가.';
  }
  const unnamed=rest.match(/^If you spend at least ([\d.,]+) seconds eating you will become well fed and gain Stamina and Spirit for ([\d.,]+) min\.$/);
  if(unnamed)return result+' '+unnamed[1]+'초 이상 먹으면 포만감을 느끼고 '+unnamed[2]+'분 동안 체력과 정신력이 증가합니다.';
  const bonus=rest.match(/^Also increases your (.+?) by ([\d.,]+%?) for ([\d.,]+) min\.$/);
  if(fed&&Object.hasOwn(stats,fed[4])){
    const flavor=fed[6]?' 꽤 강렬한 맛도 납니다.':'';
    return result+' '+fed[1]+'초 이상 '+(fed[2]==='eating'?'먹으면':'마시면')+' 포만감을 느끼고 '+fed[5]+'분 동안 '+stats[fed[4]]+' '+fed[3]+' 증가.'+flavor;
  }
  if(bonus&&Object.hasOwn(stats,bonus[1]))return result+' 추가로 '+bonus[3]+'분 동안 '+stats[bonus[1]]+' '+bonus[2]+' 증가.';
}
