'use strict';
// DOM wiring harness; executes real app scripts with a minimal local DOM/storage double, not a real browser renderer.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),scripts=[...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
class Element {
 constructor(tag,id='',value=''){this.tagName=tag;this.id=id;this._text='';this._value=value;this.children=[];this.listeners={};this.parent=null;this.className='';this.hidden=false;this.disabled=false;}
 append(...args){for(const x of args){x.parent=this;this.children.push(x)}}
 replaceChildren(...args){this.children=[];this._text='';this.append(...args);if(this.tagName==='select')this._value=''}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
 set textContent(s){this._text=String(s);this.children=[]}
 get value(){return this.tagName==='select'?this._value||this.children[0]?.value||'':this._value}
 set value(v){this._value=String(v)}
 addEventListener(type,fn){this.listeners[type]=fn}
 reset(){}
 closest(tag){let p=this;while(p&&p.tagName!==tag)p=p.parent;return p}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 click(){this.listeners.click?.({preventDefault(){}})}
}
function load(storage=new Map(),failWrites=false){
 const nodes={},forms=[],buttons=[],download=[],events={};
 for(const m of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"([^>]*)>/g)){
  const [_,tag,id,rest]=m,v=(rest.match(/\bvalue="([^"]*)"/)||[])[1]||'';
  nodes[id]=new Element(tag,id,v);
  if(tag==='form'){forms.push(nodes[id]);const b=new Element('button');nodes[id].append(b);buttons.push(b)}
 }
 const body=new Element('body'),doc={getElementById:id=>nodes[id],createElement(tag){const n=new Element(tag);if(tag==='a')n.listeners.click=()=>download.push(n.href);return n;},querySelectorAll(sel){if(sel==='form')return forms;assert.equal(sel,'form button');return buttons;},body};
 const context={document:doc,localStorage:{getItem:k=>storage.get(k)??null,setItem(k,v){if(failWrites)throw Error('Storage write failed');storage.set(k,v)},removeItem:k=>storage.delete(k)},window:{addEventListener:(t,f)=>events[t]=f},confirm:()=>true,Blob,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},setTimeout:(f)=>f(),console};
 vm.createContext(context);for(const s of scripts)vm.runInContext(s,context);
 return {nodes,storage,events,download,set(id,v){nodes[id].value=v},submit(id){nodes[id].listeners.submit({preventDefault(){}})},text:id=>nodes[id].textContent,button:id=>nodes[id].children[0],click:id=>nodes[id].click()};
}
test('real UI wiring: complete transaction sequence, duplicate prevention, hold / approval, dispatch, persistent reload',()=>{
 let a=load();assert.equal(a.text('metricOnHand'),'55');
 a.submit('receiveForm');assert.equal(a.text('metricOnHand'),'67');assert.equal(a.text('metricStage'),'12');
 a.submit('receiveForm');assert.match(a.text('status'),/Duplicate/);assert.equal(a.text('metricOnHand'),'67');
 a.set('receiptQty','11');a.submit('receiveForm');assert.match(a.text('status'),/different data/);
 a.submit('putForm');assert.equal(a.text('metricStage'),'0');
 a.submit('allocateForm');assert.equal(a.text('metricReady'),'1');
 a.submit('countForm');assert.equal(a.text('metricExceptions'),'1');assert.equal(a.text('metricReady'),'0');
 a.submit('dispatchForm');assert.match(a.text('status'),/blocked/);
 a.set('reconcileReason','Verified recount after review');a.submit('reconcileForm');assert.equal(a.text('metricExceptions'),'0');assert.equal(a.text('metricOnHand'),'52');
 a.submit('dispatchForm');assert.equal(a.text('metricOnHand'),'44');
 a.submit('dispatchForm');assert.match(a.text('status'),/Duplicate/);
 a=load(a.storage);assert.equal(a.text('metricOnHand'),'44');assert.match(a.text('orderTable'),/Dispatched/);assert.match(a.text('audit'),/SCAN-D001/);
});
test('corrupt log fail-closed and reset recovery',()=>{
 const storage=new Map([['cs-wms-control-desk-v1','INVALID']]),a=load(storage);
 assert.equal(a.nodes.storageNotice.hidden,false);assert.equal(a.button('receiveForm').disabled,true);
 a.click('reset');assert.equal(a.text('metricOnHand'),'55');assert.equal(a.button('receiveForm').disabled,false);assert.equal(storage.size,0);
});
test('storage failure leaves current UI state unchanged',()=>{
 const a=load(new Map(),true);a.submit('receiveForm');assert.equal(a.text('metricOnHand'),'55');assert.match(a.text('status'),/Storage write failed/);
});
test('stale tab blocked from overwriting newer saved log',()=>{
 const storage=new Map(),a=load(storage),b=load(storage);a.submit('receiveForm');b.submit('putForm');assert.match(b.text('status'),/exceeds/);
 b.submit('receiveForm');assert.match(b.text('status'),/Reload/);assert.equal(b.button('receiveForm').disabled,true);assert.equal(JSON.parse(storage.get('cs-wms-control-desk-v1')).events.length,1);
});
test('export button triggers downloadable object path in DOM double',()=>{
 const a=load();a.click('export');assert.deepEqual(a.download,['blob:test']);assert.match(a.text('status'),/export prepared/);
});
