// How a result is written down. A published figure is printed. An assumption of ours is written in
// by hand, so it can never be taken for something that was measured.
import {calm} from './ply/parts.js'
const arrow='<svg viewBox="0 0 60 24" aria-hidden="true"><path d="M3 13c16-3 34-3 51-1M43 3c4 4 8 7 13 9-6 2-10 5-14 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
// Two captions in the records read stiffly beside a large number.
const said={'个多场景新增应用':'个新增应用，来自多个业务场景','个示意处理环节':'个处理环节，仅作示意'}
const unit=c=>said[c.unit]||c.unit.replace(/^(分钟|小时) \/ (.+)$/,'$1一$2').replace(' / ','，')
export function figure(c){
 if(c.comparison)return `<p class="fig is-hand"><span class="sr-only">假设从 ${c.comparison.before} 降到 ${c.comparison.after} </span><b aria-hidden="true"><s>${c.comparison.before}</s>${arrow}${c.comparison.after}</b><span>${unit(c)}</span></p>`
 return `<p class="fig${/[a-z]{4}/i.test(c.metric)?' is-name':''}"><b>${c.metric.replace(/([+%]|万\+)$/,'<small>$1</small>')}</b><span>${unit(c)}</span></p>`
}
const row=(name,width,value,cls='')=>`<div class="${cls}"><dt>${name}</dt><dd><i style="--s:${(width/100).toFixed(3)}"></i><span>${value}</span></dd></div>`
// Only a figure that is a time or a share can be drawn to scale. The others stay a number.
export function scaleBars(c){
 const u=c.unit.split(' / ')[0]
 if(c.comparison){const {before,after}=c.comparison;return `<dl class="fig-bars is-hand">${row('原用时',100,'<b>'+before+'</b>'+u)}${row('试点假设',100*after/before,'<b>'+after+'</b>'+u,'is-after')}</dl>`}
 if(c.id==='kuken')return `<dl class="fig-bars">${row('原先查找',100,'接近 1 小时')}${row('之后',7.5,'4.5 分钟','is-after')}</dl>`
 const share=/^>?(\d+)%$/.exec(c.metric)
 return share?`<div class="fig-share" aria-hidden="true"><i style="width:${share[1]}%"></i></div>`:''
}
// The later time starts as long as the earlier one and shrinks to its real length, once, when it is seen.
export function watchBars(root){
 if(calm()||!('IntersectionObserver' in window))return ()=>{}
 const bars=[...root.querySelectorAll('.is-after i')]
 const eye=new IntersectionObserver(list=>{for(const {isIntersecting,target} of list)if(isIntersecting){
  eye.unobserve(target)
  const scale=target.closest('.fig-bars').querySelector('i').offsetWidth/target.offsetWidth
  target.animate([{transform:`scaleX(${scale})`},{transform:'none'}],{duration:1100,delay:260,fill:'backwards',easing:'cubic-bezier(.5,.05,.15,1)'})
  target.nextElementSibling?.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:1360,fill:'backwards'})
 }},{threshold:.9})
 bars.forEach(b=>eye.observe(b))
 return ()=>eye.disconnect()
}
