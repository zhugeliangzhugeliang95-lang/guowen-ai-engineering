// Pieces every page borrows from the same pad of slips.
export const plyOf={data:1,agents:2,rag:3,rpa:4,gateway:5}
export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
// Keeps the words that tell a reader whose work this is.
export const origin=text=>text?`<p class="origin">${text}</p>`:''
// An inspector's stamp. Used only where something has actually been checked.
export const stamp=(word,sub='')=>`<svg class="stamp" viewBox="0 0 176 78" role="img" aria-label="${word}${sub?'，'+sub:''}"><g fill="none" stroke="currentColor"><rect x="3" y="3" width="170" height="72" rx="7" stroke-width="4"/><rect x="9.500" y="9.500" width="157" height="59" rx="3" stroke-width="1.4"/></g><g fill="currentColor" text-anchor="middle" font-family='Guowen,"Microsoft YaHei",sans-serif'><text x="88" y="${sub?41:50}" font-size="29" font-weight="700" letter-spacing="3">${word}</text>${sub?`<text x="88" y="60" font-size="12.500" font-weight="500">${sub}</text>`:''}</g></svg>`
// Tears the top sheet off and shows what the change put underneath. Going back lays it down again.
export function tear(sheet,change,{back=false}={}){
 if(calm()||!sheet?.animate){change();return}
 const ease='cubic-bezier(.45,.05,.3,1)',off={transform:'translate(-7%,-118%) rotate(-8deg)'}
 if(back){change();sheet.animate([off,{transform:'none'}],{duration:620,easing:'cubic-bezier(.2,.7,.2,1)'});return}
 const old=sheet.cloneNode(true),was=sheet.querySelectorAll('select,input,textarea')
 old.querySelectorAll('select,input,textarea').forEach((n,i)=>{if(n.type==='checkbox'||n.type==='radio')n.checked=was[i].checked;else if(n.type!=='file')n.value=was[i].value;n.removeAttribute('name')})
 for(const n of [old,...old.querySelectorAll('[id]')])n.removeAttribute('id')
 old.inert=true;old.setAttribute('aria-hidden','true')
 Object.assign(old.style,{position:'absolute',zIndex:5,margin:0,left:sheet.offsetLeft+'px',top:sheet.offsetTop+'px',width:sheet.offsetWidth+'px',height:sheet.offsetHeight+'px',pointerEvents:'none'})
 sheet.after(old);change()
 old.animate([{transform:'none',opacity:1},{transform:'translate(-2%,-14%) rotate(-2deg)',opacity:1,offset:.35},{...off,opacity:1}],{duration:680,easing:ease,fill:'forwards'}).finished.catch(()=>{}).finally(()=>old.remove())
 // The torn sheet must never stay, even if the browser drops its animation.
 setTimeout(()=>old.remove(),1200)
}
