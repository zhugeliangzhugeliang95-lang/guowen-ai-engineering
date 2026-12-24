
import {$,$$,esc,opt,icon,saveText,caseUrl} from './common.js'
import {industries} from '../data/cases.js'
import {studies} from '../data/studies.js'
import {scales,pains,sectors,diagnose} from '../data/rules.js'
import {createState,currentRef,contextText,profile,outlineHTML,outlineText,bindOutline} from './lead.js'
import {specialize,refreshLinks} from './topics.js'
import {deliveryContact} from './assessment.js'
import {inspection,assuranceHeader,sampleCount,dayStrip,term,bindTerms,bindInspection} from './acceptance.js'
import {draftPlan,briefText as workText} from './studio/estimate.js'
import {deliveryForWork} from './studio/delivery.js'
import {findCase} from './models.js'
import {budget,bindBudget} from './budget.js'
const selections=new Map()
const fieldNames={industry:'所属行业',scale:'团队规模',pain:'最想解决的环节'}
const options={industry:industries,scale:scales,pain:pains}
const display=v=>v.label||v.name||v
const allow=(k,v)=>Object.hasOwn(options[k],v)?v:''
const row=(title,text)=>`<div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`
function radio(k,state){
 return `<fieldset><legend>${fieldNames[k]}</legend><div class="choices ${k}">${Object.entries(options[k]).map(([s,t])=>`<label><input type="radio" name="${k}" value="${s}"${state[k]===s?' checked':''}><span>${esc(k==='pain'&&currentRef(state)?.pain===s?currentRef(state).title:display(t))}</span></label>`).join('')}</div></fieldset>`
}
export function brief(state){
 const r=diagnose(state)
 if(!r)return null
 const x=currentRef(state),study=studies.find(s=>s.id===r.caseId)
 if(x)return {...r,title:x.title,profile:profile(state),materials:x.materials,guard:x.guard,steps:x.steps,metric:x.metric,context:contextText(x),href:x.href,action:x.action,caseId:x.code,output:x.output,owner:x.owner?x.owner+'参与，'+r.owner:r.owner}
 return {...r,context:({transfer:'第三方拆解',sample:'轻量样板',demo:'概念演示'})[study.type]+'　'+study.title,href:'#cases?focus='+study.id,action:'查看相关案例',caseId:''}
}
export function briefText(r){
 return ['国文信息科技　/　初步诊断简报',r.profile,r.title,...(r.output?['拟交付　'+r.output]:[]),'','建议范围　'+r.scope,'验收负责人　'+r.owner,'','试点材料',...r.materials.map(x=>'• '+x),'人工复核　'+r.guard,'','执行顺序',...r.steps.map((x,i)=>i+1+'. '+x),'','如何验收　'+r.metric,'推广条件　'+r.rollout,r.context,'','建议为验收单独保留未用于配置的正常单与错单。计时应包括人工复核。','根据所选项在本机生成，尚未访谈或核实实际情况。模拟参考不代表实施记录。'].join('\n')
}
function report(r,state){
 if(!r){
  const done=Object.keys(options).filter(k=>state[k]).length
  return `<div class="waiting"><div class="toolbar"><b>${done} / 3</b></div><div class="progress-parts">${Object.keys(options).map(k=>`<i class="${state[k]?'filled':''}"></i>`).join('')}</div>
   <h2>${done===0?'从一件耗时的事开始。':'再选'+(3-done)+'项，生成简报。'}</h2>
   <p>${done?'还需要选择'+Object.keys(options).filter(k=>!state[k]).map(k=>fieldNames[k]).join('、')+'。':'选好三项，我们会列出试点范围、要准备的材料、需要谁复核，以及如何判断有没有用。'}</p>
   <div class="brief-lines">${Object.keys(options).map(k=>`<div><span>${fieldNames[k]}</span><b>${state[k]?esc(k==='pain'&&currentRef(state)?currentRef(state).title:display(options[k][state[k]])):'待选择'}</b></div>`).join('')}</div>
   <p class="mini">无需联系方式，完成即可下载。</p></div>`
 }
 return `<div class="filled-brief">
 <div class="toolbar"><button data-brief class="save-brief">${icon('save',18)}保存简报</button></div>
 <h2>${esc(r.title)}</h2><p class="brief-meta">${esc(r.profile)}</p>
 <div class="brief-rows">
  ${row('第一步的范围',r.scope+'。'+r.owner+'。')}${r.output?row('拟交付',r.output):''}
  <div><h3>试点材料</h3>${r.materials.map(s=>`<p>${esc(s)}</p>`).join('')}</div>
  <div><h3>实施顺序</h3><ol>${r.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>
  ${row('人工复核',r.guard)}${row('怎么验收',r.metric)}${row('下一步',r.rollout)}
 </div>
 <p class="mini">${esc(r.context)}</p>
 <div class="link-group"><button class="btn dark" data-to-book>申请沟通</button><a class="inline" href="${r.href}">${r.action}</a></div>
 </div>`
}
const selectField=(k,state)=>`<label>${fieldNames[k]}<select required name="${k}">${opt('','请选择',state[k])}${Object.entries(options[k]).map(([v,t])=>opt(v,k==='pain'&&currentRef(state)?.pain===v?currentRef(state).title:display(t),state[k])).join('')}</select></label>`
function booking(state,compact=false){
 const r=brief(state),offline=globalThis.location?.protocol==='file:'
 return `<section class="booking-section section" id="booking"${!compact&&!r?' hidden':''}>
 <div class="booking-text"><h2>用 20 分钟看一条流程</h2>
 <p>先说你们现在怎么做、哪一步最容易返工，最后定下试用的范围、复核人和样本。初次沟通无需上传文件。</p><details class="agenda"><summary>第一次聊什么</summary>${meeting.map(([a,b])=>row(a,b)).join('')}</details>
 <p class="booking-summary">${esc(contextText(currentRef(state))||profile(state))}</p>
 <div class="booking-alt">${compact?'<a class="inline" data-diag href="#diagnosis">先生成试点简报</a>':'<button class="inline" data-brief>保存本次简报</button>'}</div>
 ${outlineHTML(state)}</div>
 <div class="request-area">${offline?`<div class="offline-contact"><h3>转发给与你对接的国文同事</h3><p>离线版不会收集联系方式。请复制提纲，补好方便沟通的时间，再在原对话中回复。</p><p class="mini">未联网也可在本机生成试点简报与咨询提纲。</p></div>`:
 `<form class="booking-form" method="post" action="/api/requests">
 <fieldset class="book-fields"><legend>预约沟通</legend>
 ${compact?Object.keys(options).map(k=>selectField(k,state)).join(''):''}
 <label>企业或团队<input name="org" required autocomplete="organization" maxlength="64" placeholder="可填企业简称"></label>
 <label>怎么称呼你<input name="contact" required autocomplete="name" maxlength="24" placeholder="称呼"></label>
 <label>手机号或邮箱<input name="channel" required maxlength="100" autocapitalize="off" spellcheck="false" placeholder="用于本次沟通"></label>
 <label>方便联系的时间<select name="window">${['均可','工作日上午','工作日下午'].map(v=>opt(v,v)).join('')}</select></label>
 <input hidden tabindex="-1" autocomplete="off" name="website">
 <label class="check-row"><input type="checkbox" name="consent" required><span>同意国文信息科技保存以上信息及所选业务方向，用于本次沟通。</span></label>
 <p class="mini">提交后可获得登记回执。会面时间、范围和费用另行确认。请勿填写客户数据或敏感资料。</p>
 <div class="link-group"><button class="btn accent" type="submit">提交沟通申请</button></div></fieldset>
 </form><div class="request-state" role="status" tabindex="-1"></div>`}</div>
 </section>`
}


