'use strict';
// Minimal DOM event adapter: integration test of the actual script's generated markup,
// handlers, storage and report-download plumbing. It is not a browser or layout test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.match(/<script id="sentinel-app">([\s\S]*?)<\/script>/)[1];
function setup(shared=new Map()){
 const ids=new Map(),dynamic=new Map(),elements=[];let focused='',downloaded=null,blob=null;
 const unescape=x=>x.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 class E {
  constructor(attrs={},tag='div'){this.attrs=attrs;this.id=attrs.id||'';this.tag=tag;this.dataset={record:attrs['data-record'],index:attrs['data-index']};this.value=unescape(attrs.value||'');this.checked='checked'in attrs;this.textContent='';this.className=attrs.class||'';this.classList={toggle:()=>{}};this.listeners={};this.open=false;}
  addEventListener(name,fn){this.listeners[name]=fn}
  setAttribute(k,v){this.attrs[k]=v}
  focus(){focused=this.id}
  setSelectionRange(){}
  set innerHTML(s){this._html=s;if(this.id==='workview'){dynamic.clear();elements.length=0;const patt=/<(input|select|button|textarea|h2)\b([^>]*?)>/g;for(const m of s.matchAll(patt)){const a=attrs(m[2]),el=new E(a,m[1]);if(a.id)dynamic.set(a.id,el);elements.push(el);}}}
  get innerHTML(){return this._html||''}
  querySelectorAll(q){return elements.filter(el=>q==='[data-record]'?el.dataset.record!==undefined:q==='[data-index]'?el.dataset.index!==undefined:false)}
  showModal(){this.open=true}
  close(){this.open=false}
  click(){if(this.tag==='a'){downloaded=this.download;return;}this.listeners.click?.({target:this})}
  remove(){}
 }
 function attrs(raw){const obj={};for(const m of raw.matchAll(/([\w:-]+)(?:="([^"]*)")?/g))obj[m[1]]=m[2]??'';return obj;}
 for(const m of html.split('<script id="sentinel-app">')[0].matchAll(/<(\w+)\b([^>]*?\bid="[^"]+"[^>]*?)>/g)){const a=attrs(m[2]);ids.set(a.id,new E(a,m[1]));}
 const document={getElementById:id=>dynamic.get(id)||ids.get(id)||null,body:{append(){}},createElement:t=>new E({},t)};
 const context={document,localStorage:{getItem:k=>shared.get(k)??null,setItem:(k,v)=>shared.set(k,v),removeItem:k=>shared.delete(k)},Blob,URL:{createObjectURL:o=>{blob=o;return 'blob:test'},revokeObjectURL(){}},setTimeout:f=>f()};
 vm.createContext(context);vm.runInContext(script,context);
 const get=id=>document.getElementById(id),click=id=>{assert(get(id),'missing '+id);get(id).click();},fire=(id,event,value)=>{let e=get(id);assert(e,'missing '+id);if(typeof value==='boolean')e.checked=value;else e.value=value;assert(e.listeners[event],'missing listener '+id);e.listeners[event]({target:e});};
 return {get,click,fire,select:id=>{const e=elements.find(e=>e.dataset.record===id);assert(e,'missing case '+id);e.click()},rendered:()=>get('workview').innerHTML,shared,download:()=>({file:downloaded,blob}),focus:()=>focused};
}
(async()=>{
 const a=setup(),key='cloud-secretary.sentinel-desk.v1',note='Reviewed fictional owner and containment evidence.';
 assert.equal(a.get('m-open').textContent,6);
 assert.equal(a.get('m-high').textContent,2);
 assert.match(a.rendered(),/SOC-102/);
 a.fire('severity','change','critical');assert.match(a.rendered(),/1 records/);
 a.fire('search','input','nothing-matches');assert.match(a.rendered(),/No records match/);
 a.fire('search','input','');a.fire('severity','change','all');
 console.log('PASS actual render, filters and empty state via DOM adapter');
 a.select('SOC-102');a.click('start');a.fire('evidence-0','change',true);a.get('owner').value='Incident response lead';a.get('note').value=note;
 a.fire('evidence-1','change',true);assert.equal(a.get('note').value,note);assert.equal(a.get('owner').value,'Incident response lead');a.fire('evidence-2','change',true);
 a.get('outcome').value='Contained and handed off';a.click('close');assert.match(a.get('notice').textContent,/require escalation/);
 a.click('escalate');assert.match(a.get('notice').textContent,/Escalation recorded/);
 a.get('note').value=note;a.get('outcome').value='Contained and handed off';a.click('close');assert.equal(a.get('m-open').textContent,5);
 console.log('PASS actual alert event handlers, preserved draft, validation, closure');
 a.click('tab-iam');a.select('IAM-202');a.click('start');
 for(let i=0;i<3;i++)a.fire('evidence-'+i,'change',true);
 a.get('recommendation').value='Recommend scoped access';a.get('note').value=note;a.click('decide');assert.match(a.get('notice').textContent,/does not match/);
 a.get('recommendation').value='Recommend reduced scope';a.click('decide');assert.equal(a.get('m-iam').textContent,3);
 console.log('PASS IAM handlers reject unsupported recommendation, persist approved scope');
 a.click('tab-audit');assert.match(a.rendered(),/Recorded IAM recommendation/);
 const b=setup(a.shared);assert.equal(b.get('m-open').textContent,5);assert.equal(b.get('m-iam').textContent,3);assert.equal(b.get('m-audit').textContent,a.get('m-audit').textContent);
 console.log('PASS audit markup and state rehydration');
 b.click('export');assert.equal(b.download().file,'sentinel-desk-fictional-report.md');assert.match(await b.download().blob.text(),/Recommend reduced scope/);
 console.log('PASS report-generation and download plumbing (adapter)');
 b.click('reset');assert(b.get('reset-dialog').open);b.click('cancel-reset');assert(!b.get('reset-dialog').open);b.click('reset');b.click('confirm-reset');assert.equal(b.get('m-audit').textContent,0);assert.equal(b.get('m-open').textContent,6);
 console.log('PASS confirmed reset and cancel');
 a.shared.set(key,'{invalid');const c=setup(a.shared);assert.equal(c.get('m-open').textContent,6);assert.match(c.get('notice').textContent,/Invalid saved practice data/);
 console.log('PASS invalid storage recovery');
 console.log('7 DOM event-adapter scenario groups passed (not real browser)');
})().catch(e=>{console.error(e);process.exit(1)});
