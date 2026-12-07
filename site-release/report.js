/* Shared report model renderer: browser-only, never sends calculation inputs. */
(function(root){
'use strict';
const safe=x=>String(x??'').replace(/[\u2010-\u2015]/g,'-').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[^\x20-\x7e]/g,' ');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=x=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(x);
function getSections(m,detailed){
 const sections=[['Results',m.rows],['Inputs',m.inputs]];
 if(detailed&&m.scenarios.length)sections.push(['What-If Scenarios',m.scenarios.flatMap(s=>s.rows.map(([k,v])=>[s.name+' / '+k,v]))]);
 if(detailed&&m.schedule?.length)sections.push(['First 12 payments',m.schedule.map(([period,p,i,b])=>['Month '+period,'Principal '+money(p)+' / Interest '+money(i)+' / Balance '+money(b)])]);
 sections.push(['Assumptions',[[m.assumptions||'No additional assumptions supplied.',''],['Educational estimate only. Not a quote, approval, or individual financial advice.','']]]);
 return sections;
}
function layout(m,detailed){
 const pages=[];let y,body;
 const q=s=>'('+safe(s).replace(/[\\()]/g,'\\$&')+')';
 const line=(x,yy,text,size=11,weight=0,color='0.09 0.18 0.23')=>body.push('BT '+color+' rg /F'+(weight?2:1)+' '+size+' Tf 1 0 0 1 '+x+' '+yy+' Tm '+q(text)+' Tj ET');
 function wrap(s,n){return safe(s).split(/\s+/).reduce((a,w)=>{if(!a.length||a.at(-1).length+w.length+1>n)a.push(w);else a[a.length-1]+=' '+w;return a},[])}
 function next(){
  body=[];pages.push(body);y=628;
  body.push('0.15 0.35 0.26 rg 0 786 612 6 re f');
  line(44,750,'PAYOFF TOOLBOX',11,1,'0.15 0.35 0.26');
  line(44,721,detailed?'DETAILED BREAKDOWN':'DECISION SNAPSHOT',10,1);
  wrap(m.title,40).slice(0,2).forEach((p,i)=>line(44,682-i*26,p,22,1));
  line(44,82,'Educational estimate only. Confirm actual terms before committing.',9);
  line(44,63,'Page '+pages.length,9);
 }
 function ensure(h){if(y<h+105)next()}
 next();
 if(m.rows.length){
  body.push('0.09 0.18 0.23 rg 44 '+(y-56)+' 524 63 re f');
  line(58,y-15,safe(m.rows[0][0]).slice(0,65),10,1,'0.79 0.9 0.84');
  line(58,y-39,safe(m.rows[0][1]).slice(0,45),18,1,'1 1 1');
  y-=84;
 }
 for(const [name,rows] of getSections(m,detailed)){
  ensure(47);line(44,y,name,14,1,'0.15 0.35 0.26');y-=23;
  for(const [k,val] of rows){
   const left=wrap(k,val?52:86),right=wrap(val,44);const lines=Math.max(1,left.length,right.length);
   ensure(lines*14+14);
   left.forEach((x,i)=>line(44,y-i*14,x,10));
   right.forEach((x,i)=>line(329,y-i*14,x,10,1));
   y-=lines*14+5;body.push('0.78 0.83 0.81 RG .4 w 44 '+(y+1)+' m 568 '+(y+1)+' l S');
  }
  y-=14;
 }
 return pages.map(x=>x.join('\n'));
}
function pdf(model,detailed=false){
 const pages=layout(model,detailed);const objs=[null, '<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
 const kids=[];
 for(const content of pages){
  const id=objs.length,k=id+1;kids.push(id+' 0 R');
  objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+k+' 0 R >>');
  objs.push('<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream');
 }
 objs[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+kids.join(' ')+'] >>';
 let out='%PDF-1.4\n', offsets=[0];
 objs.slice(1).forEach((o,i)=>{offsets.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 const xref=out.length;out+='xref\n0 '+objs.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objs.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 return out;
}
function render(m,detailed){
 const marketing=detailed?'Detailed Breakdown':'Decision Snapshot';
 const top=m.rows[0]||['Result','Not available'];
 return '<div class="report-brand">Payoff Toolbox · '+marketing+'</div><h2>'+esc(m.title)+'</h2><div class="report-hero"><span>'+esc(top[0])+'</span><strong>'+esc(top[1])+'</strong></div>'+
 getSections(m,detailed).map(([heading,rows])=>'<section><h3>'+esc(heading)+'</h3>'+(rows.every(r=>!r[1])?rows.map(r=>'<p>'+esc(r[0])+'</p>').join(''):'<table><thead><tr><th scope="col">Measure</th><th scope="col">Value</th></tr></thead><tbody>'+rows.map(([k,v])=>'<tr><th scope="row">'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table>')+'</section>').join('');
}
root.PayoffReport={pdf,render};
})(typeof window==='undefined'?globalThis:window);
