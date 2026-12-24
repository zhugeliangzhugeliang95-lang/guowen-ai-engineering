// One story page for our own samples: the problem, the work done on made-up slips, the assumption, then a try.
import {photos} from '../data/photography.js'
import {$,$$,esc,ext,icon,opt} from './common.js'
import {studies} from '../data/studies.js'
import {industries} from '../data/cases.js'
import {cta} from './home.js'
import {lab} from './gfd-tools.js'
import {origin,stamp,calm} from './ply/parts.js'
import {figure,scaleBars,watchBars} from './figure.js'
import {phrase,parts} from './shelf.js'
import {printSlip,whenSeen} from './printer.js'
const names={sample:'轻量样板',demo:'概念演示'}
const heads={
 quotation:['来一封询盘，','出一份报价草稿'],
 'delivery-note':['三张单据放在一起，','差异逐行标出'],
 settlement:['两张账单对一遍，','差额逐笔列出']
}
// Where each printed line comes from: input, line in it, the words to underline.
const traces={
 inquiry:[[[0,0,'120 rolls'],[0,0,'PPF-75']],[[1,1,'86'],[1,1,'USD']],[],[[0,0,'Hamburg']],[[0,0,'lead time']]],
 threeway:[[[1,1,'7'],[1,2,'3']],[[0,2,'4'],[1,3,'3']],[[0,3,'CNY'],[2,3,'USD']]],
 recon:[[[1,1,'700'],[1,2,'500']],[[0,2,'800'],[1,3,'760']],[[0,3,'100']],[[1,4,'120']]]
}
const toolOf=c=>new URLSearchParams(c.demo.split('?')[1]).get('tool')
const table=(rows,cell,cls='')=>`<table class="${cls}"><thead><tr>${rows[0].map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((r,i)=>`<tr>${r.map((v,j)=>`<td data-title="${esc(rows[0][j])}">${cell(v,i+1,j)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
function feed([name,value],n,tool){
 const marks=traces[tool].flatMap((list,row)=>list.filter(m=>m[0]===n).map(m=>[row,m[1],m[2]]))
 const lines=value.split('\n')
 if(lines.length===1){
  let text=esc(value)
  for(const [row,,words] of marks)text=text.replace(words,`<mark data-row="${row}">${words}</mark>`)
  return `<figure class="feed is-letter"><figcaption>${esc(name)}</figcaption><p lang="en">${text}</p></figure>`
 }
 return `<figure class="feed"><figcaption>${esc(name)}</figcaption><div class="feed-scroll">${table(lines.map(l=>l.split(',')),(v,i)=>{const m=marks.find(m=>m[1]===i&&m[2]===v);return m?`<mark data-row="${m[0]}">${esc(v)}</mark>`:esc(v)})}</div></figure>`
}
function stage(c){
 const tool=toolOf(c),model=lab[tool],r=model.run(model.inputs.map(i=>i[1])),h=heads[c.id]
 const odd=v=>/不|差异|仅|待/.test(v)
 return `<section class="fde-sheet run-stage" data-run="${tool}"><div class="wrap">
  <div class="run-head"><h2>${h[0]}<span>${h[1]}</span></h2><p>模拟数据，规则与工具页相同。<button type="button" class="inline" data-again>再跑一遍</button></p></div>
  <div class="run-table"><div class="run-in">${model.inputs.map((x,i)=>feed(x,i,tool)).join('')}</div>
  <div class="slip run-out"><div class="run-paper"><h3>${parts(r.summary)}</h3>${r.cols.length>2?`<div class="feed-scroll">${table([r.cols,...r.rows],(v,i,j)=>j===r.cols.length-1?`<b class="${odd(v)?'is-odd':''}">${esc(v)}</b>`:esc(v),'is-wide')}</div>`:`<dl>${r.rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`}</div></div></div>
 </div></section>`
}
const ticket=()=>`<section class="fde-sheet hand-stage"><div class="wrap">
  <div class="run-head"><h2>把这张工单<span>交到对的人手里</span></h2><p>虚构工单，用于检验流程设计。</p></div>
  <div class="hand-desk" data-at="0"><p class="hand-place">调度台</p><p class="hand-place" data-owner>印前设计</p>
   <div class="slip hand-ticket"><p class="slip-no">A-042</p><h3>一份待确认的彩样</h3><p>今日 16 时前确认。接收人可以签收，或说明退回原因后重新分派。</p><ol id="history" aria-label="流转记录"></ol><div class="hand-stamp"></div></div></div>
  <form id="handoff" class="hand-form"><label>接收岗位<select name="owner">${['印前设计','跟单专员','生产主管'].map(v=>opt(v,v)).join('')}</select></label>
  <label>复核意见<input name="note" maxlength="100" placeholder="退回时填写原因，例如缺少刀模线"></label>
  <div class="hand-acts"><button class="btn accent" data-task="派发">派发</button><button class="btn" data-task="签收">签收</button><button class="btn ghost" data-task="退回">退回</button><button class="hand-reset" type="reset">${icon('reset',16)}重置</button></div>
  <p id="task-result" role="status"></p></form>
 </div></section>`
export function trialStory(c){
 const others=studies.filter(x=>x.type===c.type),next=others[(others.indexOf(c)+1)%others.length],photo=photos[c.image],demo=c.type==='demo'
 return `<article class="lb-page trial-page">
 <div class="wrap lb-trail"><a class="inline" href="#cases?type=${c.type}">全部${names[c.type]}</a><span>${c.industries.map(x=>industries[x]).join('、')}</span></div>
 <header class="wrap trial-top"><div>${origin(c.status.replace(' · ','，'))}<h1>${phrase(c.title)}</h1><p class="trial-lead">${c.summary}</p></div>
 <dl><div><dt>先解决什么问题</dt><dd>${c.pain}</dd></div><div><dt>适合谁</dt><dd>${c.audience}</dd></div></dl></header>
 ${demo?ticket():stage(c)}
 <section class="wrap trial-sum"><div class="trial-fig">${figure(c)}${scaleBars(c)}</div><div><h2>${demo?'四个环节都要留痕':'省下的时间，先当假设看'}</h2><p>${c.basis}</p><p class="hub-whose"><b>${c.evidence}</b><span>${demo?'虚构工单，用于检验流程设计。':'仅作计算示例。用企业实测数据替换假设后再评估。'}</span></p></div></section>
 <section class="wrap trial-how"><h2>怎么做，怎么试</h2><dl><div><dt>工程实现</dt><dd>${c.solution}<ul>${c.stack.map(t=>`<li>${t}</li>`).join('')}</ul></dd></div><div><dt>小团队怎么试</dt><dd>${c.migration}</dd></div><div><dt>什么情况要人工接管</dt><dd>${c.guard}</dd></div></dl></section>
 <section class="wrap trial-end"><div><h2>${demo?'接着看走访记录怎么流转':'换成您的数再跑一遍'}</h2><p>演示采用虚构样本，试算和修改只在本地进行。</p><a class="btn accent" href="${c.demo}">${icon('play',16)}${c.action}</a>
 <p class="trial-next">${next!==c?`<a href="#cases?focus=${next.id}" class="inline">下一篇，${next.title}</a>`:'<a href="#cases" class="inline">浏览行业案例</a>'}</p></div>
 <figure><img loading="lazy" src="./assets/${photo.file}" alt="${esc(photo.caption)}" width="1440" height="960"><figcaption>${esc(photo.caption)}，行业参考图。${ext(photo.source,photo.author)} ${ext(photo.license_url.replace('http:','https:'),photo.license)}</figcaption></figure></section></article>${cta()}`
}
// Each printed line underlines the words it was taken from.
function bindRun(root){
 const paper=$('.run-paper',root),marks=$$('mark',root),rows=$$('tbody tr,dl>div',paper).length,heads=$$('h3,thead tr',paper).length
 let stop=()=>{}
 const light=n=>marks.forEach(m=>{if(+m.dataset.row<=n)m.classList.add('is-on')})
 const run=()=>{stop();marks.forEach(m=>m.classList.remove('is-on'));stop=printSlip(paper,{step:460,line:i=>light(i-heads),done:()=>light(rows)})}
 $('[data-again]',root).onclick=run
 const unwatch=whenSeen($('.run-table',root),still=>still?light(rows):run(),.3)
 return ()=>{unwatch();stop()}
}
function bindTicket(root){
 const f=$('#handoff'),out=$('#task-result'),history=$('#history'),desk=$('.hand-desk',root),slip=$('.hand-ticket',root),mark=$('.hand-stamp',root)
 let status='待分派'
 const sync=()=>{
  const ready=['待分派','已退回'].includes(status)
  f.elements.owner.disabled=!ready
  $('[data-task="派发"]').disabled=!ready
  for(const b of ['签收','退回'])$('[data-task="'+b+'"]').disabled=status!=='待签收'
  out.textContent='工单状态，'+status
 }
 // The slip is carried across to the desk that now has to answer for it.
 const carry=to=>{
  const a=slip.getBoundingClientRect();desk.dataset.at=to;const b=slip.getBoundingClientRect()
  if(!calm())slip.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px)`},{transform:`translate(${(a.x-b.x)/2}px,${(a.y-b.y)/2-22}px) rotate(${to?1.6:-1.6}deg)`},{transform:'none'}],{duration:640,easing:'cubic-bezier(.45,.05,.25,1)'})
 }
 const press=word=>{mark.innerHTML=word?stamp(word):'';mark.firstElementChild?.classList.add('is-new')}
 f.elements.owner.onchange=()=>{$('[data-owner]',root).textContent=f.elements.owner.value}
 f.onsubmit=e=>{
  e.preventDefault()
  const a=e.submitter?.dataset.task,v=f.elements.note.value.trim()
  if(a==='退回'&&!v){out.textContent='退回前请说明原因。';f.elements.note.focus();return}
  if(!a||e.submitter.disabled)return
  status=({派发:'待签收',签收:'已签收',退回:'已退回'})[a]
  const el=document.createElement('li')
  el.textContent=(a==='派发'?'派发给'+f.elements.owner.value:f.elements.owner.value+a)+(v?'，'+v:'')
  history.append(el);f.elements.note.value=''
  press(a==='派发'?'':status)
  if(a!=='签收')carry(a==='派发'?1:0)
  sync()
 }
 f.onreset=()=>{status='待分派';history.replaceChildren();press('');if(desk.dataset.at==='1')carry(0);setTimeout(()=>{$('[data-owner]',root).textContent=f.elements.owner.value});sync()}
 sync()
}
export function bindTrial(c){
 const stop=c.type==='demo'?bindTicket($('.hand-stage')):bindRun($('.run-stage')),unwatch=watchBars($('.trial-sum'))
 return ()=>{stop?.();unwatch()}
}
