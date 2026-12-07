/* Private, dependency-free PDF writer. All data stays in the browser. */
const clean = s => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\x20-\x7e]/g,"-");
const esc = s => clean(s).replace(/[\\()]/g,"\\$&");
const human = s => s.replace(/([a-z])([A-Z])/g,"$1 $2").replace(/^./,c=>c.toUpperCase());
function flatten(obj,prefix="",depth=0){
 if(depth>5)return [];
 if(obj===null||typeof obj!=="object")return [[prefix,typeof obj==="number"&&!Number.isFinite(obj)?"Not reached":String(obj??"Not available")]];
 return Object.entries(obj).flatMap(([k,v])=>flatten(v,prefix?prefix+" / "+human(k):human(k),depth+1));
}
export function buildReport(rows,{title="Payoff Toolbox Financial Report",detail=true,paper="letter"}={}){
 const [w,h]=paper==="a4"?[595,842]:[612,792], margin=44, pages=[];
 let lines=[], y=h-102;
 function flush(){if(lines.length)pages.push(lines);lines=[];y=h-102;}
 function line(s,size=10,bold=false){
  const max=Math.max(20,Math.floor((w-2*margin)/(size*.57)));
  let rest=clean(s);
  do{let end=rest.length>max?rest.lastIndexOf(" ",max):rest.length;if(end<=0)end=Math.min(max,rest.length);let chunk=rest.slice(0,end);rest=rest.slice(end).trimStart();if(y<65)flush();lines.push("BT /"+(bold?"F2":"F1")+" "+size+" Tf 0.09 0.15 0.19 rg "+margin+" "+y+" Td ("+esc(chunk)+") Tj ET");y-=size+5;}while(rest.length);
 }
 for(const row of rows){
  if(y<140)flush();
  line(row.title,15,true);line(row.summary,13,true);
  if(detail){line("Inputs",11,true);for(const [k,v] of flatten(row.inputs))line(k+": "+v);line("Results",11,true);for(const [k,v] of flatten(row.results))line(k+": "+v);}
  y-=12;
 }
 line("Illustrative planning estimates. Not quotes or guarantees.",9);flush();
 const objs=["<< /Type /Catalog /Pages 2 0 R >>","","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"], refs=[];
 pages.forEach((body,i)=>{const p=objs.length+1,c=p+1;refs.push(p+" 0 R");const stream=["0.18 0.40 0.27 rg "+margin+" "+(h-48)+" 64 4 re f","BT /F2 17 Tf 0.09 0.15 0.19 rg "+margin+" "+(h-72)+" Td ("+esc(title.slice(0,70))+") Tj ET",...body,"BT /F1 9 Tf 0.3 0.36 0.4 rg "+margin+" 35 Td (Payoff Toolbox | Private report | Page "+(i+1)+" of "+pages.length+") Tj ET"].join("\n");objs.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+w+" "+h+"] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents "+c+" 0 R >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream");});
 objs[1]="<< /Type /Pages /Kids ["+refs.join(" ")+"] /Count "+pages.length+" >>";
 let out="%PDF-1.4\n",offset=[0];objs.forEach((o,i)=>{offset.push(out.length);out+=(i+1)+" 0 obj\n"+o+"\nendobj\n";});const pos=out.length;out+="xref\n0 "+offset.length+"\n0000000000 65535 f \n"+offset.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+offset.length+" /Root 1 0 R >>\nstartxref\n"+pos+"\n%%EOF\n";return out;
}
export function saveReport(rows,opts={}){const blob=new Blob([buildReport(rows,opts)],{type:"application/pdf"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=(clean(opts.title||"Payoff Toolbox Financial Report").replace(/[^a-z0-9]+/gi,"-")||"Payoff Toolbox")+".pdf";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
