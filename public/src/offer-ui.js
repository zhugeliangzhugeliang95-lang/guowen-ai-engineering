import {simple,capabilityLead,bindCraft,departmentsIndex,liveButton} from './capabilities.js'
import {tryCapability,bindLab,gateway,bindGate} from './capability-labs.js'
import {plyOf,calm} from './ply/parts.js'
import {piece} from './studio/selection.js'
import {icon,$,$$,esc,caseUrl} from './common.js'
import {byOffer,offers,rangeText,duration} from '../data/offers.js'
import {projects,findCase} from './models.js'
import {estimateWork} from './studio/estimate.js'
export const consultUrl=(id='',offer='',channel='')=>'#diagnosis?'+new URLSearchParams(Object.fromEntries(Object.entries({case:id,solution:offer,reply:channel}).filter(([,v])=>v)))
export const phone='18925589564'
export const contactRow=(id='',offer='')=>`<div class="channel-links"><a href="tel:+86${phone}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 3h4l2 5-3 2q3 5 7 7l2-3 5 2v4c-1 4-10-1-13-4S0 4 4 3Z"/></svg>189 2558 9564</a><a href="${consultUrl(id,offer,'wechat')}">${icon('book',17)}微信回联</a><a href="${consultUrl(id,offer,'form')}">${icon('appointment',17)}表单预约</a></div>`
// Plain names, as on the pad at the top of the homepage.
const nameOf={data:'数据中台',agents:'AI 智能体',rag:'企业知识库',rpa:'流程自动化',gateway:'私有部署'}
const heads={data:'把几套账<br>对到一起',agents:'让客服把<br>该问的问全',rag:'查到现行<br>版本的原文',rpa:'批量录单，<br>异常交给人',gateway:'让内部资料<br>留在内网'}
export const menu=()=>`<ol class="of-pad" data-pad>${offers.map((o,i)=>`<li class="ply-${plyOf[o.id]}" style="--i:${i}"><a class="of-ply" href="#solutions?solution=${o.id}"><h3>${heads[o.id].replace('<br>','<wbr>')}</h3><span>${nameOf[o.id]}</span><b>${rangeText(o.range)}</b><em>${duration(o.weeks)}</em></a>
 <div class="of-inside"><div><p>${simple[o.id][1]}。</p><p>首期范围：${o.scope}</p><a class="btn accent" href="#solutions?solution=${o.id}">看范围，先试一个例子</a></div><div class="of-film"><div data-ply-film></div><p aria-hidden="true"></p></div></div></li>`).join('')}</ol>`
