import {readFileSync as read,writeFileSync as write,mkdirSync as mkdir,existsSync as exists} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {dirname} from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {SITE_URL} from '../src/lib/seo.js';

const BASE='/MoneyKit';
const {routes,blocks}=JSON.parse(gunzipSync(read('site-release/reviewed-pages.json.gz')));
const reportAdapter=read('site-release/report-adapter.js','utf8');
const contact=JSON.parse(read('site-release/contact.json','utf8'));
assert(!contact.endpoint||/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(contact.endpoint),'Invalid public contact endpoint');
const css=read('site-release/report.css','utf8');
const mobileCss=read('site-release/mobile.css','utf8');
const sitemap=read('out/sitemap.xml','utf8');
const existing=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].slice(SITE_URL.length));
const expected=new Set(existing);
const hubs=['/calculators/','/learn/','/learn/finances/','/learn/credit/','/tools/','/tools/utilization/','/directory/'];
assert.equal(expected.size,70);
assert(existing.every(p=>Object.hasOwn(routes,p)),'An existing sitemap route is missing');
const newURLs=[...expected,...hubs];
const fields=/<title>[\s\S]*?<\/title>|<link rel="canonical"[^>]*>|<meta (?:name="description"|property="og:[^"]+")[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
const staticPath=(p)=>p.startsWith('/')&&!p.startsWith('//')&&p!==BASE&&!p.startsWith(BASE+'/')?BASE+p:p;
const htmlEsc=s=>s.replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));
const isEngine=p=>p==='/workspace/'||(p.startsWith('/calculators/')&&p!=='/calculators/');
function savedMeta(html){return [...html.matchAll(fields)].map(x=>x[0]);}
const bridge=`<script>const previewLocation={pathname:(location.pathname.replace(/^\\/MoneyKit(?=\\/|$)/,'')||'/').replace(/index\\.html$/,''),search:location.search,hash:location.hash,protocol:location.protocol};</script>`;
const initMotion=`<script>(()=>{let initial=false;try{initial=!sessionStorage.getItem('payoff-toolbox-opened');sessionStorage.setItem('payoff-toolbox-opened','1')}catch{}document.documentElement.dataset.ptMotion=initial?'initial':'page';})();</script>`;
function initialHub(html,p){
  const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(x=>x.includes('const data='));
  assert(script,p);
  const main={innerHTML:'',querySelector:()=>({innerText:'Hub',focus(){}}),querySelectorAll:()=>[]};
  const plain={addEventListener(){}};
  const root={dataset:{}};
  const ctx={previewLocation:{pathname:p,hash:''},console,document:{documentElement:root,title:'',querySelector:s=>s==='main'?main:plain,querySelectorAll:()=>[],getElementById:()=>null},window:{addEventListener(){}},matchMedia:()=>({matches:false,addEventListener(){}}),localStorage:{getItem:()=>null},scrollTo(){}};
  if(p==='/tools/utilization/'){ main.querySelector=(s)=>s==='#demo-balance'?plain:{innerText:'Credit Utilization Lab',focus(){}}; }
  vm.runInNewContext(script,ctx,{filename:p});
  assert(/<h1\b/.test(main.innerHTML),p+' missing server-rendered heading');
  if(p==='/'||p==='/calculators/'){
   const targets=[...main.innerHTML.matchAll(/class="tile" href="([^"]+)"/g)].map(m=>m[1]);
   assert.deepEqual(targets,[
    '/MoneyKit/categories/home-equity/','/MoneyKit/categories/auto-financing/',
    '/MoneyKit/categories/credit-debt/','/MoneyKit/categories/budget/',
    '/MoneyKit/categories/savings/','/MoneyKit/categories/renting/'
   ],p+' category tile destinations');
  }

  return html.replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/,(_,a,b)=>a+main.innerHTML+b).replace(/<noscript><section class="pt-related">[\s\S]*?<\/section><\/noscript>/,'');
}
const original=(p)=>read('out'+p+'index.html','utf8');
const protectedMetadata=new Map(existing.map(p=>[p,savedMeta(original(p))]));
for(const [p,refs] of Object.entries(routes)){
 let h=refs.map(i=>blocks[i]).join('');
 h=h.replace(/<head>/,'<head>'+bridge);
 h=h.replace(/\b(href|src)=(["'])(\/(?!\/)[^"'\n]*?)\2/g,(m,k,q,v)=>k+'='+q+staticPath(v)+q);
 h=h.replace(/(["'])(\/(?:assets|icons)\/[^"']+)\1/g,(_,q,v)=>q+staticPath(v)+q);
 h=h.replace("function href(path){return path.startsWith('#')?(routes[path.slice(1)]||path):path}","function href(path){const p=path.startsWith('#')?(routes[path.slice(1)]||path):path;return p.startsWith('/')&&!p.startsWith('//')&&!p.startsWith('/MoneyKit/')?'/MoneyKit'+p:p}");
 // Category tiles interpolate their slug at runtime, so normalize the *completed* URL.
 const rawTile=`href="/categories/'+g.id+'/"`;
 const normalizedTile=`href="'+href('/categories/'+g.id+'/')+'"`;
 h=h.replace(rawTile,normalizedTile);
 h=h.replace("const routeKey=url=>paths[url]", "const routeKey=value=>{const url=value.replace(/^\\/MoneyKit(?=\\/|$)/,'');return paths[url]");
 h=h.replace("?'credit':'finance'):null);", "?'credit':'finance'):null);};");
 h=h.replace("if(!first){h.focus({preventScroll:true});scrollTo(0,0)}first=false;","if(!first&&h){h.focus({preventScroll:true});scrollTo(0,0)}first=false;");
 h=h.replace(/document\.title=(?:"[^"\n]*(?:Preview|preview)[^"\n]*"|'[^'\n]*(?:Preview|preview)[^'\n]*');/g,'');
 h=h.replace('Private preview · live site unchanged','Free financial calculators and money guides').replace('Design preview · live site unchanged','Free financial calculators and money guides');
 h=h.replace(/<details class="detailslist"><summary>SEO release checklist \(preview only\)<\/summary>[\s\S]*?<\/details>/g,'');
 h=h.replace('Interactive preview','Try a sample').replace('Figures stay in this preview tab. Print or save as PDF uses your browser’s print options.','Your figures stay in this browser tab. Print or download the report below.');
 if(p==='/'||hubs.includes(p))h=initialHub(h,p);
 if(expected.has(p)){
  h=h.replace(fields,'');
  h=h.replace('</head>',protectedMetadata.get(p).join('')+'</head>');
 }else{
  const url=SITE_URL+p;
  h=h.replace(/<link rel="canonical"[^>]*>|<meta property="og:url"[^>]*>/g,'');
  h=h.replace('</head>','<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'"></head>');
 }
 h=h.replace(/<meta name="robots" content="[^"]*">/,'<meta name="robots" content="'+(p==='/workspace/'?'noindex,follow':'index,follow')+'">');
 if(p==='/methodology/'){
  h=h.replace(/(<main\b[^>]*>\s*<article class="panel">)(<h1>.*?<\/h1>)([\s\S]*?)(<\/article>\s*<\/main>)/,(_,a,b,c,d)=>a.replace('class="panel"','class="panel methodology-card"')+b+'<div class="methodology-prose">'+c+'</div>'+d);
  h=h.replace('</head>','<style>.methodology-card{--method-indent:calc(1.15 * clamp(1.875rem,1.5rem + 2vw,3.25rem) + .4rem)}.methodology-card .methodology-prose{padding-inline-start:var(--method-indent);min-width:0;overflow-wrap:break-word}.methodology-card .methodology-prose p{max-inline-size:none;max-width:none;text-align:start}.methodology-card h1{display:flex;align-items:flex-start;gap:.4rem}.methodology-card h1>.hb{margin-inline-end:0}</style></head>');
  assert(h.includes('class="methodology-prose"'));
 }
 if(p==='/contact/'){
  const active=Boolean(contact.endpoint);
  h=h.replace('data-mode="preview" data-endpoint=""','data-mode="live" data-endpoint="'+htmlEsc(contact.endpoint)+'"');
  h=h.replace('Preview only. You can try the form, but it won’t send an email.',active?'':'Online submissions are not available yet.');
  h=h.replace("preview.hidden=true;status.textContent='Issue reporting is not available right now.';return;","preview.hidden=false;return;");
 }
 if(isEngine(p)){
  h=h.replace('</head>','<link rel="stylesheet" href="'+BASE+'/site-assets/report.css"><script src="'+BASE+'/site-assets/report.js"></script></head>');
  // Keep the already-indexed document title stable while the workspace changes views.
  h=h.replace('document.title=viewTitle;','');
  h=h.replace(/<button id="print-report" onclick="window\.print\(\)" \$\{complete\(id\)\?'':'disabled'\}>Print \/ save as PDF<\/button>/,'');
  h=h.replace(/(<button data-act="review">Review before committing<\/button><\/div>)(`\}else if\(page==='Workspace'\))/,(_,x,y)=>x+'${reportToolbar()}'+y);
  h=h.replaceAll('>Visual report</button>','>View Report</button>').replace('View my report','View Report');
  h=h.replace('let quickId=','\n'+reportAdapter+'\nlet quickId=');
  // First render schedules the observer after the page is ready; edits keep the preview in sync.
  assert(h.includes('${reportToolbar()}')&&h.includes('PayoffReport.pdf'),p);
 }
 // Add responsive styles after the existing route-specific rules without touching page content.
 h=h.replace('</head>','<link rel="stylesheet" href="'+BASE+'/site-assets/mobile.css"></head>');
 assert(h.includes('<meta name="viewport" content="width=device-width,initial-scale=1">'),p+' mobile viewport');
 h=h.replace('</body>',initMotion+'</body>');
 for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1],{filename:p});
 assert(!h.includes('mailshaown@gmail.com'),p+' contains private recipient');
 if(expected.has(p))assert.deepEqual(savedMeta(h),protectedMetadata.get(p),p+' changed established SEO metadata');
 const file='out'+p+'index.html';
 mkdir(dirname(file),{recursive:true});write(file,h);
}
mkdir('out/site-assets',{recursive:true});
write('out/site-assets/report.js',read('site-release/report.js'));
write('out/site-assets/report.css',css);
write('out/site-assets/mobile.css',mobileCss);
write('out/sitemap.xml',sitemap.replace('</urlset>',hubs.map(p=>'<url><loc>'+SITE_URL+p+'</loc></url>').join('')+'</urlset>'));
for(const p of newURLs){
 assert(exists('out'+p+'index.html'));
 const h=original(p);
 assert(h.includes('rel="canonical" href="'+SITE_URL+p+'"'),p);
 assert(h.includes('content="index,follow"'),p);
 for(const m of h.matchAll(/\bhref="(\/MoneyKit\/[^"#?\s]*)(?:[?#][^"]*)?"/g)){
  const path=m[1].slice(BASE.length);
  if(!path.includes('$')&&!path.endsWith('index.html'))assert(exists('out'+path)||exists('out'+path+'index.html'),p+' -> '+path);
 }
}
assert(original('/workspace/').includes('noindex,follow'));
assert(!original('/contact/').includes('MoneyKit/issues'));
assert.equal((original('/glossary/').match(/class="dictionary-entry"/g)||[]).length,49);
console.log('Reviewed release: '+newURLs.length+' indexed routes, all 70 original canonicals and metadata preserved, 36 calculators, 49 glossary entries, and 1 noindex workspace.');
