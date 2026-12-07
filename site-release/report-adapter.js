/* Runs in the same classic script scope as the calculator registry and current state. */
let reportDetailed=false;
function reportModel(){
 if(!complete(id))return null;
 const tool=tools[id], result=calc(id);
 if(!result.rows?.length)return null;
 const rows=r=>(r.rows||[]).map(q=>[q.l,fmt(q)]);
 let schedule=[];
 if(id==='auto'&&state[id].amount>=0&&state[id].months>0&&state[id].apr>=0){
  const {amount,months,apr}=state[id], rate=apr/1200;
  const payment=rate===0?amount/months:amount*rate/(1-(1+rate)**-months);
  if(Number.isFinite(payment)){
   let balance=amount;
   for(let i=1;i<=Math.min(months,12);i++){
    const interest=balance*rate,principal=Math.min(balance,Math.max(0,payment-interest));
    balance=Math.max(0,balance-principal);
    schedule.push([i,principal,interest,balance]);
   }
  }
 }
 return {title:tool.title,rows:rows(result),inputs:tool.fields.map(f=>[f.l,fmt({v:state[id][f.k],u:f.u})]),assumptions:tool.learn,scenarios:(scenarios[id]||[]).filter(s=>complete(id,s.v)).map((s,i)=>({name:s.name||'Scenario '+(i+1),rows:rows(calc(id,s.v))})),schedule};
}
function refreshReport(){
 const paper=document.getElementById('calculation-report-paper');
 if(!paper)return;
 const model=reportModel();
 paper.hidden=!model;
 if(model)paper.innerHTML=window.PayoffReport.render(model,reportDetailed);
 for(const key of ['print-report','download-report']){const button=document.getElementById(key);if(button)button.disabled=!model;}
 const note=document.getElementById('report-readiness');
 if(note)note.textContent=model?'':'Complete the calculator fields to preview or download your report.';
}
function reportToolbar(){
 return '<div class="report-controls"><label for="report-format">Report template<select id="report-format"><option value="snapshot"'+(!reportDetailed?' selected':'')+'>Decision Snapshot</option><option value="detailed"'+(reportDetailed?' selected':'')+'>Detailed Breakdown</option></select></label><button id="print-report" type="button">Print</button><button id="download-report" class="primary" type="button">Download PDF</button></div><p id="report-readiness" role="status"></p><article class="report-paper" id="calculation-report-paper" aria-label="Report preview" hidden></article>';
}
document.addEventListener('change',e=>{
 if(e.target.id==='report-format'){reportDetailed=e.target.value==='detailed';refreshReport();}
});
document.addEventListener('click',e=>{
 const control=e.target.closest('#print-report,#download-report');
 if(!control||!reportModel())return;
 if(control.id==='print-report'){
  document.body.classList.add('pt-print-report');
  try{window.print();}finally{document.body.classList.remove('pt-print-report');}
 }else{
  const model=reportModel(),blob=new Blob([window.PayoffReport.pdf(model,reportDetailed)],{type:'application/pdf'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='payoff-toolbox-'+model.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+(reportDetailed?'detailed':'snapshot')+'.pdf';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
});
new MutationObserver(records=>{
 const paper=document.getElementById('calculation-report-paper');
 if(paper&&records.some(x=>!paper.contains(x.target)&&x.target.id!=='report-readiness'))refreshReport();
}).observe(main,{childList:true,subtree:true});
