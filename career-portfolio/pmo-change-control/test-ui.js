/* Dependency-free functional UI wiring harness. Not a real browser or layout engine. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),core=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1],ui=html.match(/<script id="ui">([\s\S]*?)<\/script>/)[1];
class El{
 constructor(tag='div'){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.style={};this.listeners={};this.textContent='';this.hidden=false;this.value='';this.disabled=false;this.elements={reviewer:{focus(){}}};this.files=[]}
 append(...items){items.forEach(x=>{x.parentElement=this;this.children.push(x)})}replaceChildren(...items){this.children=[];this.append(...items)}
 addEventListener(t,fn){this.listeners[t]=fn}setAttribute(k,v){this.attrs[k]=String(v)}focus(){this.focused=true}reset(){this.resetCalled=true}get options(){return this.children}get innerText(){return this.textContent+this.children.map(c=>c.innerText).join(' ')}
 click(){if(!this.disabled)this.listeners.click?.({currentTarget:this,preventDefault(){}})}fire(t,e={}){this.listeners[t]?.({currentTarget:this,preventDefault(){},...e})}remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(c=>c!==this)}
}
const ids=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));const meter=new El();meter.append(ids['progress-fill']);
ids['form-requirement'].hidden=false;ids['form-change'].hidden=true;ids['form-risk'].hidden=true;ids.decision.hidden=true;
const mem=new Map(),downloads=[],alerts=[];let ok=true;const doc={getElementById:id=>ids[id],createElement:tag=>new El(tag),body:new El('body')};
const sandbox={document:doc,module:undefined,localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)},confirm:()=>ok,FormData:class{constructor(form){return Object.entries(form.data||{})}},URL:{createObjectURL:b=>{downloads.push(b);return'blob:fixture'},revokeObjectURL(){}},Blob:class{constructor(parts,opts){this.text=parts.join('');this.opts=opts}},setTimeout:fn=>fn(),console};
vm.createContext(sandbox);vm.runInContext(core+'\n'+ui,sandbox);
let passed=0;function test(label,fn){fn();passed++;console.log('PASS '+label)}const txt=id=>ids[id].textContent;
function flatten(x){return [x,...x.children.flatMap(flatten)]}
function action(section,id,label){const row=ids[section].children.find(e=>e.dataset.id===id);assert(row,'row missing '+id);const b=flatten(row).find(x=>x.tag==='button'&&x.textContent===label);assert(b,'button missing '+label);return b}
function decide(){ids.decision.data={reviewer:'Fictional reviewer',reason:'Synthetic test evidence'};ids.decision.fire('submit')}
test('first render, metrics, progress and gate',()=>{assert.equal(txt('metric-req'),3);assert.equal(txt('metric-gate'),'HOLD');assert.equal(ids['progress-fill'].style.width,'33%');assert.equal(meter.attrs['aria-valuenow'],'33')});
test('disabled dependent action',()=>assert.equal(action('requirements','REQ-003','Record implementation').disabled,true));
test('pass UAT review button -> decision form -> save',()=>{action('requirements','REQ-002','Pass UAT').click();assert.equal(ids.decision.hidden,false);decide();assert.equal(ids.decision.hidden,true);assert.equal(txt('progress-label'),'66% accepted')});
test('dependent implementation then UAT',()=>{action('requirements','REQ-003','Record implementation').click();action('requirements','REQ-003','Pass UAT').click();decide();assert.equal(txt('progress-label'),'100% accepted')});
test('change approval invalidates workflow and visible readiness',()=>{action('changes','CHG-004','Approve').click();decide();assert.equal(txt('progress-label'),'33% accepted');assert.equal(txt('metric-change'),0);assert.equal(action('requirements','REQ-003','Record implementation').disabled,true)});
test('UI intake submission persist and safe text content',()=>{ids['form-requirement'].data={need:'<img src=x>',deliverable:'Checklist',criterion:'Completed rows',owner:'Lead',due:'2027-01-20',dependency:'REQ-003'};ids['form-requirement'].fire('submit');assert.equal(txt('metric-req'),4);assert(ids.requirements.innerText.includes('<img src=x>'));assert(!flatten(ids.requirements).some(e=>e.tag==='img'));assert.equal(JSON.parse(mem.get('cs-pmo-change-control-v1')).requirements.length,4)});
test('keyboard tab behavior',()=>{ids['tab-requirement'].fire('keydown',{key:'ArrowRight'});assert.equal(ids['tab-change'].attrs['aria-selected'],'true');assert.equal(ids['form-change'].hidden,false);assert.equal(ids['form-requirement'].hidden,true);assert(ids['tab-change'].focused)});
test('change action via UI form updates metric',()=>{ids['form-change'].data={target:'REQ-006',criterion:'Updated criterion',reason:'New need',requester:'Sponsor'};ids['form-change'].fire('submit');assert.equal(txt('metric-change'),1)});
test('risk form and risk resolution persist',()=>{ids['tab-risk'].click();ids['form-risk'].data={description:'New risk',severity:'High',owner:'QA'};ids['form-risk'].fire('submit');assert.equal(txt('metric-risk'),2);action('risks','RSK-008','Resolve risk').click();decide();assert.equal(txt('metric-risk'),1)});
test('export event produces parseable fictional report',()=>{ids.export.click();assert.equal(downloads.length,1);const x=JSON.parse(downloads[0].text);assert.equal(x.fictional,true);assert.equal(x.requirements.length,4);assert.equal(x.releaseReady,false)});
test('reset canceled then confirmed',()=>{ok=false;ids.reset.click();assert.equal(txt('metric-req'),4);ok=true;ids.reset.click();assert.equal(txt('metric-req'),3);assert.equal(txt('metric-change'),1);assert.equal(txt('metric-gate'),'HOLD')});
console.log(passed+' UI wiring checks passed (mock DOM; no browser layout verification)');
