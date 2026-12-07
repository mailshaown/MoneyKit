import {readFileSync as read, readdirSync as ls} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root='out';
const count=ls(root+'/calculators',{withFileTypes:true}).filter(d=>d.isDirectory()).length;
assert.equal(count,36);
const payments=[];
for(const name of ls(root+'/calculators',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)){
 const html=read(root+'/calculators/'+name+'/index.html','utf8');
 const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(x=>x.includes('const tools={};'));
 const main={innerHTML:'',addEventListener(){},querySelector(){return null},querySelectorAll(){return[]}};
 const fake={addEventListener(){},classList:{add(){},remove(){}}};
 const document={querySelector:s=>s==='main'?main:fake,querySelectorAll:()=>[],addEventListener(){},getElementById(){return null},documentElement:{dataset:{}},body:fake};
 const ctx={document,window:{scrollTo(){},addEventListener(){}},previewLocation:{search:'?view=reports',hash:'',protocol:'https:'},console,URLSearchParams,Intl,matchMedia:()=>({matches:false,addEventListener(){}}),localStorage:{getItem:()=>null},MutationObserver:class{observe(){}},location:{},setTimeout,clearTimeout};
 vm.createContext(ctx);
 vm.runInContext(read(root+'/site-assets/report.js','utf8'),ctx);
 const test=`
  ;(()=>{
    if(reportModel()!==null)throw Error('Incomplete report not guarded');
    const t=tools[id];state[id]=Object.fromEntries(t.fields.map(f=>[f.k,f.v]));page='Reports';render();
    const model=reportModel();if(!model?.rows.length)throw Error('No report results');
    return {pdf:window.PayoffReport.pdf(model),detailed:window.PayoffReport.pdf(model,true),markup:window.PayoffReport.render(model,true),model};
  })()
 `;
 const out=vm.runInContext(code+test,ctx,{filename:name});
 for(const pdf of [out.pdf,out.detailed]){
  assert(pdf.startsWith('%PDF-1.4\n'),name);
  const at=+pdf.match(/startxref\n(\d+)/)[1];
  assert.equal(pdf.slice(at,at+4),'xref',name);
  const refs=pdf.slice(at).split('\n').filter(l=>/^\d{10} 00000 n /.test(l));
  refs.forEach((l,i)=>assert.equal(pdf.slice(+l.slice(0,10),+l.slice(0,10)+String(i+1).length+6),(i+1)+' 0 obj',name));
 }
 assert(out.markup.includes('Assumptions'),name);
 assert(main.innerHTML.includes('Download PDF')&&main.innerHTML.includes('Decision Snapshot'),name);
 if(name==='auto-loan-calculator'){
  assert.equal(out.model.schedule.length,12);
  assert(out.detailed.includes('First 12 payments'));
  assert(!out.pdf.includes('First 12 payments'));
  payments.push(out.model.rows[0][1]);
 }
}
assert.equal(payments.length,1);
console.log('End-to-end calculator renderer checks: all 36 populated reports render and export valid PDF structures; sample auto schedule verified.');
