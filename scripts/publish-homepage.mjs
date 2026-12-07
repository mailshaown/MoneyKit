import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {SEO_TOOLS,SITE_URL,toolPath} from '../src/lib/seo.js';
import {GUIDES,TRUST,FORMULAS,CATEGORIES,GLOSSARY} from '../src/lib/authority-content.js';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base='/MoneyKit', href=p=>base+p;
const link=(p,t)=>'<a href="'+href(p)+'">'+escape(t)+'</a>';
const aliases={affordability:'afford',refinance:'refi',carlease:'lease',tradeequity:'trade',cashfinance:'cash',cardinterest:'interest',cardminimum:'minimum',utilization:'util',purchasecredit:'purchase',surplus:'budget',budget:'rule',savings:'save',rentincrease:'rentgrowth',rentsplit:'split'};
const idFor=id=>aliases[id]||id;
const entries=Object.entries(SEO_TOOLS);
const raw=readFileSync('public/financial-clarity-preview.html','utf8');
const scripts=Array.from(raw.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);const script=scripts.find(s=>s.includes('const tools={};'));assert.ok(script);for(const s of scripts)new vm.Script(s);
new vm.Script(script);
const registry=vm.runInNewContext(script.slice(script.indexOf('const tools={};'),script.indexOf('const state='))+';tools');
if(entries.length!==36||Object.keys(registry).length!==36||new Set(entries.map(([id])=>idFor(id))).size!==36)throw Error('Calculator registry mismatch');
for(const [id] of entries){const t=registry[idFor(id)];if(!t||!FORMULAS[id])throw Error('Missing tool or methodology '+id);const result=t.calc(Object.fromEntries(t.fields.map(f=>[f.k,f.v])));if(!result.rows.length||result.rows.some(r=>typeof r.v==='number'&&!Number.isFinite(r.v)))throw Error('Invalid example '+id)}
const expected={
auto:[{amount:12000,apr:0,months:12},0,1000],
equity:[{value:100000,debt:120000,limit:80},0,-20000],
mortgage:[{price:120000,down:0,apr:0,months:120,extras:100},0,1100],
equityloan:[{amount:12000,apr:0,months:12},0,1000],
heloc:[{amount:30000,apr:8,stress:10,months:120},0,200],
affordability:[{income:5000,ratio:30,dti:40,debt:500,extras:500,down:10000,apr:0,months:120},0,130000],
refinance:[{balance:12000,oldRate:0,oldMonths:12,newRate:0,newMonths:24,fees:100},0,500],
extra:[{balance:1200,apr:0,months:12,extra:100},2,6],
sale:[{price:100000,debt:80000,fees:5,other:1000},0,14000],
carafford:[{budget:500,down:1000,apr:0,months:12,tax:0},0,7000],
carlease:[{price:12000,down:0,apr:0,months:12,loanMonths:12,resale:8000,upfront:0,payment:300,fees:0},0,4000],
autorefi:[{balance:12000,oldRate:0,oldMonths:12,newRate:0,newMonths:24,fees:0},0,500],
autoextra:[{balance:1200,apr:0,months:12,extra:100},2,6],
carcost:[{payment:100,insurance:100,fuel:100,maintenance:100,other:100},0,500],
tradeequity:[{value:15000,debt:19000,price:25000,down:0},1,29000],
cashfinance:[{price:10000,down:1000,apr:0,months:12},0,10000],
credit:[{balance:1200,apr:0,payment:100},0,12],
cardinterest:[{balance:3650,apr:10,days:10},0,10],
cardminimum:[{balance:100,apr:0,payment:50},0,2],
transfer:[{balance:5000,fee:3,months:10,payment:515,apr:20},0,0],
utilization:[{balance:2500,limit:10000,target:20},0,25],
consolidation:[{balance:12000,oldRate:0,oldMonths:12,newRate:0,newMonths:24,fees:0},0,500],
purchasecredit:[{amount:1200,apr:0,months:12},0,100],
debtcompare:[{b1:100,r1:0,m1:10,b2:100,r2:0,m2:10,budget:100},0,2],
expenses:[{housing:100,food:100,transport:100,bills:100,other:100},0,500],
surplus:[{income:1000,housing:200,food:100,transport:100,bills:100,other:100,savings:100},0,300],
budget:[{income:1000},0,500],
emergency:[{expenses:1000,months:3,saved:1000,contribution:100},0,2000],
savings:[{target:1000,saved:200,contribution:100},2,8],
rent:[{rent:1000,deposit:1},0,2000],
rentafford:[{income:4000,other:2000,savings:500,utilities:200,ratio:30},0,1000],
rentbuy:[{rent:1000,growth:0,price:12000,down:12000,apr:0,months:12,extras:100,closing:0,app:0,selling:0,years:1},1,1200],
rentincrease:[{rent:1500,growth:5,years:3},1,56745],
movein:[{rent:1600,deposit:1600,last:0,fees:150,moving:450,setup:0},0,3800],
rentsplit:[{rent:2000,utilities:200,people:2,share:50},1,1100],
rentbudget:[{income:3000,rent:1000,utilities:200,insurance:50,other:1000,savings:250},0,500]
};
for(const [id,[v,i,want]] of Object.entries(expected)){const actual=registry[idFor(id)].calc(v).rows[i].v;assert.ok(typeof actual==='number'&&Math.abs(actual-want)<.01,id+' expected '+want+' got '+actual)}
assert.equal(Object.keys(expected).length,36);
assert.equal(registry.credit.calc({balance:1000,apr:24,payment:10}).rows[0].v,'Not reached');
assert.equal(registry.util.calc({balance:100,limit:0,target:30}).rows[0].v,'Undefined');
console.log('36 independent expected-value checks and two edge cases passed');
const lessonCode=script.slice(script.indexOf('const lessonData='),script.indexOf('function lessonVisual('));
const lessonContext=vm.runInNewContext(script.slice(script.indexOf('const tools={};'),script.indexOf('const state='))+";const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});"+lessonCode+';({lessonModel,lessonData})');
for(const [k,t] of Object.entries(lessonContext.lessonData)){for(const v of [t.min,t.value,t.max]){const m=lessonContext.lessonModel(k,v);assert.ok(m.values.every(Number.isFinite),'lesson '+k);}}
assert.equal(lessonContext.lessonModel('savings',600).values[1],7200);
assert.equal(lessonContext.lessonModel('budget',1800).values[1],-400);
assert.ok(lessonContext.lessonModel('loan',84).values[1]>lessonContext.lessonModel('loan',12).values[1]);
assert.ok(lessonContext.lessonModel('debt',500).values[1]<lessonContext.lessonModel('debt',125).values[1]);
console.log('Four interactive lesson models passed endpoint and direction checks');

