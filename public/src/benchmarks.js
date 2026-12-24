import {$,$$,esc,ext,icon,saveText,csvValue,rememberPage} from './common.js'
import {libraryGlobal,deep,groupsGlobal,evidenceGlobal,researchTable} from '../data/global.js'
import {offers,byOffer} from '../data/offers.js'
import {findCase} from './models.js'
import {plyOf,tear} from './ply/parts.js'
const chip=id=>`<i class="of-chip ply-${plyOf[id]}"></i>`
const rowsOf=list=>`<dl>${list.map(([k,t])=>`<div><dt>${k}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>`
export function benchmarks(p){
 const rows=libraryGlobal
 const selected=p.get('company')
 const initial=Math.max(0,deep.findIndex((_,i)=>rows[i].name===selected))
 // What the company published stays on the left of the tear line, what we make of it on the right.
 const panel=i=>{
  const r=rows[i],d=deep[i],c=findCase(d[4]),e=evidenceGlobal[i]
  return `<header><h2>${esc(r.name)}</h2><p><span>研究领域：${groupsGlobal[r.group]}</span><span>${chip(r.offer)}关联能力：${byOffer(r.offer).short}</span></p></header>
  <div class="of-theirs"><h3>对方公开说的</h3><p class="of-signal">${esc(r.signal)}</p>${rowsOf([['交付方法',r.method],['定价方式',r.price]])}
  <div class="of-proof"><small>第三方披露，${esc(e.name)}</small><strong>${esc(e.number)}</strong><p>${esc(e.what)}</p><p>${esc(e.limit)}</p></div>
  <div class="link-group">${ext(e.url,'核对案例原文')}${ext(r.link,'查看原文')}${r.ref&&r.ref!==r.link?ext(r.ref,'补充资料'):''}</div></div>
  <div class="of-ours"><h3>国文怎么看</h3><p class="of-signal">${d[0]}</p><p>${d[1]}</p>${rowsOf([['国文试点设计',d[2]],['验收追问',d[3]]])}
  <a class="btn accent" href="#cases?case=${d[4]}">操作国文原型：${c.m.title}</a><small>独立研究，不代表与该公司合作或获其背书。</small></div>`
 }
 const pick=(name,list)=>list.map(([v,label,mark=''])=>`<label><input type="radio" name="${name}" value="${v}"${(p.get(name)||'')===v?' checked':''}><span>${mark}${label}</span></label>`).join('')
 const search=`<form class="bench-form of-sieve"><label class="of-look"><span>搜索</span><input type="search" name="search" placeholder="公司、产品或问题" maxlength="60" value="${esc(p.get('search'))}"></label>
 <fieldset><legend>研究领域</legend>${pick('discipline',[['','全部领域'],...groupsGlobal.map((g,i)=>[String(i),g])])}</fieldset>
 <fieldset><legend>关联能力</legend>${pick('module',[['','全部能力'],...offers.map(o=>[o.id,o.short,chip(o.id)])])}</fieldset>
 <div class="of-tools"><button type="button" class="btn ghost thin" data-clear>重置</button><button type="button" class="inline" data-export>下载 40 家对比表</button></div></form>`
 const line=r=>`<details class="of-line"><summary><b>${r.name}</b><span>${esc(r.signal)}</span><em>${chip(r.offer)}${byOffer(r.offer).short}</em>${icon('plus',18)}</summary>
  <div>${rowsOf([['页面结构',r.nav],['定价方式',r.price],['交付方法',r.method],['国文可以怎样做',r.apply]])}
  <div class="link-group">${ext(r.link,'研究来源')+((r.ref&&r.ref!==r.link)?ext(r.ref,'更多依据'):'')}<a class="inline" href="#solutions?solution=${r.offer}">查看国文方案</a></div></div></details>`
 const results=q=>{
  const parts=(q.get('search')||'').trim().toLowerCase().split(/\s+/)
  const list=rows.filter(r=>(!q.get('discipline')||q.get('discipline')===String(r.group))&&(!byOffer(q.get('module'))||q.get('module')===r.offer)&&parts.every(x=>[r.name,r.nav,r.signal,r.method,r.apply,r.price,byOffer(r.offer).name].join(' ').toLowerCase().includes(x)))
  return `<p role="status">找到 ${list.length} 家</p>`+(list.length?'<p class="of-key">公司名后面，是对方网页上的定位语或页面标题。</p>':'')+groupsGlobal.map((g,i)=>[g,list.filter(r=>r.group===i)]).filter(([,l])=>l.length).map(([g,l])=>`<section><h3>${g}<span>${l.length} 家</span></h3>${l.map(line).join('')}</section>`).join('')+(list.length?'':'<p class="empty">换一个关键词，或重置筛选条件。</p>')
 }
 return {title:'全球对标研究库',html:`<section class="wrap of-lib"><header><h1>全球对标研究库</h1>
 <div><p>40 家公司怎么介绍产品、怎么定价、怎么交付。其中八家做了细读，各配一个国文独立开发的试验场景。</p><small>2026 年 12 月整理。厂商标价以对应页面和合同为准。所列机构为独立研究对象，不代表合作或背书。</small></div></header>
 <div class="of-read"><div class="of-names" role="group" aria-label="八家细读">${rows.slice(0,8).map((r,i)=>`<button type="button" data-bench="${i}" aria-pressed="${i===initial}">${chip(r.offer)}${esc(r.name)}</button>`).join('')}</div>
 <div class="of-hold" aria-live="polite"><article class="slip of-study ply-${plyOf[rows[initial].offer]}">${panel(initial)}</article></div></div></section>
 <section class="fde-sheet of-ledger" id="index-global"><div class="wrap"><div class="of-side"><h2>全部研究</h2>${search}</div><div id="global-list">${results(p)}</div></div></section>`,scrollTarget:p.get('module')||p.get('search')||p.get('discipline')?'#index-global':'',bind(){
  const f=$('.bench-form'),sheet=$('.of-study')
  let at=initial
  $$('[data-bench]').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.bench
   if(i===at)return
   const back=i<at;at=i
   $$('[data-bench]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)))
   tear(sheet,()=>{sheet.className='slip of-study ply-'+plyOf[rows[i].offer];sheet.innerHTML=panel(i)},{back})
   p.set('company',rows[i].name);rememberPage('#benchmarks?'+p)
  })
  const rerun=()=>{
   for(const [k,v] of new FormData(f))if(v.trim())p.set(k,v.trim());else p.delete(k)
   $('#global-list').innerHTML=results(p)
   rememberPage('#benchmarks'+(p.size?'?'+p:''))
  }
  f.oninput=e=>{if(!e.isComposing)rerun()};f.oncompositionend=rerun
  f.onsubmit=e=>{e.preventDefault();rerun()}
  $('[data-clear]',f).onclick=()=>{$('input[type=search]',f).value='';$$('input[value=""]',f).forEach(n=>{if(n.type==='radio')n.checked=true});rerun();$('input',f).focus()}
  $('[data-export]').onclick=()=>saveText('国文信息科技-全球40家对标研究.csv',researchTable().map(row=>row.map(csvValue).join(',')).join('\r\n'),'text/csv')
 }}
}