export const designFlow=(nodes,label='方案架构图')=>`<ol class="map-flow" aria-label="${esc(label)}">${nodes.map((s,i)=>`<li>${icon(['sheet','layers','scan','check','save'][i%5],24)}<span>${esc(s)}</span></li>`).join('')}</ol>`
// One order travels through the four steps. The figures are the same ones the trial above starts with.
const travel={
 data:['订单','A01',['订货 100 件','两张仓单都归到 A01','已收 60 加 32 件','还差 8 件，列进清单']],
 agents:['询价单','M-20',['M-20 要 80 个','缺交货地，先追问','价表 A 第 2 行，25 元','草稿 2,000 元，等销售点头']],
 rag:['查询单','手册 B',['标签要多大？','旧版第 6 页，停用','售后可看第 12 页','45 × 15 毫米，附页码']],
 rpa:['录单批次','4 行',['A、B、B、C','B 来了两次，留一行','写入 A、B、C','三张回执，没有重复']],
 gateway:['调用单','800',['已授权员工，内部资料','剩 2,000 Token，够用','转给内网模型','记 800，余 1,200']]
}
function journey(o){
 const [title,no,lines]=travel[o.id]
 return `<section class="wrap of-way" data-way style="--at:3" aria-labelledby="way-title"><header><h2 id="way-title">一张单<wbr>怎么走完四步</h2><p>数字沿用上面的例子，都是模拟。</p><button type="button" class="of-pause" data-way-play></button></header>
 <div class="of-road"><div class="of-carried ply-${plyOf[o.id]}" aria-hidden="true"><p><b>${title}</b><span class="slip-no">${no}</span></p><ul>${lines.map(t=>`<li class="is-on"><span>${t}</span></li>`).join('')}</ul></div>
 <ol>${o.nodes.map((n,i)=>`<li><button type="button" data-step="${i}"><b>${esc(n)}</b><span>${lines[i]}</span></button></li>`).join('')}</ol></div></section>`
}
function bindWay(){
 const root=$('[data-way]')
 if(!root)return
 const rows=$$('.of-carried li',root),stops=$$('[data-step]',root),button=$('[data-way-play]',root)
 let at=3,timer,running=false,started=false
 const face=()=>{button.innerHTML=icon(running?'pause':'reset',15)+(running?'暂停':at<3?'接着走':'再走一遍')}
 function put(i){
  at=i;root.style.setProperty('--at',i)
  stops.forEach((b,n)=>{b.toggleAttribute('data-now',n===i);b.toggleAttribute('data-done',n<i)})
  // The line is written once the slip has arrived.
  rows.forEach((r,n)=>r.classList.toggle('is-on',n<=i))
 }
 function next(){
  timer=setTimeout(()=>{if(document.hidden)return next();if(at<3){put(at+1);next()}else halt()},2100)
 }
 function run(from){clearTimeout(timer);running=true;face();put(from);next()}
 function halt(){clearTimeout(timer);running=false;face()}
 button.onclick=()=>running?halt():run(at<3?at+1:0)
 stops.forEach((b,i)=>b.onclick=()=>{put(i);halt()})
 const watch=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!started&&!calm()){started=true;run(0)}},{threshold:.55})
 put(3);face();watch.observe(root)
 return ()=>{clearTimeout(timer);watch.disconnect()}
}
// The sheet that was just left lies on top for a moment and is torn away.
let left
function bindTear(){
 const sheet=$('.of-sheet')
 if(!sheet)return
 if(left&&!calm()&&sheet.animate){
  const old=left;Object.assign(old.style,{position:'absolute',inset:'0 0 auto',zIndex:5,height:sheet.offsetHeight+'px'})
  old.inert=true;old.setAttribute('aria-hidden','true');sheet.parentNode.append(old)
  old.animate([{transform:'none'},{transform:'translate(-2%,-12%) rotate(-1.500deg)',offset:.35},{transform:'translate(-7%,-118%) rotate(-7deg)'}],{duration:760,easing:'cubic-bezier(.45,.05,.3,1)',fill:'forwards'}).finished.catch(()=>{}).finally(()=>old.remove())
 }
 left=null
 $('.of-under').onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||!e.target.closest('a'))return
  left=sheet.cloneNode(true)
  for(const n of left.querySelectorAll('[id],[name]')){n.removeAttribute('id');n.removeAttribute('name')}
 }
}
const trial=(c,i)=>`<a href="${caseUrl(c.id)}"><img loading="lazy" src="./assets/scenes/${c.id}-1.webp" alt="" width="900" height="540"><h3>${piece(c).title}</h3><p>${piece(c).context}</p></a>`
function offerPage(o){
 return `<div class="of-top"><section class="of-sheet ply-${plyOf[o.id]}"><div class="wrap">
 <nav class="of-trail" aria-label="所在位置"><a class="inline" href="#solutions">全部核心能力</a><a class="inline" href="#show?scene=${o.id}">看这一项的动画</a></nav>
 <div class="of-open"><div class="of-say"><h1>${heads[o.id]}</h1><p class="of-tech">${o.name}</p><p>${o.problem}</p>
 <dl class="of-form"><div><dt>首期参考预算</dt><dd>${rangeText(o.range)}</dd></div><div><dt>预计实施周期</dt><dd>${duration(o.weeks)}</dd></div><div><dt>首期范围</dt><dd>${o.scope}</dd></div></dl>
 <div class="link-group"><a class="btn accent" href="#diagnosis?solution=${o.id}">测算我的方案</a><a class="btn ghost" href="${consultUrl('',o.id,'form')}">预约演示与报价</a></div>
 <small>按单项试点估算，正式报价取决于样本和接口。</small></div>
 ${o.id==='gateway'?gateway():tryCapability(o)}</div></div></section></div>
 ${journey(o)}
 <section class="fde-sheet of-scope"><div class="wrap"><h2>这一期<br>写进单子的内容</h2><dl>${[['您先准备',`<p>${o.input}</p>`],['我们交付',`<ul>${o.items.map(t=>`<li>${t}</li>`).join('')}</ul>`],['怎样算合格',`<p>${o.accept}</p><a class="inline" href="#delivery?part=assure&solution=${o.id}">查看这项工程的验收表</a>`],['不包含',`<p>${o.limit}</p>`]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></section>
 ${o.examples.length?`<section class="wrap of-tries"><h2>可以从<wbr>这些场景开始</h2><div>${o.examples.map(n=>projects[n-1]).map(trial).join('')}</div><p>国文自研样例，取材于公开业务，数据为模拟，打开就能操作。</p></section>`:''}
 <section class="wrap of-ask">${contactRow('',o.id)}<a class="inline" href="#benchmarks?module=${o.id}">阅读 ${o.bench.join('、')} 等技术路线研究</a></section>
 <nav class="of-under" aria-label="另外四项核心能力">${offers.filter(x=>x!==o).map(x=>`<a class="ply-${plyOf[x.id]}" href="#solutions?solution=${x.id}"><span class="wrap"><b>${simple[x.id][0]}</b><span>${nameOf[x.id]}</span><em>${rangeText(x.range)}</em></span></a>`).join('')}</nav>`
}
export function solutions(p){
 const w=findCase(p.get('work'))
 if(w)return {...estimateWork(w),scrollTarget:p.get('part')==='contact'?'#piece-contact':''}
 const o=byOffer(p.get('solution'))
 const content=o?offerPage(o):`${capabilityLead(['0','1','2','3'].includes(p.get('craft'))?Number(p.get('craft')):0)}
 <section class="of-works-next" id="engineering"><div class="wrap"><header><h2>五类 AI 工程</h2><p>要和现有系统一起干活，就从这五联里选一联。每一联都能先试一个例子。</p>${liveButton}</header>
 ${menu()}<div class="of-after"><p>预算只含单项试点工程。模型用量、机器人许可、服务器与持续维护另计。</p><a class="inline" href="#show">看五种能力的动画</a><a class="btn accent" href="#diagnosis">免费测算企业 AI 改造方案</a></div></div></section>${departmentsIndex()}`
 return {html:content,title:o?.name||'核心能力',scrollTarget:!o&&p.get('part')==='engineering'?'#engineering':'',bind(){bindGate();bindLab();bindTear();const stops=[bindWay(),bindCraft()];return ()=>stops.forEach(f=>f?.())}}
}
