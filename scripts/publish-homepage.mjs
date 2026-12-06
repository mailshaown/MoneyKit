import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import vm from 'node:vm';
import {SEO_TOOLS,SITE_URL,toolPath} from '../src/lib/seo.js';
import {GUIDES,TRUST,FORMULAS} from '../src/lib/authority-content.js';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base='/MoneyKit', href=p=>base+p;
const link=(p,t)=>'<a href="'+href(p)+'">'+escape(t)+'</a>';
const aliases={affordability:'afford',refinance:'refi',carlease:'lease',tradeequity:'trade',cashfinance:'cash',cardinterest:'interest',cardminimum:'minimum',utilization:'util',purchasecredit:'purchase',surplus:'budget',budget:'rule',savings:'save',rentincrease:'rentgrowth',rentsplit:'split'};
const idFor=id=>aliases[id]||id;
const entries=Object.entries(SEO_TOOLS);
const raw=readFileSync('public/financial-clarity-preview.html','utf8');
const script=raw.split('<script>')[1].split('</script>')[0];
new vm.Script(script);
const registry=vm.runInNewContext(script.slice(script.indexOf('const tools={};'),script.indexOf('const state='))+';tools');
if(entries.length!==36||Object.keys(registry).length!==36||new Set(entries.map(([id])=>idFor(id))).size!==36)throw Error('Calculator registry mismatch');
for(const [id] of entries){const t=registry[idFor(id)];if(!t||!FORMULAS[id])throw Error('Missing tool or methodology '+id);const result=t.calc(Object.fromEntries(t.fields.map(f=>[f.k,f.v])));if(!result.rows.length||result.rows.some(r=>typeof r.v==='number'&&!Number.isFinite(r.v)))throw Error('Invalid example '+id)}
const directory=entries.map(([id,t])=>link(toolPath(id),t[1])).join(' ');
const guideLinks=Object.entries(GUIDES).map(([slug,t])=>link('/learn/'+slug+'/',t.title)).join(' ');
const trustLinks=Object.entries(TRUST).map(([slug,t])=>link('/'+slug+'/',t.title)).join(' ');
const nav='<section class="seo-directory" aria-label="MoneyKit resources"><h2>Explore financial calculators</h2><div>'+directory+'</div><h2>Financial learning center</h2><div>'+guideLinks+'</div><h2>About and transparency</h2><div>'+trustLinks+'</div></section>';
const schema=o=>'<script type="application/ld+json">'+JSON.stringify(o).replace(/</g,'\\u003c')+'</script>';
const website={'@context':'https://schema.org','@type':'WebSite',name:'MoneyKit',url:SITE_URL+'/'};
function meta(html,title,description,path,structured){const url=SITE_URL+path;return html.replace(/<title>.*?<\/title>/,'<title>'+escape(title)+'</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+escape(description)+'">').replace('<meta name="robots" content="noindex,nofollow">','<meta name="robots" content="index,follow"><link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'">').replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="'+escape(title)+'">').replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="'+escape(description)+'">').replace('</head>',schema(structured)+'</head>')}
function write(path,html){const dir='out'+path;mkdirSync(dir,{recursive:true});writeFileSync(dir+'index.html',html)}
const common=raw.replace('<footer>',nav+'<footer>').replace('Understand your money.<br><span class="accent">Own your decisions.</span>','Free financial calculators.<br><span class="accent">Own your decisions.</span>');
const title='Free Financial Calculators & Money Planning Tools | MoneyKit',description='Explore 36 free financial calculators for mortgages, car loans, debt payoff, home equity, budgeting and savings. No signup required. See real-time results.';
write('/',meta(common,title,description,'/',website));
const caveat='<p>Educational estimates only. This is not a lender quote, eligibility decision or individualized financial advice. Enter actual terms and fees; check the assumptions before making a commitment.</p>';
for(const [id,t] of entries){const k=idFor(id),tool=registry[k],path=toolPath(id),example=tool.calc(Object.fromEntries(tool.fields.map(f=>[f.k,f.v])));const fmt=r=>typeof r.v==='number'?r.v.toLocaleString('en-US',{maximumFractionDigits:2})+' '+r.u:String(r.v);
const guide='<section class="seo-directory" aria-labelledby="methodology"><p>'+link('/','MoneyKit home')+' / '+escape(t[1])+'</p><h2 id="methodology">'+escape(t[3])+'</h2><p>'+escape(tool.learn)+'</p><h3>How this calculator works</h3><p>'+escape(FORMULAS[id])+'</p><h3>Worked example (not prefilled)</h3><p>'+tool.fields.map(f=>escape(f.l)+': '+escape(f.v)+' '+escape(f.u)).join('; ')+'.</p><ul>'+example.rows.map(r=>'<li>'+escape(r.l)+': '+escape(fmt(r))+'</li>').join('')+'</ul><h3>What the results mean</h3><p>'+escape(t[4])+'</p>'+caveat+'<p><a href="'+escape(t[5])+'">Consumer Financial Protection Bureau: further reading</a></p><p>'+link('/methodology/','Calculation methodology')+'</p></section>';
let html=common.replace('<footer>',guide+'<footer>').replace("let quickId='mortgage';","let quickId='"+k+"';page='Edit';id='"+k+"';group=tools[id].g;").replace(/<main id="main">[\s\S]*?<\/main>/,'<main id="main"><h1>'+escape(t[1])+'</h1><p>'+escape(tool.learn)+'</p></main>');
const breadcrumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'MoneyKit',item:SITE_URL+'/'},{'@type':'ListItem',position:2,name:t[1],item:SITE_URL+path}]};
html=meta(html,t[1]+' | MoneyKit',tool.learn,path,breadcrumb);write(path,html)}
const style=raw.slice(raw.indexOf('<style>'),raw.indexOf('</style>')+8);
function article(path,t,body){const html='<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="description"><meta name="robots" content="noindex,nofollow"><title>MoneyKit</title><meta property="og:title" content="MoneyKit"><meta property="og:description" content="MoneyKit">'+style+'</head><body><header><strong>MoneyKit</strong> · '+link('/','Home')+'</header><main><article class="panel"><h1>'+escape(t.title)+'</h1>'+body+'</article></main>'+nav+'<footer>MoneyKit · Financial education</footer></body></html>';write(path,meta(html,t.title+' | MoneyKit',t.description,path,{'@context':'https://schema.org','@type':'WebPage',name:t.title,url:SITE_URL+path}))}
for(const [slug,t] of Object.entries(TRUST))article('/'+slug+'/',t,t.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join(''));
for(const [slug,t] of Object.entries(GUIDES))article('/learn/'+slug+'/',t,t.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+'<h2>Try your own numbers</h2><p>'+t.tools.map(id=>link(toolPath(id),SEO_TOOLS[id][1])).join(' · ')+'</p><p><a href="'+escape(t.source)+'">Authoritative further reading</a></p>'+caveat);
const urls=['/',...entries.map(([id])=>toolPath(id)),...Object.keys(TRUST).map(s=>'/'+s+'/'),...Object.keys(GUIDES).map(s=>'/learn/'+s+'/')];if(new Set(urls).size!==urls.length)throw Error('Duplicate canonical URLs');
writeFileSync('out/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(p=>'<url><loc>'+escape(SITE_URL+p)+'</loc></url>').join('')+'</urlset>');
console.log('Authority release: '+urls.length+' indexable pages; all 36 calculator examples finite or explicitly unavailable.');
