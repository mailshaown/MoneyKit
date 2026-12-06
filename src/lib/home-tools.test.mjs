import test from "node:test";import assert from "node:assert/strict";import {calculateHomeTool,HOME_DEFAULTS,HOME_TOOLS} from "./home-tools.js";import {buildJourney} from "./journey.js";
test("equity and borrowing capacity",()=>{const r=calculateHomeTool("equity",{value:450000,balance:280000,liens:20000,limit:80});assert.equal(r.rows[0].value,150000);assert.equal(r.rows[2].value,60000)});
test("fixed equity loan zero rate",()=>assert.equal(calculateHomeTool("equityloan",{value:400000,balance:200000,loan:12000,apr:0,months:12}).rows[0].value,1000));
test("HELOC interest-only and rate stress",()=>{const r=calculateHomeTool("heloc",{value:400000,balance:200000,draw:60000,apr:6,stress:9,months:120});assert.equal(r.rows[0].value,300);assert.equal(r.rows[1].value,450)});
test("refinance with no savings excludes break-even",()=>assert.ok(!calculateHomeTool("refinance",{balance:200000,oldRate:5,oldMonths:240,newRate:6,newMonths:240,fees:3000}).rows.some(r=>r.label==="Simple break-even")));
test("extra payment reduces remaining term",()=>assert.ok(calculateHomeTool("extra",{balance:12000,apr:0,months:12,extra:1000}).rows[2].value===6));
test("sale proceeds can be negative",()=>assert.equal(calculateHomeTool("sale",{price:100000,balance:110000,costPct:5,other:1000}).rows[0].value,-16000));
test("all new defaults finite and home intent routes",()=>{for(const id of Object.keys(HOME_TOOLS)){assert.ok(calculateHomeTool(id,HOME_DEFAULTS[id]).rows.every(r=>Number.isFinite(r.value)));assert.equal(buildJourney("home",{intent:id}).primary,id)}});
