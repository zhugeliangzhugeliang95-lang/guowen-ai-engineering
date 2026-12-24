import {personnel,bindPeople,tick} from './capabilities.js'
import {$,$$,icon,esc,saveText,rememberPage} from './common.js'
import {departments,services,serviceBy,familyOf} from '../data/services.js'
import {cta} from './home.js'
import {calm,origin,tear} from './ply/parts.js'

function serviceSheet(s){
 return [
 '国文信息科技　/　试点讨论提纲',s.name,s.question,'',s.scope,'',
 '准备材料　'+s.sample,'拟交付　'+s.output,'复核方法　'+s.check,'停止条件　'+s.stop,'',
 '首轮只走一个岗位的一项任务。请准备脱敏样本及人工判断，把一部分正常和异常样本留到验收。',
 '请先确定业务负责人、复核人和禁止自动执行的动作。接口、部署、模型用量与维护按实际范围分别确认。',
 '东莞市国文信息科技有限公司　·　供范围讨论，非正式报价或实施承诺'
 ].join('\n')
}
const order=departments.flatMap(d=>d[4]),narrow=()=>matchMedia('(max-width:900px)').matches
// Where a question may turn to the next line.
const phrases=/([，？]|标签缺字|同一款产品的|详情页|怎么让客户|半分钟内)(?=.)/g
function jobSlip(id){
 const s=serviceBy(id),[,dept,why]=familyOf(id)
 return `<article class="slip of-job-slip" data-job="${id}" aria-labelledby="job-name"><header><h2 id="job-name">${s.name}</h2><span class="slip-no">No.${String(order.indexOf(id)+1).padStart(2,'0')}</span></header>
 <p class="of-ask-it">${s.question.replace(phrases,'$1<wbr>')}</p><p>${s.scope}</p>
 <dl class="of-form">${[['您准备',s.sample],['我们交付',s.output],['怎么验收',s.check],['先说好',s.stop]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <div class="link-group">${s.href?`<a class="btn accent" href="${s.href.startsWith('#delivery?')?s.href+'&job='+s.id:s.href}">${s.action}</a>`:''}<a class="btn ${s.href?'ghost':'accent'}" href="#diagnosis?job=${id}">讨论这项需求</a><button type="button" class="inline" data-save-job="${id}">保存提纲</button></div>
 ${s.href?'':'<small>需先评估样本可行性</small>'}<small>${dept}：${why}</small></article>`
}
const found=n=>n===order.length?'共 '+n+' 项，分在 '+departments.length+' 个部门':n?'找到 '+n+' 项':'没有对上的服务'
function index(job){
 return `<section class="wrap of-find"><header><h1>从手上最费事的<br>那一步开始</h1>
 <form role="search"><label for="job-q">找一项服务</label><input type="search" id="job-q" name="q" maxlength="40" autocomplete="off" placeholder="报价、对账、图纸、合同"><p role="status" data-found>${found(order.length)}</p></form></header>
 <div class="of-shelf" id="service-catalog">
 <nav class="of-index" aria-label="按工作找服务">${departments.map(([,name,,,ids])=>`<section><h2>${name}</h2><ul>${ids.map(id=>`<li data-row="${id}"><a href="#services?job=${id}"${id===job?' aria-current="true"':''}>${serviceBy(id).name}</a></li>`).join('')}</ul></section>`).join('')}
 <p class="of-none" hidden>换一个说法再试，或者直接<a class="inline" href="#diagnosis">说说您的情况</a>。<br><button type="button" class="inline" data-clear-q>看全部 26 项</button></p></nav>
 <div class="of-card" data-card>${jobSlip(job)}</div>
 </div>
 <p class="service-lead of-unsure"><b>方向还没定？把月单量和复核时间填进测算表，先看这个环节值不值得改。</b><a class="inline" href="#delivery?part=budget">试算投入</a><small>演示用虚构数据。实际范围、费用和工期在查看样本后商定。</small></p></section>
 <section class="fde-sheet of-more"><div class="wrap"><h2>先看做过的，<br>再看可以设计的</h2><nav aria-label="作品与研究">
 ${[['#cases?type=own','国文自研','两项内部项目，可改样本并导出结果'],['#cases','行业应用','40 件交互作品和 40 套配套程序，可修改样本和导出结果'],['#cases?type=transfer','第三方标杆','9 项公开实践，查出处并验证迁移思路']].map(([h,b,t])=>`<a href="${h}"><b>${b}</b><span>${t}</span></a>`).join('')}</nav></div></section>${cta()}`
}
// One slip serves the whole list. On wide screens it lies beside the list, on a phone it opens under the row.
function bindIndex(given){
 const root=$('.of-find'),card=$('[data-card]',root),shelf=$('.of-shelf',root),input=$('#job-q',root),rows=$$('[data-row]',root),phone=matchMedia('(max-width:900px)')
 let now=$('[data-job]',card).dataset.job,open=given,timer
 const row=id=>$('[data-row="'+id+'"]',root)
 function place(){
  if(phone.matches)row(now).append(card);else shelf.append(card)
  card.hidden=phone.matches&&!open
  mark()
 }
 function mark(){for(const r of rows){const a=$('a',r);r.dataset.row===now&&!card.hidden?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')}}
 function pick(id){
  const back=order.indexOf(id)<order.indexOf(now),change=()=>{$('.slip',card).outerHTML=jobSlip(id)}
  if(phone.matches){
   if(id===now&&open){open=false;return place()}
   open=true;now=id;change();place()
   const top=row(id).getBoundingClientRect().top
   if(top<$('.head').offsetHeight||top>innerHeight*.6)row(id).scrollIntoView({block:'start'})
  }else{
   if(id===now)return
   now=id;open=true
   // The sheet itself is refilled, so the torn copy leaves from the right place.
   const sheet=$('.slip',card);tear(sheet,()=>{const next=document.createElement('div');next.innerHTML=jobSlip(id);sheet.innerHTML=next.firstChild.innerHTML;sheet.dataset.job=id},{back})
   mark()
   if(shelf.getBoundingClientRect().top<$('.head').offsetHeight-60)shelf.scrollIntoView({block:'start'})
  }
  document.title=serviceBy(id).name+' · 国文信息科技'
  rememberPage('#services?job='+id)
 }
 root.addEventListener('click',e=>{
  const a=e.target.closest('[data-row]>a'),save=e.target.closest('[data-save-job]')
  if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();pick(a.parentElement.dataset.row)}
  if(save){const s=serviceBy(save.dataset.saveJob);saveText('国文信息科技-'+s.name+'-讨论提纲.txt',serviceSheet(s))}
  if(e.target.closest('[data-clear-q]')){input.value='';filter();input.focus()}
 })
 const text=Object.fromEntries(services.map(s=>[s.id,[s.name,s.question,s.scope,s.sample,s.output,familyOf(s.id)[1]].join(' ').toLowerCase()]))
 function filter(){
  const words=input.value.trim().toLowerCase().split(/\s+/)
  let n=0,first
  for(const r of rows){const ok=words.every(w=>text[r.dataset.row].includes(w));r.hidden=!ok;n+=ok;if(ok)first??=r}
  for(const g of $$('.of-index section',root))g.hidden=!$('li:not([hidden])',g)
  $('[data-found]',root).textContent=found(n);$('.of-none',root).hidden=n>0
  // Beside the list the best match opens by itself once the typing pauses.
  clearTimeout(timer)
  if(n&&row(now).hidden&&!phone.matches)timer=setTimeout(()=>{if(root.isConnected)pick(first.dataset.row)},420)
 }
 input.oninput=e=>{if(!e.isComposing)filter()};input.addEventListener('compositionend',filter)
 // Enter opens the first match.
 $('form',root).onsubmit=e=>{e.preventDefault();filter();const first=rows.find(r=>!r.hidden);if(first&&input.value.trim()){if(first.dataset.row!==now||!open)pick(first.dataset.row)}}
 phone.addEventListener('change',place);place()
 return ()=>{clearTimeout(timer);phone.removeEventListener('change',place)}
}
const responsibilities=[
 ['业务负责人','告诉我们哪一步最慢，哪些错误一次都不能漏。批准规则、安排试用，最后决定继续或停止。'],
 ['国文工程师','观察原操作，写清输入和权限，交付可试的原型、错误记录和回退办法，陪岗位负责人改一次规则。'],
 ['岗位经办人','先按原方法处理，再用同一组留样试工具。分开记录操作、等待与人工复核，指出工具弄错了什么。'],
 ['信息化负责人','确认资料能去哪、谁有读写权。检查接口和账号，在接入前演练停用、撤权与数据交还。']
]
// The first tool we built: two of us had called on the same company. Told with a made-up company.
const visit=(n,day,note)=>`<div class="of-visit is-${n}"><p><b>${n===1?'第一次':'第二次'}</b><span class="of-hand">${day}</span></p><p><span>谈到</span><span class="of-hand">${note}</span></p>${tick}</div>`
const visits=()=>`<div class="of-visits" data-visits data-at="3"><div class="of-file" aria-hidden="true"><div class="of-form"><p><span>企业名称</span><span class="of-hand">示例五金厂</span></p><p><span>公司</span><b><i>1</i> 家</b></p><p><span>拜访</span><b><span class="of-count"><i>1</i><i>2</i></span> 次</b></p></div>${visit(1,'3月12日','单号差2份')}${visit(2,'7月18日','单号已对上')}</div>
 <ol>${['一位同事来过，留下第一张单。','另一位同事又来。两次都留着，公司只算一家。','接手的人，看得见上次谈过什么。'].map(t=>`<li>${t}</li>`).join('')}</ol><p><button type="button" class="of-pause" data-visits-play></button><small>示例数据，不是真实客户</small></p></div>`
function bindVisits(){
 const root=$('[data-visits]'),button=$('[data-visits-play]',root)
 let timer,running=false,started=false
 const at=()=>+root.dataset.at,face=()=>{button.innerHTML=icon(running?'pause':'reset',15)+(running?'暂停':at()<3?'接着看':'再看一遍')}
 const next=()=>{timer=setTimeout(()=>{if(document.hidden)return next();root.dataset.at=at()+1;if(at()<3)next();else{running=false;face()}},at()?2300:500)}
 const run=()=>{running=true;if(at()===3)root.dataset.at=0;face();next()}
 button.onclick=()=>{if(running){clearTimeout(timer);running=false;face()}else run()}
 const eye=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!started&&!calm()){started=true;run()}},{threshold:.5})
 face();eye.observe(root)
 return ()=>{clearTimeout(timer);eye.disconnect()}
}
function about(){
 return `<article class="of-house">
  <header class="wrap of-us"><div><h1>在东莞，做企业用的<br>网站、工具和 AI 系统</h1>
   <p>东莞市国文信息科技有限公司，服务制造、外贸和企业服务团队。您可以带一张图、一份清单或一个做起来费劲的流程来，我们一起做出可试的第一版。</p>
   <p class="of-trail"><a class="inline intro-jump" href="#about?part=people">看岗位作品</a><a class="inline intro-jump" href="#about?part=intro">下载公司介绍</a></p>
   <h2>最先解决的，<br>是自己每天碰到的问题</h2>
   <p>国文起步于多所高校学生的合作，有做技术、设计、商业研究和语言的同事。跑企业时，两位同事先后拜访了同一家公司。两次记录怎么都保留，统计时又只算一家？我们把这些问题做进了走访工作台。</p>
   <p class="of-trail"><a class="inline" href="#project?name=field">看走访系统如何处理回访</a></p></div>
   ${visits()}
  </header>
  <section class="of-floor"><figure><img src="./assets/scenes/factory.webp" alt="工业生产线全景" width="1836" height="856"><figcaption>行业实拍，生产线全景。<a class="inline" href="#cases?view=refs">摄影来源</a></figcaption></figure>
   <div class="wrap"><div class="slip"><div><h2>把技术带到<br>有问题的那张单旁</h2><p>我们把这种做法称为现场工程（FDE）。</p></div>
   <ol><li><b>看一次</b><span>工程师跟着岗位，看实际怎么操作。</span></li><li><b>做一版</b><span>动手做出能试的东西。</span></li><li><b>交出去</b><span>再看另一位同事能否独立接手。</span></li></ol></div></div></section>
  ${personnel()}
  <section class="fde-sheet of-signers"><div class="wrap"><header><h2>谁来做，<wbr>谁来签收？</h2><p>小团队的同事可兼任多项职责。开始前先把每一项写到人。</p><a class="inline" href="#delivery?part=data">看权限与交还安排</a></header>
   <dl>${responsibilities.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
  <section class="wrap of-own"><header>${origin('自研项目')}<h2>试用国文<br>自己做的工具</h2><p>把需求交给工程师，回查走访记录，或核对采购、到货和发票。下列操作使用模拟数据。</p></header>
   <nav aria-label="国文自研工具"><a href="#project?name=intake"><b>初诊单交接</b><span>更换预约资料，再改实施范围，逐份核对原件</span></a>
    <a href="#project?name=gfd"><b>国文 GFD 工具箱</b><span>核对采购、到货和发票，导出差异表</span></a>
    <a href="#project?name=field"><b>企业走访工作台</b><span>拜访同一家两次，检查跟进记录会不会丢</span></a></nav>
    <p><a class="inline" href="#cases?type=own">查看项目来源与演示范围</a></p></section>
  <section class="fde-sheet of-intro" id="intro"><div class="wrap">
   <div class="of-cover"><img src="./assets/brand/guowen-light.svg" alt="国文信息科技 GUOWEN TECH"><img src="./assets/brand/symbol.svg" alt=""><p>重新构建<br>企业的工作方式</p></div>
   <div><h2>把公司介绍<br>转给同事</h2>
    <div class="of-take"><a href="./company.pdf" download="国文信息科技-企业介绍.pdf"><b>下载介绍 PDF</b><span>九页，讲清作品、分工、预算与验收</span>${icon('save',22)}</a>
     <a href="./company.html" download="国文信息科技-企业介绍.html"><b>下载独立网页</b><span>收录 40 件互动作品、40 个配套程序和估价器，用浏览器打开就能离线试用</span>${icon('save',22)}</a></div>
    <p class="of-trail"><a class="inline" href="./company.html" target="_blank" rel="noopener noreferrer">预览独立网页</a><a class="inline" href="#delivery?part=booking">复制咨询提纲</a></p>
   </div></div></section>
 </article>${cta()}`
}
export function company(route,p){
 if(route==='about')return {title:'认识国文',html:about(),bind(){bindPeople();return bindVisits()},scrollTarget:p.get('part')==='intro'?'#intro':p.get('part')==='people'?'#people':''}
 const job=serviceBy(p.get('job'))
 return {title:job?job.name:'服务能力',html:index(job?.id||'knowledge'),bind:()=>bindIndex(!!job),scrollTarget:job?(narrow()?'[data-row="'+job.id+'"]':'#service-catalog'):''}
}
