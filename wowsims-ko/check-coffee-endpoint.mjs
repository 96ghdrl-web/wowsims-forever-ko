import { readFileSync } from 'node:fs';

const config=JSON.parse(readFileSync(new URL('./coffee-public.json',import.meta.url),'utf8'));
const response=await fetch(config.url,{
  headers:{apikey:config.key},credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
}).catch(()=>{throw Error('Public coffee settings gateway is unreachable');});
if(!response.ok)throw Error('Public coffee settings unavailable: HTTP '+response.status);
const data=await response.json();
if(data?.shown===false&&Object.keys(data).length===1)process.exit(0);
const version=readFileSync('wowsims-forever-ko.user.js','utf8').match(/^\/\/ @version\s+(\S+)/m)?.[1];
if(version==='2.9.9')throw Error('First public deployment requires coffee to be OFF');
const fields=['button','message','thanks','bank','holder','account'];
if(data?.shown!==true||Object.keys(data).length!==7||
  !fields.every(field=>typeof data[field]==='string'&&[...data[field]].length<=80)||
  !['button','bank','holder'].every(field=>data[field].trim())||
  data.account.length>32||!/^\d+(?:-\d+)*$/.test(data.account)||data.account.replaceAll('-','').length<4){
  throw Error('Invalid public coffee response');
}
