import {$,$$,esc,icon,opt,saveText,csvValue} from './common.js'
import {presets,bindPresets} from './experiments.js'
import {lab} from './gfd-tools.js'
import {mergeRecord,seen} from './visit-core.js'
import {cta} from './home.js'
import {tear,calm} from './ply/parts.js'
import {printSlip} from './printer.js'
import {parts} from './shelf.js'
const workflowNames={inquiry:'外贸询盘报价',change:'装修增减项',short:'工单缺料',recon:'双表金额核对',docs:'外贸三单核对',buy:'整包采购比价',card:'林业小班制卡',due:'到期提醒',booking:'排班冲突',sizes:'鞋厂款色码拆行',threeway:'采购三单匹配'}
const useCases={inquiry:[4,'英文询盘转制袋工单'],short:[22,'物料差异'],docs:[26,'货运清单核销'],recon:[31,'到门费用核算'],sizes:[2,'清单拆分与查重'],threeway:[18,'PCBA 增项复核'],due:[12,'海运报价有效期'],buy:[30,'附加费比较'],change:[11,'图纸版本变更'],booking:[34,'通道占用冲突'],card:[7,'环境报告联校']}
const fallback='inquiry'
// The desk a job lands on. Twelve tools are easier to scan as four desks of three.
const desks=[['报价与采购','inquiry change buy'],['单据与对账','docs threeway recon'],['生产与现场','short sizes card'],['日程与走访','due booking field']]
const label=name=>esc(name.replace(/ · (.+)$/,'（$1）'))
export const toolNames=workflowNames
export {csvValue}
const toCsv=r=>[r.cols,...r.rows].map(row=>row.map(csvValue).join(',')).join('\r\n')
const sampleRun=k=>lab[k].run(lab[k].inputs.map(i=>i[1]))
function resultTable(r){
 return `<div class="tl-scroll" tabindex="0" role="region" aria-label="试算结果，可横向滚动"><table role="table" class="${r.cols.length<=2?'is-pair':'is-wide'}"><thead role="rowgroup"><tr role="row">${r.cols.map(c=>'<th role="columnheader" scope="col">'+esc(c)+'</th>').join('')}</tr></thead><tbody role="rowgroup">${r.rows.map(row=>'<tr role="row">'+row.map((s,j)=>'<td role="cell" data-title="'+esc(r.cols[j])+'">'+esc(s)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
function tools(id){
 const model=lab[id],keys=Object.keys(lab)
 return `<div class="lb-page tl">
 <div class="wrap set-bar"><a class="inline" href="#demo">全部业务工具</a><label class="set-switch"><span>换一个工具</span><select id="switch-tool" aria-label="选择工具">${keys.map(k=>opt(k,workflowNames[k],id)).join('')}</select></label></div>
 <header class="wrap tl-head"><h1>${model.name}</h1><p>${esc(model.desc)}</p></header>
 <section class="fde-sheet tl-bench"><div class="wrap">
  <div class="tl-in"><h2>放进去</h2>${presets(id)}<form class="tool-form">
  ${model.inputs.map(([name,t],i)=>`<label>${label(name)}${String(t).includes('\n')||String(t).length>40?`<textarea name="i${i}" rows="${Math.max(3,Math.min(9,String(t).split('\n').length+1))}" spellcheck="false" maxlength="12000" required>${esc(t)}</textarea>`:`<input name="i${i}" value="${esc(t)}" maxlength="120" required>`}</label>`).join('')}
  <div class="tl-acts"><button class="btn accent" type="submit">运行试算</button><button class="lb-reset" type="reset">${icon('reset',16)}重置样本</button></div>
  </form><p class="tl-note">仅使用脱敏或虚构数据。表格首行为字段名，列之间用英文逗号分隔。</p></div>
  <div class="tl-out"><h2>打出来</h2><div class="tl-feed"><div class="slip tool-response" aria-live="polite"></div></div><p class="tl-note">结果保留人工复核。使用浏览器内的计算规则，未连接客户系统。</p>
  <a class="inline tl-case" href="#cases?case=gw-${String(useCases[id][0]).padStart(2,'0')}">相关案例，${useCases[id][1]}</a></div>
 </div></section>
 <section class="wrap tl-more"><div><h2>工具箱里的其他工具</h2><p>国文 GFD 工具箱提供 11 个计算模块。试着换个样本，或自行改数核对。</p></div><nav aria-label="选择业务工具"><ul>${keys.map(k=>`<li><a href="#demo?tool=${k}"${k===id?' aria-current="page"':''}>${workflowNames[k]}</a></li>`).join('')}<li><a href="#demo?tool=field">走访工作台</a></li></ul><p><a class="inline" href="#cases?type=own">自研项目与验证</a><a class="inline" href="#cases">企业原型</a><a class="inline" href="#films">短片库</a></p></nav></section></div>${cta()}`
}
function bindTools(id){
 const form=$('.tool-form'),out=$('.tool-response'),model=lab[id]
 let stop=()=>{},stale=false
 $('#switch-tool').onchange=e=>location.hash='demo?tool='+e.target.value
 // The result leaves the printer line by line, on a fresh sheet.
 const put=html=>{stop();out.innerHTML='<div class="tl-paper">'+html+'</div>';stop=printSlip(out.firstElementChild,{step:110,total:1100})}
 function run(){
  stale=false;out.classList.remove('is-stale')
  try{
   const args=Array.from(new FormData(form).values(),v=>v.trim())
   if(args.some(s=>!s))throw Error('不能缺少输入内容。')
   if(args.some(s=>s.split(/\r?\n/).length>150))throw Error('演示支持每份材料最多 150 行，请先截取样本。')
   const r=model.run(args)
   if(/NaN|Infinity/.test(r.summary)||r.rows.some(row=>row.some(n=>typeof n==='number'&&!Number.isFinite(n))))throw Error('数据超出范围，请核对原始资料。')
   put(`<h3>${parts(r.summary)}</h3>${r.rows.length?resultTable(r):'<p>未发现冲突，无待处理记录。</p>'}<button type="button" class="tl-csv" data-csv>${icon('save',16)}导出结果</button>`)
   $('[data-csv]',out).onclick=()=>saveText(model.name+'-演示结果.csv',toCsv(r),'text/csv')
  }catch(err){stop();out.innerHTML=`<div class="tl-paper"><h3>这份资料还算不了</h3><p class="form-error" role="alert">${esc(err.message)}</p></div>`}
 }
 bindPresets(id,form,run)
 // Once a figure is changed the printed slip no longer answers it, so it comes off.
 form.oninput=()=>{
  if(stale)return
  stale=true;stop()
  tear(out,()=>{out.classList.add('is-stale');out.innerHTML='<p class="stale">资料已修改，请重新运行试算。</p>'})
 }
 form.onsubmit=e=>{e.preventDefault();run();out.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})}
 form.onreset=()=>requestAnimationFrame(run)
 run()
 return ()=>stop()
}
const sampleData=()=>[
 {id:'demo-01',name:'样例工厂 A',status:'待跟进',priority:'S',logs:[{id:'v1',visited:true,note:'已取得一份脱敏模板，待复核字段。',at:1}],updatedAt:1},
 {id:'demo-02',name:'样例货代 B',status:'待拜访',priority:'A',logs:[],updatedAt:0},
 {id:'demo-03',name:'样例门店 C',status:'已拜访',priority:'B',logs:[{id:'v3',visited:true,note:'讨论排班与跨店服务。',at:2}],updatedAt:2}
]
function field(){
 return `<div class="lb-page tl vs">
 <div class="wrap set-bar"><a class="inline" href="#demo">全部业务工具</a><a class="inline" href="#project?name=field">这个项目的来历</a></div>
 <header class="wrap tl-head"><h1>企业走访工作台</h1><p>自研走访 CRM 的记录合并与到访去重演示。三家机构均为虚构，记录只留在当前页面。</p></header>
 <div class="wrap"><h2 class="sr-only">走访名录</h2><div class="lb-tabs vs-tabs" id="records" role="group" aria-label="走访名录"></div></div>
 <section class="fde-sheet"><div class="wrap vs-bench">
  <div class="vs-file"><div class="vs-name"><h2 id="client-name"></h2><p id="visit-state"></p></div><div id="visit-log"></div></div>
  <div class="vs-form"><dl class="visit-count" role="status"></dl>
   <form id="visit-form"><h3>补一条走访记录</h3><label>当前状态<select name="status">${['待拜访','已拜访','待跟进','洽谈中','已成交','暂缓'].map(t=>opt(t,t)).join('')}</select></label>
   <label>走访摘要<textarea name="note" rows="3" required maxlength="180" placeholder="填写模拟记录，勿录入真实联系方式"></textarea></label><label class="vs-check"><input type="checkbox" name="visited">本次有到访记录</label>
   <div class="tl-acts"><button class="btn accent" type="submit">保存演示记录</button><button class="lb-reset" type="button" data-vreset>${icon('reset',16)}恢复样本</button></div></form>
   <div id="visit-note" role="status"></div></div>
 </div></section>
 <p class="wrap vs-foot"><button type="button" class="inline" data-savevisit>${icon('save',17)}下载演示记录</button><a href="#cases?type=own" class="inline">看看其他自研项目</a></p></div>${cta()}`
}
function bindField(){
 let records=sampleData(),active=0,counted=''
 const form=$('#visit-form')
 function render(fresh){
  const r=records[active]
  $('#records').innerHTML=records.map((c,i)=>`<button type="button" data-id="${i}" aria-pressed="${active===i}">${c.name}<span>${c.status}</span></button>`).join('')
  const totals=[['已到访',records.filter(seen).length],['待跟进',records.filter(x=>x.status==='待跟进').length]]
  if(counted!==String(totals)){
   const first=!counted;counted=String(totals)
   $('.visit-count').innerHTML=totals.map(([k,n])=>`<div><dt>${k}</dt><dd>${n}<small>家</small></dd></div>`).join('')
   if(!first&&!calm())$$('.visit-count dd').forEach(n=>n.animate([{opacity:.2,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:320}))
  }
  $('#client-name').textContent=r.name;$('#visit-state').textContent=r.status+'，'+r.logs.length+' 条记录'
  form.reset();form.elements.status.value=r.status
  $('#visit-log').innerHTML=r.logs.length?r.logs.map(l=>`<div><b>${l.visited?'到访':'联络'}</b><p>${esc(l.note)}</p></div>`).join(''):'<p>尚无走访记录</p>'
  // The page of the book goes on: the lines still to be written are ruled and blank.
  $('#visit-log').insertAdjacentHTML('beforeend','<i aria-hidden="true"></i>'.repeat(Math.max(0,6-r.logs.length)))
  // A new line is written on top. The older ones move down, none is replaced.
  if(fresh&&!calm()){
   const [line,...rest]=$$('#visit-log>div'),h=line.offsetHeight
   line.animate([{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],{duration:420,delay:200,fill:'backwards',easing:'cubic-bezier(.2,.8,.3,1)'})
   rest.forEach(n=>n.animate([{transform:`translateY(-${h}px)`},{transform:'none'}],{duration:300,easing:'ease-out'}))
  }
 }
 $('#records').onclick=e=>{const el=e.target.closest('button');if(el){active=+el.dataset.id;render();$('#visit-note').textContent='';$('#records [aria-pressed=true]').focus({preventScroll:true})}}
 form.onsubmit=e=>{
  e.preventDefault()
  const fd=new FormData(form),s=fd.get('status'),yes=fd.has('visited'),text=fd.get('note').trim(),old=records[active],t=Date.now(),note=$('#visit-note')
  if(!text||(s==='已拜访'&&!yes&&!seen(old))){note.className='is-stop';note.textContent=!text?'请填写走访摘要。':'标记为已拜访前，请确认到访记录。';return}
  const known=seen(old),next={...old,updatedAt:t,status:yes&&s==='待拜访'?'已拜访':s,logs:[{id:crypto.randomUUID(),at:t,note:text,visited:yes}]}
  records[active]=mergeRecord(old,next)||old
  render(true);note.className='';note.textContent=yes?known?'多了一条记录，到访企业数不变。':'第一次到访，企业数加一。':'本次记录已合并，在当前页面有效。'
 }
 $('[data-vreset]').onclick=()=>{records=sampleData();active=0;render();$('#visit-note').className='';$('#visit-note').textContent='演示记录已重置。'}
 $('[data-savevisit]').onclick=()=>saveText('走访CRM-虚构样本.json',JSON.stringify({demo:true,records},null,2),'application/json')
 render()
}
// One line per tool: what goes in, and what its own sample really gives back.
const peek=k=>{
 const r=sampleRun(k),left=r.rows.length-5
 return `<h3>${parts(r.summary)}</h3>${resultTable({cols:r.cols,rows:r.rows.slice(0,5)})}${left>0?`<p class="td-left">还有 ${left} 行，打开工具看全部。</p>`:''}`
}
const row=k=>{
 const field=k==='field',m=lab[k],[name,does,put,out]=field?['走访工作台','企业归档、拜访合并与回访记录。','一次拜访或联络','企业只计一次，记录全部保留']:[workflowNames[k],esc(m.desc.split('。')[0])+'。',m.inputs.map(x=>label(x[0])).join('，'),parts(sampleRun(k).summary)]
 return `<a href="#demo?tool=${k}"${field?'':` data-peek="${k}"`}><h3>${name}</h3><p>${does}</p><dl><div><dt>放进去</dt><dd>${put}</dd></div><div><dt>打出来</dt><dd>${out}</dd></div></dl></a>`
}
function directory(){
 return `<div class="lb-page td">
 <header class="wrap lb-head"><div class="lb-title"><h1>业务工具目录</h1><div class="lb-intro"><p>挑选与您有关的工作，打开就能算。所有演示均使用虚构样本，数据在当前浏览器处理。</p><div class="lb-intro-links"><a class="inline" href="#cases?type=own">国文的自研项目</a><a class="inline" href="#films">24 秒演示短片</a></div></div></div></header>
 <section class="fde-sheet"><div class="wrap td-grid"><div class="td-list">
 ${desks.map(([name,keys])=>`<section><h2>${name}</h2>${keys.split(' ').map(row).join('')}</section>`).join('')}</div>
 <aside class="td-print" aria-hidden="true"><p>样本试算结果</p><div class="slip"><div class="tl-paper"></div></div></aside></div></section></div>${cta()}`
}
function bindDirectory(){
 const paper=$('.td-print .tl-paper'),list=$('.td-list')
 let now,stop=()=>{},wait
 const show=k=>{
  if(now===k)return
  now=k;stop()
  $$('[data-peek]',list).forEach(a=>a.classList.toggle('is-on',a.dataset.peek===k))
  paper.innerHTML=peek(k);stop=printSlip(paper,{step:80})
 }
 const near=e=>{const a=e.target.closest('[data-peek]');clearTimeout(wait);if(a)wait=setTimeout(()=>show(a.dataset.peek),e.type==='focusin'?0:110)}
 list.addEventListener('pointerover',near);list.addEventListener('focusin',near)
 show(fallback)
 return ()=>{clearTimeout(wait);stop()}
}
export function toolPage(p){
 const key=p.get('tool')
 if(!key)return {title:'自研工具目录',html:directory(),bind:bindDirectory}
 if(key==='field')return {title:'企业走访工作台',html:field(),bind:bindField}
 const id=Object.hasOwn(lab,key)?key:fallback
 return {title:lab[id].name+' · 产品演示',html:tools(id),bind:()=>bindTools(id)}
}
