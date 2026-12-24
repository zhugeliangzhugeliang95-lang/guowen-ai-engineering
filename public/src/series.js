import {topics,filename} from '../data/series.js'
import {stories} from '../data/field-stories.js'
import {handoffs} from '../data/handoffs.js'
import {findCase} from './models.js'
import {piece} from './studio/selection.js'
import {esc,caseUrl,opt,icon,rememberPage,$,$$} from './common.js'
import {storyLine} from './type.js'
import {openReel} from './films.js'
import {tear,calm} from './ply/parts.js'
import {shelfHead,showCurrent,heading} from './shelf.js'

const url=(t,n=0)=>'#cases?view=sets&set='+t.key+(n?'&step='+(n+1):'')
const groups=[
 ['包装与印刷','s01 s07 s11'],['生产与选型','s02 s05 s06 s13'],['运输与现场','s04 s09 s10 s14'],['检验与记录','s03 s15'],['售后与资料','s08 s12']
]
const groupOf=t=>groups.find(g=>g[1].split(' ').includes(t.key))[0]
const library='#cases?view=sets'
const switcher=t=>`<label class="set-switch"><span>换一个专题</span><select aria-label="切换专题">${topics.map(s=>opt(s.key,s.key.slice(1)+'　'+s.name,t.key)).join('')}</select></label>`
const file=(t,ext,name)=>`<a class="set-file" href="./series/${t.key}.${ext}" download="${esc(filename(t))}.${ext}">${icon(ext==='html'?'save':'book',18)}${name}</a>`
const steps=(t,idx)=>`<div class="lb-tabs set-steps" role="group" aria-label="选择业务环节">${t.tabs.map((k,i)=>`<button type="button" class="ply-${i+1}" data-seq="${i}" aria-controls="sets-story" aria-pressed="${idx===i}">${esc(k)}</button>`).join('')}</div>`
const scene=(c,n)=>{
 const w=piece(c),[label,value,line]=w.results[n]
 return `<img src="./assets/scenes/${c.id}-${n}.webp" width="1130" height="678" alt="${esc(w.title+'，'+label)}运行截图"><div class="set-output" aria-live="polite"><b>${esc(value)}</b><p>${storyLine(line)}</p></div>`
}
const links=c=>caseUrl(c.id)+'&part=work&sample=issue'
// One sheet of the pad: what went wrong, what we changed, and the work itself to try.
function story(t,i,n){
 const c=findCase(t.seq[i]),m=stories[c.id],w=piece(c),more=t.tabs[i+1]
 return `<div class="set-sheet" data-item="${c.id}">
   <div class="set-view">
    <div class="set-compare" role="group" aria-label="对比两次运行"><button type="button" data-shot="1" aria-pressed="${n===1}">原问题</button><button type="button" data-shot="2" aria-pressed="${n===2}">调整后</button></div>
    <div class="set-picture">${scene(c,n)}</div>
   </div>
   <div class="set-words">
    <p class="set-by"><span class="slip-no">${c.id.toUpperCase()}</span><span>${esc(w.title)}</span><span>${esc(w.role)}使用</span></p>
    <h2>${heading(m.title)}</h2>
    <p>${storyLine(m.found)}</p>
    <h3>做了什么调整</h3><p>${storyLine(m.design)}</p>
    <div class="set-try"><a class="btn accent" data-visit="${c.id}" href="${links(c)}">试用这件作品</a><button type="button" data-seq-reel aria-haspopup="dialog">${icon('play',14)}66 秒短片</button></div>
    <p class="set-take">可带走${esc(w.output)}。</p>
   </div>
  </div>
  <div class="set-tear"><div><p>${esc(c.brand)}业务研究，配套程序「${esc(c.m.title)}」</p><a class="inline" data-visit="${c.id}" href="${caseUrl(c.id)}">完整案例与依据</a><a class="inline" href="#solutions?work=${c.id}">这件作品怎么计费</a></div>
  ${more?`<button type="button" class="btn" data-next>撕到下一张：${esc(more)}</button>`:`<a class="btn" href="${library}">这本看完了，再挑一本</a>`}</div>`
}
function pad(t){
 const c=findCase(t.seq[t.key==='s09'?2:0])
 const terms=t.seq.flatMap(id=>{const item=findCase(id),w=piece(item);return [id,t.lead,t.next,stories[id].title,stories[id].found,stories[id].design,item.brand,item.name,w.title,w.role,w.output,item.m.title,handoffs[id].trade]})
 return `<a class="sets-item" data-section="${groupOf(t)}" data-terms="${esc(terms.join(' ').toLowerCase())}" href="${url(t)}">${t.seq.slice(1).map((_,i)=>`<i class="ply-${i+2}"></i>`).reverse().join('')}<span class="pad-face"><img loading="lazy" src="./assets/scenes/${c.id}-1.webp" alt="" width="1130" height="678"><span class="pad-name"><b class="slip-no">${t.key.slice(1)}</b>${esc(t.name)}</span><strong>${heading(t.title)}</strong><span class="pad-steps">${t.tabs.map((x,i)=>`<em class="ply-${i+1}">${esc(x)}</em>`).join('')}</span></span></a>`
}
function catalog(){
 const cards=keys=>keys.split(' ').map(k=>pad(topics.find(t=>t.key===k))).join('')
 return `<div class="lb-page pads">${shelfHead('sets','行业选读',`<p>15 个专题，按工作中的问题来选。每本两到三个案例，可以在线试用，也可以下载发给同事。</p><p>公开资料研究，国文原型，模拟数据。</p>`)}
 <div class="wrap pads-find">
  <label class="lb-search"><span class="sr-only">搜索专题与案例</span>${icon('search',19)}<input type="search" maxlength="72" placeholder="搜业务、产品或企业" autocomplete="off"></label>
  <select aria-label="筛选业务类别"><option value="">全部业务</option>${groups.map(([v])=>opt(v,v,'')).join('')}</select>
  <button type="button" class="lb-reset" data-all>${icon('reset',16)}清空</button><span role="status">15 个专题</span>
 </div>
 <div class="wrap shelves">${groups.map(([name,keys])=>`<section class="shelf" data-pads="${keys.split(' ').length}"><h2>${name}</h2><div class="shelf-row">${cards(keys)}</div></section>`).join('')}</div>
 <div class="wrap pads-empty" hidden><div class="slip lb-blank"><h2>架上没有这样的专题</h2><p>换个关键词，或者清空条件再选一次。</p><button type="button" class="btn accent" data-all>${icon('reset',16)}清空条件</button></div></div></div>`
}
// Keep the user's filter only in memory. Booking links receive the case identifier alone.
let currentSearch='',currentGroup=''
function bindCatalog(){
 const q=$('.pads-find input'),type=$('.pads-find select'),status=$('.pads-find [role=status]')
 const cards=$$('.sets-item').map(el=>({el,key:(el.textContent+' '+el.dataset.section+' '+el.dataset.terms).toLowerCase()}))
 showCurrent()
 function filter(){
  currentSearch=q.value
  currentGroup=type.value
  const terms=q.value.toLowerCase().trim().split(/\s+/)
  let shown=0
  for(const {el,key} of cards){
    el.hidden=!!(type.value&&type.value!==el.dataset.section)||terms.some(term=>!key.includes(term))
    if(!el.hidden)shown++
  }
  for(const s of $$('.shelf'))s.hidden=!$('.sets-item:not([hidden])',s)
  status.textContent=shown+' 个专题'
  $('.pads-empty').hidden=!!shown
 }
 q.value=currentSearch;type.value=currentGroup;filter()
 q.oninput=filter;type.onchange=filter
 $$('[data-all]').forEach(b=>b.onclick=()=>{q.value=type.value='';filter();q.focus()})
}
export function series(p){
 const t=topics.find(t=>p.get('set')===t.key)
 if(!t)return {html:catalog(),title:'行业选读 · 15 个业务专题',bind:bindCatalog}
 let idx=Math.max(0,t.seq.findIndex((_,i)=>String(i+1)===p.get('step')))
 const n=p.get('state')==='fixed'?2:1
 const html=`<div class="lb-page set-page"><div class="wrap set-bar"><a class="inline" href="${library}">全部 15 个专题</a>${switcher(t)}</div>
 <header class="wrap set-head"><div><h1>${heading(t.title)}</h1><p>${esc(t.lead)}</p></div>
  <section class="set-send"><h2>发给同事看</h2>${file(t,'html','互动版，'+(t.seq.length*2)+' 件作品')}${file(t,'pdf',t.seq.length+' 页 PDF')}<p>电脑浏览器可离线试用。手机阅读建议先看 PDF。</p></section></header>
 <div class="wrap set-pad" data-left="${t.seq.length-1-idx}">${steps(t,idx)}<div class="sr-only" role="status" data-read-status></div>
 <div class="set-stack"><i class="ply-3"></i><i class="ply-2"></i><div id="sets-story" class="slip ply-${idx+1}">${story(t,idx,n)}</div></div></div>
 <section class="wrap set-next"><h2>下一次拿什么来试？</h2><p>${esc(t.next)}</p>
 <p class="set-credit">${esc(t.name)}专题由国文自研，样本为模拟。每例取材自独立的公开业务资料，公司、订单与岗位之间的衔接是情境推演。原型结果来自模拟样本，实际收益需要另行验证。</p></section></div>`
 return {html,title:t.name+' · 行业选读',bind(){
  const shell=$('#sets-story'),holder=$('.set-pad'),tabs=$$('.set-steps [data-seq]')
  $('.set-switch select').onchange=e=>{const next=topics.find(a=>e.target.value===a.key);if(next)location.hash=url(next)}
  // The next sheet must already carry its picture when the top one comes off.
  const ready=i=>{for(const k of [1,2])if(t.seq[i])new Image().src=`./assets/scenes/${t.seq[i]}-${k}.webp`}
  ready(idx);ready(idx+1)
  function mark(state){rememberPage(url(t,idx)+(state===2?'&state=fixed':''))}
  function turn(pos,focus){
   if(idx===pos)return
   const back=pos<idx
   idx=pos
   for(const b of tabs)b.setAttribute('aria-pressed',String(+b.dataset.seq===pos))
   tear(shell,()=>{shell.className='slip ply-'+(pos+1);shell.innerHTML=story(t,pos,1);holder.dataset.left=t.seq.length-1-pos},{back})
   $('[data-read-status]').textContent=t.tabs[pos]+'，'+stories[t.seq[pos]].title
   mark(1);ready(pos+1)
   if(focus){tabs[pos].focus({preventScroll:true});if(holder.getBoundingClientRect().top<0)holder.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'})}
  }
  for(const b of tabs)b.onclick=()=>turn(Number(b.dataset.seq))
  shell.onclick=e=>{
   const c=findCase(t.seq[idx])
   const compare=e.target.closest('[data-shot]')
   if(compare){
    const s=Number(compare.dataset.shot)
    if(compare.getAttribute('aria-pressed')==='true')return
    for(const b of $$('[data-shot]',shell))b.setAttribute('aria-pressed',String(b===compare))
    const picture=$('.set-picture',shell)
    picture.innerHTML=scene(c,s)
    if(!calm())picture.firstElementChild.animate([{opacity:.25},{opacity:1}],{duration:260})
    mark(s)
   }
   if(e.target.closest('[data-next]'))turn(idx+1,true)
   if(e.target.closest('[data-seq-reel]'))openReel(c)
   const target=e.target.closest('[data-visit]')
   if(target&&!e.ctrlKey&&!e.metaKey)try{sessionStorage.setItem('gw:last',JSON.stringify({hash:url(t,idx)+($('[data-shot="2"]',shell).getAttribute('aria-pressed')==='true'?'&state=fixed':''),scroll:window.scrollY,id:c.id}))}catch{}
  }
 }}
}
