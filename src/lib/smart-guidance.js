// Pure, offline contextual guidance. Baselines are illustrative, not live quotes.
import {NATIONAL_AVERAGES as F} from "./finance.js";
import {BUDGET_BASELINES as B,FREQUENCIES} from "./budget.js";
const usd=n=>Number(n).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2});
const pct=n=>Number(n).toFixed(2)+"%";
const months=n=>Number.isFinite(n)?n+" months":"Not reached";
const chip=(value,label)=>({value,label});
export function inputSuggestions(id,value,context={}){
 const v=Number(value)||0, price=context.homePrice||0, car=context.vehiclePrice||0;
 const fixed=(baseline,options,unit="money",note="")=>({text:"Illustrative Payoff Toolbox baseline: "+(unit==="percent"?pct(baseline):usd(baseline))+". "+note,chips:options.map(n=>chip(n,unit==="percent"?pct(n):usd(n)))});
 switch(id){
 case "mortgage-price":return fixed(F.mortgage.homePrice,[250000,420000,600000]);
 case "mortgage-down":return {text:"Illustrative baseline: 15%. Conventional loans generally avoid initial PMI at 20% down.",chips:[10,15,20].map(n=>chip(n,n+"%"+(price?" ("+usd(price*n/100)+")":"")))};
 case "mortgage-rate":return fixed(F.mortgage.rate,[5.5,6.3,7.5],"percent","Compare scenarios, not live lender quotes.");
 case "mortgage-tax":return fixed(F.mortgage.propertyTaxRate,[0.5,0.9,1.5],"percent","Use your local assessment.");
 case "mortgage-insurance":return fixed(F.mortgage.homeInsurance,[1200,2400,3600],"money","Annual premium; use your own quote.");
 case "mortgage-hoa":return {text:"Use the actual monthly association dues.",chips:[0,150,300].map(n=>chip(n,usd(n)))};
 case "mortgage-pmi":return fixed(F.mortgage.pmiRate,[0.25,0.5,1],"percent","Only applied when the model requires PMI.");
 case "auto-price":return fixed(F.auto.vehiclePrice,[25000,35000,49000]);
 case "auto-down":return {text:"Compare down-payment scenarios; a larger deposit reduces financing.",chips:(car?[car*.1,car*.2,car*.3]:[2500,5000,6500]).map(n=>chip(Math.round(n),usd(Math.round(n))))};
 case "auto-rate":return fixed(F.auto.rate,[5,6.9,11.9],"percent","Actual APR varies with lender, vehicle and credit.");
 case "auto-tax":return fixed(F.auto.salesTaxRate,[0,6,8],"percent","Local tax and trade-in treatment vary.");
 case "auto-trade":return {text:"Enter the trade-in credit from your dealer.",chips:[0,5000,10000].map(n=>chip(n,usd(n)))};
 case "credit-balance":return fixed(F.creditCard.balance,[1000,6500,10000]);
 case "credit-apr":return fixed(F.creditCard.apr,[15,21.5,29.9],"percent","Use your statement APR.");
 case "credit-payment":return {text:"Try a higher fixed monthly payment. It must exceed monthly interest to reduce the balance.",chips:[50,100,150].map(n=>chip(v+n,"+"+usd(n)+"/mo"))};
 case "rent-monthly":return fixed(B.rent.rent,[1000,1950,2500],"money","Actual local rents vary.");
 case "emergency-months":return {text:"Three to six months of essential expenses is a common planning range; individual needs vary.",chips:[3,6,12].map(n=>chip(n,n+" months"))};
 case "surplus-income":case "budget-income":return {text:"Use total after-tax income for the selected period, including any regular side income.",chips:[.9,1,1.1].map(n=>chip(Math.round(v*n),usd(Math.round(v*n))))};
 case "surplus-expenses":case "emergency-essentials":return {text:"Include recurring essentials and insurance without counting escrow twice.",chips:[.9,1,1.1].map(n=>chip(Math.round(v*n),usd(Math.round(v*n))))};
 default: if(id.includes("contribution"))return {text:"Compare contributions you can sustain after essentials.",chips:[50,100,150].map(n=>chip(v+n,"+"+usd(n)+"/mo"))};if(id.includes("saved")||id.includes("target"))return {text:"Use your actual balance or goal; these are example scenarios.",chips:[.5,1,1.5].map(n=>chip(Math.round(v*n),usd(Math.round(v*n))))};return {text:"Adjust this value to compare scenarios. Nothing changes until you choose a value.",chips:[]};
 }
}
export function housingGuardrail(cost,income){if(!Number.isFinite(income)||income<=0)return null;const ratio=cost/income*100;return ratio>30?"Housing is "+ratio.toFixed(1)+"% of monthly take-home income, above a 30% planning threshold. Traditional affordability benchmarks generally use gross income.":null}
const step=(title,formula,result)=>({title,formula,result});
const amort=(p,rate,n)=>rate===0?usd(p)+" ÷ "+n:usd(p)+" × "+(rate/1200).toFixed(7)+" ÷ [1 − (1 + "+(rate/1200).toFixed(7)+")^−"+n+"]";
export function calculationSteps(id,v,r,context={}){
 switch(id){
 case "mortgage":return [step("Loan principal",usd(v.homePrice)+" − "+usd(r.downPayment),usd(r.loanAmount)),step("Monthly interest rate",pct(v.rate)+" ÷ 12",pct(v.rate/12)),step("Principal and interest",amort(r.loanAmount,v.rate,r.months),usd(r.principalAndInterest)),step("Total monthly housing",usd(r.principalAndInterest)+" + tax "+usd(r.monthlyTax)+" + insurance "+usd(r.monthlyInsurance)+" + PMI "+usd(r.monthlyPmi)+" + HOA "+usd(r.hoa),usd(r.totalMonthly))];
 case "auto":return [step("Sales tax","max(price − trade-in, 0) × "+pct(v.salesTaxRate),usd(r.salesTax)),step("Amount financed",usd(v.vehiclePrice)+" + "+usd(r.salesTax)+" − "+usd(v.downPayment)+" − "+usd(v.tradeIn),usd(r.amountFinanced)),step("Monthly interest rate",pct(v.rate)+" ÷ 12",pct(v.rate/12)),step("Monthly loan payment",amort(r.amountFinanced,v.rate,r.months),usd(r.monthlyPayment)),step("Lifetime interest","Total loan payments − amount financed",usd(r.totalInterest))];
 case "credit":return [step("First month interest",usd(v.balance)+" × "+pct(v.apr)+" ÷ 12",usd(r.plan.firstMonthInterest)),step("First month principal reduction","Payment (capped at balance + interest) − interest",usd(Math.max(0,Math.min(v.monthlyPayment,v.balance+r.plan.firstMonthInterest)-r.plan.firstMonthInterest))),step("Payoff simulation","Repeat monthly until paid off; model stops at 600 months",months(r.plan.months)),step("Compared with modeled minimum","Minimum payment plan: "+months(r.minimum.months),r.interestSaved===null?"Comparison unavailable":usd(r.interestSaved)+" interest saved; "+r.monthsSaved+" months saved")];
 case "rent":return [step("First month rent","Entered monthly rent",usd(r.firstMonth)),step("Security deposit",usd(v.rent)+" × "+v.depositMultiplier,usd(r.deposit)),step("Upfront cash",usd(r.firstMonth)+" + "+usd(r.deposit),usd(r.moveIn)),step("Annual rent",usd(v.rent)+" × 12",usd(r.annualRent))];
 case "expenses":return [...r.rows.map(x=>step(x.name,usd(x.amount)+" × "+(FREQUENCIES[x.frequency]?.perMonth??1).toFixed(4),usd(x.monthly)+"/mo")),step("Monthly expenses","Sum normalized line items",usd(r.total)),step("Annual expenses",usd(r.total)+" × 12",usd(r.annual))];
 case "surplus":return [step("Monthly income","Entered take-home income, normalized to monthly",usd(r.income)),step("Monthly expenses",context.syncExpenses?"Sum of linked expense log":"Entered monthly expenses",usd(r.expenses)),step("Monthly balance",usd(r.income)+" − "+usd(r.expenses),usd(r.monthly)),step("Annual balance",usd(r.monthly)+" × 12",usd(r.annual))];
 case "budget":return [step("Needs",usd(r.income)+" × 50%",usd(r.needs)),step("Wants",usd(r.income)+" × 30%",usd(r.wants)),step("Savings",usd(r.income)+" × 20%",usd(r.savings))];
 case "emergency":case "savings":return [step("Savings target",id==="emergency"?usd(context.essentials??v.essentials)+" × "+v.coverageMonths+" months":"Entered target",usd(r.target)),step("Remaining","max("+usd(r.target)+" − "+usd(r.saved)+", 0)",usd(r.remaining)),step("Progress","Saved ÷ target × 100 (capped at 100%)",pct(r.progress)),step("Time to goal",usd(r.remaining)+" ÷ "+usd(v.contribution)+" per month (round up)",months(r.months))];
 default:return [];
 }
}
export function moduleGuardrail(id,v,r,context={}){
 if(id==="mortgage"||id==="rent")return housingGuardrail(id==="mortgage"?r.totalMonthly:r.firstMonth,context.income);
 if(id==="credit"&&v.balance>0&&v.monthlyPayment<=r.plan.firstMonthInterest)return "Payment does not cover first-month interest; this plan may not reduce the balance.";
 if(id==="surplus"&&r.monthly<0)return "Monthly expenses exceed income.";
 if(id==="emergency"&&r.monthsCovered<3)return "Current savings cover fewer than three months of essentials.";
 if((id==="savings"||id==="emergency")&&r.remaining>0&&v.contribution<=0)return "A positive contribution is needed to reach this goal.";
 return null;
}
