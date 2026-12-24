import {$,$$,icon,esc,saveText,csvValue} from './common.js'
import {ownProjects} from '../data/studies.js'
import {lab} from './gfd-tools.js'
import {mergeRecord,seen} from './visit-core.js'
import {changedSample} from './experiments.js'
import {stamp,calm} from './ply/parts.js'
import {whenSeen} from './printer.js'

const features={
 field:{name:'企业走访管理系统',subtitle:'从第一次接洽，到下一位同事接手。',problem:'销售跑了三家企业，又回访了其中一家。经理关心接触了几家，接班的同事需要看到每一次沟通。把两件事混在一列，就会丢掉记录或重复计数。',logic:'国文走访 CRM 按企业归档，另存每一次到访和联络。合并时用日志编号去重，企业当前状态取自更新较晚的记录。',impact:'负责人看企业覆盖，经办人看每次沟通。人员交接时可以沿时间线读到下一步。',test:'选择货代 B，记录两次到访，再重复导入一次。观察企业数和日志数的区别。',main:'继续试用完整记录表',link:'#demo?tool=field',service:'crm',deliver:'一份企业档案、多条走访记录、后续待办和去重后的导出文件。'},
 gfd:{name:'GFD 业务工具箱',subtitle:'让业务员看清每一行单据的差异。',problem:'一张采购单分两次到货，财务收到的发票却按整单开具。采购查数量，仓库看收货行，财务看金额，三方需要对照同一个订单行。',logic:'GFD 的三单匹配模块先汇总分批入库，再对照采购和发票的单位、币种、数量和金额。异常按行标出，保留原始业务编号。',impact:'采购可以区分少收一箱和发票币种不符，分别向仓库和供应商核实。即使全部相符，也要交给财务确认。',test:'切换到补收和换票后的单据。检查三行结果，看看哪些差异被解决。',main:'修改明细并核对',link:'#demo?tool=threeway',service:'purchase',deliver:'逐行核对结果、差异原因和可导出的复核表。工具箱还包含缺料、排班等十项工具。'}
}
const dataOf=id=>ownProjects.find(c=>c.id===id)
const names=['工厂 A','货代 B','门店 C']
const mark=i=>'ABC'[i]
// A value has just been written, or a slip has just been filed.
const move=(el,frames,o)=>calm()||!el?.animate?null:el.animate(frames,{easing:'cubic-bezier(.3,.75,.25,1)',...o})
function freshVisits(){return names.map((name,i)=>({name,updatedAt:0,status:i===1?'待拜访':i===2?'已拜访':'待跟进',logs:i===1?[]:[{id:mark(i)+'-1',at:0,visited:true,note:i?'确认门店排班时段':'确认物料表版本'}]}))}
const stub=l=>`<span class="pj-stub" data-stub="${l.id}"><svg viewBox="0 0 76 46" aria-hidden="true"><rect x=".7" y=".7" width="74.600" height="44.600" fill="#fff" stroke="#1b1d55" stroke-opacity=".45"/><path d="M10.500 1v44" stroke="#1b1d55" stroke-opacity=".35" stroke-dasharray="2.500 3"/><text x="43" y="32" text-anchor="middle">${l.id}</text></svg></span>`
function ledgerView(){
 return `<div class="pj-ledger" data-product-ui="field">
  <div class="pj-book">
   <dl class="pj-count"><div><dt>到访企业</dt><dd><b data-org-count></b>家</dd></div><div><dt>走访记录</dt><dd><b data-log-count></b>条</dd></div></dl>
   <div class="pj-orgs" role="group" aria-label="选择一家企业" data-org-tabs></div>
  </div>
  <div class="slip pj-file"><div data-visit-output></div><p class="pj-say" role="status" data-visit-say></p>
   <div class="pj-do"><button type="button" class="btn accent" data-visit-add>首次拜访 B</button><button type="button" class="btn ghost" data-visit-repeat disabled>重复导入</button><button type="button" class="inline" data-visit-clean>重置</button></div>
  </div>
 </div>`
}
function bindLedger(){
 let rows,active,last,timers=[]
 const root=$('.pj-ledger'),add=$('[data-visit-add]'),repeat=$('[data-visit-repeat]'),tabs=$('[data-org-tabs]')
 const at=id=>$(`[data-stub="${id}"]`,tabs)
 function show(msg=''){
  const r=rows[active],n=r.logs.length
  $('[data-org-count]').textContent=rows.filter(seen).length
  $('[data-log-count]').textContent=rows.reduce((s,x)=>s+x.logs.length,0)
  tabs.innerHTML=rows.map(({name,status,logs},i)=>`<button type="button" data-org="${i}" aria-pressed="${active===i}"><b>${name}</b><small>${status}</small><span class="pj-stubs">${logs.length?logs.slice(0,5).reverse().map(stub).join('')+(logs.length>5?`<em>共 ${logs.length} 条</em>`:''):'<em>还没有到访</em>'}</span></button>`).join('')
  $('[data-visit-output]').innerHTML=`<header><div><small>客户档案</small><h3>${r.name}</h3></div><p><b>${n}</b> 次到访</p></header>
  <h4>沟通记录<small>按新到旧</small></h4>
  <ol>${n?r.logs.slice(0,3).map(l=>`<li><b>${esc(l.note)}</b><small>记录 ${l.id}，${l.visited?'到访':'联络'}</small></li>`).join(''):'<li><b>尚未到访</b><small>预约后记录第一次拜访</small></li>'}</ol>`
  $('[data-visit-say]').textContent=msg||['下一步，约工程师复核替代料。','下一步，确认联络安排。','下一步，发送排班样本。'][active]
  add.textContent=(n?'再次拜访 ':'首次拜访 ')+mark(active)
  repeat.disabled=!last[active]
 }
 // The slip leaves the client file and is filed in that company's row.
 const fly=(el,from,o)=>{const a=from.getBoundingClientRect(),b=el.getBoundingClientRect();return move(el,[{transform:`translate(${a.left+30-b.left}px,${a.top+20-b.top}px) scale(1.5)`},{transform:'none'}],{duration:620,...o})}
 const reset=()=>{rows=freshVisits();active=1;last=[];show()}
 function visit(){
  const r=rows[active],n=r.logs.length+1
  const l={id:mark(active)+'-'+n,at:n,visited:true,note:n===1?'首次接洽，确认箱单格式':n===2?'回访，确认样本范围':'第 '+(n-1)+' 次回访，核对进度'}
  const next={...r,updatedAt:n,status:'待跟进',logs:[l]}
  last[active]=next;rows[active]=mergeRecord(r,next)||r
  show(n===1?'新增一家到访企业，等待跟进。':'新增一条日志，到访企业数不变。')
  const el=at(l.id);if(el)fly(el,$('.pj-file ol'))
 }
 // The same slip arrives a second time, lands on the one already filed, and nothing is added.
 function again(){
  if(!last[active])return
  rows[active]=mergeRecord(rows[active],last[active])||rows[active];show('相同编号已记录，无需重复添加。')
  const el=at(last[active].logs[0].id);if(!el||calm())return
  const twin=el.cloneNode(true);twin.className='pj-stub is-twin';twin.removeAttribute('data-stub');el.append(twin)
  fly(twin,$('.pj-file ol'),{duration:700}).finished.then(()=>{move(twin,[{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});return move(el,[{transform:'none'},{transform:'scale(1.12)'},{transform:'none'}],{duration:320}).finished}).catch(()=>{}).finally(()=>twin.remove())
 }
 const hold=()=>timers.splice(0).forEach(clearTimeout)
 add.onclick=()=>{hold();visit()}
 repeat.onclick=()=>{hold();again()}
 $('[data-visit-clean]').onclick=()=>{hold();reset()}
 tabs.onclick=e=>{const b=e.target.closest('[data-org]');if(!b)return;hold();active=+b.dataset.org;show();$(`[data-org="${active}"]`,tabs).focus({preventScroll:true})}
 $('[data-visit-sheet]').onclick=()=>saveText('国文信息科技-走访去重样本.json',JSON.stringify({demo:true,records:rows},null,2),'application/json')
 reset()
 // Shown once: a first visit, a second one, and the same record imported twice.
 const unwatch=whenSeen(root,still=>{if(!still)timers.push(setTimeout(visit,900),setTimeout(visit,2500),setTimeout(again,4100))},innerWidth<1001?.4:.7)
 return ()=>{hold();unwatch()}
}
const cells=text=>text.split('\n').slice(1).map(r=>r.split(','))
// Each order line as it stands on the three documents, read from the same text the check uses.
function papers(values){
 const [order,stock,bill]=values.map(cells)
 return order.map(([po,line,unit,cur,qty])=>{
  const key=r=>r[1]===po&&r[2]===line,got=stock.filter(key).map(r=>r[4]),inv=bill.find(key)
  return {po,line,cells:[[qty,unit,cur],[got.join(' + '),unit,got.length>1?'分 '+got.length+' 次到货':''],[inv[5],inv[3],inv[4]]]}
 })
}
function auditView(){
 return `<div class="pj-audit" data-product-ui="gfd">
  <div class="pj-steps" role="group" aria-label="处理单据">${['原始单据','补收 1 箱','再换新发票'].map((n,i)=>`<button type="button" data-order-step="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
  <div class="pj-three"><table><caption class="sr-only">采购三单核对</caption><thead><tr><td></td>${[['采购单','订购'],['收货单','实收'],['发票','票面']].map(([t,k])=>`<th scope="col">${t}<small>${k}</small></th>`).join('')}<th scope="col">核对结果<small data-await></small></th></tr></thead><tbody data-order-output></tbody></table><div class="pj-seal"></div></div>
  <p class="pj-say" role="status" data-order-say></p>
 </div>`
}
function bindAudit(){
 let report,before,timers=[]
 const model=lab.threeway,first=papers(model.inputs.map(([,s])=>s)),root=$('.pj-audit')
 function change(i){
  const values=i?changedSample('threeway',i-1):model.inputs.map(([,s])=>s),now=papers(values)
  report=model.run(values)
  const open=report.rows.filter(row=>row[5]!=='相符').length
  $('[data-await]').textContent=open+' 行待核'
  $$('[data-order-step]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.orderStep===i)))
  // A corrected value is written next to the printed one, which stays readable.
  $('[data-order-output]').innerHTML=now.map(({po,line,cells},r)=>{
   const verdict=report.rows[r][5]
   return `<tr class="${verdict==='相符'?'':'is-odd'}"><th scope="row">${po}<small>第 ${line} 行</small></th>${cells.map((cell,c)=>{
    const [qty,unit,note]=cell.map((v,k)=>{const old=first[r].cells[c][k];return v===old?esc(v):`<s>${esc(old)}</s> <ins data-new="${r}${c}">${esc(v)}</ins>`})
    return `<td><b>${qty}</b> ${unit}${note?`<small>${note}</small>`:''}</td>`}).join('')}<td class="pj-verdict">${icon(verdict==='相符'?'check':'alert',20)}${verdict}</td></tr>`}).join('')
  const seal=$('.pj-seal',root)
  seal.innerHTML=open?'':stamp('三单相符','转财务复核')
  if(before!==undefined&&i>before)for(const n of $$('ins',root))if(!was.has(n.dataset.new))move(n,[{opacity:0,transform:'translateY(6px) rotate(-5deg) scale(1.3)'},{opacity:1,transform:'none'}],{duration:360})
  was=new Set($$('ins',root).map(n=>n.dataset.new))
  if(!open&&before!==i&&before!==undefined)seal.firstElementChild.classList.add('is-new')
  before=i
  $('[data-order-say]').textContent=['P100 第二行少收 1 箱。P101 以人民币采购，发票为美元。','已补收第 4 箱。P101 仍需要核准发票币种。','假设供应商已开具正确发票。转财务复核，未执行付款。'][i]
 }
 let was=new Set()
 const hold=()=>timers.splice(0).forEach(clearTimeout)
 $$('[data-order-step]').forEach(b=>b.onclick=()=>{hold();change(+b.dataset.orderStep)})
 $('[data-order-sheet]').onclick=()=>saveText('国文信息科技-三单核对样本.csv',[report.cols,...report.rows].map(a=>a.map(csvValue).join(',')).join('\r\n'),'text/csv')
 change(0)
 const unwatch=whenSeen(root,still=>{if(!still)timers.push(setTimeout(change,1700,1),setTimeout(change,3500,2))},innerWidth<1001?.4:.7)
 return ()=>{hold();unwatch()}
}
export function product(p){
 const id=p.get('name')==='gfd'?'gfd':'field',x=features[id],source=dataOf(id),field=id==='field',other=features[field?'gfd':'field']
 return {title:x.name,html:`<article class="pj">
 <header class="wrap pj-head"><p class="jf-trail"><a href="#cases?type=own">国文自研项目</a><span>内部自研</span></p>
  <h1>${x.name}</h1><p>${x.subtitle}</p></header>
 <section class="fde-sheet jf-sheet pj-stage"><div class="wrap">
  <header><h2>${field?'两次回访，<span>算几家企业？</span>':'分批到货，<span>怎么核对整张发票？</span>'}</h2><p>${x.test}</p></header>
  ${field?ledgerView():auditView()}
  <footer><p>演示数据均为虚构，仅在本页处理</p><button type="button" class="inline" ${field?'data-visit-sheet':'data-order-sheet'}>${icon('save',17)}保存${field?'合并记录':'核对表'}</button><a class="btn dark" href="${x.link}">${x.main}</a></footer>
 </div></section>
 <section class="wrap pj-depth"><header><h2>${field?'企业只计一次，<span>过程完整保留。</span>':'把发现差异<span>和确认付款分开。</span>'}</h2><a class="inline" href="#services?job=${x.service}">了解对应的服务范围</a></header>
 <dl>${[['业务问题',x.problem],['工作原理',x.logic],['谁会用到',x.impact],['可交付内容',x.deliver],['如何验证',source.check],['使用边界',source.limits]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
 <section class="cta-band"><div class="wrap pj-next"><a href="#project?name=${field?'gfd':'field'}"><small>另一个自研项目</small><b>${other.name}</b><span>${other.subtitle}</span></a><a class="btn accent" href="#diagnosis?job=${x.service}">讨论类似需求</a></div></section>
 </article>`,bind:field?bindLedger:bindAudit}
}
