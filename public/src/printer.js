import {calm} from './ply/parts.js'
// Prints a slip from the top down: a blank sheet slides off it, the print head on its edge.
// The head rests under a whole row each time, so no line of text is ever left cut in half.
export function printSlip(box,{step=90,total=Infinity,line,done}={}){
 box.querySelector('.print-cover')?.remove()
 const rows=[...box.querySelectorAll('h3,h3~p,tr,dl>div,h3~button')].filter(n=>n.offsetHeight),n=rows.length+1
 if(calm()||!box.animate){rows.forEach((_,i)=>line?.(i));done?.();return ()=>{}}
 const top=box.getBoundingClientRect().top,edge=[0,...rows.map(r=>Math.ceil(r.getBoundingClientRect().bottom-top)+1)],cover=document.createElement('span'),timers=[]
 cover.className='print-cover';cover.setAttribute('aria-hidden','true')
 box.append(cover);step=Math.min(step,total/n)
 const at=y=>`translateY(${y}px)`,move=cover.animate([...edge.flatMap((y,i)=>[{transform:at(y),offset:i/n},{transform:at(y),offset:(i+.6)/n,easing:'ease-out'}]),{transform:'translateY(101%)',offset:1}],{duration:n*step,fill:'forwards'})
 if(line)rows.forEach((_,i)=>timers.push(setTimeout(()=>line(i),(i+1)*step)))
 move.finished.then(()=>{cover.remove();done?.()}).catch(()=>{})
 return ()=>{timers.forEach(clearTimeout);move.cancel();cover.remove()}
}
// Starts something the first time a part of the page is really in view, and forgets it when the page is left.
export function whenSeen(el,start,share=.35){
 if(calm()||!('IntersectionObserver' in window)){start(true);return ()=>{}}
 const eye=new IntersectionObserver(list=>{if(list.some(e=>e.isIntersecting)){eye.disconnect();start(false)}},{threshold:share})
 eye.observe(el)
 return ()=>eye.disconnect()
}
