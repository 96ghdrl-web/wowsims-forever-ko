// Local-only test mirror. Never used or required by the installed userscript.
import http from 'node:http';
import fs from 'node:fs';
const cache=new Map();
const port=Number(process.argv[2]||8765);
const native=process.argv[3]==='native';
const scriptFile=process.argv[4]||'wowsims-forever-ko.user.js';
const upstreamOrigin=native?'http://localhost:3333':'https://www.wowsims.com';
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1:8765');
  if(url.pathname==='/__ko.user.js'){
   // The isolated mirror has a separate port to keep the user's saved setup
   // separate. The production script sees the tested origin, while URL parsing,
   // the DOM and sim requests still use the real test page.
   const script=fs.readFileSync(scriptFile,'utf8');
   res.setHeader('Content-Type','text/javascript; charset=utf-8');
   res.setHeader('Cache-Control','no-store');
   if(native){res.end(script);return;}
   const origin=url.searchParams.has('release')?'https://github.com':upstreamOrigin;
   const location=new URL(url.searchParams.get('page')||'/forever/shaman/enhancement/',origin);
   res.end(`(function(location){\n${script}\n})(new URL(${JSON.stringify(location.href)}));`);return;
  }
  const releasePage=url.pathname.match(/^\/wowsims\/forever\/releases(?:\/tag\/(v\d+\.\d+\.\d+))?$/);
  if(releasePage&&url.searchParams.has('fixture')){
   const sample='v1.0.24';
   const testTag=url.searchParams.get('tag');
   const tag=releasePage[1]||(/^v\d+\.\d+\.\d+$/.test(testTag||'')?testTag:sample);
   const assets=fs.readFileSync('research/release-ui/assets.html','utf8').replaceAll(sample,tag);
   const badge=url.searchParams.get('fixture')==='historical'?'':'<a href="/wowsims/forever/releases/latest"><span class="Label--success">Latest</span></a>';
   const heading=releasePage[1]?'<div data-hpc>':`<section data-release-anchor="release-${tag}">`;
   const tail=releasePage[1]?'</div>':'</section>';
   const page=`<main><h1>Releases</h1>${heading}<h2>${tag}</h2>${badge}<div class="markdown-body"><h2>What's Changed</h2><ul><li>[Shaman] Elemental's default elixirs add Elixir of Fire Power by <a href="/user">@user</a> in <a href="/pull/1381">#1381</a></li></ul></div><details open><summary>Assets <span>16</span></summary><button id="show-all">Show all 16 assets</button><div id="assets"></div></details>${tail}</main>`;
   const openAssets=`document.querySelector('#show-all').onclick=()=>{document.querySelector('#assets').innerHTML=${JSON.stringify(assets).replace(/</g,'\\u003c')};};`;
   res.setHeader('Content-Type','text/html; charset=utf-8');
   res.end(`<!doctype html><meta charset="utf-8"><title>릴리스 테스트</title>${page}<script>${openAssets}</script><script src="/__ko.user.js?release=1&amp;page=${encodeURIComponent(url.pathname)}"></script>`);
   return;
  }
  if(native&&url.searchParams.has('decoy')){
   res.setHeader('Content-Type','text/html; charset=utf-8');
   res.end('<!doctype html><meta charset="utf-8"><title>Unrelated local app</title><div id="root"><button>Gear</button></div><script src="/__ko.user.js"></script>');
   return;
  }
  if(url.pathname==='/__tests.js'||url.pathname==='/__instrument.js'){
   res.setHeader('Content-Type','text/javascript; charset=utf-8');res.end(fs.readFileSync('wowsims-ko/'+(url.pathname==='/__tests.js'?'tests.browser.js':'instrument.browser.js')));return;
  }
  if(url.searchParams.has('unit')){
   res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><meta charset="utf-8"><title>한국어 명칭 스크립트 테스트</title><body><h1>명칭 번역 회귀 테스트</h1><div id="root"><div id="fixtures"></div></div><ol id="results"></ol><script src="/__ko.user.js"></script><script src="/__tests.js"></script>');return;
  }
  if(!native&&!url.pathname.startsWith('/forever/')){res.writeHead(404);res.end();return;}
  const upstream=upstreamOrigin+url.pathname+url.search;
  const get=req.method==='GET';
  let cached=get&&cache.get(upstream);
  if(!cached){
   const headers={};
   if(req.headers['content-type'])headers['content-type']=req.headers['content-type'];
   const body=get||req.method==='HEAD'?undefined:req;
   const r=await fetch(upstream,{method:req.method,headers,...(body?{body,duplex:'half'}:{})});
   cached={status:r.status,type:r.headers.get('content-type')||'application/octet-stream',body:Buffer.from(await r.arrayBuffer())};
   if(r.ok&&get&&url.pathname.startsWith('/forever/'))cache.set(upstream,cached);
  }
  res.statusCode=cached.status;res.setHeader('Content-Type',cached.type);
  if(cached.type.includes('text/html')){
   let html=cached.body.toString();
   if(url.searchParams.has('catalog'))html=html.replace('</head>','<style>[data-testid="selector-modal-list"]{height:3100px!important;max-height:none!important}</style></head>');
   // Run the exact installable file before document-idle extensions to prevent
   // an older installed copy from winning the duplicate-script check.
   html=html.replace('</head>','<script defer src="/__instrument.js"></script></head>')
    .replace('</body>',`<script src="/__ko.user.js?page=${encodeURIComponent(url.pathname)}"></script></body>`);
   res.end(html);
  }else res.end(cached.body);
 }catch(e){res.writeHead(502);res.end(String(e));console.error(e);}
}).listen(port,'127.0.0.1',()=>console.log(`Local test mirror: http://127.0.0.1:${port}/forever/shaman/enhancement/`));
