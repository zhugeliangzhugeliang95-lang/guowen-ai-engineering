// Drawing vocabulary for the films. Real paper on a dark bench: the three-part delivery slip
// (white, pink, yellow), a red seal for human approval, and one cold light for the software.
export const C={
 paper:'#ffffff',pink:'#f7c5ce',yellow:'#f9de7c',ink:'#1b1d55',faint:'#5f629a',line:'#b4b6d3',
 text:'#1b1d55',dim:'#4b4e8c',ice:'#2340d9',mark:'#9fb4ff',warn:'#e4560f',hot:'#ffb583',alert:'#b23a05',ok:'#0f7f5c',red:'#d3302a',
 panel:'#ffffff',edge:'#1b1d55'
}
export const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export const num=v=>+v.toFixed(2)
export const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export const g=(x,y,body,{s=1,r=0,o=1}={})=>o<.004||!body?'':`<g transform="translate(${num(x)} ${num(y)})${r?` rotate(${num(r)})`:''}${s===1?'':` scale(${+s.toFixed(4)})`}"${o<1?` opacity="${+o.toFixed(3)}"`:''}>${body}</g>`
export const fade=(o,body)=>g(0,0,body,{o})
export const box=(x,y,w,h,fill,r=0,more='')=>`<rect x="${num(x)}" y="${num(y)}" width="${num(Math.max(0,w))}" height="${num(Math.max(0,h))}" rx="${r}" fill="${fill}" ${more}/>`
export const dot=(x,y,r,fill,more='')=>`<circle cx="${num(x)}" cy="${num(y)}" r="${num(Math.max(0,r))}" fill="${fill}" ${more}/>`
export const way=(d,stroke,w=2,more='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
export const shape=(d,fill,more='')=>`<path d="${d}" fill="${fill}" ${more}/>`
export const say=(x,y,text,size=22,fill=C.text,weight=500,at='start',more='')=>text===''?'':`<text x="${num(x)}" y="${num(y)}" font-size="${num(size*.93)}" fill="${fill}" font-weight="${weight}" text-anchor="${at}" ${more}>${esc(text)}</text>`
export const mid=(x,y,text,size,fill,weight,more)=>say(x,y,text,size,fill,weight,'middle',more)
export const end=(x,y,text,size,fill,weight,more)=>say(x,y,text,size,fill,weight,'end',more)
// A path that draws itself. pathLength keeps the dash independent of geometry.
export const draw=(d,k,stroke,w=2.5,more='')=>k<=0?'':way(d,stroke,w,`pathLength="1" stroke-dasharray="${num(Math.min(1,k))} 2" ${more}`)
export const bend=(x,y,u,v)=>Math.abs(u-x)>Math.abs(v-y)?`M${num(x)} ${num(y)}C${num((x+u)/2)} ${num(y)} ${num((x+u)/2)} ${num(v)} ${num(u)} ${num(v)}`:`M${num(x)} ${num(y)}C${num(x)} ${num((y+v)/2)} ${num(u)} ${num((y+v)/2)} ${num(u)} ${num(v)}`
// Width estimate good enough to size a label: full-width glyphs count one em, the rest about .58.
export const measure=(text,size)=>[...String(text)].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.58),0)*size
export const shade=(w,h,r=3)=>box(4,12,w-8,h-6,C.ink,r+5,'opacity=".1"')+box(0,5,w,h,C.ink,r+2,'opacity=".13"')
// Carbonless slip with tractor holes. Origin is the centre so it can turn in place.
export function slip({w=236,h=152,tone=C.paper,title='送货单',no='',rows=[],glow=0,hide=0,size=20,rate=.4}){
 const top=40,step=(h-top-8)/Math.max(1,rows.length)
 const detail=many(Math.floor((h-10)/14),i=>dot(8,13+i*14,2.7,C.ink,'opacity=".3"')+dot(w-8,13+i*14,2.7,C.ink,'opacity=".3"'))+
  `<path d="M16.5 0V${h}M${w-16.5} 0V${h}" stroke="${C.ink}" stroke-opacity=".3" stroke-dasharray="3 3.4" fill="none"/>`+
  mid(w/2,27,title,17,C.ink,700,'letter-spacing="3"')+(no?end(w-23,26,no,12,C.red,600):'')+
  rows.map(([k,v,mark,color],i)=>{
   const y=top+i*step
   return `<path d="M24 ${num(y)}H${w-24}" stroke="${C.ink}" stroke-opacity=".28" fill="none"/>`+
    (mark?box(w*rate,y+3,w*(1-rate)-24,step-6,color||C.mark,3,`opacity="${num(mark*.72)}"`):'')+
    say(27,y+step/2+5,k,size*.72,C.faint,500)+end(w-28,y+step/2+size*.35,v,size,C.ink,650)
  }).join('')+`<path d="M24 ${h-8}H${w-24}" stroke="${C.ink}" stroke-opacity=".28" fill="none"/>`
 return g(-w/2,-h/2,shade(w,h)+box(0,0,w,h,tone,2,`stroke="${C.ink}" stroke-opacity=".22"`)+(hide>=1?'':g(0,0,detail,{o:1-hide}))+
  (glow>0?box(-4,-4,w+8,h+8,'none',6,`stroke="${C.ice}" stroke-width="3" opacity="${num(glow)}"`):''))
}
// Vertical centre of a row inside slip(), relative to the slip's own centre.
export const rowAt=(h,n,i)=>40+(h-48)/n*(i+.5)-h/2
export function pane(w,h,title,body='',{o=1,stroke=C.edge,fill=C.panel}={}){
 return g(-w/2,-h/2,shade(w,h,8)+box(0,0,w,h,fill,9,`stroke="${stroke}" stroke-width="1.5"`)+
  (title?shape(`M0 9a9 9 0 0 1 9 -9H${w-9}a9 9 0 0 1 9 9V34H0Z`,C.ink)+say(16,23,title,16,'#fff',600):'')+body,{o})
}
export function chip(x,y,text,{size=22,fill=C.ice,ink='#ffffff',o=1,s=1}={}){
 const w=measure(text,size)+24
 return g(x,y,box(-w/2,-size*.86,w,size*1.72,fill,6)+mid(0,size*.36,text,size,ink,700),{o,s})
}
// Approval is always a person pressing a red seal.
export function seal(x,y,text,k,{r=-9,s=1,color=C.red}={}){
 if(k<=0)return ''
 const w=text.length*27+30
 return g(x,y,`<g opacity="${num(Math.min(1,k*1.6)*.94)}">`+box(-w/2,-25,w,50,'none',6,`stroke="${color}" stroke-width="4"`)+mid(0,10,text,27,color,700,'letter-spacing="2"')+'</g>',{r,s:s*(1.75-.75*Math.min(1,k))})
}
export function pointer(x,y,press=0,o=1){
 return g(x,y,(press>0&&press<1?dot(0,0,10+press*34,'none',`stroke="${C.ice}" stroke-width="3" opacity="${num(1-press)}"`):'')+
  `<path d="M0 0L0 31L8 24L13.5 36.500L19.500 33.800L14 21.800L24.500 21Z" fill="#fff" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`,{o,s:press>0&&press<.35?.9:1})
}
export const person=(x,y,name,{s=1,o=1,color=C.ink}={})=>g(x,y,dot(0,-19,13,color)+shape('M-24 22C-24 -2 24 -2 24 22Z',color)+(name?mid(0,48,name,20,C.dim,500):''),{s,o})
export function bubble(x,y,w,lines,{mine=false,o=1,s=1,size=23}={}){
 const h=lines.length*size*1.5+26,fill=mine?C.ice:'#ffffff',ink=mine?'#ffffff':C.ink
 return g(x,y,g(-w/2,-h/2,box(0,0,w,h,fill,14)+shape(mine?`M${w-26} ${h-2}l16 17v-30z`:`M26 ${h-2}l-16 17v-30z`,fill)+lines.map((l,i)=>say(20,20+size+i*size*1.5,l,size,ink,500)).join('')),{o,s})
}
export const beam=(x,h,o=1,y=0)=>o<.01?'':`<g opacity="${num(o)}">${box(x-70,y-h/2,140,h,'url(#beam)')}${box(x-1.25,y-h/2,2.5,h,C.ice)}</g>`
export const defs=`<linearGradient id="beam"><stop stop-color="${C.ice}" stop-opacity="0"/><stop offset=".5" stop-color="${C.ice}" stop-opacity=".34"/><stop offset="1" stop-color="${C.ice}" stop-opacity="0"/></linearGradient>
<pattern id="gap" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${C.warn}" fill-opacity=".14"/><path d="M0 0V12" stroke="${C.warn}" stroke-width="4" stroke-opacity=".75"/></pattern>
<radialGradient id="lamp" cx=".5" cy=".42" r=".62"><stop stop-color="#17375c"/><stop offset=".55" stop-color="#0b1c33"/><stop offset="1" stop-color="#060e1b"/></radialGradient>`
export function canvas(v,body){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${num(-v.w/2)} ${num(-v.top)} ${num(v.w)} ${num(v.h)}" font-family="Arial, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif"><defs>${defs}</defs>${box(-v.w/2,-v.top,v.w,v.h,'url(#lamp)')}${body}</svg>`
}
