import {piece} from './selection.js'
import {caseUrl,esc,opt,saveText,$,$$} from '../common.js'
import {stamp} from '../ply/parts.js'
import {industries} from '../../data/cases.js'
import {scales} from '../../data/rules.js'
import {measure} from '../metrics.js'
import {rangeText,duration} from '../../data/offers.js'
// Keep a draft in this open page only. Never persist contact details.
const selections=new Map()
export const draftPlan=c=>selections.get(c.id)||workPlan(c)
const bundles={
 '三维模型':{limit:'一个结构、最多六个可调参数、两种视角、一个模型文件。',need:'三视图或参考图、带单位的关键尺寸、一个装不下的样本。',base:'建立零件关系、尺寸约束和旋转视图',days:[4,7],what:'确认模型和导出文件跟着同一组尺寸变化。',extra:'再增加一种结构',more:[3,5]},
 '工程图台':{limit:'一套图形、最多六个业务条件、两种状态和一份出图模板。',need:'带批注的底图、关键尺寸或条件、确认过的对照稿。',base:'绘制可编辑图形，连接输入和标注',days:[3,5],what:'改变一项条件，检查应改和不该改的图层。',extra:'再做一种版式或视图',more:[2,4]},
 '服务网站':{limit:'一条客户自助流程、最多三页、一个提交前确认步骤，无账号后台。',need:'产品资料、客户常问的问题、可公开图文和一份标准答复。',base:'设计手机与桌面页面，完成分流和结果页',days:[3,6],what:'由第一次使用的人从入口完成任务，资料不齐时能发现缺项。',extra:'再增加一条自助流程',more:[2,5]},
 '业务工具':{limit:'一个岗位、一种输入、最多五条判定规则和一张结果表。',need:'脱敏样单、规则说明、人工做对的一份结果和一份例外。',base:'实现录入、逐项比对和例外提示',days:[3,5],what:'用同一批样本比对人工结果，异常项不能被正常项抵消。',extra:'额外处理第二类单据',more:[2,4]}
}
const yuan=v=>'¥'+v.toLocaleString('zh-CN'),span=arr=>arr.join('–'),local=()=>['127.0.0.1','localhost'].includes(globalThis.location?.hostname)
const field=(name,label,options,v)=>`<label><span>${label}</span><select name="${name}" required>${opt('','请选择',v)}${Object.entries(options).map(([k,t])=>opt(k,t.label||t,v)).join('')}</select></label>`
const tick='<svg class="of-tick" viewBox="0 0 40 36" aria-hidden="true"><path d="M5 19L15 30L36 4"/></svg>'
export function workPlan(c,rate=1500,addons='000'){
 if(!Number.isInteger(rate)||rate<1||rate>99999||!/^[01]{3}$/.test(addons))return null
 const w=piece(c),bundle=bundles[w.kind]
 const selectable=[[bundle.extra,...bundle.more],['增加英文界面与文案校对',1,3],['读取一个固定格式的 CSV 文件',2,3]]
 const lines=[['梳理样本与验收条件',1,2],[bundle.base,...bundle.days],['完善导出、两端复测和交接',2,3],...selectable.filter((_,i)=>addons[i]==='1')]
 const days=[1,2].map(i=>lines.reduce((v,row)=>v+row[i],0)),amount=days.map(n=>n*rate),weeks=days.map(n=>Math.ceil(n/5))
 return {rate,w,bundle,lines,days,amount,weeks,selectable,addons,tag:'work:'+c.id+':'+addons}
}
// The slip is filled in again on every change. Only what is new gets written in front of you.
function explanation(m,old){
 if(!m)return '<p class="amt-error">日费请填写 1 至 99,999 的整数。修改后再保存。</p>'
 const known=old?.lines.map(l=>l[0]),fresh=t=>known&&!known.includes(t)?' class="is-new"':''
 return `<table><thead><tr><th scope="col">工作内容</th><th scope="col">人日</th><th scope="col">金额</th></tr></thead><tbody>${m.lines.map(([k,a,b])=>`<tr${fresh(k)}><td><span>${esc(k)}</span></td><td><span>${a}–${b}</span></td><td><span>${yuan(a*m.rate)}–${(b*m.rate).toLocaleString('zh-CN')}</span></td></tr>`).join('')}</tbody></table>
 <dl class="of-form"><div><dt>合计，元</dt><dd class="of-pen${old&&old.amount.join()!==m.amount.join()?' is-new':''}"><span>${m.amount.map(v=>v.toLocaleString('zh-CN')).join(' - ')}</span></dd></div><div><dt>工作量</dt><dd>${span(m.days)} 人日</dd></div><div><dt>工期</dt><dd>${m.weeks[0]===m.weeks[1]?'约 '+m.weeks[0]+' 周':duration(m.weeks)}</dd></div></dl>
 <small>只含这件互动作品的人工费，每人日按 ${yuan(m.rate)}。工期按一人每周五个工作日折算，不含等待反馈。数字为规划假设，实际价格在看过资料后确认。</small>`
}
export function briefText(c,m){
 const {w,bundle,lines,days}=m
 return ['国文信息科技　/　互动作品需求草案','参考作品　'+w.title,'来自 '+c.brand+' 公开业务研究。独立演示，非该企业委托。','想拿到　'+w.output,'基础范围　'+bundle.limit,
 '准备资料　'+bundle.need,'','工作量假设',...lines.map(([t,a,b])=>t+'　'+a+'–'+b+' 人日'),span(days)+' 人日 × '+yuan(m.rate)+' = '+m.amount.map(yuan).join('–'),'按每周五人日，约 '+span(m.weeks)+' 周。未含等候资料时间。','',
 '验收方法　'+bundle.what,...w.results.map(([t,r])=>t+'　'+r),'另议项　生产系统接入、专业工程核准、硬件、服务器、翻译认证及长期维护。','费用仅为假设试算，待核定后报价。','我的实际用途　＿＿＿＿','需要保留的人工判断　＿＿＿＿','方便联系的时间　＿＿＿＿'].join('\n')
}
export function estimateWork(c){
 const m=draftPlan(c),{w,bundle}=m,{offer}=measure(c)
 const offline=globalThis.location?.protocol==='file:'
 const html=`<div class="of-job"><section class="wrap of-quote">
 <nav class="of-trail" aria-label="所在位置"><a class="inline" href="${caseUrl(c.id)}">回到${esc(w.title)}</a><a class="inline" href="#solutions">还可以做什么</a></nav>
 <header><h1>做一件<wbr>类似的${({'三维模型':'模型','工程图台':'交互图','服务网站':'网站','业务工具':'工具'})[w.kind]}</h1><p>勾上还要加的内容，试算单当场重算。</p></header>
 <div class="of-sum" data-top-total aria-hidden="true"></div>
 <div class="of-desk"><div class="of-want">
 <div class="of-same"><a href="${caseUrl(c.id)}"><img width="900" height="540" src="./assets/showroom/${c.id}.webp" alt="回看${esc(w.title)}"></a><div><h2>${esc(w.title)}</h2><p>先做到这么多：${bundle.limit}</p></div></div>
 <fieldset class="of-adds"><legend>还需要什么</legend>${m.selectable.map(([t,a,b],i)=>`<label><input type="checkbox" data-addon="${i}" ${m.addons[i]==='1'?'checked':''}><i>${tick}</i><span>${t}</span><small>加 ${a}–${b} 人日</small></label>`).join('')}</fieldset>
 <label class="of-rate"><span>假设日费<small>每人日多少元，可以改</small></span><input type="number" value="${m.rate}" min="1" max="99999" step="1" required data-rate></label>
 </div>
 <aside class="slip of-bill" aria-label="试算单"><header><h2>试算单</h2><span class="slip-no">${c.id.toUpperCase()}</span></header><div data-piece-total aria-live="polite">${explanation(m)}</div><div class="link-group"><button type="button" class="btn accent" data-book-piece>预约讨论</button><button type="button" class="btn ghost" data-save-piece>保存需求与试算</button></div></aside></div></section>
 <section class="fde-sheet of-check"><div class="wrap"><div><h2>验收时，<br>拿什么来试</h2><dl>${[['您先提供',bundle.need],['一起核对',bundle.what],['您带走',w.output+'、可运行页面和操作说明。']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
 <div><ol>${w.results.map(([t,r,d])=>`<li><span>${esc(t)}</span><b>${esc(r)}</b><p>${esc(d)}</p></li>`).join('')}</ol><small>以上三组为本站原型演练。正式验收前，双方用本企业的脱敏样本确定标准。</small><a class="inline" href="#delivery?part=assure&case=${c.id}&kind=work">打开这件作品的验收表</a></div></div></section>
 <aside class="wrap of-also"><h2>还需要连到业务系统？</h2><p>同一场景的配套程序为“${c.m.title}”。${offer.short}单流程试点参考 ${rangeText(offer.range)}、${duration(offer.weeks)}，另行评估接口与权限。</p><a href="#diagnosis?case=${c.id}" class="btn ghost">测算配套流程</a></aside>
 <section id="piece-contact" class="wrap of-contact"><div><h2>带着这份<br>需求聊</h2><p>先确认样本、用途和交付格式。硬件、生产系统接入、专业核准和运维另议。</p><button type="button" class="inline" data-copy-piece>复制咨询提纲</button><p role="status" data-copied></p><textarea rows="9" aria-label="咨询提纲" readonly hidden></textarea></div>
 ${offline?'<p>离线版不会提交预约。请把需求草案转给与您对接的国文同事。</p>':`<div class="slip"><form id="piece-form" method="post" action="/api/requests"><fieldset>
 <legend>预约作品演示</legend><p data-work-subject></p>
 <div class="of-form">${field('industry','行业',industries,c.sector)}${field('scale','企业规模',scales,'')}
 <label><span>企业或团队</span><input name="org" maxlength="64" required autocomplete="organization"></label><label><span>称呼</span><input name="contact" required maxlength="24" autocomplete="name"></label>
 <label><span>手机号或邮箱</span><input name="channel" maxlength="100" required></label>
 <label><span>方便联系的时间</span><select name="window"><option>均可</option><option>工作日上午</option><option>工作日下午</option></select></label></div>
 <input name="website" hidden tabindex="-1" autocomplete="off">
 <div class="consent"><label class="tick"><input type="checkbox" name="consent" required><svg viewBox="0 0 26 26" aria-hidden="true"><path class="tick-box" d="M2.500 5.500h18v18h-18z"/><path class="tick-pen" pathLength="1" d="M6 13.500 11 19 23.500 2.500"/></svg><span>同意国文保存以上信息、参考作品和增项选择，仅用于本次沟通。日费与案例输入留在本机。</span></label></div>
 <button type="submit" class="btn accent">提交沟通申请</button>
 ${local()?'<small>本机预览不提交到正式站。</small>':''}
 </fieldset></form><div class="piece-result" role="status" tabindex="-1"></div></div>`}</section></div>`
 return {html,title:w.title+' · 预算试算',bind:()=>bindEstimate(c)}
}
function bindEstimate(c){
 const area=$('.of-job'),form=$('#piece-form',area),rate=$('[data-rate]',area),out=$('[data-piece-total]',area),save=$('[data-save-piece]',area),copy=$('[data-copy-piece]',area)
 let state
 function refresh(){
  const old=state
  state=workPlan(c,rate.valueAsNumber,$$('[data-addon]',area).map(i=>i.checked?1:0).join(''))
  if(state)selections.set(c.id,state)
  else selections.delete(c.id)
  out.innerHTML=explanation(state,old)
  $('[data-top-total]',area).innerHTML=state?`<span>合计 ${span(state.days)} 人日</span><b>${yuan(state.amount[0])}–${state.amount[1].toLocaleString('zh-CN')}</b>`:'<span>请先填写有效的日费</span>'
  save.disabled=copy.disabled=!state
  $('textarea',area).hidden=true;$('[data-copied]',area).textContent=''
  if(form){
   $('button[type=submit]',form).disabled=!state
   $('[data-work-subject]',form).textContent=state?[state.w.title,...state.lines.slice(3).map(v=>v[0])].join(' · '):'请先检查日费输入'
  }
 }
 $('.of-desk',area).oninput=refresh;refresh()
 save.onclick=()=>{if(state)saveText('国文-'+c.id+'-试算与验收.txt',briefText(c,state))}
 copy.onclick=async()=>{
  const t=briefText(c,state),msg=$('[data-copied]',area)
  try{await navigator.clipboard.writeText(t);msg.textContent='已复制，发送前可补上实际用途。'}
  catch{const box=$('textarea',area);box.value=t;box.hidden=false;box.select();msg.textContent='请选择文字后复制。'}
 }
 const go=()=>$('#piece-contact',area).scrollIntoView({block:'start'})
 $('[data-book-piece]',area).onclick=go
 if(!form)return
 let last='',key='',busy=false
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!state||busy||!form.reportValidity())return
  const detail=Object.fromEntries(new FormData(form)),p={...detail,caseId:state.tag,consent:detail.consent==='on',pain:c.pain}
  const signed=JSON.stringify(p)
  if(last!==signed){key=crypto.randomUUID();last=signed}
  const box=$('.piece-result',area),set=$('fieldset',form),title=state.w.title,topic=$('[data-work-subject]',form).textContent
  busy=set.disabled=true;box.textContent='正在提交…'
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000)
  try{
   const response=await fetch('/api/requests',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({...p,key})})
   const reply=await response.json()
   if(!response.ok||!/^GW-[A-F0-9]{16}$/.test(reply.receipt))throw Error(reply.error||'未取得登记回执。')
   form.reset();form.hidden=true;box.innerHTML=stamp('已登记')+'<p>'+esc('已登记 “'+topic+'”。回执 '+reply.receipt+'。会面时间和报价待双方确认。')+'</p>';$('.stamp',box).classList.add('is-new');box.focus()
  }catch(e){box.textContent=e.name==='AbortError'||e instanceof TypeError||e instanceof SyntaxError?'尚未收到登记回执。可先保存提纲，联网后重试。':e.message}
  finally{clearTimeout(timer);busy=set.disabled=false}
 }
}
