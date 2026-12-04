// Test-only, captures storage on demand without writing to the app's storage.
addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('details');panel.id='verification-panel';
 panel.style='position:fixed;right:8px;bottom:8px;z-index:2147483001;background:#172333;color:white;padding:8px;max-width:400px;font:12px system-ui';
 const summary=document.createElement('summary');summary.textContent='테스트 기록';panel.append(summary);
 const baseline=document.createElement('button');baseline.textContent='기준 설정 기록';baseline.type='button';
 const compare=document.createElement('button');compare.textContent='설정 동일성 확인';compare.type='button';
 const output=document.createElement('pre');output.id='verification-output';output.style='max-height:180px;overflow:auto;white-space:pre-wrap';
 let before;
 const snapshot=()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]));
 baseline.onclick=()=>{before=snapshot();output.textContent='BASELINE SAVED\n'+Object.keys(before).join('\n');};
 compare.onclick=()=>{const after=snapshot();output.textContent=JSON.stringify(before)===JSON.stringify(after)?'PASS: saved configuration identical':'CHANGED: '+Object.keys(after).filter(k=>before?.[k]!==after[k]).join(', ');};
 panel.append(baseline,compare,output);document.body.append(panel);
});
