import {$,$$,icon,esc,rememberPage} from './common.js'
import {home,bindHome,navFooter} from './home.js'
import {refreshLinks,topic} from './topics.js'
import {findCase} from './models.js'
import {stamp} from './ply/parts.js'
const main=$('#main'),header=$('.head'),menu=$('#menu'),mobile=$('#mobile'),quick=$('.quick'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
const bootHash=main?.dataset?.initialHash
if(!location.hash&&bootHash&&location.protocol!=='file:'){
 history.replaceState(history.state,'','/'+bootHash)
}else if(!location.hash&&location.search&&location.protocol!=='file:'){
 const sp=new URLSearchParams(location.search),qc=sp.get('case'),qs=sp.get('solution')
 if(qc&&findCase(qc))history.replaceState(history.state,'','/#cases?case='+encodeURIComponent(qc))
 else if(qs)history.replaceState(history.state,'','/#solutions?solution='+encodeURIComponent(qs))
}
$('#footer').innerHTML=navFooter()
mobile.innerHTML=$('.main-nav').innerHTML+'<a href="#cases">按行业查案例</a><a href="#solutions">范围与预算</a><a href="#demo">工具演示</a><a href="#films">演示短片</a><a href="#cases?type=sample">轻量样板</a><a href="#cases?view=refs">作品与来源</a><a href="#delivery?part=booking">申请沟通</a>'
quick.innerHTML=`<a href="#cases">${icon('grid',17)}行业案例</a><button type="button" class="quick-trial-btn" data-quick-connect style="font:inherit;color:var(--ink);display:inline-flex;align-items:center;justify-content:center;gap:6px">${icon('copy',16)}旧单试跑</button><a class="book" href="#diagnosis">免费初诊</a>`
function toggle(on){menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'关闭导航':'打开导航');mobile.hidden=!on;header.classList.toggle('expanded',on)}
menu.onclick=()=>toggle(mobile.hidden)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mobile.hidden){toggle(false);menu.focus()}})
document.addEventListener('focusin',e=>{if(!mobile.hidden&&!header.contains(e.target))toggle(false)})
window.addEventListener('resize',()=>{if(innerWidth>960)toggle(false)})
let tick=false,scrollPos=new Map(),pageKey=location.hash||'#home'
if('scrollRestoration' in history)history.scrollRestoration='manual'
function scrollState(){
 tick=false
 const y=scrollY
 header.classList.toggle('scrolled',y>28)
 const media=$('.ice-art')
 if(media&&!reduced.matches&&innerWidth>700)media.style.setProperty('--depth',Math.min(y,innerHeight)*.16+'px')
 if(location.hash===pageKey)scrollPos.set(pageKey,y)
}
window.addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(scrollState)}},{passive:true})
const typed=()=>{let h=location.hash;try{h=decodeURIComponent(h)}catch{}return h.length>60?h.slice(0,60)+'…':h}
const errorPage=()=>`<section class="wrap section lost"><div class="slip"><h1>没有找到这个页面</h1><p>地址可能写错了，也可能页面已经换了位置。<br>可以按企业简称或业务关键词，到案例里再找一次。</p><dl><dt>您打开的地址</dt><dd>${esc(typed())}</dd></dl>${stamp('查无此页')}<div class="link-group"><a class="btn accent" href="#cases">查找案例</a><a href="#home" class="inline">回到首页</a></div></div></section>`
let request=0,currentTarget,disconnect
async function render(restore=false){
 let id=++request
 toggle(false)
 for(const modal of $$('dialog[open]'))modal.close()
 const [route,query='']=(location.hash.slice(1)||'home').split('?'),p=new URLSearchParams(query)
 const c=findCase(p.get('case')),type=p.get('type')
 let urlKey=location.hash||'#home'
 const pos=restore?scrollPos.get(urlKey):0
 if(route==='delivery'&&document.body.dataset.page==='delivery'&&$('.delivery')&&topic(route,p)===main.dataset.context&&main.dataset.inspection===(p.get('kind')||'')){
   const part=p.get('part')
   currentTarget=['assure','pilot','data','process','modes','budget','booking'].includes(part)?'#'+part:''
   if(part==='budget'&&$('.economy'))$('.economy').open=true
   pageKey=urlKey
   if(pos)window.scrollTo(0,pos)
   else if(currentTarget)$(currentTarget).scrollIntoView({block:'start'})
   else window.scrollTo(0,0)
   scrollState()
   return
 }
 let active=route,title='企业 AI 工程与 FDE 驻场交付',html,bind,scrollTarget
 if(route==='home'){html=home();bind=bindHome;if(p.get('part')==='work')scrollTarget='#work'}
 else if(route==='solutions'){
  const x=await import('./offer-ui.js')
  ;({html,title,bind,scrollTarget}=x.solutions(p))
 }else if(route==='benchmarks'){
  const x=await import('./benchmarks.js')
  ;({html,title,bind,scrollTarget}=x.benchmarks(p))
 }else if(route==='project'&&p.get('name')==='intake'){
  const x=await import('./intake.js')
  ;({html,title,bind}=x.intake());active='cases'
 }else if(route==='project'){
  const x=await import('./portfolio.js')
  ;({html,title,bind}=x.product(p));active='cases'
 }else if(route==='services'||route==='about'){
  const x=await import('./company.js')
  ;({html,title,bind,scrollTarget}=x.company(route,p))
 }else if((route==='cases'||route==='demo')&&p.has('case')){
  if(c){const x=await import('./library.js');html=x.detail(c,route==='demo');bind=()=>{
   if(route==='cases'&&p.get('sample')==='issue'){
    const work=$('[data-mount-work]',main)
    if(work)work.dataset.wanted='1'
   }
   return x.bindDetail(c)
  };title=c.brand+' · '+(route==='demo'?c.m.title:x.caseTitle(c));if(route==='cases'&&p.get('part')==='work')scrollTarget='#work-model'}
 }else if(route==='cases'){
  if(p.get('view')==='sets'){
   const x=await import('./series.js')
   ;({html,title,bind}=x.series(p))
  }else if(p.get('view')==='refs'||p.get('view')==='methods'||p.has('focus')||['transfer','demo','sample','own','joint'].includes(type)||p.has('industry')&&!type){
   const x=await import('./research.js')
   ;({html,title,bind,active,scrollTarget}=x.research(p))
  }else{const x=await import('./library.js');html=x.library(p);bind=()=>x.bindLibrary(p);title='行业应用案例'}
  }else if(route==='show'){
  const x=await import('./show/page.js')
  ;({html,title,bind,active}=await x.show(p))
 }else if(route==='films'){
  const x=await import('./films.js')
  ;({html,title,bind,active}=x.cinema(p))
 }else if(route==='demo'){
  const x=await import('./tools.js')
  ;({html,title,bind}=x.toolPage(p))
 }else if(route==='diagnosis'){
  const x=await import('./assessment.js')
  ;({html,title,bind}=x.assessment(p,restore))
 }else if(route==='delivery'){
  const x=await import('./diagnosis.js')
  ;({html,title,bind,scrollTarget}=x.consult(route,p))
 }
 if(id!==request)return
 for(const v of $$('video',main))v.pause()
 if(typeof disconnect==='function')disconnect()
 main.innerHTML=html||errorPage()
 if(active?.startsWith('cases?'))active='cases'
 if(route==='services')active='solutions'
 main.dataset.context=topic(route,p)
 main.dataset.inspection=p.get('kind')||''
 document.body.dataset.page=route
 pageKey=urlKey
 document.title=(html?title:'未找到页面')+' · 国文信息科技'
 for(const n of $$('.main-nav a,.quick a,#mobile a')){
  const target=(n.dataset.origin||n.getAttribute('href')).slice(1)
  // The films open first. Their detail pages keep the same item lit.
  if(target===active||n.dataset.route===active)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')
 }
 currentTarget=scrollTarget
 refreshLinks(route,p)
 const primary=$('.nav-cta'),workSelected=route==='solutions'&&findCase(p.get('work'))
 primary.textContent='预约咨询'
 const direct=route==='cases'&&c&&$('.try-fold',main)
 const inspectWork=route==='delivery'&&c&&p.get('kind')==='work'
 const mobileBook=$('#mobile [data-gw-book]')||$('#mobile a[href^="#delivery?part=booking"]')
 if(mobileBook)mobileBook.dataset.gwBook='1'
 const mid=$('.quick a:nth-child(2)')
 if(mid){
  if(!mid.dataset.initial)mid.dataset.initial=mid.innerHTML
  mid.innerHTML=direct?icon('play',16)+'试用样本':mid.dataset.initial
  mid.href=direct?'#demo?case='+c.id:'#cases?type=own'
  mid.onclick=direct?e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();$('[data-chapter="try-one"]').click()}}:null
 }
 if(direct||inspectWork){$('.quick .book').textContent='作品估价';$('.quick .book').href='#solutions?work='+c.id}
 if(direct||workSelected||inspectWork){
  const work=workSelected||c
  primary.textContent='预约作品';primary.href='#solutions?work='+work.id+'&part=contact'
  if(mobileBook)mobileBook.href=primary.href
  for(const a of $$('[data-pilot-link],.foot-nav a[href^="#delivery"]'))a.href='#delivery?case='+work.id+'&kind=work'
 }
 if(route==='solutions'&&findCase(p.get('work'))){const button=$('.quick .book');button.textContent='预约讨论';button.href=primary.href}
 $('.quick .book').onclick=route==='solutions'&&findCase(p.get('work'))?e=>{e.preventDefault();$('[data-book-piece]').click()}:null
 disconnect=bind?.()
 if(id>1)main.focus({preventScroll:true})
 if(pos)window.scrollTo(0,pos)
 else if(scrollTarget&&$(scrollTarget))$(scrollTarget).scrollIntoView({block:'start'})
 else window.scrollTo(0,0)
 scrollState()
}
let goingBack=false
window.addEventListener('popstate',e=>{goingBack=!!e.state?.seen})
window.addEventListener('hashchange',()=>{const restore=goingBack;goingBack=false;render(restore);rememberPage()})
window.addEventListener('gw-filter',()=>{pageKey=location.hash;scrollPos.set(pageKey,scrollY);const [route,query]=pageKey.slice(1).split('?');refreshLinks(route,new URLSearchParams(query))})
document.addEventListener('click',e=>{
 const qcTrigger=e.target.closest('[data-quick-connect]')
 if(qcTrigger){
  e.preventDefault()
  const activeHashCase=new URLSearchParams((location.hash.split('?')[1]||'')).get('case')||''
  const cid=qcTrigger.getAttribute('data-quick-connect')||activeHashCase
  import('./quick-connect.js').then(m=>m.openQuickConnect(cid))
  return
 }
 const shareTrigger=e.target.closest('[data-share-case]')
 if(shareTrigger){
  e.preventDefault()
  const cid=shareTrigger.getAttribute('data-share-case')
  const found=findCase(cid)
  const shareUrl=location.protocol==='file:'?location.href:(location.origin+'/c/'+encodeURIComponent(cid))
  const shareText=found?`【国文信息科技 · ${found.id.toUpperCase()}】${found.m.title}：${shareUrl}`:shareUrl
  const statusEl=shareTrigger.parentElement?.querySelector('[data-share-msg]')
  navigator.clipboard?.writeText(shareText).then(()=>{
   if(statusEl)statusEl.textContent='✓ 已复制独立分享链接，发到微信/飞书可直接展开本案预览卡片'
  }).catch(()=>{
   if(statusEl)statusEl.textContent=shareUrl
  })
  return
 }
 const trailer=e.target.closest('[data-brief-film]')
 if(trailer){
  import('./films.js').then(({openBriefFilm})=>{
   if(trailer.isConnected&&!document.querySelector('dialog[open]'))openBriefFilm()
  }).catch(()=>{if(trailer.isConnected){
    if(globalThis.gwOfflineMedia){trailer.textContent='重开离线目录后再试';return}
    location.href='./assets/brand/field-demo.mp4'
   }})
  return
 }
 const a=e.target.closest('a[href]')
 if(!header.contains(e.target)||a)toggle(false)
 if(e.defaultPrevented||!a||e.metaKey||e.ctrlKey||e.shiftKey)return
 if((a.classList.contains('nav-cta')||a.dataset.gwBook)&&$('[data-book-piece]')){e.preventDefault();$('[data-book-piece]').click();return}
 if(a.classList.contains('skip')){e.preventDefault();main.focus();return}
 if(document.body.dataset.page==='diagnosis'&&a.classList.contains('nav-cta')&&$('.callback')){
  e.preventDefault();$('.callback').scrollIntoView({block:'start'});return
 }
 if(a.getAttribute('href').startsWith('#')){
   scrollPos.set(location.hash||'#home',scrollY)
   if(a.hash===location.hash||(a.hash==='#home'&&!location.hash)){e.preventDefault();const behavior=reduced.matches?'instant':'smooth';if(currentTarget==='#budget'&&$('.economy'))$('.economy').open=true;if(currentTarget&&$(currentTarget))$(currentTarget).scrollIntoView({block:'start',behavior});else window.scrollTo({top:0,behavior})}
 }
})
render()
rememberPage()
