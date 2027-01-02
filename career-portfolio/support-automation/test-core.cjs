"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const html=fs.readFileSync(__dirname+"/index.html","utf8"),script=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({});vm.runInContext(script+"\nglobalThis.C=RelayCore",ctx);const C=ctx.C;
const plain=v=>JSON.parse(JSON.stringify(v));
function advance(s,id,actions){for(const [a,v] of actions.map(x=>Array.isArray(x)?x:[x])){s=C.act(s,id,a,a==="recover"&&v===undefined?C.toolContract(id):v).state;assert.equal(C.valid(s),true,a+" state validity")}return s}
for(const d of C.defs){
test(d.id+" follows recover, verify, review, resolve",()=>{let s=C.initial();s=advance(s,d.id,["reproduce","recover","verify","draft","approve","resolve"]);assert.equal(s.ledger[d.event],1);assert.equal(s.cases[d.id].resolved,true);assert.equal(C.report(s,d.id).send_allowed,false);assert.equal(C.report(s,d.id).case.status,"RESOLVED")});
test(d.id+" blocks premature operations",()=>{const s=C.initial();for(const a of ["recover","verify","duplicate","draft","edit","approve","resolve"])assert.throws(()=>C.act(s,d.id,a,"draft"));assert.equal(s.cases[d.id].stage,0)});
test(d.id+" repeated replay produces no second effect",()=>{let s=advance(C.initial(),d.id,["reproduce","recover"]);const count=Object.keys(s.ledger).length,start=s.cases[d.id].replays;s=advance(s,d.id,Array(10).fill("duplicate"));assert.equal(Object.keys(s.ledger).length,count);assert.equal(s.ledger[d.event],1);assert.equal(s.cases[d.id].replays,start+10)});
}
test("explicit stale approval invalidation",()=>{let s=advance(C.initial(),"RL-104",["reproduce","recover","verify","draft","approve"]);const old=s.cases["RL-104"].revision;s=advance(s,"RL-104",[["edit","Updated after review"]]);assert.equal(s.cases["RL-104"].approved,null);assert.equal(s.cases["RL-104"].revision,old+1);assert.throws(()=>C.act(s,"RL-104","resolve"));s=advance(s,"RL-104",["approve","resolve"]);assert.equal(s.cases["RL-104"].resolved,true)})
test("unchanged edit does not invalidate review",()=>{let s=advance(C.initial(),"RL-104",["reproduce","recover","verify","draft","approve"]);const before=plain(s);s=C.act(s,"RL-104","edit",s.cases["RL-104"].draft).state;assert.deepEqual(plain(s),before)})
test("regenerate invalidates old review even identical content",()=>{let s=advance(C.initial(),"RL-105",["reproduce","recover","verify","draft","approve"]);s=advance(s,"RL-105",["draft"]);assert.equal(s.cases["RL-105"].approved,null);assert.throws(()=>C.act(s,"RL-105","resolve"))})
test("blank and overlong drafts rejected",()=>{let s=advance(C.initial(),"RL-105",["reproduce","recover","verify","draft",["edit","   "]]);assert.throws(()=>C.act(s,"RL-105","approve"));assert.throws(()=>C.act(s,"RL-105","edit","x".repeat(1201)))})
test("all cases independent; duplicate prior fixture already accounted",()=>{let s=C.initial();assert.deepEqual(plain(C.stats(s)),{resolved:0,applied:1,duplicates:0});s=advance(s,"RL-106",["reproduce","recover"]);assert.equal(C.stats(s).applied,1);assert.equal(C.stats(s).duplicates,1);assert.equal(s.cases["RL-104"].stage,0);for(const d of C.defs.filter(x=>x.id!=="RL-106"))s=advance(s,d.id,["reproduce","recover","verify","draft","approve","resolve"]);s=advance(s,"RL-106",["verify","draft","approve","resolve"]);assert.equal(C.stats(s).resolved,4);assert.equal(C.stats(s).applied,4)})
test("closed cases read only",()=>{const s=advance(C.initial(),"RL-104",["reproduce","recover","verify","draft","approve","resolve"]);for(const a of ["reproduce","recover","verify","draft","edit","approve","resolve","duplicate"])assert.throws(()=>C.act(s,"RL-104",a,"new"));assert.equal(C.act(s,"RL-104","select").state.selected,"RL-104")})
test("corrupted storage rejects stage, missing receipt and forged approval",()=>{for(const mutate of [s=>s.cases["RL-104"].stage=99,s=>delete s.ledger["evt-demo-106"],s=>s.selected="x",s=>s.cases["RL-104"].approved=12,s=>s.ledger["evil"]=1,s=>s.cases["RL-104"].trail="invalid"]) {const s=C.initial();mutate(s);assert.equal(C.valid(s),false)}})
test("reports are copies and no send fields are enabled",()=>{const s=C.initial(),r=C.report(s,"RL-104");r.case.trail[0].label="changed";assert.notEqual(s.cases["RL-104"].trail[0].label,"changed");assert.equal(r.send_allowed,false);assert.throws(()=>C.report(s,"nope"))})
test("unknown actions and identifiers rejected",()=>{assert.throws(()=>C.act(C.initial(),"RL-104","SEND"));assert.throws(()=>C.act(C.initial(),"__proto__","select"));assert.throws(()=>C.act(C.initial(),"invalid","select"))})

test("structured input validation rejects wrong tool, actor, approval, event, shape, result mode before any effects",()=>{
const id="RL-104",s=advance(C.initial(),id,["reproduce"]),valid=plain(C.toolContract(id));
for(const [patch,reason] of [[{tool:"send_message"},"WRONG_TOOL"],[{actor:"UNAUTHORIZED"},"PERMISSION_DENIED"],[{approval_id:""},"APPROVAL_REQUIRED"],[{event_id:"another"},"EVENT_MISMATCH"],[{extra:true},"INVALID_INPUT"],[{result_mode:"unknown"},"INVALID_INPUT"],[{result_mode:"unexpected"},"INVALID_OUTPUT"]]){
const r=C.act(s,id,"recover",{...valid,...patch});assert.equal(r.blocked,true);assert.match(r.message,new RegExp(reason));assert.equal(r.state.cases[id].stage,1);assert.equal(r.state.ledger["evt-demo-104"],undefined);assert.equal(r.state.cases[id].lastTool.ok,false);assert.equal(C.valid(r.state),true)
}
for(const input of [null,"broken",[],{tool:"retry_after"}]){const r=C.act(s,id,"recover",input);assert.equal(r.blocked,true);assert.equal(r.state.cases[id].stage,1)}
const r=C.act(s,id,"recover",valid);assert.equal(r.state.cases[id].lastTool.effect,"APPLIED_ONCE");assert.equal(r.state.ledger["evt-demo-104"],1)
})
test("duplicate fixture returns a validated no-op",()=>{const id="RL-106",s=advance(C.initial(),id,["reproduce","recover"]);assert.equal(s.cases[id].lastTool.effect,"NO_OP_EXISTING_RECEIPT");assert.equal(s.cases[id].lastTool.receipt_count,1)})
