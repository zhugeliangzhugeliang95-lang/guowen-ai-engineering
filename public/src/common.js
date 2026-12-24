export const esc=v=>String(v??'').replace(/[&<>'"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[x]))
export const $=(q,root=document)=>root.querySelector(q)
export const $$=(q,root=document)=>Array.from(root.querySelectorAll(q))
export const ext=(url,name)=>`<a class="inline" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(name)}${url.startsWith('http:')?'（HTTP）':''}</a>`
// History is an enhancement. Browsers can rate-limit replaceState during quick
// navigation or IME input. Keep only the newest pending write for the same URL.
let historyTimer,lastMark=-Infinity
const recentFilters=[]
export function rememberPage(nextHash){
 clearTimeout(historyTimer)
 const before=location.href,filter=nextHash!==undefined
 if((!filter||location.hash===nextHash)&&history.state?.seen)return
 const now=performance.now()
 while(recentFilters.length&&now-recentFilters[0]>10000)recentFilters.shift()
 function commit(attempt=0){
  if(location.href!==before)return
  try{
   if(filter)history.replaceState({seen:true},'',nextHash)
   else history.replaceState({seen:true},'')
  }catch(error){
   if(!['SecurityError','QuotaExceededError'].includes(error.name))throw error
   const retry=[500,1500,3500,5500][attempt]
   if(retry)historyTimer=setTimeout(()=>commit(attempt+1),retry)
   return
  }
  lastMark=performance.now()
  if(filter){
   recentFilters.push(lastMark)
   window.dispatchEvent(new Event('gw-filter'))
  }
 }
 const wait=filter?(recentFilters.length>=24?240:0):Math.max(0,260-(now-lastMark))
 if(wait)historyTimer=setTimeout(commit,wait)
 else commit()
}
export const art={pack:'carton',machine:'machine',check:'check',freight:'port',stage:'stage',support:'support',parts:'chip'}
export const shot={chip:'贴片设备与电路板',carton:'纸盒生产线',port:'集装箱码头',machine:'精密铣削工位',stage:'舞台灯具',check:'材料拉伸试样',support:'标签打印设备'}
export const caseUrl=id=>'#cases?case='+id
export const demoUrl=id=>'#demo?case='+id
export const diagUrl=id=>'#diagnosis'+(id?'?case='+id:'')
export const opt=(v,label,now)=>`<option value="${esc(v)}"${v===now?' selected':''}>${esc(label)}</option>`
export const brand=`<img class="gw-wordmark" width="766" height="192" src="./assets/brand/guowen-light.svg" alt="国文信息科技 · GUOWEN TECH">`
const paths={
 play:'M7 4l13 8L7 20Z',pause:'M7 5v14M17 5v14',close:'M5 5l14 14M19 5L5 19',menu:'M3 7h18M3 16h18',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6', check:'M4 12l5 5L20 6',save:'M5 3h10l4 4v14H5zM9 3v6h6V3M9 21v-7h6v7',
 zoom:'M10 4H4v6M14 4h6v6M4 14v6h6M20 14v6h-6',print:'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6Z',
 scan:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6M3 12h18', grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5', copy:'M8 8h12v13H8zM4 16V3h12',search:'M18 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 5 6',
 plus:'M12 4v16M4 12h16', minus:'M4 12h16', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6l3 2',
 stack:'M4 4h16v16H4zM4 10h16M10 10v10', book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1', appointment:'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4M8 15h3M14 15h2',
 alert:'M12 3 2 21h20ZM12 10v4M12 17v.5',module:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10',
 sheet:'M5 3h10l4 4v14H5ZM15 3v5h4M8 12h8M8 16h6'}
export const icon=(name,size=18)=>`<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]||paths.module}"/></svg>`
export function saveText(filename,txt,type='text/plain'){
 const u=URL.createObjectURL(new Blob(['\uFEFF',txt],{type:type+';charset=utf-8'})),a=document.createElement('a')
 a.href=u;a.download=filename;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6000)
}
export function overlay(html,after=()=>{}){
 const dlg=document.createElement('dialog')
 dlg.className='overlay';dlg.innerHTML=html
 const t=document.activeElement
 document.body.append(dlg);document.body.classList.add('open-dialog')
 dlg.addEventListener('click',e=>{if(e.target.closest('[data-close]')||e.target===dlg)dlg.close()})
 dlg.addEventListener('close',()=>{after();dlg.remove();document.body.classList.remove('open-dialog');if(t?.isConnected)t.focus({preventScroll:true})},{once:true})
 dlg.showModal()
 return dlg
}
export const formRows=rows=>`<dl class="pairs">${rows.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`
export const money=(v,p=1)=>Number(v.toFixed(p)).toLocaleString('zh-CN')


export function csvValue(v){
 let s=String(v??'')
 if(/^\s*[=+\-@\t\r]/.test(s)&&!/^-?\d+(\.\d+)?$/.test(s))s="'"+s
 return '"'+s.replaceAll('"','""')+'"'
}
