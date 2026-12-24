import {esc,icon,caseUrl,$,$$,saveText} from './common.js'
import {screen} from './show/player.js'
import {clamp} from './show/ease.js'
import {defs} from './show/paint.js'
import {calm,tear} from './ply/parts.js'
import {projects} from './models.js'
import {piece} from './studio/selection.js'
import {workPlan} from './studio/estimate.js'
import {departments} from '../data/services.js'
export const simple={
 data:['把几套账对到一起','交付一张能追到原单的经营看板','先把同一笔业务在不同系统里的编号认出来。'],
 agents:['让客服把该问的问全','交付能找依据、交给人复核的回复助手','缺一个型号时，先追问。信息齐了，才把草稿交给经办人。'],
 rag:['查到现行版本的原文','交付有出处、分权限的资料库','同一份手册改过三版，回答里要留得下页码和版本号。'],
 rpa:['批量录单，异常交给人','交付可以暂停和重试的自动化程序','同一张单再跑一次，得认得出来，不能重复写入。'],
 gateway:['让内部资料留在内网','交付模型入口、权限和用量记录','谁能用哪一个模型，什么能发出去，超限时怎么停。']
}
const choices=[
 [9,'三维产品与结构设计','看装配、核尺寸，装不下当场就知道。','结构设计、参数联动、三维文件'],
 [8,'客户网站与自助服务','把选型、寄样和报修做成客户能用的网页。','内容整理、交互设计、桌面与手机页面'],
 [24,'图纸与包装校样','核图纸、看光路，逐版检查印刷稿。','矢量图、批注、尺寸或场景参数'],
 [22,'岗位工具与数据核对','贴进两版清单，交给采购一份变更表。','字段规则、异常清单、可编辑数据表']
]
const yuan=v=>v.toLocaleString('zh-CN')
export const tick='<svg class="of-tick" viewBox="0 0 40 36" aria-hidden="true"><path d="M5 19L15 30L36 4"/></svg>'
export const liveButton='<button type="button" class="of-pause" data-live-toggle></button>'
// Runs one film inside a box while the box is on screen. The picture underneath stays as the fallback.
export function liveStage(host,mark,onCue=()=>{}){
 const layer=document.createElement('div')
 layer.className='show-layer of-live';layer.setAttribute('aria-hidden','true');host.append(layer)
 const view=screen(layer,mark)
 let film,ready=false,t=0,line=-1,last=0,shown=0,cost=0,raf=0,seen=false,on=false,dead=false,ticket=0
 function paint(){
  view.paint(t)
  const i=film.cues.findLastIndex(([a])=>a<=t+.001)
  if(i!==line){line=i;onCue(film.cues[i][1])}
 }
 function dress(){
  const w=host.clientWidth,h=host.clientHeight
  ready=!!(film&&w&&h)
  if(ready){view.dress(film,{x:0,y:0,w,h},{w,h});line=-1;paint()}
 }
 function draw(now){
  raf=requestAnimationFrame(draw)
  t+=Math.min(.3,Math.max(0,(now-last)/1000));last=now
  if(t>=film.dur)t=0
  if(now-shown<clamp(cost*1.7,12.5,90))return
  shown=now
  const a=performance.now();paint();cost=cost*.9+(performance.now()-a)*.1
 }
 function spin(){
  cancelAnimationFrame(raf);raf=0
  if(on&&seen&&ready&&!document.hidden&&!dead){last=performance.now();raf=requestAnimationFrame(draw)}
 }
 const watch=new IntersectionObserver(([e])=>{seen=e.intersectionRatio>.35;spin()},{threshold:[0,.35,.36]}),size=new ResizeObserver(()=>{dress();spin()})
 watch.observe(host);size.observe(host);document.addEventListener('visibilitychange',spin)
 return {
  async load(next){
   const mine=++ticket
   try{await next.prepare?.()}catch{return}
   if(dead||mine!==ticket)return
   film=next;t=on?0:film.poster;dress();spin()
   if(!calm())layer.animate([{opacity:0},{opacity:1}],{duration:280})
  },
  set(v){on=v;spin()},
  stop(){dead=true;ticket++;cancelAnimationFrame(raf);watch.disconnect();size.disconnect();document.removeEventListener('visibilitychange',spin)}
 }
}
function chosen(i){
 const [n,,why,items]=choices[i],c=projects[n-1],w=piece(c),m=workPlan(c)
 return `<div><h2>${w.title}</h2><p>${why}交付内容包括${items}。</p><small>国文自研样例，取材于${c.brand}的公开业务，数据为模拟。</small></div>
 <p class="of-fee"><span>人工费试算</span><b>¥${m.amount.map(yuan).join('–')}</b><span>${m.days.join('–')} 人日 × ¥${yuan(m.rate)}</span></p>
 <div class="link-group"><a class="btn accent" href="${caseUrl(c.id)}">试用作品</a><a class="btn ghost" href="#solutions?work=${c.id}">调整试算</a><a class="inline" href="#cases?format=${encodeURIComponent(w.kind)}">同类案例</a></div>`
}
const poster=i=>{const c=projects[choices[i][0]-1];return `<a href="${caseUrl(c.id)}" aria-label="动手操作${piece(c).title}"><img src="./assets/showroom/${c.id}.webp" alt="" width="900" height="540"></a>`}
export const capabilityLead=(start=0)=>`<section class="wrap of-works">
 <svg width="0" height="0" class="of-defs" aria-hidden="true"><defs>${defs}</defs></svg>
 <header><h1>想先做什么？</h1><p>可以只订一件作品，也可以先改掉一个部门每天重复的事。</p></header>
 <div class="of-stage" data-stage-of="${start}">${poster(start)}</div>${liveButton}
 <div class="of-order" role="group" aria-label="选择要做的东西">${choices.map(([n,k,why],i)=>`<button type="button" aria-controls="service-art" data-craft="${i}" aria-pressed="${i===start}">${tick}<b>${k}</b><span>${why}</span><em>¥${yuan(workPlan(projects[n-1]).amount[0])} 起</em></button>`).join('')}</div>
 <div id="service-art" class="of-art" aria-live="polite">${chosen(start)}</div>
 </section>`
