import {photos} from '../data/photography.js'
import {$,$$,esc,icon,opt} from './common.js'
import {finder,updateParams} from './library.js'
import {studies} from '../data/studies.js'
import {industries} from '../data/cases.js'
import {cta} from './home.js'
import {adaptations,studiesOrder} from '../data/adaptations.js'
import {transferStory,bindTransfer} from './adaptation.js'
import {trialStory,bindTrial} from './trial-story.js'
import {own,bindOwn} from './own.js'
import {sources,bindSources} from './sources.js'
import {figure,scaleBars,watchBars} from './figure.js'
import {shelfHead,showCurrent,blankSlip,phrase} from './shelf.js'
const types={transfer:'标杆架构复刻',sample:'轻量样板',demo:'概念演示'}
const copy={
 transfer:['标杆架构复刻','<p>9 个第三方项目，指标归原披露方。国文独立制作轻量版，用模拟数据复现关键流程。</p>'],
 sample:['中小企业轻量样板','<p>用旧单验证一项工作。用时和业务量都是示例假设，效果待实测。</p>'],
 demo:['概念演示','<p>用一张模拟工单试试分派、接收与退回。修改只在当前页面有效。</p>'],
 all:['案例与方法','<p>按行业找轻量样板、第三方标杆或概念演示。每条都写明出处、适用对象和验证办法。</p>']
}
const hubLink=key=>key==='all'?'#cases?view=methods':'#cases?type='+key
const photoOf=c=>photos[adaptations[c.id]?.photo||c.image]
const by=c=>c.source?.name.split(' · ')[0]
// Whose number this is has to be read together with the number.
const whose=c=>c.type==='transfer'?`<b>${adaptations[c.id].name}</b><span>数字由${/^[A-Z]/.test(by(c))?' '+by(c)+' ':by(c)}披露</span>`:`<b>${c.type==='sample'?'这是假设，还没有实测':'这是演示设定'}</b><span>${c.basis}</span>`
function entry(c,i,all){
 const photo=photoOf(c),big=!i
 return `<a class="hub-item${big?' is-first':''}" href="#cases?focus=${c.id}"><div class="hub-fig">${figure(c)}${scaleBars(c)}</div>
 <span class="hub-shot"><img${big?'':' loading="lazy"'} src="./assets/${photo.file}" alt="${esc(photo.caption)}，行业实拍" width="1440" height="960"><small>场景示意</small></span>
 <div class="hub-words"><h2>${phrase(c.title)}</h2><p>${c.summary}</p><p class="hub-whose">${whose(c)}</p><p class="hub-for">${all?`<span>${types[c.type]}</span>`:''}${c.industries.map(k=>`<span>${industries[k]}</span>`).join('')}<i>看详情</i></p></div></a>`
}
const inType=key=>studies.filter(c=>key==='all'||key===c.type).sort((a,b)=>Object.keys(types).indexOf(a.type)-Object.keys(types).indexOf(b.type)||studiesOrder.indexOf(a.id)-studiesOrder.indexOf(b.id))
function hubList(p,key){
 const q=(p.get('q')||'').trim(),words=q.toLowerCase().split(/\s+/),ind=Object.hasOwn(industries,p.get('industry')||'')?p.get('industry'):''
 const pool=inType(key)
 const found=pool.filter(c=>(!ind||c.industries.includes(ind))&&words.every(s=>[c.title,c.summary,c.source?.name||c.evidence,c.audience,c.pain,c.migration,...c.stack].join(' ').toLowerCase().includes(s)))
 const asked=[q?['q','关键词',esc(q)]:0,ind?['industry','行业',industries[ind]]:0].filter(Boolean)
 return `<p class="lb-found" role="status" tabindex="-1"><span>${asked.length?'找到':'共'} <b>${found.length}</b> 个${key==='all'?'条目':types[key]}</span></p>
 ${found.length?`<div class="hub-list${found.length<3?' is-few':''}">${found.map((c,i)=>entry(c,i,key==='all')).join('')}</div>`:blankSlip('没有对得上的条目','换个行业，或者只留一个关键词再找。',asked)}`
}
function hub(p,key){
 const pool=inType(key),now=Object.hasOwn(industries,p.get('industry')||'')?p.get('industry'):''
 const has=k=>pool.filter(c=>!k||c.industries.includes(k)).length
 // Three samples need no filter. The form stays for a link that already carries one.
 const plain=pool.length<4&&!p.get('q')&&!now
 const kinds=Object.entries(industries).filter(([k])=>has(k)||k===now)
 return `<div class="lb-page hub">${shelfHead(key,copy[key][0].replace('企业轻','企业<wbr>轻'),copy[key][1])}
  <form class="hub-form${kinds.length>5?' is-many':''}"${plain?' hidden':''}><input type="hidden" name="industry" value="${esc(now)}"><div class="wrap lb-index">
   <div class="lb-tabs hub-tabs" role="group" aria-label="按行业选择">${[['','全部行业'],...kinds].map(([k,n])=>`<button type="button" data-ind="${k}" aria-pressed="${now===k}">${n}<span>${has(k)}</span></button>`).join('')}</div>
   <div class="lb-find">${finder(p,'搜项目或公司')}<select name="type" aria-label="案例类型">${[['all','全部类型'],...Object.entries(types)].map(([k,n])=>opt(k,n,key)).join('')}</select></div></div></form>
  <div class="fde-sheet"><div class="wrap lb-sheet" id="study-list">${hubList(p,key)}</div>
  ${key==='all'?'':`<p class="wrap hub-all"><a class="inline" href="#cases?view=methods">把标杆、样板和概念演示放在一起看</a></p>`}</div></div>${cta()}`
}
function bindHub(key){
 const root=$('.hub'),form=$('.hub-form',root),list=$('#study-list')
 let unwatch=watchBars(list)
 showCurrent()
 const run=()=>{
  const data=new FormData(form),s=data.get('type')
  const q=new URLSearchParams(s==='all'?'view=methods':'type='+s)
  for(const k of ['q','industry'])if(data.get(k).trim())q.set(k,data.get(k).trim())
  if(s!==key){location.hash='cases?'+q;return}
  updateParams(q);unwatch();list.innerHTML=hubList(q,key);unwatch=watchBars(list)
  for(const b of $$('[data-ind]',form))b.setAttribute('aria-pressed',String(b.dataset.ind===data.get('industry')))
 }
 form.onsubmit=e=>{e.preventDefault();run()}
 form.oninput=e=>{if(!e.isComposing)run()}
 form.oncompositionend=run
 root.addEventListener('click',e=>{
  const tab=e.target.closest('[data-ind]'),drop=e.target.closest('[data-drop]')
  if(tab){form.elements.industry.value=tab.dataset.ind;run()}
  if(drop){form.elements[drop.dataset.drop].value='';run();$('.lb-found',list).focus({preventScroll:true})}
  if(e.target.closest('[data-clear]')){form.elements.q.value='';form.elements.industry.value='';form.hidden=false;run();form.elements.q.focus({preventScroll:true});form.scrollIntoView({block:'nearest'})}
 })
 return ()=>unwatch()
}
export function research(p){
 const type=p.get('type')
 if(p.get('view')==='refs')return {html:sources(),title:'作品与来源',active:'cases',bind:bindSources}
 if(['own','joint'].includes(type))return {html:own(),title:'自研项目',active:'cases?type=own',bind:bindOwn}
 if(p.has('focus')){
  const target=studies.find(c=>c.id===p.get('focus'))
  if(target?.type==='transfer')return {title:adaptations[target.id].name+' · '+target.title,html:transferStory(target),bind:()=>bindTransfer(target),active:'cases?type=transfer',scrollTarget:p.get('part')==='trial'?'#case-test':''}
  if(!target)return {title:'未找到条目',active:'cases'}
  return {title:target.title,html:trialStory(target),bind:()=>bindTrial(target),active:'cases'}
 }
 const key=['transfer','sample','demo'].includes(type)?type:'all'
 return {html:hub(p,key),title:copy[key][0],bind:()=>bindHub(key),active:key==='transfer'?'cases?type=transfer':'cases'}
}
