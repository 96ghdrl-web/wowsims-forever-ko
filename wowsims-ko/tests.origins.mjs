import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../wowsims-forever-ko.user.js',import.meta.url),'utf8');
const path='/forever/shaman/enhancement/';
const official=['https://www.wowsims.com','https://wowsims.com'];
const local=[
 'http://localhost','http://localhost:3333','http://localhost:8767','https://localhost:9443',
 'http://127.0.0.1','http://127.0.0.1:3333','http://127.0.0.1:8767','https://127.0.0.1:9443',
];
const allowed=[...official,...local];
const specs=[
 'druid/balance','druid/feralbear','druid/feralcat','druid/restoration','hunter/dps','mage/dps',
 'paladin/holy','paladin/protection','paladin/retribution','priest/dps','priest/healer','rogue/dps',
 'shaman/elemental','shaman/enhancement','shaman/restoration','warlock/dps','warrior/dps','warrior/protection',
];
const matches=[...source.matchAll(/^\/\/ @match\s+(\S+)/gm)].map(m=>m[1]);
for(const base of ['https://www.wowsims.com','https://wowsims.com','*://localhost','*://127.0.0.1']){
 assert.ok(matches.includes(`${base}/forever/*`),`Missing Tampermonkey match for ${base}`);
 assert.ok(matches.includes(`${base}/forever`),`Missing landing page match for ${base}`);
}
const cases=[
 ...allowed.flatMap(origin=>specs.map(spec=>[`${origin}/forever/${spec}/`,true])),
 ...allowed.flatMap(origin=>[[`${origin}/forever/`,true],[`${origin}/forever?test=1#sim-links`,true]]),
 ['https://www.wowsims.com/forever/hunter/',true],
 ['http://localhost:3333/forever/mage',true],
 ['http://localhost:3333'+path+'?test=1#gear',true],
 ['http://localhost:3334'+path,true],
 ['https://localhost:3333'+path,true],
 ['http://127.0.0.1:65535'+path,true],
 ['https://wowsims.com.example'+path,false],
 ['http://localhost:3334/forever/',true],
 ['http://localhost.example:3333'+path,false],
 ['http://127.0.0.2:3333'+path,false],
 ['http://192.168.0.10:3333'+path,false],
 ['http://wowsims.com'+path,false],
 ['https://www.wowsims.com/',false],
 ['https://www.wowsims.com/forever/',false,true],
 ['https://www.wowsims.com/forever/raid/',false],
 ['http://localhost:3333/classic/shaman/enhancement/',false],
 ['http://localhost:3333'+path+'other',false],
 ['http://localhost:3333'+path,false,true],
 ['http://localhost:8767/forever/',false,false,'decoy'],
 ['http://127.0.0.1:8767'+path,false,false,'decoy'],
 ['http://127.0.0.1:8767'+path,false,false,'wrong entry'],
 ['http://localhost:8767/forever/',false,false,'foreign entry'],
 ['http://localhost:8767/forever/',false,false,'missing icon'],
 ['http://127.0.0.1:8767/forever/',false,false,'missing root'],
 ['https://127.0.0.1:8767/forever/',true,false,'alternate landing entry'],
];
for(const [url,expected,frame,fixture] of cases){
 let reachedPage=false;
 const window={self:{}};
 window.top=frame?{}:window.self;
 const location=new URL(url);
 const landing=/^\/forever\/?$/.test(location.pathname);
 const asset=path=>({getAttribute:()=>path});
 const entry=fixture==='wrong entry'?'/forever/bundle/ui/index.html-A.entry.js':
  fixture==='foreign entry'?'https://outside.example/forever/bundle/ui/index.html-A.entry.js':
  fixture==='alternate landing entry'?'/forever/bundle/landing_entry-abc_xyz.entry.js':
  landing?'/forever/bundle/ui/index.html-DOL-pt8s.entry.js':'/forever/bundle/spec_entry-D6Xb9jpH.entry.js';
 const document={
  getElementById(){reachedPage=true;return {};},
  querySelector(selector){assert.equal(selector,'#root');return fixture==='missing root'?null:{};},
  querySelectorAll(selector){
   if(fixture==='decoy')return [];
   if(selector.includes('link'))return fixture==='missing icon'?[]:[asset('/forever/assets/favicon_io/favicon.ico')];
   if(selector.includes('script'))return [asset(entry)];
   throw Error(`Unexpected query: ${selector}`);
  },
 };
 // Stop at the duplicate-script check. The browser tests exercise everything
 // after the URL gate with the simulator's actual DOM.
 vm.runInNewContext(source,{location,URL,window,document});
 assert.equal(reachedPage,expected,url);
}
console.log(`Passed ${matches.length} metadata patterns and ${cases.length} origin/path cases.`);
