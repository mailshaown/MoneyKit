import test from 'node:test';
import assert from 'node:assert/strict';
import * as f from './finance.js';
import * as b from './budget.js';
import {buildReport} from './report.js';
import {approvedIcons} from './approved-icons.js';
import {MODULES} from './presets.js';
test('zero-interest amortization',()=>assert.equal(f.amortizedPayment(12000,0,12),1000));
test('mortgage with 20 percent down has no PMI',()=>{const r=f.calculateMortgage({...f.NATIONAL_AVERAGES.mortgage,downPaymentPct:20});assert.equal(r.loanAmount,336000);assert.equal(r.monthlyPmi,0);assert.ok(r.totalMonthly>r.principalAndInterest)});
test('auto financing and sales tax',()=>{const r=f.calculateAutoLoan(f.NATIONAL_AVERAGES.auto);assert.equal(r.amountFinanced,45440);assert.ok(r.monthlyPayment>0)});
test('credit payoff insufficient payment',()=>assert.equal(f.simulateCardPayoff({balance:10000,apr:24,monthlyPayment:100}).paysOff,false));
test('rent move-in cost',()=>assert.equal(b.calculateMoveIn({rent:1500,depositMultiplier:1}).moveIn,3000));
test('expense frequencies',()=>assert.equal(b.summarizeExpenses([{amount:1200,frequency:'yearly'},{amount:100,frequency:'monthly'}]).total,200));
test('cash flow and budget',()=>{assert.equal(b.calculateSurplus({monthlyIncome:5000,monthlyExpenses:4000}).monthly,1000);assert.equal(b.calculate503020(5000).savings,1000)});
test('emergency reserve and savings timeline',()=>{assert.equal(b.calculateEmergencyFund({essentials:2000,coverageMonths:6,saved:0,contribution:500}).target,12000);assert.equal(b.calculateSavingsGoal({target:10000,saved:4000,contribution:500}).months,12)});
test('all nine calculator assets have WebP signatures and valid RIFF lengths',()=>{assert.equal(MODULES.length,36);for(const {id} of MODULES.slice(0,9)){assert.ok(approvedIcons[id],id);const buf=Buffer.from(approvedIcons[id].split(',')[1],'base64');assert.equal(buf.toString('ascii',0,4),'RIFF',id);assert.equal(buf.toString('ascii',8,12),'WEBP',id);assert.equal(buf.readUInt32LE(4)+8,buf.length,id)}});
test('PDF header, page sizes, xref offsets and page numbering',()=>{const rows=Array.from({length:10},(_,i)=>({title:'Tool '+i,summary:'$100',inputs:{amount:100},results:{monthly:100}}));for(const paper of ['letter','a4']){const pdf=buildReport(rows,{paper});assert.ok(pdf.startsWith('%PDF-1.4'));assert.ok(pdf.includes(paper==='letter'?'/MediaBox [0 0 612 792]':'/MediaBox [0 0 595 842]'));const pos=Number(pdf.match(/startxref\n(\d+)/)[1]);assert.equal(pdf.slice(pos,pos+4),'xref');const offsets=pdf.slice(pos).split('\n').filter(l=>/^\d{10} 00000 n /.test(l));offsets.forEach((l,i)=>assert.ok(pdf.slice(Number(l.slice(0,10))).startsWith((i+1)+' 0 obj')));assert.ok(pdf.includes('Page 1 of '));assert.ok(pdf.includes('Tool 9'))}});

test('insurance premiums enter cash flow as actual costs',()=>assert.equal(b.summarizeExpenses([{name:'Insurance',amount:1200,frequency:'yearly'}]).total,100));