export function bindCraft(){
 const box=$('.of-stage')
 if(!box)return
 let stage,on=!calm()
 const face=()=>$$('[data-live-toggle]').forEach(b=>{b.innerHTML=icon(on?'pause':'play',15)+(on?'暂停':'播放');b.setAttribute('aria-label',on?'暂停画面':'播放画面')})
 async function show(i){
  $('a',box).outerHTML=poster(i)
  try{const {filmOf}=await import('./show/works.js');if(!box.isConnected)return;stage??=liveStage(box,'cw');stage.set(on);await stage.load(filmOf(choices[i][0]))}catch{}
 }
 const pad=bindPad(()=>on)
 $$('[data-craft]').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.craft)
  $$('[data-craft]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
  $('#service-art').innerHTML=chosen(i);show(i)
  // On a phone the stage sits above the list. Bring it back so the choice can be seen.
  if(innerWidth<900&&box.getBoundingClientRect().top<$('.head').offsetHeight)box.scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'})
 })
 $$('[data-live-toggle]').forEach(b=>b.onclick=()=>{on=!on;face();stage?.set(on);pad.set()})
 face();show(+box.dataset.stageOf)
 return ()=>{stage?.stop();pad.stop()}
}
// Five sheets of one pad. The one pointed at slides out from under the next and plays its film.
function bindPad(on){
 const pad=$('[data-pad]'),sheets=$$('[data-pad]>li'),wide=matchMedia('(min-width:1000px)'),stages=new Map()
 let at=0,timer,films
 async function open(i){
  at=i;pad.style.setProperty('--at',i)
  sheets.forEach((s,n)=>s.toggleAttribute('data-open',n===i))
  for(const s of stages.values())s.set(false)
  if(!wide.matches)return
  try{films??=(await import('./show/ability.js')).ability}catch{return}
  if(at!==i||!pad.isConnected)return
  const host=$('[data-ply-film]',sheets[i])
  if(!stages.has(i)){const s=liveStage(host,'cp'+i,words=>{host.nextElementSibling.textContent=words});stages.set(i,s);s.set(on());s.load(films[i])}
  else stages.get(i).set(on())
 }
 const want=(i,wait)=>{clearTimeout(timer);if(i!==at)timer=setTimeout(open,wait,i)}
 sheets.forEach((s,i)=>{
  // A short pause keeps sheets from flapping while the pointer only passes over.
  s.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')want(i,110)})
  s.addEventListener('focusin',()=>want(i,0))
 })
 pad.addEventListener('pointerleave',()=>clearTimeout(timer))
 const fit=()=>open(at)
 wide.addEventListener('change',fit);fit()
 return {set(){stages.get(at)?.set(on())},stop(){clearTimeout(timer);wide.removeEventListener('change',fit);for(const s of stages.values())s.stop()}}
}
export const departmentsIndex=()=>`<section class="wrap of-depts"><h2>按部门看 26&nbsp;项专项服务</h2><p>点进去能看到要准备的材料、交付样本和人工把关的地方。<br><a class="inline" href="#services">浏览全部专项服务</a><a class="inline" href="#about?part=people">看团队手艺</a></p><nav aria-label="按部门找服务">${departments.map(([,title,prompt,,ids])=>`<a href="#services?job=${ids[0]}"><b>${title}</b><span>${ids.length} 项</span></a>`).join('')}</nav></section>`
export const people=[
 ['现场工程','把岗位操作拆清楚','同一家公司今天又拜访一次。档案怎么合并，前一次谈了什么，交接后能否追到原记录？','跟经办人看一笔，记清主键、例外和谁有最终决定权。','流程图、字段清单、回退办法','#project?name=field','试一遍走访去重',26],
 ['产品设计','让客户自己选对入口','报修人不知道蓝牙是不是加装件。网页要先问铭牌，还是先让客户下载驱动？','画出从入口到交接的两条路径，缺资料时明确让用户补哪一项。','手机和桌面界面、缺项提示、可操作页面',caseUrl('gw-08'),'试用打印机向导',8],
 ['结构建模','把尺寸放进模型里算','抽拉盒外宽写 160 毫米，里面真能放 154 毫米的样品吗？','把板厚、滑动间隙和内盒分成独立参数。改尺寸，几何模型与展开图一起重算。','分件模型、展开示意图、试装记录项',caseUrl('gw-01'),'转动抽拉盒',1],
 ['图形与印前','看清改的是哪一版','改一行金字，底图和刀线也要重发吗？','为每款包装单独编版号，拆出图形、烫金和刀线。改一版时另外两版可独立核对。','校样 SVG、分层图、批注和版本清单',caseUrl('gw-24'),'查看三张分版图',24],
 ['数据开发','解释每一条差异','采购单写了四箱，仓库只收到三箱。补收之后，财务为什么还有一张票要复核？','按订单行归并收货记录，再逐行查数量和币种。补收一箱，只消掉这一行的差异。','匹配规则、逐行差异表、复核队列','#project?name=gfd','试用三单核对',22],
 ['外语与技术写作','让海外客户确认同一件事','客户写的 35 厘米，是指袋身，还是连封口一起量的总长？','把宽、袋身、翻边和展开总长放到一张图，英文和法文回信共用同一组数字。','尺寸对照图、外语回信草稿、待确认项',caseUrl('gw-04'),'切换确认信语言',4],
 ['软件集成','在接口接入前复现错误','扫码枪显示货号正确，软件却不换行。两端原始字符差在哪里？','保留输入原串，逐字节核对编码与尾符。模拟通过后再接客户提供的测试环境。','样码、测试记录、失败样例与接口约定',caseUrl('gw-33'),'查一个缺失字节',33],
 ['测试与培训','把验收交给下一位使用者','六件器材全数运回，怎样证明每一件都是原来那一件？','把正常、同数换件、纠正三组输入交给经办人独立复做。遇到卡点，回到操作页修正。','练习样本、核对表、操作说明和复测记录',caseUrl('gw-26'),'逐件核对回箱清单',26]
]
function roleSheet(i){
 const [,title,question,action,output,href,cta,n]=people[i],c=projects[n-1]
 const own={0:['field','企业走访管理系统'],4:['gfd','GFD 采购三单核对']}[i],[pic,caption]=own||[c.id,piece(c).title]
 return `<div class="slip of-role"><div><h3>${title.replace(/(客户自己|海外客户|尺寸|接入前|交给)/,'$1<wbr>')}</h3><dl>${[['会先问',question],['怎么做',action],['能交给您的文件',output]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
 <figure><a href="${href}"><img${own?' class="is-own"':''} src="./assets/showroom/${pic}.webp" alt="${caption}，国文样例" width="900" height="540"></a><figcaption>相关作品：<a class="inline" href="${href}">${caption}</a></figcaption></figure>
 <p class="link-group"><a class="btn accent" href="${href}">${cta}</a><button type="button" class="inline" data-save-role="${i}">保存分工说明</button></p></div>`
}
export function personnel(){
 return `<section class="wrap of-team" id="people"><header><h2><span>项目里，</span><span>谁负责哪件事？</span></h2><p>选一项分工，看负责的人会问什么、怎样做、交给您什么。试点前，双方再确定经办人和复核人。</p></header>
 <div class="of-tabs" role="group" aria-label="查看岗位工作样本">${people.map(([t],i)=>`<button data-skill="${i}" type="button" aria-pressed="${!i}">${t}</button>`).join('')}</div><div class="of-pane" aria-live="polite">${roleSheet(0)}</div></section>`
}
export function bindPeople(){
 const el=$('.of-team')
 if(!el)return
 let now=0
 el.onclick=e=>{
  const b=e.target.closest('[data-skill]'),save=e.target.closest('[data-save-role]')
  if(b&&+b.dataset.skill!==now){
   const next=+b.dataset.skill,back=next<now,sheet=$('.of-role',el);now=next
   $$('[data-skill]',el).forEach(x=>x.setAttribute('aria-pressed',String(b===x)))
   tear(sheet,()=>{const t=document.createElement('template');t.innerHTML=roleSheet(next);sheet.replaceChildren(...t.content.firstChild.childNodes)},{back})
  }
  if(save){
   const [role,title,question,action,output]=people[+save.dataset.saveRole]
   saveText('国文-'+role+'-分工讨论.txt',['国文信息科技 / '+role,title,question,action,'预期交接　'+output,'','国文经办　＿＿','甲方负责人　＿＿','复核人　＿＿','复测样本　＿＿','不允许自动执行　＿＿','未通过时　＿＿','交付件版本　＿＿','以上为分工讨论稿，服务范围以双方确认为准。'].join('\n'))
  }
 }
}
