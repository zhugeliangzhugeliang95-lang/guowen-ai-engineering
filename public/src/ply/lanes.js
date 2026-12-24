// One order, two ways of handling it. On top every station copies it onto its own slip.
// Below, one slip is written once and carried along the line. Each picture depends on time only.
import {esc,icon} from '../common.js'
import {calm} from './parts.js'
import {ramp,out,clamp,mix} from '../show/ease.js'
const PACE=1.12,END=4.75
const holes=Array.from({length:8},(_,i)=>`<circle cx="8" cy="${11+i*13}" r="2.6"/><circle cx="160" cy="${11+i*13}" r="2.6"/>`).join('')
// The unit is printed on the form. Only the figure is written by hand.
const split=v=>v.match(/^(\D*?)([A-Z\d][A-Z\d.,\-]*)(.*)$/).slice(1).map(x=>x.trim())
const slip=(no,[value,label],ticks)=>{
 const [before,figure,after]=split(value)
 return `<svg class="ln-slip" viewBox="0 0 168 116" aria-hidden="true"><rect x="3" y="6" width="166" height="112" rx="2" opacity=".13"/><rect width="168" height="114" rx="2" fill="#fff" stroke="#1b1d55" stroke-opacity=".32"/><g opacity=".24">${holes}</g><path d="M16.500 0V114M151.500 0V114" stroke="#1b1d55" stroke-opacity=".3" stroke-dasharray="3 3.400"/>
 <g class="ln-print"><text x="25" y="24" font-size="${Math.min(12,62/[...label].length).toFixed(1)}">${esc(label)}</text><text x="143" y="24" font-size="9.600" text-anchor="end" class="ln-no">${no}</text></g>
 <text class="ln-unit" x="25" y="67" font-size="15">${esc(before)}</text><text class="ln-unit" x="143" y="67" font-size="15" text-anchor="end">${esc(after)}</text>
 <text class="ln-figure" x="${before?100:after?76:84}" y="68" text-anchor="middle">${esc(figure)}</text><rect class="ln-cover" x="20" y="34" width="128" height="42" fill="#fff"/>
 <path d="M25 77H143" stroke="#1b1d55" stroke-opacity=".45"/>${ticks?`<g class="ln-boxes">${[0,1,2,3].map(i=>`<rect x="${25+i*30}" y="87" width="15" height="15" fill="none" stroke="#1b1d55" stroke-opacity=".5"/><path class="ln-tick" d="M${28+i*30} 95l4 4 8-11" fill="none" stroke="#2340d9" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>`).join('')}</g>`:'<path d="M25 97H104" stroke="#1b1d55" stroke-opacity=".22"/>'}</svg>`
}
const pen='<svg class="ln-pen" viewBox="0 0 60 60" aria-hidden="true"><path d="M2 58l3.500-12 7.500 7.500z" fill="#f9de7c"/><path d="M2 58l1.500-5 3.500 3.500z" fill="#1b1d55"/><path d="M5.500 46L44 7.500l7.500 7.500L13 53.500z" fill="#2340d9"/><path d="M44 7.500l5-5 7.500 7.500-5 5z" fill="#1b1d55"/><path d="M33 24l10-10" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'
export function lane(kind,no,fig,steps){
 const fresh=kind==='new'
 return `<div class="ln-track is-${kind}" data-lane="${kind}"><ol>${steps.map((t,i)=>`<li><span class="ln-stop">${fresh&&i?'':slip(no,fig,fresh)}</span><i></i><b class="phrased">${esc(t)}</b></li>`).join('')}</ol>${pen}</div>`
}
export const replayButton=`<button type="button" class="ln-replay" data-lanes-replay>${icon('reset',17)}<span>再走一遍</span></button>`
export function bindLanes(root){
 const $$=q=>[...root.querySelectorAll(q)],copies=$$('[data-lane=old] .ln-slip'),carried=root.querySelector('[data-lane=new] .ln-slip'),line=root.querySelector('[data-lane=new] ol'),again=root.querySelector('[data-lanes-replay]')
 const pens=$$('.ln-pen'),stops=[$$('[data-lane=old] .ln-stop'),$$('[data-lane=new] .ln-stop')],ticks=[...carried.querySelectorAll('.ln-tick')],legs=$$('[data-lane=new] li'),count=root.querySelector('[data-lanes-count]')
 let t=END,raf=0,last=0,seen=false,asked=!calm(),spots=[[],[]],size=1
 const measure=()=>{spots=stops.map(row=>row.map(n=>{let x=0,y=0,p=n;while(p&&!p.classList.contains('ln-track')){x+=p.offsetLeft;y+=p.offsetTop;p=p.offsetParent}return [x,y]}));size=stops[0][0].offsetWidth/168;paint()}
 const write=(svg,k)=>{svg.querySelector('.ln-cover').style.transform=`scaleX(${1-k})`}
 // The pen follows the edge of what is already written, then moves on to the next form.
 const hold=(node,[x,y],k,o)=>{node.style.transform=`translate(${x+mix(36,128,k)*size}px,${y+(66+Math.sin(k*26)*5*(k<1?1:0))*size}px) translateY(-100%)`;node.style.opacity=o}
 function paint(){
  let done=0
  copies.forEach((n,i)=>{const s=i*PACE,k=ramp(t,s+.32,s+.96,x=>x);n.style.opacity=ramp(t,s,s+.16);n.style.transform=`translateY(${(1-ramp(t,s,s+.3,out))*-26}px)`;write(n,k);if(k>=1)done++})
  if(count.textContent!==String(done))count.textContent=done
  const i=clamp(Math.floor(t/PACE),0,3),s=i*PACE
  hold(pens[0],spots[0][i],ramp(t,s+.32,s+.96,x=>x),t>=END-.2?0:t<s+.2&&i?0:1)
  write(carried,ramp(t,.32,.96,x=>x))
  hold(pens[1],spots[1][0],ramp(t,.32,.96,x=>x),ramp(t,.1,.2)*(1-ramp(t,1,1.2)))
  // One continuous line, and one slip that stops at every station to be ticked off.
  let x=0
  for(let j=1;j<4;j++){const k=ramp(t,j*PACE+.1,j*PACE+.66);x+=(spots[1][j][0]-spots[1][j-1][0])*k;legs[j-1].style.setProperty('--went',k)}
  carried.style.transform=`translateX(${x}px)`
  ticks.forEach((n,j)=>{n.style.strokeDashoffset=1-ramp(t,j*PACE+(j?.7:1),j*PACE+(j?.92:1.2))})
 }
 const stop=()=>{cancelAnimationFrame(raf);raf=0}
 // The router replaces the whole page, so this tidies up as soon as it is no longer part of it.
 const leave=()=>{stop();watch.disconnect();shape.disconnect();document.removeEventListener('visibilitychange',back)}
 function tick(now){raf=0;t=Math.min(END,t+Math.min(.1,(now-last)/1000));last=now;paint();if(t<END)run()}
 function run(){if(!raf&&seen&&!document.hidden){raf=requestAnimationFrame(tick)}}
 const play=()=>{t=0;seen=true;last=performance.now();paint();run()}
 const watch=new IntersectionObserver(([e])=>{
  if(!root.isConnected)return leave()
  seen=e.isIntersecting&&e.intersectionRatio>.45
  if(!seen)return stop()
  if(asked){asked=false;return play()}
  if(t<END){last=performance.now();run()}
 },{threshold:[0,.45,.46]})
 const back=()=>{if(!root.isConnected)leave();else if(document.hidden)stop();else if(t<END){last=performance.now();run()}}
 const shape=new ResizeObserver(measure)
 measure();if(asked){t=0;paint()}
 shape.observe(line);watch.observe(root.querySelector('[data-lanes-stage]'));document.addEventListener('visibilitychange',back)
 // Someone who asked for less motion still gets the finished picture, and no button that does nothing.
 if(calm())again.hidden=true;else again.onclick=play
 return leave
}
