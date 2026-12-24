// The heading and the index that every page of the library shares.
import {esc,icon} from './common.js'
import {caseHeading} from './type.js'
const shelves=[['field','#cases','行业案例',40],['sets','#cases?view=sets','行业选读',15],['own','#cases?type=own','自研项目',3],['transfer','#cases?type=transfer','标杆架构复刻',9],['sample','#cases?type=sample','轻量样板',3],['demo','#cases?type=demo','概念演示',1],['refs','#cases?view=refs','作品与来源']]
export const shelfNav=now=>`<nav class="lb-nav" aria-label="按来源浏览">${shelves.map(([k,href,name,n])=>`<a href="${href}"${k===now?' aria-current="page"':''}>${name}${n?`<span>${n}</span>`:''}</a>`).join('')}</nav>`
export const shelfHead=(now,title,intro)=>`<header class="wrap lb-head"><div class="lb-title"><h1>${title}</h1><div class="lb-intro">${intro}</div></div>${shelfNav(now)}</header>`
// On a phone the index is one swipeable line. Bring the current page into view.
export function showCurrent(){
 const nav=document.querySelector('.lb-nav'),on=nav?.querySelector('[aria-current]')
 if(on)nav.scrollLeft=on.offsetLeft-nav.offsetLeft-(nav.clientWidth-on.offsetWidth)/2
}
// Nothing matched. The slip comes back blank, with what was asked for still written on it.
export const blankSlip=(title,hint,asked)=>`<div class="slip lb-blank"><h2>${title}</h2><p>${hint}</p>${asked.length?`<dl>${asked.map(([k,label,value])=>`<div><dt>${label}</dt><dd>${value}</dd><dd><button type="button" data-drop="${k}" aria-label="去掉${label}">去掉</button></dd></div>`).join('')}</dl>`:''}<button type="button" class="btn accent" data-clear>${icon('reset',16)}清空条件</button></div>`
// Chinese may break after any character. In a heading that cuts words in half, so mark the places between words.
const cutter=Intl.Segmenter&&new Intl.Segmenter('zh',{granularity:'word'}),tied=/[一二三四五六七八九十两几半每这哪从到与和把被为先还不\s]$/
export const soft=t=>{
 if(!cutter)return t
 let out='',prev=''
 for(const {segment:s} of cutter.segment(t)){
  if(prev&&!tied.test(prev)&&(s.length>1&&/^[\u4e00-\u9fff]/.test(s)||/^[从到与和把被为先还]$/.test(s)))out+='<wbr>'
  out+=s;prev=s
 }
 return out
}
// The two halves of a case title, each breaking between words only.
export const heading=t=>caseHeading(t).replace(/>([^<]+)</g,(_,s)=>'>'+soft(s)+'<')
// Breaks a heading where a reader would pause, never inside a word.
export const phrase=t=>t.replace(/(\d) (?=[\u4e00-\u9fff])/g,'$1\u00a0').split(/(?<=[，。？])/).flatMap(s=>{const m=/^(.{4,}?)((?:到|与|转|怎样|算不算|能直接|漏掉).{4,})$/.exec(s);return m?[m[1],m[2]]:[s]}).map(s=>`<span>${soft(s)}</span>`).join('')
// A result is one line in the export and two phrases on the page.
export const parts=t=>t.split(' · ').map(s=>`<span class="part">${esc(s)}</span>`).join(' ')
