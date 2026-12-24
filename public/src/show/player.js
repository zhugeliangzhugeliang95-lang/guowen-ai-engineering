// Plays the films. Nothing here is a recording: on every tick the current film is asked for its
// picture at that instant, so pausing, jumping, resizing and full screen all stay exact.
import {clamp,mix,ramp} from './ease.js'
import {defs,esc} from './paint.js'
// Everything that matters in a scene stays inside one of these two areas, in drawing units.
const WIDE=[1120,520],TALL=[640,700]
const font="Guowen, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif"
const hand=`<div class="show-hand"><i></i><svg width="30" height="38" viewBox="-2 -2 30 38"><path d="M0 0V31L8 24L13.5 36.5L19.5 33.8L14 21.8L24.500 21Z" fill="#fff" stroke="#1b1d55" stroke-width="2" stroke-linejoin="round"/></svg></div>`
// Two layers can hold two works at once, and their drawings reuse ids.
const own=(html,mark)=>html.replace(/\bid="/g,'id="'+mark).replace(/url\(#/g,'url(#'+mark).replace(/href="#/g,'href="#'+mark)
// Captions break after punctuation, never in the middle of a word.
export const phrases=s=>s.match(/[^，。；？！：]+[，。；？！：]*”?/g).map(v=>`<span>${esc(v)}</span>`).join('')
const tint=html=>/fill="(#[0-9a-f]{6})"/i.exec(html)?.[1]||'#17375c'
// One picture surface. Give it a film and a size, then ask for any moment.
export function screen(layer,mark=''){
 let film,view,body,sheet,drawn,room=0,scale=1,aim,from,aimed
 return {
  // area: the free rectangle inside the layer. full: size of the whole layer. Both in CSS pixels.
  dress(next,area,full){
   film=next;drawn='';aim=from=[.9,.86];aimed=room=0
   if(!film.prepare){
    const fit=([w,h])=>Math.min(area.w/w,area.h/h),tall=fit(TALL)>fit(WIDE)*1.04,k=fit(tall?TALL:WIDE)
    view={tall,w:full.w/k,h:full.h/k,top:(area.y+area.h/2)/k}
    const left=-(area.x+area.w/2)/k
    layer.innerHTML=`<svg class="show-art" xmlns="http://www.w3.org/2000/svg" font-family="${font}" viewBox="${left} ${-view.top} ${view.w} ${view.h}"><g></g></svg>`
    body=layer.querySelector('g');return
   }
   const ratio=clamp(area.w/area.h,1.32,1.7),w=Math.min(area.w,area.h*ratio,1320),h=w/ratio,base=w<560?430:680
   view={w,h,near:w<560?1.35:1};scale=w/base
   layer.innerHTML=`<i class="show-glow"></i><div class="show-sheet${film.web?' is-web':''}" style="left:${area.x+(area.w-w)/2}px;top:${area.y+(area.h-h)/2}px;width:${w}px;height:${h}px"><div class="show-page"${film.web?` style="width:${base}px"`:''}></div>${film.web?hand:''}</div>`
   sheet=layer.querySelector('.show-sheet');body=layer.querySelector('.show-page')
  },
  paint(t){
   const r=film.frame(t,view),html=r.html??r
   if(html!==drawn){
    body.innerHTML=film.prepare?own(html,mark):html
    if(film.prepare&&!drawn)layer.style.setProperty('--glow',film.glow||tint(html))
    // The page keeps its first height, so switching tabs never makes it jump under the pointer.
    if(film.web&&!drawn){
     // Scroll far enough to work, never past the row of tabs.
     const tabs=body.querySelector('.web-tabs').getBoundingClientRect().top-body.getBoundingClientRect().top
     room=clamp(body.offsetHeight*scale-view.h,0,tabs*scale)
     body.style.setProperty('--page',body.offsetHeight+'px')
    }
    drawn=html
   }
   if(r.lens)body.firstElementChild.setAttribute('viewBox',r.lens)
   if(!film.web)return
   // A visitor scrolls the page, moves to a real button and presses it.
   body.style.transform=`translateY(${-room*r.push}px) scale(${scale})`
   const cursor=sheet.querySelector('.show-hand'),step=r.step
   if(step){
    const [k,v]=Object.entries(step.patch)[0],button=body.querySelector(`[data-switch="${k}"][data-value="${CSS.escape(v)}"]`)
    if(aimed!==step.at){aimed=step.at;from=aim}
    if(button&&t<step.at+.06){
     const b=button.getBoundingClientRect(),s=sheet.getBoundingClientRect()
     aim=[(b.left+Math.min(b.width*.62,120)-s.left)/s.width,(b.top+b.height*.58-s.top)/s.height]
    }
    const go=ramp(t,step.at-.85,step.at-.12),press=t>=step.at?clamp((t-step.at)/.5):0
    cursor.style.transform=`translate(${mix(from[0],aim[0],go)*view.w}px,${mix(from[1],aim[1],go)*view.h}px) scale(${clamp(view.w/640,.68,1.2)*(press>0&&press<.3?.88:1)})`
    cursor.style.setProperty('--press',button?press:0)
   }
   cursor.style.opacity=ramp(t,1.1,1.6)*(1-ramp(t,film.dur-.7,film.dur-.3))
  }
 }
}
export function mountPlayer(root,films,{start=0,keys=false,onScene=()=>{},onMove=()=>{}}={}){
 const $=q=>root.querySelector(q),media=matchMedia('(prefers-reduced-motion:reduce)')
 const stage=$('[data-stage]'),free=$('[data-free]'),cue=$('[data-cue]'),button=$('[data-toggle]'),strip=$('[data-strip]')
 const marks=[...root.querySelectorAll('[data-go]')]
 stage.innerHTML=`<svg width="0" height="0"><defs>${defs}</defs></svg><div class="show-layer"></div><div class="show-layer"></div>`
 const layers=[...stage.querySelectorAll('.show-layer')],screens=layers.map((n,i)=>screen(n,'ly'+i))
 let order=films.map((_,i)=>i),at=-1,film,t=0,line=-1,front=0,ticket=0
 let playing=!media.matches,fresh=true,busy=false,seen=true,dead=false,raf=0,last=0,shown=0,cost=0,browsing=-9e9,misses=0
 function areas(){
  const S=stage.getBoundingClientRect(),F=free.getBoundingClientRect()
  return [{x:F.left-S.left,y:F.top-S.top,w:Math.max(F.width,60),h:Math.max(F.height,60)},{w:S.width,h:S.height}]
 }
 function paint(){
  const start=performance.now()
  screens[front].paint(t)
  cost=cost*.9+(performance.now()-start)*.1
  mark()
 }
 function mark(){
  marks[at].style.setProperty('--k',clamp(t/film.dur).toFixed(4))
  const i=film.cues.findLastIndex(([a])=>a<=t+.001)
  if(i===line)return
  line=i
  const words=film.cues[i][1]
  cue.innerHTML='<span>'+phrases(words)+'</span>'
  // On the narrowest phones that can take a third line. Plain wrapping still fits in two.
  if(cue.offsetHeight>parseFloat(getComputedStyle(cue).minHeight)+3)cue.textContent=words
  if(!media.matches)cue.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.18,.8,.19,1)'})
 }
 function tick(now){
  raf=requestAnimationFrame(tick)
  const dt=Math.min(.3,Math.max(0,(now-last)/1000));last=now
  if(!film||busy)return
  t+=dt
  if(t>=film.dur){t=film.dur;return go(step(1),{dir:1})}
  // About 60 pictures a second is plenty, also on fast displays. A slow device draws fewer, so
  // buttons stay responsive, while the clock itself never slows down.
  if(now-shown<clamp(cost*1.7,12.5,90))return
  shown=now;paint()
 }
 const running=()=>playing&&seen&&!document.hidden&&!dead
 function spin(){
  cancelAnimationFrame(raf);raf=0
  if(running()){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function step(d){const i=order.indexOf(at);return i<0?order[0]:order[(i+d+order.length)%order.length]}
 function face(){
  root.classList.toggle('is-playing',playing)
  button.setAttribute('aria-label',playing?'暂停播放':'继续播放');button.title=playing?'暂停':'播放'
 }
 async function go(i,{dir}={}){
  const mine=++ticket,next=films[i]
  busy=true
  try{await next.prepare?.();misses=0}
  catch{
   if(dead||mine!==ticket)return
   if(++misses>3){cue.textContent='这一段没有加载出来，请检查网络后刷新页面。';playing=false;face();return spin()}
   return go(order[(order.indexOf(i)+1)%order.length],{dir})
  }
  if(dead||mine!==ticket)return
  busy=false
  const back=dir??(order.indexOf(i)>=order.indexOf(at)?1:-1),first=at<0
  if(at>=0)marks[at].removeAttribute('aria-current')
  at=i;film=next;line=-1;t=playing?0:film.poster;fresh=!playing;last=performance.now()
  front^=1
  // The heading waits until the old sheet has cleared it.
  const tell=()=>{if(!dead&&mine===ticket)onScene(next,i)}
  next.ply&&!first&&!media.matches&&back>0?setTimeout(tell,300):tell()
  layers[front].style.background=film.ply||''
  screens[front].dress(film,...areas());paint()
  marks[i].setAttribute('aria-current','true')
  follow(first)
  change(back,first)
  if(!first)onMove(film)
  // Have the next film ready before this one ends.
  films[step(1)].prepare?.().catch(()=>{})
 }
 function change(dir,first){
  const [a,b]=[layers[front^1],layers[front]],soft='cubic-bezier(.62,.02,.24,1)'
  for(const n of layers)for(const x of n.getAnimations())x.cancel()
  a.style.zIndex=0;b.style.zIndex=1
  if(first||media.matches){a.innerHTML='';b.animate([{opacity:0},{opacity:1}],{duration:media.matches?1:500});return}
  // Abilities sit on the sheets of one pad. Going on tears the top sheet off, going back lays it down.
  if(film.ply){
   const away={transform:'translate(-9%,-122%) rotate(-9deg)'},on={transform:'none'},pull={duration:760,easing:'cubic-bezier(.58,.02,.3,1)'}
   if(dir>0){a.style.zIndex=2;a.animate([on,away],{...pull,fill:'forwards'}).finished.then(()=>{a.innerHTML='';a.style.background=''},()=>{})}
   else b.animate([away,on],pull).finished.then(()=>{a.innerHTML='';a.style.background=''},()=>{})
   return
  }
  const far=film.prepare?58:3,duration=film.prepare?680:460
  a.animate([{opacity:1,transform:'none'},{opacity:film.prepare?.2:0,transform:`translateX(${-dir*far}%)`}],{duration,easing:soft,fill:'forwards'}).finished.then(()=>{a.innerHTML=''},()=>{})
  b.animate([{opacity:0,transform:`translateX(${dir*far}%)`},{opacity:1,transform:'none'}],{duration,easing:soft})
 }
 function follow(now){
  if(!strip||performance.now()-browsing<4000&&!now)return
  const n=marks[at],left=n.offsetLeft-(strip.clientWidth-n.offsetWidth)/2
  if(strip.scrollWidth>strip.clientWidth+2)strip.scrollTo({left,behavior:now||media.matches?'instant':'smooth'})
 }
 function set(on){
  if(on&&fresh){t=0;line=-1}
  playing=on;fresh=false;face();spin()
 }
 function pick(i,seek=0){
  if(!films[i])return
  browsing=-9e9
  if(i===at&&film){t=seek*film.dur;fresh=false;if(!media.matches)playing=true;line=-1;face();paint();spin();return}
  if(!media.matches)playing=true
  face()
  go(i).then(()=>{if(!dead)spin()})
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-go]')
  if(b){
   const r=b.getBoundingClientRect(),i=+b.dataset.go
   // Pressing the running chapter jumps to that moment, like any video timeline.
   return pick(i,i===at&&e.detail&&!strip?.dataset.thumbs?clamp((e.clientX-r.left)/r.width,0,.98):0)
  }
  if(e.target.closest('[data-toggle]'))return set(!playing)
  if(e.target.closest('a,button,input,details,[data-strip],[data-chips]')||swiped||!getSelection().isCollapsed)return
  set(!playing)
 })
 let down,swiped=false
 root.addEventListener('pointerdown',e=>{swiped=false;down=e.pointerType==='mouse'||e.target.closest('[data-strip],[data-chips]')?null:[e.clientX,e.clientY]})
 root.addEventListener('pointerup',e=>{
  if(!down)return
  const x=e.clientX-down[0],y=e.clientY-down[1];down=null
  if(Math.abs(x)>48&&Math.abs(y)<Math.abs(x)*.7){swiped=true;pick(step(x<0?1:-1))}
 })
 for(const k of ['wheel','pointerdown','touchmove'])strip?.addEventListener(k,()=>{browsing=performance.now()},{passive:true})
 function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||!seen||document.querySelector('dialog[open],#mobile:not([hidden])'))return
  if(e.target.closest?.('input,textarea,select,[contenteditable]'))return
  const free=!e.target.closest?.('a,button,summary')
  if(e.key==='k'||e.key==='K'||e.key===' '&&free){e.preventDefault();set(!playing)}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pick(step(e.key==='ArrowRight'?1:-1))}
 }
 if(keys)document.addEventListener('keydown',key)
 document.addEventListener('visibilitychange',spin)
 const size=new ResizeObserver(()=>{if(film&&!busy){screens[front].dress(film,...areas());paint();follow(true)}})
 size.observe(stage)
 const watch=new IntersectionObserver(([e])=>{seen=e.intersectionRatio>.3;spin()},{threshold:[0,.3,.31]})
 watch.observe(root)
 face()
 go(start).then(spin)
 return {
  get at(){return at},get time(){return t},get cost(){return cost},get playing(){return playing},
  pick,next:()=>pick(step(1)),play:()=>set(true),pause:()=>set(false),
  seek(v){t=clamp(v,0,film.dur-.01);fresh=false;line=-1;paint()},
  // Keep only some films in the running order, then move to the first of them.
  only(list){order=list;if(!list.includes(at))pick(list[0]);else follow(true)},
  stop(){dead=true;ticket++;cancelAnimationFrame(raf);size.disconnect();watch.disconnect();document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',spin)}
 }
}