const creditCode=script.slice(script.indexOf('const creditFactors='),script.indexOf('function creditContent()'));
const creditVM=vm.runInNewContext("const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'});"+creditCode+";({creditFactors,creditTabs,creditHabits,creditPaths,creditReportRows,creditResources,creditFAQs,creditQuiz,creditScoreResult,creditUtilResult,set:(s,b,l,p)=>{creditScore=s;creditBalance=b;creditLimit=l;creditPay=p}})");
assert.equal(creditVM.creditTabs.length,6);assert.equal(creditVM.creditFAQs.length,14);assert.equal(creditVM.creditFactors.reduce((s,f)=>s+f[1],0),100);
creditVM.set('740','1200','2000','600');assert.ok(creditVM.creditScoreResult().includes('Very good'));assert.ok(creditVM.creditUtilResult().includes('60.0%'));assert.ok(creditVM.creditUtilResult().includes('30.0%'));
creditVM.set('299','100','0','50');assert.ok(creditVM.creditScoreResult().includes('300 to 850'));assert.ok(creditVM.creditUtilResult().includes('positive credit limit'));
creditVM.set('850','100','200','500');assert.ok(creditVM.creditUtilResult().includes('0.0%'));
const dictionary=raw.match(/<template id="dictionary-template">([\s\S]*?)<\/template>/)[1];assert.equal((dictionary.match(/class="dictionary-entry"/g)||[]).length,49);
const creditPages={
'credit-growth':{title:'Credit Growth Lab: How to Build and Maintain Credit',description:'Learn healthy credit habits, score factors, utilization and how to read credit reports.'},
'credit-score-factors':{title:'How Credit Scores Work: FICO and Credit Factors',description:'Understand payment history, amounts owed, account age, new credit and credit mix.'},
'reading-credit-reports':{title:'How to Read Your Credit Report',description:'Learn to interpret account balances, payment history, inquiries and unfamiliar accounts.'},
'free-credit-resources':{title:'Where to Get Free Credit Reports and Scores',description:'Compare official free credit reports and free credit score resources.'},
'credit-building-habits':{title:'Everyday Habits for Building Credit',description:'Practical habits for starting, rebuilding or maintaining credit.'},
'credit-faq':{title:'Credit Score and Credit Report FAQs',description:'Plain-language answers to common credit questions.'}
};
const creditLinks=Object.entries(creditPages).map(([s,t])=>link('/learn/'+s+'/',t.title)).join(' ');
const sectionList=arr=>arr.map(([h,...p])=>'<section><h2>'+escape(h)+'</h2>'+p.map(x=>'<p>'+escape(x)+'</p>').join('')+'</section>').join('');
const creditRef='<p><a href="https://www.consumerfinance.gov/consumer-tools/credit-reports-and-scores/">CFPB credit education</a> · <a href="https://www.myfico.com/credit-education/whats-in-your-credit-score">FICO score factors</a> · <a href="https://www.annualcreditreport.com/">Official free credit reports</a></p>';
const creditBodies={
'credit-growth':'<p>Credit scores estimate repayment risk using information in your credit reports. Different models and bureaus can produce different scores. Payoff Toolbox does not predict individual score changes.</p>'+sectionList(creditVM.creditHabits)+'<p>'+link('/calculators/credit-utilization-calculator/','Optional credit utilization calculator')+'</p>',
'credit-score-factors':'<p>These general FICO weights are not an individual scoring formula. VantageScore uses different models. Compare the model, bureau and date when reviewing scores.</p>'+sectionList(creditVM.creditFactors.map(([h,w,c,d])=>[h+' ('+w+'%)',d])),
'reading-credit-reports':'<p>Practice with a fictional report. Check all three bureaus and dispute inaccurate information with the bureau and the reporting company. Never share personal report details publicly.</p>'+sectionList(Object.values(creditVM.creditReportRows)),
'free-credit-resources':'<p>Reports and scores are different. Commercial services may require accounts or offer optional paid upgrades. Check the model, bureau and update date. Offer details can change.</p>'+creditVM.creditResources.map(([h,k,d,u])=>'<section><h2>'+escape(h)+'</h2><p>'+escape(k)+' — '+escape(d)+'</p><p><a href="'+escape(u)+'">'+escape(h)+'</a></p></section>').join(''),
'credit-building-habits':sectionList(creditVM.creditHabits)+sectionList(Object.values(creditVM.creditPaths)),
'credit-faq':creditVM.creditFAQs.map(([q,a])=>'<details><summary><strong>'+escape(q)+'</strong></summary><p>'+escape(a)+'</p></details>').join('')
};
const categoryLinks=Object.entries(CATEGORIES).map(([slug,t])=>link('/categories/'+slug+'/',t.title)).join(' ');
const directory=entries.map(([id,t])=>link(toolPath(id),t[1])).join(' ');
const guideLinks=Object.entries(GUIDES).map(([slug,t])=>link('/learn/'+slug+'/',t.title)).join(' ');
const trustLinks=Object.entries(TRUST).map(([slug,t])=>link('/'+slug+'/',t.title)).join(' ');
const nav='<section class="seo-directory" aria-label="Payoff Toolbox resources"><h2>Explore financial calculators</h2><div>'+categoryLinks+'</div><details><summary>All 36 calculators</summary><div>'+directory+'</div></details><h2>Financial learning center</h2><div>'+guideLinks+' '+creditLinks+'</div><h2>About and transparency</h2><div>'+trustLinks+' '+link('/glossary/','Financial glossary')+' '+link('/contact/','Contact and corrections')+'</div></section>';
const schema=o=>'<script type="application/ld+json">'+JSON.stringify(o).replace(/</g,'\\u003c')+'</script>';
const website={'@context':'https://schema.org','@type':'WebSite',name:'Payoff Toolbox',url:SITE_URL+'/'};
function meta(html,title,description,path,structured){const url=SITE_URL+path;return html.replace(/<title>.*?<\/title>/,'<title>'+escape(title)+'</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+escape(description)+'">').replace('<meta name="robots" content="noindex,nofollow">','<meta name="robots" content="index,follow"><link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'">').replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="'+escape(title)+'">').replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="'+escape(description)+'">').replace('</head>',schema(structured)+'</head>')}
function write(path,html){const dir='out'+path;mkdirSync(dir,{recursive:true});writeFileSync(dir+'index.html',html)}
const iconSvg=readFileSync('public/moneykit-icon.svg');const sharp=(await import('sharp')).default;for(const [name,size] of [['moneykit-touch.png',180],['moneykit-192.png',192],['moneykit-512.png',512]])await sharp(iconSvg).resize(size,size).png().toFile('out/'+name);writeFileSync('out/moneykit-icon.svg',iconSvg);writeFileSync('out/manifest.webmanifest',JSON.stringify({name:'Payoff Toolbox',short_name:'Payoff Toolbox',start_url:base+'/',scope:base+'/',display:'standalone',background_color:'#101f2b',theme_color:'#101f2b',icons:[{src:base+'/moneykit-192.png',sizes:'192x192',type:'image/png'},{src:base+'/moneykit-512.png',sizes:'512x512',type:'image/png'}]}));
const assetDir='out/assets';mkdirSync(assetDir,{recursive:true});
const iconMatch=script.match(/const icons=(\{[^\n]+\});/);if(!iconMatch)throw Error('Missing embedded artwork');
const iconPaths={};for(const [key,data] of Object.entries(JSON.parse(iconMatch[1]))){const m=data.match(/^data:image\/webp;base64,(.+)$/);if(!m)throw Error('Unexpected icon format');const bytes=Buffer.from(m[1],'base64'),name=key+'-'+createHash('sha256').update(bytes).digest('hex').slice(0,12)+'.webp';writeFileSync(assetDir+'/'+name,bytes);iconPaths[key]=base+'/assets/'+name}
const boot=scripts[0];
const header=raw.match(/<header>[\s\S]*?<\/header>/)[0].replace('href="#home"','href="'+base+'/"').replace('<nav id="nav" aria-label="Main navigation"></nav>','<nav id="nav" aria-label="Main navigation"><a href="'+base+'/">Home</a> <a href="'+base+'/categories/home-equity/">Calculators</a> <a href="'+base+'/#learn">Learn</a></nav>');
const appearance=script.slice(script.indexOf("const media=matchMedia"),script.indexOf("document.querySelector('.brand').addEventListener"));
const articleTheme=appearance+"document.querySelectorAll('button[data-theme]').forEach(b=>b.addEventListener('click',()=>{themeMode=b.dataset.theme;try{localStorage.setItem('moneykit-appearance',themeMode)}catch(e){}applyTheme()}));";
new vm.Script(articleTheme);
 // Exercise the shared theme code against a document root and three real toggle roles.
 const themeRoot={dataset:{theme:'light'},attributes:{},setAttribute(k,v){this.attributes[k]=v}};
 const themeButtons=['light','dark','auto'].map(theme=>({dataset:{theme},attributes:{},setAttribute(k,v){this.attributes[k]=v}}));
 const themeMeta={content:''},mediaStub={matches:false,addEventListener(){}};
 const themeDoc={documentElement:themeRoot,querySelector(){return themeMeta},querySelectorAll(selector){assert.equal(selector,'button[data-theme]','Theme ARIA state must target buttons only');return themeButtons}};
 const themeTest=vm.runInNewContext(appearance+";({set:(mode,dark)=>{themeMode=mode;media.matches=dark;applyTheme()}})",{document:themeDoc,matchMedia:()=>mediaStub,localStorage:{getItem:()=>null}});
 for(const [mode,dark,expected] of [['light',true,'light'],['dark',false,'dark'],['auto',true,'dark'],['auto',false,'light']]){
 themeTest.set(mode,dark);assert.equal(themeRoot.dataset.theme,expected);assert.equal(themeRoot.attributes['aria-pressed'],undefined);assert.equal(themeButtons.filter(b=>b.attributes['aria-pressed']==='true').length,1);assert.equal(themeButtons.find(b=>b.dataset.theme===mode).attributes['aria-pressed'],'true');
 }
 console.log('Theme accessibility regression: root has no aria-pressed; correct button state in all modes');

const branding='<meta property="og:site_name" content="Payoff Toolbox"><meta name="theme-color" content="#f3f7f5"><link rel="icon" href="'+base+'/moneykit-icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="'+base+'/moneykit-touch.png"><link rel="manifest" href="'+base+'/manifest.webmanifest">';
const common=raw.replace(iconMatch[0],'const icons='+JSON.stringify(iconPaths)+';').replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="'+base+'/moneykit-icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="'+base+'/moneykit-touch.png"><link rel="manifest" href="'+base+'/manifest.webmanifest">').replace('href="#home"','href="'+base+'/"').replace("e.preventDefault();page='Home';search='';render();window.scrollTo(0,0)","if(location.pathname!=='/MoneyKit/'&&location.pathname!=='/MoneyKit/index.html')return;e.preventDefault();page='Home';search='';render();window.scrollTo(0,0)").replace('<footer>',nav+'<footer>').replace('Understand your money.<br><span class="accent">Own your decisions.</span>','Free financial calculators.<br><span class="accent">Own your decisions.</span>');
const title='Free Financial Calculators & Money Planning Tools | Payoff Toolbox',description='Explore 36 free financial calculators for mortgages, car loans, debt payoff, home equity, budgeting and savings. No signup required. See real-time results.';
write('/',meta(common,title,description,'/',website));
const caveat='<p>Educational estimates only. This is not a lender quote, eligibility decision or individualized financial advice. Enter actual terms and fees; check the assumptions before making a commitment.</p>';
for(const [id,t] of entries){const k=idFor(id),tool=registry[k],path=toolPath(id),example=tool.calc(Object.fromEntries(tool.fields.map(f=>[f.k,f.v])));const fmt=r=>typeof r.v==='number'?r.v.toLocaleString('en-US',{maximumFractionDigits:2})+' '+r.u:String(r.v);
const guide='<section class="seo-directory" aria-labelledby="methodology"><p>'+link('/','Payoff Toolbox home')+' / '+escape(t[1])+'</p><h2 id="methodology">'+escape(t[3])+'</h2><p>'+escape(tool.learn)+'</p><h3>How this calculator works</h3><p>'+escape(FORMULAS[id])+'</p><h3>Worked example (not prefilled)</h3><p>'+tool.fields.map(f=>escape(f.l)+': '+escape(f.v)+' '+escape(f.u)).join('; ')+'.</p><ul>'+example.rows.map(r=>'<li>'+escape(r.l)+': '+escape(fmt(r))+'</li>').join('')+'</ul><h3>What the results mean</h3><p>'+escape(t[4])+'</p>'+caveat+'<p><a href="'+escape(t[5])+'">Consumer Financial Protection Bureau: further reading</a></p><p>'+link('/methodology/','Calculation methodology')+'</p></section>';
let html=common.replace('<footer>',guide+'<footer>').replace("let quickId='mortgage';","let quickId='"+k+"';page='Edit';id='"+k+"';group=tools[id].g;").replace(/<main id="main">[\s\S]*?<\/main>/,'<main id="main"><h1>'+escape(t[1])+'</h1><p>'+escape(tool.learn)+'</p></main>');
const breadcrumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Payoff Toolbox',item:SITE_URL+'/'},{'@type':'ListItem',position:2,name:t[1],item:SITE_URL+path}]};
html=meta(html,t[1]+' | Payoff Toolbox',tool.learn,path,breadcrumb);write(path,html)}
const style=Array.from(raw.matchAll(/<style>[\s\S]*?<\/style>/g),m=>m[0]).join('');
function article(path,t,body){const html='<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="description"><meta name="robots" content="noindex,nofollow"><title>Payoff Toolbox</title><meta property="og:title" content="Payoff Toolbox"><meta property="og:description" content="Payoff Toolbox">'+branding+'<script>'+boot+'</script>'+style+'</head><body>'+header+'<main><article class="panel"><h1>'+escape(t.title)+'</h1>'+body+'</article></main>'+nav+'<footer>Payoff Toolbox · Financial education</footer><script>'+articleTheme+'</script></body></html>';write(path,meta(html,t.title+' | Payoff Toolbox',t.description,path,{'@context':'https://schema.org','@type':'WebPage',name:t.title,url:SITE_URL+path}))}
for(const [slug,t] of Object.entries(TRUST))article('/'+slug+'/',t,t.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join(''));
for(const [slug,t] of Object.entries(GUIDES))article('/learn/'+slug+'/',t,t.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+'<h2>Try your own numbers</h2><p>'+t.tools.map(id=>link(toolPath(id),SEO_TOOLS[id][1])).join(' · ')+'</p><p><a href="'+escape(t.source)+'">Authoritative further reading</a></p>'+caveat);
for(const [slug,t] of Object.entries(CATEGORIES))article('/categories/'+slug+'/',t,'<p>'+escape(t.description)+'</p><h2>Choose a calculator</h2><ul>'+t.tools.map(id=>'<li>'+link(toolPath(id),SEO_TOOLS[id][1])+' — '+escape(SEO_TOOLS[id][2])+'</li>').join('')+'</ul><h2>Related education</h2><p>'+Object.entries(GUIDES).filter(([,g])=>g.tools.some(id=>t.tools.includes(id))).map(([s,g])=>link('/learn/'+s+'/',g.title)).join(' · ')+'</p>');
article('/glossary/',{title:'Financial Glossary',description:'Plain-language definitions of common financial terms.'},dictionary.replace(/<label for="dictionary-search">[\s\S]*?<\/label>/,'').replace(/<label for="dictionary-category">[\s\S]*?<\/label>/,'').replace(/<p id="dictionary-count"[^>]*>.*?<\/p>/,'')+'<h2>Additional foundational terms</h2><dl>'+Object.entries(GLOSSARY).map(([k,v])=>'<dt><strong>'+escape(k)+'</strong></dt><dd>'+escape(v)+'</dd>').join('')+'</dl>');
for(const [slug,t] of Object.entries(creditPages))article('/learn/'+slug+'/',t,creditBodies[slug]+creditRef+'<h2>Continue learning</h2><p>'+creditLinks+'</p><p>'+link('/glossary/','Financial Dictionary')+'</p>');
article('/contact/',{title:'Contact and Corrections',description:'Report a calculation error or request a correction.'},'<p>Report reproducible calculation errors or content corrections using the <a href="https://github.com/mailshaown/MoneyKit/issues">Payoff Toolbox GitHub issue tracker</a>. Do not include personal financial information, account numbers or private documents. Include the calculator name, fictional example inputs and expected result.</p>');
const urls=['/','/glossary/','/contact/',...Object.keys(CATEGORIES).map(s=>'/categories/'+s+'/'),...entries.map(([id])=>toolPath(id)),...Object.keys(TRUST).map(s=>'/'+s+'/'),...Object.keys(GUIDES).map(s=>'/learn/'+s+'/')];assert.equal(urls.length,64,'Existing SEO URL count regression');urls.push(...Object.keys(creditPages).map(s=>'/learn/'+s+'/'));assert.equal(urls.length,70);if(new Set(urls).size!==urls.length)throw Error('Duplicate canonical URLs');
writeFileSync('out/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(p=>'<url><loc>'+escape(SITE_URL+p)+'</loc></url>').join('')+'</urlset>');
for(const path of urls){const file='out'+path+'index.html';assert.ok(existsSync(file),file);const h=readFileSync(file,'utf8');assert.ok(h.includes('rel="canonical" href="'+SITE_URL+path+'"'),file+' canonical');assert.ok(h.includes('content="index,follow"'),file+' robots');assert.ok(h.includes('application/ld+json'),file+' structured data');assert.ok(!h.includes('Offline review only'),file+' preview copy');assert.ok(h.includes('moneykit-icon.svg'),file+' favicon');assert.ok(h.includes('property="og:site_name" content="Payoff Toolbox"'),file+' social brand');assert.ok(h.includes('aria-label="Payoff Toolbox home"'),file+' header brand');for(const m of h.matchAll(/href="\/MoneyKit([^"?#]*)"/g)){const target='out'+m[1]+(m[1].endsWith('/')?'index.html':'');assert.ok(existsSync(target),file+' broken link '+m[1]);}}
console.log('Authority release: '+urls.length+' indexable pages; all 36 calculator examples finite or explicitly unavailable.');
