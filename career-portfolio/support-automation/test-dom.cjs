"use strict";
// Minimal deterministic DOM harness exercising real event handlers from index.html.
// Not a browser engine; no layout, native download, or accessibility rendering claim.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const html=fs.readFileSync(__dirname+"/index.html","utf8");let checks=0;
const check=(cond,msg)=>{assert.ok(cond,msg);checks++;console.log("PASS",msg)};
function harness(storage=new Map(),opts={}){
 let doc,downloads=[],blobs=[],confirmAnswer=true;
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this.attrs={};this.className="";this.textContent="";this.value="";this.disabled=false}
  set textContent(v){this._text=String(v)}
  get textContent(){return this._text}
  append(...n){this.children.push(...n)}
  replaceChildren(...n){this.children=n}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(name,fn){this.listeners[name]=fn}
  focus(){doc.activeElement=this}
  click(){if(this.disabled)return;this.focus();if(this.tagName==="a")downloads.push({href:this.href,name:this.download});this.listeners.click?.()}
  remove(){}
  input(text){if(this.disabled)return;this.value=text;this.listeners.input?.()}
 }
 const ids=Object.fromEntries([...html.matchAll(/<([a-zA-Z]+)[^>]*?\bid="([^"]+)"/g)].map(m=>[m[2],new Element(m[1])]));
 doc={getElementById:id=>{if(!ids[id])throw Error("Missing actual HTML ID: "+id);return ids[id]},createElement:tag=>new Element(tag),body:new Element("body"),activeElement:null};
 const ctx=vm.createContext({document:doc,localStorage:{getItem:k=>{if(opts.deny)throw Error("blocked");return storage.get(k)??null},setItem:(k,v)=>{if(opts.deny)throw Error("blocked");storage.set(k,v)},removeItem:k=>storage.delete(k)},confirm:()=>confirmAnswer,Blob:class{constructor(parts){this.parts=parts;blobs.push(this)}},URL:{createObjectURL:()=> "blob:synthetic",revokeObjectURL:()=>{}},setTimeout:f=>f()});
 for(const m of html.matchAll(/<script(?:\s+id="[^"]+")?>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx);
 return {ids,storage,downloads,blobs,confirm(v){confirmAnswer=v}}
}
let h=harness(),n=h.ids;
check(n.metricResolved.textContent==="0 / 4","initial UI metrics");
check(n.recover.disabled&&n.resolve.disabled,"initial action gates");
n.reproduce.click();check(n.eventLog.textContent.includes("429"),"real reproduce handler");
let input=JSON.parse(n.toolInput.value);
n.toolInput.input(JSON.stringify({...input,tool:"send_message"}));n.recover.click();
check(n.toolOutput.textContent.includes("WRONG_TOOL")&&n.metricApplied.textContent==="1","wrong tool UI error with zero new effect");
n.restoreTool.click();n.toolInput.input(JSON.stringify({...input,actor:"BAD"}));n.recover.click();
check(n.toolOutput.textContent.includes("PERMISSION_DENIED"),"mock permission gate rendered");
n.restoreTool.click();n.toolInput.input(JSON.stringify({...input,result_mode:"unexpected"}));n.recover.click();
check(n.toolOutput.textContent.includes("INVALID_OUTPUT"),"mock invalid output visible");
n.restoreTool.click();n.recover.click();check(n.metricApplied.textContent==="2","recovery updates ledger metric");
n.duplicate.click();check(n.metricApplied.textContent==="2"&&n.metricDuplicate.textContent==="1"&&n.toolOutput.textContent.includes("NO_OP_EXISTING_RECEIPT"),"replay displays no-op and unchanged ledger");
n.verify.click();n.draft.click();check(n.draftText.value.includes("rate limit"),"verified draft visible");
n.approve.click();check(!n.resolve.disabled,"approval enables resolve");
n.draftText.input(" revised evidence ");check(n.resolve.disabled&&!n.approve.disabled,"edit invalidates approval through input event");
n.approve.click();n.resolve.click();check(n.metricResolved.textContent==="1 / 4"&&n.draftText.disabled,"resolve and lock case");
n.export.click();const exp=JSON.parse(h.blobs.at(-1).parts[0]);
check(h.downloads.at(-1).name==="RL-104-fictional-evidence.json"&&exp.case.status==="RESOLVED"&&!exp.send_allowed,"export event builds safe report");
h=harness(h.storage);n=h.ids;check(n.metricResolved.textContent==="1 / 4","saved UI state reload");
for(const id of ["RL-105","RL-106","RL-107"]){
 n.queue.children.find(x=>x.dataset.case===id).click();
 check(n.ticketId.textContent.includes(id),"case selection "+id);
 for(const b of ["reproduce","recover","verify","draft","approve","resolve"])n[b].click()
}
check(n.metricResolved.textContent==="4 / 4"&&n.metricApplied.textContent==="4","all four cases close without duplicates");
h.confirm(false);n.reset.click();check(n.metricResolved.textContent==="4 / 4","cancel reset");
h.confirm(true);n.reset.click();check(n.metricResolved.textContent==="0 / 4","confirmed reset");
h.storage.set("relay-support-lab-v1","corrupt");h=harness(h.storage);check(h.ids.metricResolved.textContent==="0 / 4"&&h.ids.notice.textContent.includes("Invalid saved"),"corrupt storage fallback");
h=harness(new Map(),{deny:true});check(h.ids.notice.textContent.includes("session-only"),"storage denied fallback");
h.ids.reproduce.click();h.ids.recover.click();check(h.ids.metricApplied.textContent==="2","session works without localStorage");
console.log("RESULT "+checks+" DOM-harness checks passed (not real browser rendering)");
