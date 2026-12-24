import {$,$$,esc,icon,caseUrl,overlay,opt} from './common.js'
import {projects,findCase} from './models.js'
import {groups} from '../data/field-guide.js'
import {evaluate} from './solutions/schema.js'
import {showReplay} from './workbench.js'
import {heading} from './shelf.js'
import {stories} from '../data/field-stories.js'
import {piece} from './studio/selection.js'
import {handoffs} from '../data/handoffs.js'
import {calm} from './ply/parts.js'
const vertical=()=>matchMedia('(max-width:700px) and (orientation:portrait)').matches
const url=(c,v)=>'./assets/film/'+c.id+(v?'-v':'-h')+'.mp4'
const cover=(c,v)=>'./assets/cover/'+c.id+(v?'-v':'-h')+'.webp'
const filmLink=c=>'#films?case='+c.id
const line='<i class="fm-line" aria-hidden="true"><i></i></i>'
function options(c,v){
 return `<div class="fm-options"><div role="group" aria-label="画面方向"><button type="button" data-format="h" aria-pressed="${!v}">横版</button><button type="button" data-format="v" aria-pressed="${v}">竖版</button></div><a class="inline" href="${url(c,v)}" download="${c.brand}-${c.m.title}-独立模拟-${v?'竖版':'横版'}.mp4">${icon('save',16)}下载短片</a></div>`
}
function movie(c,v){
 return `<div class="fm-frame ${v?'is-tall':''}"><video muted controls playsinline preload="auto" poster="${cover(c,v)}" data-file="${url(c,v)}" aria-label="${c.m.title}，独立模拟，24 秒无声演示" aria-describedby="film-description"></video></div>`
}
function description(c){
 const r=evaluate(c.m,c.m.samples[0]),changes=c.m.fields.filter(f=>c.m.samples[0][f.key]!==c.m.samples[1][f.key]).map(f=>f.label+'改为'+String(c.m.samples[1][f.key]).replace(/^(?=[\dA-Z])/i,' ')+(f.unit||'')).join('，')
 return esc([c.input,r.issues.join('。')+'。',changes+'。',c.review].join(''))
}
function player(c,v){
 return `<div class="fm-player">${movie(c,v)}${options(c,v)}<div class="fm-error" hidden role="status">此处暂时无法播放短片。可下载 MP4，或打开分步演示。</div></div>`
}
// The programme fills in as the film runs. Each row covers its own stretch of the film.
function programme(video,rows,starts,length,change=()=>{}){
 let frame,now=-1
 const draw=()=>{
  const t=video.currentTime||0,end=video.duration||length
  const at=starts.findLastIndex(s=>t>=s-.05)
  rows.forEach((row,i)=>{const from=starts[i],to=starts[i+1]??end;$('.fm-line>i',row).style.transform=`scaleX(${Math.max(0,Math.min(1,(t-from)/(to-from)))})`})
  if(at!==now){now=at;rows.forEach((row,i)=>{const b=$('button',row);if(!b)return;if(i===at)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});change(at)}
 }
 const run=()=>{draw();if(video.isConnected&&!video.paused&&!video.ended)frame=requestAnimationFrame(run)}
 video.addEventListener('play',()=>{cancelAnimationFrame(frame);run()})
 for(const e of ['seeked','pause','ended','timeupdate'])video.addEventListener(e,draw)
 draw()
 return draw
}
// Several static origins serve the entire MP4 even when a byte range is requested.
// Only load the chosen short rendition. Seek and switch locally, release on navigation.
async function attachFilm(video){
 const file=video.dataset.file,controller=new AbortController()
 let objectUrl
 const watch=new MutationObserver(()=>{
  if(video.isConnected)return
  watch.disconnect()
  controller.abort()
  if(objectUrl){
   // WebKit can still be completing the final frame when a route is removed.
   video.onerror=video.onloadedmetadata=null
   video.pause();video.removeAttribute('src');video.load()
   setTimeout(()=>URL.revokeObjectURL(objectUrl),2500)
  }
 })
 watch.observe(document.body,{subtree:true,childList:true})
 try{
  let blob
  if(globalThis.gwOfflineMedia)blob=await globalThis.gwOfflineMedia(file)
  else{
   const response=await fetch(file,{signal:controller.signal})
   if(!response.ok)throw Error('视频资源不可用')
   blob=await response.blob()
   if(!blob.size||!['video/mp4','application/octet-stream'].includes(blob.type.split(';')[0]))throw Error('视频格式有误')
   if(blob.type!=='video/mp4')blob=blob.slice(0,blob.size,'video/mp4')
  }
  if(!video.isConnected)return
  objectUrl=URL.createObjectURL(blob)
  video.src=objectUrl+'#'+file.split('/').pop()
 }catch(error){watch.disconnect();throw error}
}
function bindPlayer(base,c,autoplay=false,follow=()=>{}){
 const zone=$('.fm-player',base),msg=$('.fm-error',zone)
 let current=0
 async function start(play){
  const video=$('video',zone)
  video.muted=true
  video.onerror=()=>{if(video.isConnected)msg.hidden=false}
  video.onloadedmetadata=()=>{if(current>0&&current<video.duration)video.currentTime=current}
  try{await attachFilm(video)}catch{if(video.isConnected)msg.hidden=false;return}
  if(!video.isConnected)return
  if(video.readyState>=1&&current>0&&current<video.duration)video.currentTime=current
  if(video.isConnected&&video.error)msg.hidden=false
  follow(video)
  if(play)video.play().catch(()=>{if(video.isConnected&&video.error)msg.hidden=false})
 }
 zone.addEventListener('click',e=>{
  const b=e.target.closest('[data-format]')
  if(!b||b.getAttribute('aria-pressed')==='true')return
  const v=b.dataset.format==='v',prev=$('video',zone),play=!prev.paused
  current=prev.currentTime||0;prev.pause();prev.onerror=null
  $('.fm-frame',zone).outerHTML=movie(c,v)
  $('.fm-options',zone).outerHTML=options(c,v)
  msg.hidden=true
  start(play)
  $('[data-format][aria-pressed=true]',zone).focus({preventScroll:true})
 })
 start(autoplay&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
}
export function openMovie(c){
 const dlg=overlay(`<section class="fm-box is-wide"><div class="fm-media">${player(c,vertical())}</div>
 <div class="fm-side"><header><h2>${esc(c.m.title)}</h2><button type="button" data-close aria-label="关闭短片">${icon('close',24)}</button></header>
 <p>${esc(c.brand)}业务研究。独立模拟，24 秒，静音。</p><p id="film-description" class="sr-only">${description(c)}</p>
 <div class="fm-acts"><button type="button" class="btn accent" data-show-steps>分步演示</button><a class="inline" href="${filmLink(c)}">全部短片</a></div></div></section>`,()=>{$('video',dlg)?.pause()})
 dlg.classList.add('fm-dialog');dlg.setAttribute('aria-label',c.m.title+'演示短片')
 bindPlayer(dlg,c,true)
 $('[data-show-steps]',dlg).onclick=()=>{dlg.addEventListener('close',()=>showReplay(c),{once:true});dlg.close()}
}
function rows(c,k='',s=''){
 const cs=projects.filter(a=>(!k||a.group===k)&&[a.brand,a.name,a.city,a.m.title,a.groupName,a.m.question].join(' ').toLowerCase().includes(s.trim().toLowerCase()))
 return cs.length?cs.map(a=>`<a href="${filmLink(a)}"${c.id===a.id?' aria-current="page"':''}><span class="slip-no">${a.id.slice(3)}</span><b>${a.m.title}</b><small>${a.brand}，${a.city}</small>${a.id===c.id?line:''}</a>`).join(''):'<p>节目单上没有这一部。请换一个关键词或行业。</p>'
}
const count=(k,s)=>(rows({},k,s).match(/<a /g)||[]).length
const filters={sector:'',q:''}
export function cinema(p){
 const c=findCase(p.get('case'))||projects[0],prev=projects[(c.n+38)%40],next=projects[c.n%40]
 const html=`<div class="lb-page fm-page">
  <div class="wrap lb-trail"><a class="inline" href="#demo">产品演示</a><a class="inline" href="#show?part=works">连续播放 40 件作品</a></div>
  <header class="wrap fm-head"><div><p class="fm-by"><span class="slip-no">${c.id.toUpperCase()}</span><span>${c.brand}</span><span>${c.industry}</span></p><h1>${c.m.title}</h1></div>
   <div><p>${c.m.question}</p><div class="fm-acts"><a class="btn accent" href="${caseUrl(c.id)}">打开工作台</a><button type="button" class="inline" data-show-steps>分步演示</button></div></div></header>
  <section class="fde-sheet"><div class="wrap fm-grid">
   <div class="fm-now">${player(c,vertical())}
    <nav class="fm-browse" aria-label="前后短片"><a href="${filmLink(prev)}">上一部<span>${prev.m.title}</span></a><a href="${filmLink(next)}" data-next-film>下一部<span>${next.m.title}</span></a></nav></div>
   <aside class="fm-list" aria-label="企业短片目录"><header><h2>节目单</h2><p role="status"></p></header>
    <div class="fm-search"><input aria-label="搜索短片" type="search" maxlength="50" placeholder="搜企业或工序" value="${esc(filters.q)}"><select aria-label="短片行业">${opt('','全部行业',filters.sector)}${Object.entries(groups).map(([k,v])=>opt(k,v.name,filters.sector)).join('')}</select></div>
    <nav aria-label="切换短片"></nav>
    <button type="button" class="lb-reset" data-clean>${icon('reset',16)}清空筛选</button></aside>
  </div></section>
  <section class="wrap fm-words"><h2>片子里说了什么</h2><div><p id="film-description">${description(c)}</p><p class="fm-note">每部 24 秒，无声。内容为虚构来件和模拟流程，未在该企业实施。</p></div></section></div>`
 function bind(){
  const page=$('.fm-page'),list=$('.fm-list nav',page),q=$('.fm-search input',page),select=$('.fm-search select',page)
  let draw=()=>{}
  const update=()=>{
   filters.sector=select.value;filters.q=q.value
   list.innerHTML=rows(c,filters.sector,filters.q);list.scrollTop=0
   const n=count(filters.sector,filters.q);$('.fm-list [role=status]',page).textContent=n+' 部模拟短片'
   draw()
  }
  update()
  bindPlayer(page,c,true,video=>{
   draw=()=>{const bar=$('.fm-line>i',list);if(bar)bar.style.transform=`scaleX(${video.duration?video.currentTime/video.duration:0})`}
   const run=()=>{draw();if(video.isConnected&&!video.paused&&!video.ended)requestAnimationFrame(run)}
   video.addEventListener('play',run)
   video.addEventListener('timeupdate',()=>draw())
   video.addEventListener('ended',()=>$('[data-next-film]',page).classList.add('is-due'))
   run()
  })
  $('[data-show-steps]',page).onclick=()=>{$('video',page).pause();showReplay(c)}
  q.oninput=select.onchange=update
  $('[data-clean]',page).onclick=()=>{select.value='';q.value='';update()}
  const link=$('[aria-current]',list)
  if(link&&link.offsetTop+link.offsetHeight>list.clientHeight)list.scrollTop=Math.max(0,link.offsetTop-list.clientHeight*.34)
 }
 return {html,title:c.brand+' · 演示短片',active:'demo',bind}
}
export function openReel(c){
 const w=piece(c),s=stories[c.id],link='./assets/reel/'+c.id+'.mp4'
 const lines=[['模拟来件',s.request],['原来怎么做',s.before.join('，')],['哪里出了问题',s.found],['国文做的原型',s.design],['交给下一岗',handoffs[c.id].pass],['试点看什么',s.kpi],['建议复测',s.next]]
 const parts=[[0,'看需求'],[14,'操作原型'],[39,'调整方案'],[57,'准备复测']]
 const dlg=overlay(`<section class="fm-box is-reel"><div class="fm-media"><video muted playsinline controls preload="metadata" aria-label="${esc(w.title)}的 66 秒无声演示" aria-describedby="reel-summary" data-file="${link}"></video>
   <p role="status" data-movie-error hidden>当前浏览器无法播放。可下载短片或查看下方文字版。</p></div>
  <div class="fm-side"><header><p class="fm-by"><span class="slip-no">${c.id.toUpperCase()}</span><span>${esc(c.brand)}业务研究</span></p><button type="button" data-close aria-label="关闭案例影片">${icon('close',22)}</button></header>
  <h2>${heading(s.title)}</h2><p>${esc(w.title)}，国文独立演示。66 秒，无声，有字幕。</p>
  <ol class="fm-parts is-short">${parts.map(([sec,t])=>`<li><button type="button" data-tick="${sec}"><b>${t}</b><small>${sec} 秒</small></button>${line}</li>`).join('')}</ol>
  <div class="fm-acts"><button type="button" class="btn accent" data-to-case>动手试一遍</button><a class="inline" href="${link}" download="国文-${c.id}-${esc(w.title)}.mp4">${icon('save',16)}下载 MP4</a></div>
  <details><summary>查看文字版</summary><dl id="reel-summary">${lines.map(([k,t])=>`<div><dt>${k}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl></details></div></section>`)
 dlg.classList.add('fm-dialog');dlg.setAttribute('aria-label',s.title)
 const v=$('video',dlg),error=$('[data-movie-error]',dlg)
 const fail=()=>{if(v.isConnected)error.hidden=false}
 v.onerror=fail
 programme(v,$$('.fm-parts li',dlg),parts.map(x=>x[0]),66)
 let tick=null
 const seek=()=>{if(v.readyState>=1&&tick!==null){v.currentTime=tick;tick=null;v.play().catch(()=>{})}}
 // The film is upright and the scene pictures are not, so a still page rests on the film's own first picture.
 v.onloadedmetadata=()=>{if(calm()&&tick===null)v.currentTime=.5;seek()}
 dlg.addEventListener('close',()=>v.pause(),{once:true})
 $$('[data-tick]',dlg).forEach(b=>b.onclick=()=>{
  tick=Number(b.dataset.tick);seek()
  if(matchMedia('(max-width:740px) and (orientation:portrait)').matches)dlg.scrollTop=0
 })
 $('[data-to-case]',dlg).onclick=()=>{
  dlg.addEventListener('close',()=>{
   if($('[data-studio="'+c.id+'"]'))$('[data-start-live]').click()
   else location.hash=caseUrl(c.id)+'&part=work'
  },{once:true})
  dlg.close()
 }
 attachFilm(v).then(()=>{if(v.isConnected&&!calm())v.play().catch(()=>{})}).catch(fail)
}

// Use the same program and sample behind each chapter. Load the film only on request.
const cuts=[
 ['gw-01',0,'包装打样','抽拉盒为什么装不下？','外套宽 160 毫米。侧板和滑动间隙占去 10 毫米，内径只剩 150 毫米。装 154 毫米宽的样品还差 4 毫米。放宽到 170 毫米，单侧留出 3 毫米。'],
 ['gw-26',15,'巡展仓管','收齐六件，怎么还少了一台？','清点总数会漏掉换错的机身。对照出库序列号复扫，认出 CM-48 与 CM-41 的差别。找回原件后导出核对清单和箱位图。'],
 ['gw-08',30,'设备支持','找蓝牙驱动先看哪张照片？','连接向导按铭牌和接口分流。演示机型的蓝牙是选配，先看机身接口照片或配置单，再把型号、系统和所选接口交给客服。'],
 ['gw-34',45,'舞台工程','推一个通道，隔壁的灯也会动？','单灯改用 15 通道，间距仍为 9，相邻两灯就会占用 6 个相同地址。把间距改为 15，预演图和地址表一并更新。']
]
export function openBriefFilm(){
 const file='./assets/brand/field-demo.mp4',tryUrl=id=>caseUrl(id)+'&part=work&sample=issue'
 const dlg=overlay(`<section class="fm-box is-brief"><div class="fm-media"><video controls muted playsinline preload="metadata" poster="./assets/brand/field-demo.jpg" data-file="${file}" aria-label="四个行业案例演示，65 秒，配乐和画面字幕" aria-describedby="brief-access"></video>
   <p hidden data-lost role="status">暂时无法加载短片。可展开文字版或直接打开对应作品。</p></div>
  <div class="fm-side"><header><h2 id="brief-film-name">65 秒看四个案例</h2><button type="button" data-close aria-label="关闭作品选集">${icon('close',22)}</button></header>
   <p id="brief-access">国文自研，模拟数据。选一段看，或直接试用。</p>
   <a class="btn accent fm-try" href="#cases" data-current-work>试用本段作品</a>
   <ol class="fm-parts">${cuts.map(([id,sec,kind,title])=>`<li data-chapter="${id}"><button type="button" data-at="${sec}" aria-label="从 ${sec} 秒播放，${kind}，${title}"><span class="slip-no">${id.toUpperCase()}</span><b>${title}</b><small>${kind}</small></button><a class="inline" aria-label="试用${piece(findCase(id)).title}" href="${tryUrl(id)}">试用</a>${line}</li>`).join('')}</ol>
   <div class="fm-acts"><a class="btn ghost" href="#cases" data-gallery>全部 40 个案例</a><a class="inline" href="${file}" download="国文信息科技-四个行业案例演示.mp4">${icon('save',16)}下载短片</a></div>
   <details><summary>看文字版</summary><dl>${cuts.map(([id,sec,kind,title,desc])=>`<div><dt>${kind}，${piece(findCase(id)).title}</dt><dd>${desc}</dd></div>`).join('')}</dl></details>
  </div></section>`)
 dlg.classList.add('fm-dialog');dlg.setAttribute('aria-labelledby','brief-film-name')
 const v=$('video',dlg),items=$$('[data-chapter]',dlg)
 let target=null
 const canPlay=()=>v.isConnected&&dlg.open
 const start=()=>{
  if(!canPlay()||v.readyState<1||target===null)return
  v.currentTime=target;target=null
  v.play().catch(()=>{})
 }
 const fail=()=>{if(canPlay())$('[data-lost]',dlg).hidden=false}
 programme(v,items,cuts.map(x=>x[1]),65,i=>{
  const jump=$('[data-current-work]',dlg),id=cuts[Math.max(0,i)][0]
  jump.href=tryUrl(id);jump.textContent='试用'+piece(findCase(id)).title
 })
 v.muted=true;v.onerror=fail;v.onloadedmetadata=start
 items.forEach(li=>{
  const b=$('[data-at]',li)
  b.onclick=()=>{
   target=Number(b.dataset.at);start()
   if(matchMedia('(max-width:740px) and (orientation:portrait)').matches)dlg.scrollTop=0
  }
 })
 $('[data-gallery]',dlg).addEventListener('click',()=>dlg.close())
 dlg.addEventListener('close',()=>v.pause(),{once:true})
 attachFilm(v).then(()=>{
  if(!canPlay()||target!==null)return
  if(!calm())v.play().catch(()=>{})
 }).catch(fail)
}
