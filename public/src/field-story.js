import {storyLine as line,caseHeading as headline} from './type.js'
import {stories} from '../data/field-stories.js'
import {batchKeys,batchMarkup,batchStats,batchLog} from './test-batch.js'
import {handoffs} from '../data/handoffs.js'
import {profiles} from '../data/discovery.js'
import {piece,modelLink} from './studio/selection.js'
import {sources} from './studio/sources.js'
import {esc,ext,icon,saveText,$,$$} from './common.js'
import {lane,replayButton,bindLanes} from './ply/lanes.js'

// The serial number on every sheet is the number of the case itself.
export const caseNo=c=>c.id.toUpperCase()
const figures=s=>s.fig.map(([v,k])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')
const anchor=(to,text)=>`<button type="button" data-chapter="${to}">${text}</button>`
export function opener(c,back){
 const s=stories[c.id],w=piece(c),h=handoffs[c.id]
 return `<div id="work-top">
  <div class="wrap jf-ask">
   <div class="jf-trail"><a href="${esc(back)}" data-back>返回案例库</a><span>${esc(h.trade)}，${esc(c.city)}${esc(c.brand)}业务研究</span><span>国文独立制作，业务推演，非客户项目</span></div>
   <header><h1 class="phrased">${headline(s.title)}</h1><p class="slip-no">${caseNo(c)}</p></header>
   <div class="jf-order"><p>${line(h.order)}</p>
    <div class="link-group"><button type="button" class="btn accent" data-start-live>亲手试一遍</button><button type="button" class="btn ghost" data-reel>${icon('play',15)}看 66 秒案例</button></div></div>
   <nav class="jf-tabs" aria-label="快速浏览案例">${anchor('work-model','作品')+anchor('case-transfer','新旧对照')+anchor('business-app','配套程序')+anchor('suitable','试点预算')+anchor('new-check','怎么验收')+anchor('profile','企业与访谈')+anchor('try-one','单条试用')}</nav>
  </div>
  <section class="fde-sheet jf-sheet jf-work" id="work-model" aria-label="${esc(w.title)}"><div class="wrap">
   <header class="jf-form"><div><h2>${esc(w.title)}</h2><p>${esc(w.lead)}</p></div><dl aria-label="本次演练，模拟样本">${figures(s)}</dl></header>`
}
export function afterWork(c){
 const w=piece(c),h=handoffs[c.id],s=stories[c.id]
 return `<div class="jf-take"><p>可导出<b>${esc(w.output)}</b></p><div class="link-group"><a class="inline" download="国文-${c.id}-${esc(w.title)}.html" href="${modelLink(c.id)}" data-work-file>保存离线版</a><a href="${modelLink(c.id)}" rel="noopener noreferrer" target="_blank" class="inline">在新窗口操作</a><a class="inline" href="#delivery?part=assure&case=${c.id}&kind=work">用三组样本验收</a><a class="btn" href="#solutions?work=${c.id}" data-work-estimate>估算同类作品</a></div></div>
  <p class="jf-pass"><b>下一位同事接手时</b><span>${esc(h.pass)}</span></p>
  <details class="jf-fold"><summary><span>分工与制作笔记</span><small>公开资料和各岗位操作</small>${icon('plus',20)}</summary><div data-work-note></div></details>
  </div></section>
  <section class="wrap jf-compare" id="case-transfer" aria-label="流程对照" data-lanes>
   <header><h2><span>同一笔业务，</span><span>换个做法</span></h2><p><small>起初的需求，情境推演</small>${line(s.request)}</p></header>
   <div class="ln-stage" data-lanes-stage>
    <div class="ln-row"><div class="ln-head"><h3>原做法</h3><p>每到一站，再抄一张。<br>一共写了 <b data-lanes-count>4</b> 张。</p></div>${lane('old',caseNo(c),s.fig[0],s.before)}</div>
    <div class="ln-row"><div class="ln-head"><h3>用原型</h3><p>同一张单从头带到尾。<br>只写 <b>1</b> 张。</p></div>${lane('new',caseNo(c),s.fig[0],s.after)}</div>
   </div>
   <p class="ln-foot"><small>流程推演，单据为示意。</small>${replayButton}</p>
   <div class="jf-reasons">
    <div><h3>从哪里发现问题</h3><p>${esc(s.found)}</p><button class="inline" data-run-issue>复现「${esc(w.results[1][0])}」</button></div>
    <div><h3>我们改了哪一步</h3><p>${esc(s.design)}</p><button class="inline" data-run-fix>试一遍「${esc(w.results[2][0])}」</button></div>
   </div>
  </section></div>`
}
// The public record behind the exercise. It sits with the other papers at the back of the folder.
export function sourceNote(c){
 const ref=sources[c.id],d=profiles[c.id]
 return `<p>${esc(ref.fact)}</p><p class="jf-refs">${ref.evidence==='正文'?ext(ref.url,ref.title):esc(ref.title)+'（据检索收录内容，原页访问受限）'}${ext(d.gallery.url,d.gallery.title)}</p>`
}
export function bindOpener(c){
 const root=$('#work-top')
 if(!root)return
 // The first picture is the moment things go wrong. That is what the headline asks about.
 const mount=$('[data-mount-work]',root)
 mount.dataset.wanted??='1'
 const go=i=>{
  const stage=$('[data-mount-work]',root),preset=$('[data-preset="'+i+'"]',stage)
  if(preset){
   preset.click()
   preset.focus({preventScroll:true})
  }else if(stage.getAttribute('aria-busy')==='true')stage.dataset.wanted=String(i)
  stage.scrollIntoView({block:'start',behavior:'instant'})
 }
 $('[data-start-live]',root).onclick=()=>go(1)
 $('[data-run-issue]',root).onclick=()=>go(1)
 $('[data-run-fix]',root).onclick=()=>go(2)
 $('[data-reel]',root).onclick=async()=>{const {openReel}=await import('./films.js');if(root.isConnected)openReel(c)}
 return bindLanes($('[data-lanes]',root))
}


// One denominator: compare two methods only on the identical set of labelled items.
const percentage=n=>n>0&&n<.01?'不足 0.01%':n<100&&n>99.99?'超过 99.99%':Number(n.toFixed(2))+'%'
export function comparePilot(n,b,a){
 const args=[n,b,a].map(v=>String(v??'').trim())
 if(args.every(x=>!x))return {message:'还没有实测记录。可以先保存空表。',blank:true}
 if(args.some(x=>!x))return {message:'请把同一批次的三个计数填全。'}
 if(args.some(x=>!/^\d{1,7}$/.test(x))||Number(n)===0)return {message:'总量须大于零。三个计数都要填七位以内的非负整数。'}
 const [total,base,trial]=args.map(Number)
 if(Math.max(base,trial)>total)return {message:'两次计数都不能超过同批样本总数。'}
 const diff=(trial-base)*100/total
 const change=diff===0?'两次占比相同':(diff>0?'增加 ':'减少 ')+(Math.abs(diff)<.01?'不足 0.01':Number(Math.abs(diff).toFixed(2)))+' 个百分点'
 const old=percentage(base*100/total),now=percentage(trial*100/total)
 return {ok:true,old,now,change,message:'原流程 '+old+'　→　试用 '+now+'，'+change+'。仅反映这批输入。'}
}
export function pilotLog(c){
 const s=stories[c.id],[hit,total]=s.kpi.split('／')
 return `<section class="wrap jf-check" id="new-check">
 <div><h2>拿到真实样本，<br>再看这项变化。</h2>
 <p>${esc(s.next)}</p><div class="link-group">
 <a class="inline" href="#delivery?part=assure&case=${c.id}&kind=work">作品验收表</a>
 <a class="inline" href="#delivery?part=assure&case=${c.id}&kind=flow">配套流程验收表</a></div>
 </div>
 <div>
 <p class="jf-ratio" role="img" aria-label="${esc(hit)}，除以${esc(total)}"><span>${esc(hit)}</span><span>${esc(total)}</span></p>
 <p>由同一批样本分别跑两遍，同一个对象每轮只计一次。</p>
 <details><summary>填写对照记录 ${icon('plus',18)}</summary>
 <form data-log-form autocomplete="off">
 <div class="line-count">${['样本总数','原流程计数','试用计数'].map((k,i)=>`<label>${k}<input type="text" inputmode="numeric" maxlength="7" name="count${i}" placeholder="待测"></label>`).join('')}</div>
 <output aria-live="polite"></output>
 ${batchMarkup()}
 <label>经办人复测意见<input name="notes" maxlength="200" placeholder="问题出在哪一笔，复测时要看什么"></label>
 <div class="link-group"><button class="btn" type="submit">保存对照表 CSV</button><button class="inline" type="reset">清空</button></div>
 <small>只在本页计算，离开后清空。请勿输入姓名或客户资料。记录不作客户评价或签收证明。</small></form></details>
 </div></section>`
}
export function bindPilotLog(c){
 const form=$('[data-log-form]')
 if(!form)return
 const values=()=>[0,1,2].map(i=>form.elements.namedItem('count'+i).value)
 const update=()=>{
  const r=comparePilot(...values())
  $('output',form).textContent=r.blank?'以上占比待测，可单独记录用时或保存空表。':r.message
  const entry=batchKeys.map(k=>form.elements.namedItem(k).value)
  const t=batchStats(entry)
  $('[data-batch-result]',form).textContent=t.error||[t.minutes==='待测'?'':'每笔用时'+t.minutes+'。',t.hands==='待测'?'':'接手'+t.hands+'。',t.monthText].join('')
  form.querySelector('[type="submit"]').disabled=(!r.ok&&!r.blank)||!t.ok
  return {r,t,entry}
 }
 update()
 form.oninput=update
 form.onreset=e=>{e.preventDefault();for(const el of $$('input',form))el.value='';update()}
 form.onsubmit=e=>{
  e.preventDefault()
  const {r,t,entry}=update()
  if((!r.ok&&!r.blank)||!t.ok)return
  const data=batchLog(c,values(),r,entry,form.elements.notes.value)
  if(data)saveText('国文-'+c.id+'-同批试用对照.csv',data,'text/csv')
 }
}
