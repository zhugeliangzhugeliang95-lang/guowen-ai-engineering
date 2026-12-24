// The homepage picture: one five-part delivery slip, opened up like an exploded drawing.
// A clerk writes on the first sheet, and the same entry appears on the four below it.
import {clamp,mix,ramp,out,inOut,land} from '../show/ease.js'
import {ability} from '../show/ability.js'
// One ink on five papers. Real carbonless pads run white, pink, yellow, blue, green.
export const INK='#1b1d55',PEN='#2340d9',RED='#d3302a'
export const plies=['#ffffff','#f7c5ce','#f9de7c','#bdd7f4','#bfe3c7']
// Shadow on coloured paper is a deeper paper, never grey.
const deep=['#1b1d55','#d4708a','#dc9a1c','#5f90da','#55ad74']
const nth=['第一联','第二联','第三联','第四联','第五联'],mark=['订 100，已送 92','回复已拟好','依据第 12 页','已录进系统','没出内网']
const W=460,H=304,U=[.927,-.212],V=[.378,.522],GAP=99,SHUT=5
const n=v=>+v.toFixed(2),text=(x,y,s,size,o='')=>`<text x="${n(x)}" y="${n(y)}" font-size="${size}" ${o}>${s}</text>`
const rule=(a,b,c,d,o=.42)=>`<path d="M${a} ${b}L${c} ${d}" stroke="${INK}" stroke-opacity="${o}"/>`
const flat=(a,b)=>[a*U[0]+b*V[0],a*U[1]+b*V[1]]
const holes=(()=>{let s='';for(let y=15;y<H;y+=21.1)s+=`<circle cx="13" cy="${n(y)}" r="4.1"/><circle cx="${W-13}" cy="${n(y)}" r="4.1"/>`;return s})()
// The printed form. Every sheet of a pad carries the same one.
const form=i=>{
 const L=38,R=W-38,cell=(R-L)/2,rows=[92,112,132]
 return `<g fill="none" stroke-width="1.1">${rule(26,0,26,H,.3).replace('/>',' stroke-dasharray="3 3.4"/>')}${rule(W-26,0,W-26,H,.3).replace('/>',' stroke-dasharray="3 3.4"/>')}
 ${rows.map(y=>rule(L,y,R,y)).join('')}${rule(L,72,R,72,.8)}${rule(L,152,R,152,.8)}${[L,L+150,L+246,L+310,R].map(x=>rule(x,72,x,152,x===L||x===R?.8:.42)).join('')}
 <path d="M${L} 164H${R}V244H${L}ZM${L+cell} 164V244M${L} 244V272H${R}V244" stroke="${INK}" stroke-opacity=".8"/></g>
 <g fill="${INK}">${text(W/2,36,'送货单',25,'text-anchor="middle" letter-spacing="14"')}${text(L,60,'客户　示例五金厂',12.5)}${text(R,60,'6 月 18 日',12.5,'text-anchor="end"')}
 ${text(L+10,87,'品名',12)}${text(L+160,87,'规格',12)}${text(L+256,87,'单位',12)}${text(L+320,87,'数量',12)}
 ${text(L+9,182,'客户单号',12.5)}${text(L+cell+9,182,'实收',12.5)}${text(L+9,263,nth[i]+'　'+ability[i].name,12.5)}</g>
 ${text(R,35,'No.0031',15,`text-anchor="end" fill="${RED}" letter-spacing="1"`)}`
}
const hand=(i,line)=>`<g class="pad-hand" fill="${i?'#4448a6':PEN}">${text(74,232,`<tspan data-no="${i}"></tspan>`,56)}${text(262,232,`<tspan data-qty="${i}"></tspan>`,56)}</g>`
const goods=i=>`<g class="pad-hand" fill="${i?'#4448a6':PEN}" font-size="20">${text(50,108,'合页',20)}${text(200,108,'M-20',20)}${text(300,108,'件',20)}${text(366,108,'60',20)}</g>`
export function pad(){
 const sheet=i=>`<g data-ply="${i}"><a class="pad-ply" href="#show?scene=${ability[i].id}" tabindex="-1"><g transform="matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} 0 0)">
  <rect width="${W}" height="${H}" fill="${plies[i]}"/><g clip-path="url(#pad-sheet)"><rect data-shade="${i}" width="${W}" height="${H}" fill="${deep[i]}" filter="url(#pad-soft)"/></g>
  <g fill="${INK}" fill-opacity=".26">${holes}</g>${form(i)}${i?'':goods(i)}
  <g clip-path="url(#pad-a${i})">${hand(i)}</g>
  <g data-mark="${i}">${text(W-48,263,mark[i],13,`text-anchor="end" fill="${INK}"`)}</g>
  <path d="M0 ${H}H${W}V0" fill="none" stroke="${INK}" stroke-opacity=".34" stroke-width="1.6"/><path d="M${W} 0H0V${H}" fill="none" stroke="${INK}" stroke-opacity=".16"/></g></a></g>`
 const tag=i=>`<a class="pad-tag" data-tag="${i}" href="#show?scene=${ability[i].id}"><path d="M0 0H34" stroke="${INK}" stroke-opacity=".55" stroke-width="1.4"/><circle r="3.4" fill="${INK}"/>${text(46,-1,ability[i].name,19,`fill="${INK}"`)}<text class="pad-note" x="46" y="21" font-size="14.5" fill="${INK}" fill-opacity=".74">${ability[i].title}</text></a>`
 return `<svg class="pad" viewBox="${innerWidth>700&&innerHeight>480?'-2 4 790 668':'10 6 576 664'}" role="group" aria-label="一张五联送货单，写一次，五联都有">
 <defs><clipPath id="pad-sheet"><rect width="${W}" height="${H}"/></clipPath>${plies.map((_,i)=>`<clipPath id="pad-a${i}"><rect data-clip="${i}a" x="60" y="166" width="0" height="80"/><rect data-clip="${i}b" x="252" y="166" width="0" height="80"/></clipPath>`).join('')}
 <filter id="pad-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="15"/></filter><filter id="pad-far" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>
 <linearGradient id="pen-body"><stop stop-color="#1730ac"/><stop offset=".32" stop-color="#6f8bff"/><stop offset=".5" stop-color="${PEN}"/><stop offset="1" stop-color="#142a94"/></linearGradient><linearGradient id="pen-tip"><stop stop-color="#7e88a3"/><stop offset=".35" stop-color="#f7f9ff"/><stop offset="1" stop-color="#6b7490"/></linearGradient></defs>
 <g data-floor transform="matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} 0 0)"><rect x="14" y="26" width="${W}" height="${H}" fill="${INK}" opacity=".2" filter="url(#pad-far)"/></g>
 ${[4,3,2,1,0].map(sheet).join('')}<g data-thread fill="none" stroke="${PEN}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"><path/></g>
 <g data-pen><ellipse cx="42" cy="6" rx="46" ry="6" fill="${INK}" opacity=".2" filter="url(#pad-soft)"/><g transform="rotate(31)"><path d="M0 0L-3 -13H3Z" fill="#454d6b"/><path d="M-3 -13L-7.500 -42H7.500L3 -13Z" fill="url(#pen-tip)"/><path d="M-7.500 -42H7.500V-206Q7.500 -213 0 -213T-7.500 -206Z" fill="url(#pen-body)"/><rect x="-8" y="-88" width="16" height="4" fill="#fff" opacity=".75"/><path d="M7.500 -196H12V-128Q12 -122 8 -124Z" fill="#dfe5f7"/><rect x="-4" y="-224" width="8" height="13" rx="2" fill="#e9edfb"/></g></g>
 ${plies.map((_,i)=>tag(i)).join('')}</svg>`
}
const entries=[['A01','60 件'],['A02','32 件'],['A03','45 件']],CYCLE=7.2,OPEN=1.5
// Everything on screen follows from the time alone.
export function scene(t){
 const open=ramp(t,.25,OPEN,land),s=Math.max(0,t-OPEN+.15),turn=Math.floor(s/CYCLE),u=s%CYCLE
 const write=[ramp(u,.35,1.05,x=>x),ramp(u,1.35,2.15,x=>x)],gone=turn>=0?ramp(u,CYCLE-.42,CYCLE-.08):0
 return {open,entry:entries[turn%entries.length],write,gone,marks:plies.map((_,i)=>ramp(u,2.35+i*.17,2.75+i*.17)),u,
  pen:u<.35?[mix(330,70,ramp(u,0,.35)),mix(120,206,ramp(u,0,.35)),ramp(t,OPEN-.3,OPEN+.1)*ramp(u,0,.25)]:u<1.05?[mix(74,196,write[0]),207+Math.sin(u*37)*14,1]:u<1.35?[mix(196,262,ramp(u,1.05,1.35)),206-Math.sin((u-1.05)/.3*Math.PI)*22,1]:u<2.15?[mix(262,404,write[1]),207+Math.sin(u*37)*14,1]:[mix(404,520,ramp(u,2.15,2.9)),mix(207,120,ramp(u,2.15,2.9)),1-ramp(u,2.45,2.95)]}
}
export function mountPad(host,button){
 host.innerHTML=pad()
 const $=q=>host.querySelector(q),media=matchMedia('(prefers-reduced-motion:reduce)')
 const at=plies.map((_,i)=>({ply:$(`[data-ply="${i}"]`),shade:$(`[data-shade="${i}"]`),mark:$(`[data-mark="${i}"]`),tag:$(`[data-tag="${i}"]`),a:$(`[data-clip="${i}a"]`),b:$(`[data-clip="${i}b"]`),no:$(`[data-no="${i}"]`),qty:$(`[data-qty="${i}"]`)}))
 const hands=[...host.querySelectorAll('.pad-hand')],pen=$('[data-pen]'),floor=$('[data-floor]'),thread=$('[data-thread]'),line=$('[data-thread] path'),X=24,TOP=112
 let t=0,last=0,raf=0,seen=true,playing=!media.matches,entry,dead=false
 const place=(open,i)=>[X,TOP+(1-open)*GAP*1.7+i*mix(SHUT,GAP,open)]
 function draw(){
  const v=scene(t)
  if(entry!==v.entry){entry=v.entry;at.forEach(p=>{p.no.textContent=entry[0];p.qty.textContent=entry[1]})}
  at.forEach((p,i)=>{
   const [x,y]=place(v.open,i)
   p.ply.setAttribute('transform',`translate(${n(x)} ${n(y)})`)
   if(i){p.shade.setAttribute('y',n(-62*v.open));p.shade.setAttribute('x',n(18*v.open));p.shade.setAttribute('opacity',n(.5-.2*v.open))}else p.shade.setAttribute('opacity',0)
   // Pressure reaches the lower sheets a moment later, so the eye can follow it down.
   const lag=i*.075,a=clamp(v.write[0]*(1+lag)-lag),b=clamp(v.write[1]*(1+lag)-lag)
   p.a.setAttribute('width',n(150*a));p.b.setAttribute('width',n(168*b))
   p.mark.setAttribute('opacity',n(v.marks[i]*(1-v.gone)));p.tag.setAttribute('opacity',n(ramp(t,OPEN-.5+i*.09,OPEN+i*.09)))
   const c=flat(W,H);p.tag.setAttribute('transform',`translate(${n(x+c[0]+7)} ${n(y+c[1]-8)})`)
  })
  hands.forEach(h=>h.setAttribute('opacity',h.parentNode.hasAttribute('clip-path')?n(1-v.gone):1))
  floor.setAttribute('transform',`matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} ${place(v.open,4)[0]} ${n(place(v.open,4)[1]+mix(6,34,v.open))})`)
  const tip=flat(v.pen[0],v.pen[1]),top=place(v.open,0),down=place(v.open,4)
  pen.setAttribute('transform',`translate(${n(top[0]+tip[0])} ${n(top[1]+tip[1])})`);pen.setAttribute('opacity',n(v.pen[2]))
  thread.setAttribute('opacity',n(v.pen[2]*(v.u>.35&&v.u<2.2?.8:0)*v.open));line.setAttribute('d',`M${n(top[0]+tip[0])} ${n(top[1]+tip[1])}V${n(down[1]+tip[1])}`)
 }
 function tick(now){raf=requestAnimationFrame(tick);t+=Math.min(.1,(now-last)/1000);last=now;draw()}
 const run=()=>{cancelAnimationFrame(raf);raf=0;if(playing&&seen&&!document.hidden&&!dead){last=performance.now();raf=requestAnimationFrame(tick)}}
 const face=()=>{button?.setAttribute('aria-label',playing?'暂停动效':'播放动效');host.closest('section')?.classList.toggle('flow-still',!playing)}
 const watch=new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()});watch.observe(host)
 document.addEventListener('visibilitychange',run)
 if(button)button.onclick=()=>{playing=!playing;face();run()}
 if(media.matches)t=OPEN+4.5
 face();draw();run()
 host.pad={seek(v){playing=false;run();t=v;draw()},get time(){return t}}
 return ()=>{dead=true;cancelAnimationFrame(raf);watch.disconnect();document.removeEventListener('visibilitychange',run)}
}
