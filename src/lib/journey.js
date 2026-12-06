// Adaptive journey: pure question selection and calculator mapping.
import {paymentToPayoffIn} from "./finance.js";
import {HOME_TOOLS,EXTRA_TOOLS} from "./home-tools.js";
const choice=(id,title,options,help="")=>({id,title,options,help});
const amount=(id,title,help="",max=100000000)=>({id,title,help,max,type:"amount"});
const select=(id,title,options,help="")=>choice(id,title,options.map(([value,label])=>({value,label})),help);
const has=(a,k)=>a[k]!==undefined&&a[k]!==""&&a[k]!==null;
const num=(a,k)=>has(a,k)&&Number.isFinite(Number(a[k]))&&Number(a[k])>=0?Number(a[k]):undefined;
const yesno=(id,title)=>select(id,title,[["yes","Yes"],["no","No"],["unsure","Not sure yet"]]);
const income=amount("income","What is your monthly take-home income?","After taxes, including regular additional income.");
const spending=amount("expenses","How much do you spend each month?","Include existing commitments; avoid counting a future purchase twice.");
const contribution=amount("contribution","How much can you set aside each month?","Use an amount that fits your existing budget.");
const homeIntent=select("intent","What would you like to calculate about your home?",[["payment","Estimate a mortgage payment"],["deposit","Save for a down payment"],...Object.entries(HOME_TOOLS).map(([id,t])=>[id,t.title])]);
const groups={car:"Auto Financing & Ownership",rent:"Renting & Housing",debt:"Credit Cards & Debt"};
const extraChoices=goal=>Object.entries(EXTRA_TOOLS).filter(([id,t])=>t.group===groups[goal]).map(([id,t])=>[id,t.title]);
export function journeyQuestions(goal,a={}){
 if(EXTRA_TOOLS[a.intent]?.group===groups[goal]&&groups[goal])return [select("intent","What would you like to calculate?",[["payment","Standard calculation"],...extraChoices(goal)]),...EXTRA_TOOLS[a.intent].fields.map(f=>amount(f.key,f.label+" ("+f.unit+")","Optional; use your own figures.",f.max))];
 let q=[];
 switch(goal){
 case "home":
 if(HOME_TOOLS[a.intent])return [homeIntent,...HOME_TOOLS[a.intent].fields.map(f=>amount(f.key,f.label+(f.unit==="$"?" ($)":f.unit==="%"?" (%)":" (months)"),"Optional; skipped values remain editable examples.",f.max))];
 q=[homeIntent,amount("price","What home price are you considering?","An estimate is fine."),select("downKind","How would you like to enter your down payment?",[["percent","Percentage of home price"],["cash","Dollar amount"],["unknown","I do not know yet"]])];
 if(a.downKind==="percent")q.push(amount("downPct","What percentage will you put down?","Enter a percentage between 0 and 100.",100));
 if(a.downKind==="cash")q.push(amount("downCash","How much cash will you put down?"));
 if(a.intent==="deposit")q.push(amount("saved","How much have you already saved?"),contribution);
 else q.push(amount("rate","What annual interest rate have you been quoted?","Skip if unknown; the calculator retains its editable illustrative rate.",40),select("term","Which mortgage term are you considering?",[[10,"10 years"],[15,"15 years"],[20,"20 years"],[30,"30 years"]]),amount("insurance","What is your estimated annual homeowners insurance?","Use a quote if available."),amount("hoa","Any monthly HOA dues?"));
 q.push(income,spending);break;
 case "car":
 q=[select("intent","What would you like to work out?",[["payment","Monthly loan payment"],["afford","How it fits my budget"],["deposit","Save for a down payment"],...extraChoices("car")]),amount("price","What is the vehicle purchase price?"),amount("downCash","How much will you put down?"),yesno("trade","Do you have a vehicle to trade in?")];
 if(a.trade==="yes")q.push(amount("tradeValue","What trade-in credit will the dealer give you?","Use net credit, after any outstanding loan."));
 if(a.intent==="deposit")q.push(amount("saved","How much have you saved so far?"),contribution);
 else q.push(amount("rate","What APR has the lender quoted?","Skip if you do not know.",40),select("term","How long would you finance the vehicle?",[[36,"36 months"],[48,"48 months"],[60,"60 months"],[72,"72 months"],[84,"84 months"]]));
 q.push(income,spending);break;
 case "debt":
 q=[amount("balance","What is your credit card balance?","Use one card per payoff calculation."),amount("rate","What is the card APR?","Check your statement; skip if unknown.",40),select("intent","How do you want to plan your payoff?",[["payment","Use a monthly payment I can afford"],["date","Choose a debt-free timeline"],["explore","Compare payment scenarios"],...extraChoices("debt")])];
 if(a.intent==="date")q.push(select("term","When would you like to pay it off?",[[12,"12 months"],[24,"24 months"],[36,"36 months"],[60,"60 months"]]));
 else q.push(amount("payment","How much can you pay each month?"));
 q.push(income,spending);break;
 case "budget":
 q=[select("intent","What is your biggest budgeting priority?",[["track","Understand where my money goes"],["balance","Find my monthly surplus or deficit"],["allocate","Create a 50/30/20 budget"],["save","Save for a specific goal"]]),income];
 if(a.intent!=="allocate")q.push(spending);
 if(a.intent==="save")q.push(amount("target","What amount do you want to save?"),amount("saved","How much have you saved already?"),contribution);
 if(a.intent==="track")q.push(yesno("insuranceKnown","Do you know your monthly insurance premiums?"));
 if(a.intent==="track"&&a.insuranceKnown==="yes")q.push(amount("insurance","How much do you pay monthly for insurance?","Exclude insurance already included in another expense."));
 break;
 case "secure":
 q=[select("intent","What would you like to work out?",[["reserve","How much emergency savings I need"],["timeline","How long it will take to build my reserve"],["coverage","How many months my current savings cover"]]),amount("essentials","What are your monthly essential expenses?","Housing, utilities, food, necessary transport and insurance."),select("coverage","How many months of essentials do you want covered?",[[1,"1 month"],[3,"3 months"],[6,"6 months"],[12,"12 months"]]),amount("saved","How much emergency savings do you already have?")];
 if(a.intent!=="coverage")q.push(contribution);
 break;
 case "rent":
 q=[select("intent","What are you planning for?",[["move","Upfront move-in costs"],["afford","Monthly rent affordability"],["save","Save up for moving"],...extraChoices("rent")]),amount("rent","What monthly rent are you considering?"),select("deposit","What security deposit does the lease require?",[[0,"No deposit"],[.5,"Half a month's rent"],[1,"One month's rent"],[1.5,"One and a half months"],[2,"Two months"]],"Use the actual lease requirement; rules vary.")];
 if(a.intent==="save")q.push(amount("saved","How much have you saved for moving?"),contribution);
 q.push(income,spending);break;
 }
 return q;
}
export function validJourneyAnswer(q,value){if(value===""||value===undefined)return true;if(q.type==="amount")return Number.isFinite(Number(value))&&Number(value)>=0&&Number(value)<=q.max;return q.options.some(o=>o.value===value)}
export function buildJourney(goal,answers={}){
 const a=Object.fromEntries(journeyQuestions(goal,answers).filter(q=>validJourneyAnswer(q,answers[q.id])&&has(answers,q.id)).map(q=>[q.id,answers[q.id]]));
 const patches={},put=(id,key,val)=>{if(val!==undefined)(patches[id]??={})[key]=val};
 const n=k=>num(a,k);let primary,related,reason;
 if(EXTRA_TOOLS[a.intent]?.group===groups[goal]&&groups[goal]){primary=a.intent;related=[({car:"auto",rent:"rent",debt:"credit"})[goal],"surplus","expenses"];reason=EXTRA_TOOLS[primary].summary;for(const f of EXTRA_TOOLS[primary].fields)put(primary,f.key,n(f.key));return {primary,ids:[...new Set([primary,...related])],patches,reason,deficit:false,answers:a};}
 if(goal==="home"&&HOME_TOOLS[a.intent]){primary=a.intent;related=["mortgage","equity","surplus"];reason=HOME_TOOLS[primary].summary;for(const f of HOME_TOOLS[primary].fields)put(primary,f.key,n(f.key));return {primary,ids:[...new Set([primary,...related])],patches,reason,deficit:false,answers:a};}
 if(goal==="home"){primary=a.intent==="deposit"?"savings":"mortgage";related=["mortgage","savings","surplus"];reason=primary==="savings"?"Estimate the time needed to build your down payment.":"Estimate full monthly housing costs using your price and financing details.";put("mortgage","homePrice",n("price"));const down=n("downPct")??(n("downCash")!==undefined&&n("price")>0?Math.min(100,n("downCash")/n("price")*100):undefined);put("mortgage","downPaymentPct",down);put("mortgage","rate",n("rate"));put("mortgage","termYears",n("term"));put("mortgage","homeInsurance",n("insurance"));put("mortgage","hoaMonthly",n("hoa"));if(primary==="savings"){put("savings","name","Home down payment");put("savings","target",n("downCash")??(n("price")!==undefined&&down!==undefined?n("price")*down/100:undefined));}}
 if(goal==="car"){primary=a.intent==="deposit"?"savings":"auto";related=["auto","expenses","surplus"];reason=primary==="savings"?"Plan savings for your vehicle down payment.":"Estimate your monthly loan payment, including trade-in credit.";put("auto","vehiclePrice",n("price"));put("auto","downPayment",n("downCash"));put("auto","tradeIn",a.trade==="no"?0:n("tradeValue"));put("auto","rate",n("rate"));put("auto","termMonths",n("term"));if(primary==="savings"){put("savings","name","Vehicle down payment");put("savings","target",n("downCash"));}}
 if(goal==="debt"){primary="credit";related=["credit","surplus","expenses"];reason="Compare a fixed payment with the modeled minimum-payment payoff.";put("credit","balance",n("balance"));put("credit","apr",n("rate"));put("credit","monthlyPayment",n("payment")??(a.intent==="date"&&n("balance")!==undefined&&n("rate")!==undefined&&n("term")>0?Math.ceil(paymentToPayoffIn(n("balance"),n("rate"),n("term"))*100)/100:undefined));}
 if(goal==="budget"){primary=({track:"expenses",balance:"surplus",allocate:"budget",save:"savings"})[a.intent]||"budget";related=["budget","surplus","expenses"];reason=({expenses:"Itemize recurring spending and normalize it to monthly costs.",surplus:"Compare income against expenses to understand your cash flow.",budget:"Explore a flexible needs, wants and savings allocation.",savings:"Calculate a timeline for your specific savings goal."})[primary];if(primary==="savings"){put("savings","name","Personal savings goal");put("savings","target",n("target"));}if(primary==="expenses")put("expenseInsurance","amount",n("insurance"));}
 if(goal==="secure"){primary="emergency";related=["emergency","surplus","savings"];reason="Calculate your reserve target, current coverage and time to build it.";put("emergency","essentials",n("essentials"));put("emergency","coverageMonths",n("coverage"));put("emergency","saved",n("saved"));put("emergency","contribution",n("contribution"));}
 if(goal==="rent"){primary=a.intent==="save"?"savings":"rent";related=["rent","expenses","surplus"];reason=primary==="savings"?"Build savings for first month's rent and the security deposit.":"Estimate upfront lease costs and compare monthly rent with income.";put("rent","rent",n("rent"));put("rent","depositMultiplier",n("deposit"));if(primary==="savings"){put("savings","name","Move-in savings");put("savings","target",n("rent")!==undefined&&n("deposit")!==undefined?n("rent")*(1+n("deposit")):undefined);}}
 if(!primary)return {primary:null,ids:[],patches:{},reason:"Select a goal.",answers:a};
 if(primary==="savings"){put("savings","saved",n("saved"));put("savings","contribution",n("contribution"))}
 put("surplus","incomeMonthly",n("income"));put("surplus","manualExpenses",n("expenses"));
 if(n("income")!==undefined)put("budget","income",n("income"));
 const deficit=n("income")!==undefined&&n("expenses")!==undefined&&n("expenses")>n("income");
 return {primary,ids:[...new Set([primary,...(deficit?["surplus","expenses"]:[]),...related])],patches,reason,deficit,answers:a};
}