function bindBooking(state,compact=false){
 const form=$('.booking-form')
 const selected=()=>compact&&form?{...state,...Object.fromEntries(Object.keys(options).map(k=>[k,form.elements[k].value]))}:state
 const sync=bindOutline(selected)
 const refresh=()=>{
   const rec=selected(),x=currentRef(rec)
   if(compact&&form)for(const item of form.elements.pain.options)if(item.value)item.textContent=x?.pain===item.value?x.title:display(pains[item.value])
   sync()
 }
 if(!form)return refresh
 const response=$('.request-state'),fields=$('.book-fields')
 let lastData='',key='',busy=false
 const say=(s,bad=false)=>{response.textContent=s;response.classList.toggle('form-error',bad)}
 form.addEventListener('input',()=>{if(!busy)say('')})
 form.addEventListener('change',e=>{if(compact&&Object.hasOwn(options,e.target.name))refresh()})
 form.onsubmit=async e=>{
  e.preventDefault()
  if(busy||!form.reportValidity())return
  const f=new FormData(form),v=k=>String(f.get(k)||'').trim()
  const r=selected()
  if(!diagnose(r)){say('请先选好行业、规模和想解决的环节。',true);return}
  const payload={org:v('org'),contact:v('contact'),channel:v('channel'),window:v('window'),consent:f.has('consent'),website:v('website'),industry:r.industry,scale:r.scale,pain:r.pain,caseId:currentRef(r)?.code||''}
  if(!payload.org||!payload.contact||/[<>]/.test(payload.org+payload.contact+payload.channel)){say('请填写有效的企业简称和称呼，避免特殊标记。',true);return}
  if(!/^(\+?[\d -]{7,22}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(payload.channel)||(!payload.channel.includes('@')&&payload.channel.replace(/\D/g,'').length<7)){
    say('请填写完整手机号或邮箱。',true);form.elements.channel.focus();return
  }
  if(!globalThis.crypto?.randomUUID){say('当前环境无法登记，请在原站安全连接中重试。',true);return}
  const normalized=JSON.stringify(payload)
  if(normalized!==lastData||!key){lastData=normalized;key=crypto.randomUUID()}
  busy=true;fields.disabled=true
  const assessment=$('#assessment')
  if(assessment)for(const f of $$('fieldset,button',assessment))f.disabled=true
  say('正在登记，请稍候…')
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000)
  try{
    const res=await fetch('/api/requests',{method:'POST',credentials:'same-origin',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,key})})
    const data=await res.json().catch(()=>null)
    if(!res.ok||!/^GW-[0-9A-F]{16}$/.test(data?.receipt)){
     if(res.status===409)key=''
     say(data?.error||'未取得登记回执，请先保存简报，再重试。',true)
    }else{
     const accepted=profile(r),stamp=new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false})
     form.reset();form.hidden=true
     response.classList.remove('form-error')
     response.innerHTML=`<div class="ack"><h3>沟通申请已登记</h3><b>${esc(data.receipt)}</b><p>${esc(accepted)}<br>方便联系　${esc(payload.window)}<br>登记时间　${esc(stamp)}（北京时间）</p><p>请保留回执号。具体时间仍需双方确认。</p><div class="link-group"><button type="button" class="inline" data-receipt>下载回执</button><button type="button" class="inline" data-new>新建另一份申请</button></div></div>`
     $('[data-receipt]',response).onclick=()=>saveText('国文信息科技-沟通回执-'+data.receipt+'.txt',['国文信息科技　/　沟通申请已登记',data.receipt,stamp+'（北京时间）',accepted,'方便联系　'+payload.window,'会面时间与项目范围需另行确认。'].join('\n'))
     $('[data-new]',response).onclick=()=>{key='';lastData='';form.hidden=false;response.replaceChildren();refresh();form.querySelector('select,input').focus()}
     key='';lastData=''
    }
  }catch{say('网络中断，未收到回执。可在本页用相同资料重试，或先保存简报。',true)}
  finally{
   clearTimeout(timer)
   fields.disabled=false;busy=false
   if(assessment)for(const f of $$('fieldset,button',assessment))f.disabled=false
   if(response.isConnected){response.focus({preventScroll:true});response.scrollIntoView({block:'nearest'})}
  }
 }
 return refresh
}
function assessment(state){
 const c=currentRef(state)
 return `<div class="wrap assessment-wrap"><div class="page-head intro-head"><div><h1>试点简报</h1></div><p>选择行业、团队人数和要改进的工作，即可拿到第一轮的材料清单、分工和验收办法。无需填写联系方式。</p></div>
 ${c?`<div class="context-bar"><span>参考${esc(c.kind)}　<a class="inline" href="${c.href}">${esc(c.name)}</a></span><a class="inline" href="#diagnosis">改选其他场景</a></div>`:''}
 <div class="assessment-grid"><form id="assessment">${Object.keys(options).map(k=>radio(k,state)).join('')}<div class="toolbar"><button class="clear" type="reset">${icon('reset',17)}重新选择</button><button class="btn accent thin" type="button" data-view-brief>查看简报</button></div>
 <p class="mini context-note"></p></form>
 <aside id="report" tabindex="-1" class="light-section" aria-label="初步诊断简报">${report(brief(state),state)}</aside><div id="diag-status" class="sr-only" aria-live="polite"></div></div>
 ${booking(state)}</div>`
}
function bindAssessment(state){
 const form=$('#assessment'),target=$('#report'),region=$('#booking')
 const rebind=bindBooking(state)
 const fresh=()=>{
  const r=brief(state),x=currentRef(state)
  const bar=$('.context-bar')
  if(bar)bar.hidden=!x
  for(const el of $$('input[name=pain]',form))el.nextElementSibling.textContent=x?.pain===el.value?x.title:display(pains[el.value])
  target.innerHTML=report(r,state)
  $('[data-view-brief]').disabled=!r
  region.hidden=!r
  $('.context-note').textContent=state.caseId&&!x?'已更改原场景的行业或任务。简报将按当前选择重新生成。':''
  $('#diag-status').textContent=r?'简报已生成。'+r.title:'还需选择 '+Object.keys(options).filter(k=>!state[k]).length+' 项。'
  const params=new URLSearchParams(x?.ref||'')
  for(const k of Object.keys(options))if(allow(k,state[k]))params.set(k,state[k])
  refreshLinks('diagnosis',params,params.toString())
  rebind()
 }
 const scroll=el=>{el.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
 form.onchange=e=>{state[e.target.name]=e.target.value;fresh()}
 form.onreset=e=>{
  e.preventDefault()
  for(const k of Object.keys(options))state[k]=''
  for(const x of $$('input',form))x.checked=false
  fresh()
 }
 form.onsubmit=e=>{e.preventDefault();if(brief(state))scroll(target)}
 $('[data-view-brief]').onclick=()=>scroll(target)
 $('.assessment-wrap').onclick=e=>{
  if(e.target.closest('[data-brief]')){const r=brief(state);if(r)saveText('国文信息科技-诊断简报-'+r.title+'.txt',briefText(r))}
  if(e.target.closest('[data-to-book]')){region.tabIndex=-1;scroll(region)}
 }
 fresh()
}


const days=[
 ['0–24 h','跟一张旧单','业务负责人带着脱敏单据按原方法做一遍。标出重复录入、等待与退件，确认一条优先流程和不允许出错的条件。','现状流程图、基线用时、试点范围'],
 ['24–48 h','做一个能改的原型','在副本里跑通输入、匹配、异常提示和交接。经办人现场改一条规则，核对哪些情况应由人处理。','可试用原型、字段规则表、异常清单'],
 ['48–72 h','用留出的单据验收','同一岗位用未参与开发的正常单和错单复测。对照结果、复核时间与误报，决定保留人工流程、调整或继续。','对照记录、回退办法、下一步建议']
]
const process=[
 ['走查','一起做一遍','流程负责人说明哪一步最慢。工程师记下来件、操作者和结果，现场确认问题。'],
 ['定界','写下通过条件','业务和技术负责人约定范围、计时起止、错单分母、不能漏掉的错误和暂停条件。'],
 ['准备','留出验收样本','数据负责人提供获准的副本和字段释义。小组保留一批原型未见过的历史工单。'],
 ['搭建','先交一段能操作的流程','工程师展示主流程及异常。经办人检查缺项追问、字段出处和人工处理入口。'],
 ['验收','交给岗位独立复测','让第二位操作员按验收表重做一遍。与人工基线对照，记录每一次误报和漏报。'],
 ['上线','限定人群和权限','双方另行确认集成范围，先只读后限量。误写、权限异常或关键遗漏时停用并切回原流程。'],
 ['移交','把维护交给负责人','交接规则、操作手册、日志入口和回退步骤。由岗位负责人独立更新一版资料并重跑留样。']
]
const cooperation=[
 ['单流程验证','方向还没定','从一项任务了解可行性。以原型、样本对照和继续条件为交付物。'],
 ['项目交付','流程已确认','按里程碑约定系统、权限、接口、验收样本及维护范围。上线和支持周期单独列明。'],
 ['持续共建','已有系统在使用','按阶段安排跟岗、需求排序、规则更新、复测和培训。每次迭代保留版本与回退记录。']
]
const protections=[
 ['样本与留存','走查前确认使用目的、可见人员、保存位置和清理日期。只取需要的字段，先去除无关的个人及客户信息。'],
 ['权限与外部服务','先用导出副本或只读账号。涉及调用外部模型时先列明数据范围、服务商及处理地点，获得授权后再接入。'],
 ['审批与记录','发信、报价、付款和生产写入分别设置人工确认。把输入版本、规则版本、复核人与结果写入验收记录。'],
 ['暂停与退出','遇到越权、资料过期或关键错误时停止相关动作，回到原表和原审批人。结束时撤回访问并按约定清理副本。']
]
const commitment=[
 ['经办人、业务主管约 60 分钟','确认范围、留样清单和不能漏掉的错误。'],
 ['经办人、信息化负责人约 45 分钟','检查异常是否暂停，确认权限与样本去向。'],
 ['另一位经办人和验收人约 60 分钟','复测并签记差异，决定停止、改进或进入小范围试用。']
]
const procurement=[
 ['谁需要参加','业务主管确定目标与验收人，经办人演示并复测，信息化或数据负责人确认权限。三天建议预留三次讨论，约 165 分钟，另计准备样本与独立试用时间。'],
 ['费用怎样拆分','先确认岗位数、表单类型、输入字段和例外，再分别列出开发与培训、数据整理、接口、算力及外部模型、部署运维费。报价和变更须双方书面确认。'],
 ['能带走什么','建议签收原型或可执行文件、字段与规则表、测试记录、操作手册和回退说明。代码、账号、数据归属、使用范围和维护期限提前约定。'],
 ['什么时候停','关键错误漏判、权限越界或结果无法追溯时暂停。保留人工流程，撤回访问、交还或清理副本。补齐证据和重测通过后再决定下一步。']
]
const meeting=[['前 5 分钟','由你说明目标和现在的做法。'],['中间 10 分钟','一起看一份去掉敏感信息的样本或口述流程，标出必须人工确认的位置。'],['最后 5 分钟','确定负责人、第一份交付件、验收口径和下一步。']]
function requestList(state){
 const x=currentRef(state)
 return ['国文信息科技　/　单流程试点沟通清单',x?contextText(x):'请先选择一个岗位和一条流程','',...meeting.map(v=>v.join('　')),'','请准备',...(x?x.materials:['脱敏样本、人工结果和代表性的异常记录']),'',...(x?['交付目标　'+x.output,'验收口径　'+x.metric,'人工把关　'+x.guard,'']:[]),'阶段安排（建议，待双方确认）',...days.map(([h,t,s,d],i)=>[h+'　'+t,commitment[i][0],s,'拟交付　'+d,'签收　'+commitment[i][1]].join('\n')),'',...procurement.map(x=>x.join('\n')),'',outlineText(state),'','起算前确认范围、样本和验收人。此清单不构成报价、工期或上线承诺。'].join('\n')
}
const facts=rows=>`<dl class="term-facts">${rows.map(([t,text,small])=>`<div><dt>${small?`<small>${small}</small>`:''}${t}</dt><dd>${text}</dd></div>`).join('')}</dl>`
function delivery(state,contact,p){
 const c=findCase(p.get('case')),x=currentRef(state),route=part=>specialize('#delivery?part='+part+(c?'&kind=flow':''),state.source)
 return `<div class="wrap delivery"><header class="deliver-head"><h1>交付保障</h1>
 <p>FDE 工程师跟经办人一起做一笔业务，再由另一位同事独立复测。样本、差异和退回办法都要留记录。 <a class="inline" href="#show?part=delivery">看动画，72 小时怎么走</a></p></header>
 ${x?`<div class="subject-bar"><p>正在讨论<a class="inline" href="${x.href}">${esc(x.name.replaceAll(' · ','，'))}</a></p><a href="#delivery" class="inline">改选通用流程</a></div>`:''}
 <nav aria-label="交付与合作目录" class="deliver-links">${[['assure','验收表'],['pilot','72 小时试点'],['process','交付流程'],['data','数据与权限'],['modes','采购与交接'],['budget','投入测算'],['booking','预约沟通']].map(([k,t])=>`<a href="${route(k)}">${t}</a>`).join('')}</nav>
 ${inspection(p)}
 <section class="pass-how">${sampleCount()}${assuranceHeader(route)}</section>
 <section class="deliver-part" id="pilot"><div class="part-head"><h2>72 小时，先交一个<span>可验证的原型</span></h2><div><p>${x?'围绕「'+esc(x.output)+'」先选一组样本。'+esc(x.materials[0])+'，留一部分给验收人员。':'选一份反复填的表，或一张常被退回的工单。适合能安排一位负责人、提供脱敏样本和人工答案的团队。'}双方确认范围、样本和验收人后才起算，资料不全就列缺口。</p>
 <div class="link-group"><a class="btn accent" href="${specialize('#diagnosis',state.source)}">先估首期预算</a><button type="button" data-procurement class="inline">保存沟通清单</button></div></div></div>
 ${dayStrip(days.map(([time,t,s,out],i)=>[time.replace(' h',''),t,s,[['交付',out],['参加',commitment[i][0]],['确认',commitment[i][1]]]]))}
 <p class="part-note">参加人和时间为建议安排，准备样本与独立试用另计。生产接入、正式上线与费用另行约定。</p></section>
 <section class="deliver-part"><div class="part-head"><h2><span>签约前，</span><span>先谈清这几件事</span></h2></div>
 ${term('process','让一线同事能接手','从走查到移交，一共七步',`<ol class="seven">${process.map(([key,t,s])=>`<li><h4>${key}<b>${t}</b></h4><p>${s}</p></li>`).join('')}</ol>`)}
 ${term('data','每份资料都有边界','样本、权限、审批和退出',`<p>试点前先定谁能读、能转发什么、结束后怎么处理。国文官网的演示没有接入客户生产系统。打开四份初诊单，核对业务同事和工程师各自收到什么。</p><a class="inline gh-proof-link" href="#project?name=intake">看初诊单交接实测</a>${facts(protections)}`)}
 ${term('modes','按准备程度选合作方式','单流程验证、项目交付、持续共建',`<p>先对齐材料、交付范围和验收人。涉及模型用量、接口、部署和后续维护的成本，分别确认。</p>${facts(cooperation.map(([t,k,s])=>[t,s,k]))}`)}
 ${term('','费用、签收与退出','谁参加、费用怎么拆、能带走什么、什么时候停',`<p>在首轮讨论里确认要谁参与、双方各自投入什么，以及试点结束后保留哪些成果。</p><button type="button" class="inline" data-procurement>下载试点沟通清单</button>${facts(procurement)}`,'modes')}</section>
 ${budget(state)}
 ${contact.html}</div>`
}
export function consult(route,p){
 const ref=createState(p),id=ref.source
 const state=route==='diagnosis'&&selections.has(id)&&(!id||currentRef(selections.get(id)))?{...selections.get(id)}:{...ref}
 for(const k of Object.keys(options))if(allow(k,p.get(k)))state[k]=p.get(k)
 if(route==='diagnosis'){
   selections.set(id,state)
   return {html:assessment(state),title:'试点简报',bind:()=>bindAssessment(state)}
 }
 const part=p.get('part'),work=p.get('kind')==='work'&&findCase(p.get('case')),contact=work?null:deliveryContact(p)
 const bind=()=>{
   if(!work){contact.bind();bindBudget(state)}
   bindInspection()
   const leave=bindTerms($('.delivery'))
   for(const b of $$('[data-procurement]'))b.onclick=()=>work?saveText('国文-'+work.id+'-作品沟通清单.txt',workText(work,draftPlan(work))):saveText('国文信息科技-试点沟通清单.txt',requestList(state))
   return leave
 }
 return {html:work?deliveryForWork(work,p):delivery(state,contact,p),title:'交付保障与合作',bind,scrollTarget:['assure','pilot','data','process','modes','budget','booking'].includes(part)?'#'+part:''}
}
