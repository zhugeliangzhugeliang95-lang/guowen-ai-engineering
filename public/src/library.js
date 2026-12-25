import {topics as collections} from '../data/series.js'
import {pilotLog,bindPilotLog,bindOpener} from './field-story.js'
import {stories} from '../data/field-stories.js'
import {piece,formats} from './studio/selection.js'
import {bindWork} from './studio/page.js'
import {workPlan} from './studio/estimate.js'
import {bindReading,fit} from './fieldnotes.js'
import {measure,splitTime} from './metrics.js'
import {headline} from '../data/editorial.js'
import {outcome} from '../data/outcomes.js'
import {profiles} from '../data/discovery.js'
import {offers} from '../data/offers.js'
import {$,$$,icon,esc,ext,caseUrl,demoUrl,diagUrl,art,shot,saveText,opt,formRows,overlay,money,rememberPage} from './common.js'
import {projects,matches,findCase} from './models.js'
import {groups} from '../data/field-guide.js'
import {carryEstimate} from './budget.js'
import {showcase,papers,buildTrial,material} from './casework.js'
import {evaluate} from './solutions/schema.js'
import {workbench,bindBench,showReplay} from './workbench.js'
import {cta} from './home.js'
import {openMovie,openReel} from './films.js'
import {shelfHead,showCurrent,blankSlip,heading} from './shelf.js'
import {mountTour} from './show/tour.js'
import {tear} from './ply/parts.js'
import {setPhrases} from './ply/phrase.js'
import {productFile} from './products/index.js'
import {pilots} from '../data/pilots.js'
import {reviewPanel,bindPilot,reviewText} from './pilot.js'
import {libraryProofStrip} from './verified-proofs.js'
export const selector=(name,text,items,cur,all=true)=>`<label class="lb-field"><span>${text}</span><select name="${name}">${all?opt('','全部'+text,cur):''}${items.map(([k,n])=>opt(k,n,cur)).join('')}</select></label>`
export const finder=(p,placeholder)=>`<label class="lb-search"><span class="sr-only">关键词</span>${icon('search',20)}<input type="search" name="q" maxlength="80" value="${esc(p.get('q')||'')}" placeholder="${esc(placeholder)}"></label>`
export function updateParams(q){
 rememberPage('#cases'+(q.size?'?'+q:''))
}
const tasks=[['quote','缩短售前准备'],['docs','找出单据差异'],['knowledge','查资料与选型'],['support','分流售后'],['workflow','协调跨岗任务']]
const choices={
 city:['城市',['东莞','广州','深圳','珠海'].map(x=>[x,x])],
 sector:['行业',Object.entries(groups).map(([k,v])=>[k,v.name])],
 pain:['任务',tasks],
 capability:['能力',offers.slice(0,4).map(o=>[o.id,o.short])],
 cap:['预算',[['single15000','单件上限 1.5 万内'],['single16500','单件上限 1.65 万内'],['single18000','单件上限 1.8 万内'],['1.5','试点 1.5 万内起步'],['2','试点 2 万内起步'],['3','试点 3 万内起步']]],
 order:['排序',[['','推荐顺序'],['time','假设节时最多'],['price','试点起步价最低'],['work','单件上限最低']]]
}
const kindName=t=>t==='图纸与场景'?'图纸场景':t
function results(p){
 const terms=(p.get('q')||'').trim().toLowerCase().split(/\s+/)
 const aliases={'报价':'报价 询盘 售前','询价':'报价 询盘','bom':'bom 物料','物料':'bom 物料','物流':'物流 货运 箱单','售后':'售后 工单 答疑','手册':'手册 资料','核对':'核对 比对 差异 校验 核销','图纸':'图纸 版次','rpa':'自动化 rpa','模型':'模型 建模','3d':'三维 模型 建模','设计':'设计 建模 校样','报价单':'报价 询价','网页':'网站 网页'}
 const basic=new URLSearchParams(p);basic.delete('q')
 const cap=p.get('cap'),byWork=cap?.startsWith('single')||(!cap&&p.get('order')==='work')
 const order=p.get('order')
 const showPrice=cap||['price','work'].includes(order)
 const pricing=c=>{
  if(!showPrice)return ''
  const single=['单件人工费试算',workPlan(c).amount.map(n=>'¥'+n.toLocaleString('zh-CN')).join(' – ')]
  const flow=['配套试点估算',measure(c).offer.range.join('–')+' 万元']
  if(byWork&&order==='price')return [single,flow]
  if(!byWork&&order==='work')return [flow,single]
  return [byWork?single:flow]
 }
 const list=matches(basic).filter(c=>{
  const {offer,need,unit,before,after}=measure(c),d=profiles[c.id]
  const result=outcome(c),w=piece(c)
  if(p.get('format')&&w.kind!==p.get('format'))return false
  if(cap?.startsWith('single')?workPlan(c).amount[1]>Number(cap.slice(6)):cap&&+cap<offer.range[0])return false
  const words=[...Object.values(stories[c.id]).flat(2),w.title,w.craft,w.role,w.lead,w.context,w.output,w.kind,w.format,...headline(c),result.result,result.body,c.name,c.brand,c.title,c.id,c.city,c.groupName,c.industry,c.m.title,c.m.question,c.m.method,c.output,c.input,c.trial,c.owner,c.fact,unit,offer.name,offer.short,offer.en,need.name,d.profile,d.staff,d.pilot,...d.talks.flatMap(t=>[t.role,t.decision]),...c.m.path].join(' ').toLowerCase()
  return (!p.get('capability')||offer.id===p.get('capability'))&&terms.every(t=>(Object.hasOwn(aliases,t)?aliases[t]:t).split(' ').some(k=>words.includes(k)))
 })
 if(p.get('order')==='time')list.sort((a,b)=>{const x=measure(a),y=measure(b);return (y.before-y.after)-(x.before-x.after)})
 if(p.get('order')==='work')list.sort((a,b)=>workPlan(a).amount[1]-workPlan(b).amount[1])
 if(p.get('order')==='price')list.sort((a,b)=>measure(a).offer.range[0]-measure(b).offer.range[0])
 const rows=p.get('layout')==='list',perPage=6
 const pages=Math.max(1,Math.ceil(list.length/perPage))
 const page=Math.max(1,Math.min(pages,Math.trunc(Number(p.get('page')))||1))
 const slice=rows?list:list.slice((page-1)*perPage,page*perPage)
 const asked=[p.get('q')?['q','关键词',esc(p.get('q'))]:0,p.get('format')?['format','作品类型',esc(kindName(formats.find(f=>f[0]===p.get('format'))?.[1]||p.get('format')))]:0,...Object.entries(choices).filter(([k])=>k!=='order'&&p.get(k)).map(([k,[name,items]])=>[k,name,esc(items.find(i=>i[0]===p.get(k))?.[1]||p.get(k))])].filter(Boolean)
 const jump=`<nav class="lb-pager" aria-label="案例翻页"><button type="button" class="btn ghost" data-pg="${page-1}"${page===1?' disabled':''}>上一页</button><label>第 <select name="page" aria-label="选择页码">${Array.from({length:pages},(_,i)=>opt(i+1,String(i+1),page)).join('')}</select> 页，共 ${pages} 页</label><button type="button" class="btn" data-pg="${page+1}"${page===pages?' disabled':''}>撕到下一页</button></nav>`
 return `<div class="wrap lb-sheet"><div tabindex="-1" class="lb-found"><p role="status">${asked.length?'找到':'共'} <b>${list.length}</b> 个案例${rows||pages===1?'':`<span>这一页是第 ${(page-1)*perPage+1}–${(page-1)*perPage+slice.length} 个</span>`}</p>
 <div class="lb-tools">${rows||!list.length?'':'<button type="button" class="lb-tour" data-tour></button>'}<button type="button" aria-label="图示视图" title="看图" data-layout="grid" aria-pressed="${!rows}">${icon('grid')}</button><button type="button" aria-label="列表视图" title="看目录" data-layout="list" aria-pressed="${rows}">${icon('list',20)}</button></div></div>
 ${showPrice&&list.length?`<p class="lb-note">${byWork?'按单件基础工作量 × ¥1,500 / 人日试算，预算筛选看区间上限。可在作品页调整日费和增项。':'配套业务流程按首期工程预算试算，预算筛选看区间起点。单件作品另估。'}</p>`:''}
 ${list.length?`<div class="${rows?'lb-rows':'lb-works'}">${slice.map((c,i)=>rows?workRow(c,pricing(c)):workCard(c,i,pricing(c))).join('')}</div>${!rows&&pages>1?jump:''}`:blankSlip('没有找到这样的案例','去掉一个条件，或者只填企业简称、工序再搜一次。',asked)}</div>`
}
const priceLines=lines=>lines?lines.map(([k,v])=>`<p class="lb-price"><span>${k}</span><b>${v}</b></p>`).join(''):''
const program=c=>`<a href="${productFile(c)}" target="_blank" rel="noopener noreferrer" data-open-app="${c.id}" aria-label="配套程序 ${esc(c.m.title)}，新窗口" title="${esc(c.m.title+'。'+outcome(c).result)}">配套程序</a>`
const reelOf=c=>`<button type="button" data-play="${c.id}" aria-label="播放${esc(c.brand)}业务研究短片，66 秒">${icon('play',12)}66 秒短片</button>`
// The picture is the star. The first work on a page is large, and the pictures take turns to move.
function workCard(c,i,lines){
 const w=piece(c)
 return `<article class="impact lb-work"><a data-case="${c.id}" href="${caseUrl(c.id)}">
  <div class="lb-shot" data-live="${c.n}"><img${i>2?' loading="lazy"':''} src="./assets/scenes/${c.id}-1.webp" alt="${esc(w.title+'，'+w.results[1][0])}运行截图" width="900" height="540"><i></i></div>
  <div class="lb-cap"><p class="lb-line"><span class="slip-no">${c.id.toUpperCase()}</span><b>${esc(w.value)}</b></p><h2>${heading(stories[c.id].title)}</h2><p class="lb-more">${esc(w.context)}</p>${i?'':`<p class="lb-asked"><span>模拟来件</span>“${esc(stories[c.id].request)}”</p>`}<p class="lb-by"><span>${esc(c.brand)}业务研究</span><span>${esc(w.title)}</span></p></div></a>
  ${priceLines(lines)}<div class="lb-acts">${program(c)}${reelOf(c)}</div></article>`
}
function workRow(c,lines){
 const w=piece(c)
 return `<article class="lb-row"><a data-case="${c.id}" href="${caseUrl(c.id)}"><span class="slip-no">${c.id.toUpperCase()}</span><img loading="lazy" src="./assets/scenes/${c.id}-1.webp" alt="" width="900" height="540"><div><h2>${heading(stories[c.id].title)}</h2><p>${esc(w.title)}</p></div><p class="lb-who">${esc(c.brand)}<span>${esc(c.city)}</span></p><b>${esc(w.value)}</b></a>
  <div class="lb-acts">${program(c)}${reelOf(c)}</div>${priceLines(lines)}</article>`
}
export function library(p){
 const open=Object.keys(choices).some(k=>p.get(k)),kind=p.get('format')||''
 return `<div class="lb-page">${shelfHead('field','行业案例',`<p>40 个行业场景，80 件可运行的作品。<br>企业背景来自公开资料，岗位和订单为模拟。 <button type="button" class="inline" data-real aria-expanded="false" aria-controls="real-note">资料说明</button></p>
 <div class="lb-intro-links"><button type="button" data-brief-film aria-haspopup="dialog">${icon('play',15)}65 秒看四个案例</button><a class="inline" href="#show?part=works">连续播放 40 件作品</a></div>`)}
 <div class="wrap lb-real" id="real-note" hidden><p>可交互 Demo 是国文用公开资料做的行业原型，访谈和业务样本均为模拟。自研项目展示内部使用场景。标杆架构复刻以第三方已公开的做法为参考。只有取得客户验收材料和披露授权的项目才会标为实战交付。</p></div>
 ${libraryProofStrip()}
 <form class="lb-form" data-open="${open}"><input type="hidden" name="format" value="${esc(kind)}">
  <div class="wrap lb-index"><div class="lb-tabs" role="group" aria-label="按作品类型选择">${formats.map(([k,t])=>`<button data-kind="${k}" type="button" aria-pressed="${kind===k}">${kindName(t)}<span>${projects.filter(c=>!k||piece(c).kind===k).length}</span></button>`).join('')}</div>
  <div class="lb-find">${finder(p,'搜企业、工序或作品')}<button type="button" class="lb-toggle" aria-expanded="${open}" aria-controls="more-filters">筛选${icon(open?'minus':'plus',16)}</button></div></div>
  <div class="fde-sheet lb-more-filters" id="more-filters"><div class="wrap">${Object.entries(choices).map(([k,[name,items]])=>selector(k,name,items,p.get(k),k!=='order')).join('')}<button type="button" class="lb-reset" data-clear>${icon('reset',16)}清空</button></div></div></form>
 <div class="fde-sheet results">${results(p)}</div>
 <p class="wrap lb-takeaway"><a class="inline" href="#show?part=works">连续播放 40 件作品</a><a class="inline" href="./field-guide.pdf" target="_blank" rel="noopener noreferrer">带走一本走访手册（PDF）</a><span>企业走访与试点手册，看我们上门会问什么、试点怎么验收</span></p></div>${cta()}`
}
export function bindLibrary(p){
 const root=$('.lb-page'),form=$('.lb-form',root),list=$('.results',root)
 let layout=p.get('layout'),at=Number(p.get('page'))||1,stop,paused=false
 showCurrent()
 const real=$('[data-real]',root);real.onclick=()=>{const note=$('.lb-real',root);note.hidden=!note.hidden;real.setAttribute('aria-expanded',String(!note.hidden))}
 const showFilters=on=>{
   form.dataset.open=String(on)
   const t=$('.lb-toggle',form)
   t.setAttribute('aria-expanded',String(on));t.innerHTML='筛选'+icon(on?'minus':'plus',16)
 }
 $('.lb-toggle',form).onclick=()=>showFilters(form.dataset.open!=='true')
 // The cards on this page take turns. A new page of results starts a new round.
 function tour(){
  stop?.();stop=null
  const grid=$('.lb-works',list),button=$('[data-tour]',list)
  if(!grid)return
  stop=mountTour(grid,button)
  if(paused)button.click()
  button.addEventListener('click',()=>{paused=!paused})
 }
 const refresh=(page=1,turn=false)=>{
  const q=new URLSearchParams()
  for(const [k,v] of new FormData(form).entries())if(v.trim())q.set(k,v.trim())
  if(layout==='list')q.set('layout','list')
  if(layout!=='list'&&Number.isInteger(page)&&page>1)q.set('page',page)
  $$('[data-kind]',form).forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.kind===(q.get('format')||''))))
  updateParams(q)
  stop?.();stop=null
  const change=()=>{list.innerHTML=results(q)}
  turn?tear(list,change,{back:page<at}):change()
  at=page;tour()
 }
 form.onsubmit=e=>{e.preventDefault();refresh()}
 form.oninput=e=>{if(!e.isComposing)refresh()}
 form.oncompositionend=()=>refresh()
 const jump=page=>{
   form.scrollIntoView({block:'start'})
   refresh(+page,true)
   $('.lb-found',list).focus({preventScroll:true})
 }
 list.onchange=e=>{if(e.target.name==='page')jump(e.target.value)}
 root.onclick=e=>{
  if(e.target.closest('[data-clear]')){for(const n of $$('input,select',form))n.value='';showFilters(false);refresh();$('input[type=search]',form).focus({preventScroll:true});form.scrollIntoView({block:'nearest'});return}
  const drop=e.target.closest('[data-drop]');if(drop){form.elements.namedItem(drop.dataset.drop).value='';refresh();$('.lb-found',list).focus({preventScroll:true});return}
  const kind=e.target.closest('[data-kind]');if(kind){form.elements.namedItem('format').value=kind.dataset.kind;refresh();return}
  const pg=e.target.closest('[data-pg]');if(pg){jump(pg.dataset.pg);return}
  const play=e.target.closest('[data-play]')
  if(play)openReel(findCase(play.dataset.play))
  const choice=e.target.closest('[data-layout]')
  if(choice){layout=choice.dataset.layout;refresh();$('[data-layout="'+layout+'"]',list).focus({preventScroll:true})}
  const card=e.target.closest('[data-case]')
  if(card)try{sessionStorage.setItem('gw:last',JSON.stringify({hash:location.hash,scroll:window.scrollY,id:card.dataset.case}))}catch{}
 }
 tour()
 return ()=>stop?.()
}
function back(c){
 try{
   const ref=JSON.parse(sessionStorage.getItem('gw:last'))
   if(ref.id===c.id&&/^#cases($|\?)/.test(ref.hash)&&!ref.hash.includes('case='))return ref.hash
 }catch{}
 return '#cases'
}
function panel(c){
 const m=c.m,first=evaluate(m,m.samples[0]),changed=m.fields.filter(f=>m.samples[0][f.key]!==m.samples[1][f.key]).map(f=>f.label).join('、')
 const stepInfo=[c.input,`先整理${m.fields.map(f=>f.label).join('、')}。`,first.issues.join('。')+'。解决之前，工单一直停在待补充。',`补齐示例调整了${changed}。${c.review}`,`${c.owner}复查${c.output}、处置依据和备注。演示仅生成本地副本。`]
 return `<div class="jf-steps" role="group" aria-label="五个流程节点">${m.path.map((s,i)=>`<button type="button" data-flow="${i}" aria-pressed="${i===2}"><small>${['业务输入','结构化整理','异常判断','人工复核','交付结果'][i]}</small><b>${s}</b></button>`).join('')}</div>
 <div class="jf-said" aria-live="polite">${stepInfo.map((s,i)=>`<p data-caption="${i}"${i===2?'':' hidden'}>${esc(s)}</p>`).join('')}</div>`
}
export function estimate(c){
 const {before,after,count}=measure(c)
 return `<div class="calc" data-calc><h3>这个环节值得做吗？</h3>
 <p>输入自己的工作量，估算每月工时差。初值为演示假设，包含复核时间，不代表企业实测。</p>
 <div class="calc-grid">${[['volume','每月笔数',count],['before','原流程分钟 / 笔',before],['after','试点分钟 / 笔',after]].map(([k,n,v])=>`<label>${n}<input name="${k}" type="number" inputmode="numeric" min="0" max="100000" step="1" value="${v}"></label>`).join('')}</div>
 <div class="calc-out" role="status"></div><a class="inline cost-forward" href="#delivery?case=${c.id}&part=budget">带入成本测算</a></div>`
}
export function bindCalc(){
 const root=$('[data-calc]');if(!root)return
 function update(){
  const inputs=$$('input',root),[count,from,to]=inputs.map(e=>e.valueAsNumber)
  const out=$('.calc-out',root)
  if(inputs.some(el=>!el.value||!el.validity.valid)){out.textContent='请填写 0 到 100,000 之间的整数。';return}
  const pair=$('.fit-calc .time-pair')
  if(pair)pair.outerHTML=splitTime(from,to)
  const delta=(from-to)*count/60
  out.innerHTML=`<div class="measure"><span>原流程</span><div><i style="width:${from/Math.max(from,to,1)*100}%"></i></div><b>${money(from*count/60)} h</b></div>
  <div class="measure future"><span>试点假设</span><div><i style="width:${to/Math.max(from,to,1)*100}%"></i></div><b>${money(to*count/60)} h</b></div>
  <p>${count} ×（${from} − ${to}）÷ 60</p><strong>${delta===0?'工时相同':(delta>0?'预计每月少用 ':'预计每月多用 ')+money(Math.abs(delta),2)+' 小时'}</strong>`
 }
 root.oninput=update;update()
}
function gallery(c){
 return `<div class="asset-pair">${[['screen','webp','工作台截图'],['workflow','svg','完整流程图']].map(([type,ext,name])=>{
   const src=`./assets/${type}/${c.id}.${ext}`
   return `<figure><button data-zoom="${src}" aria-label="查看${c.brand}${name}"><img alt="${c.brand}，模拟${name}" loading="lazy" width="1280" height="750" src="${src}"></button><figcaption><span>${name}</span><a class="inline" download="${c.brand}-独立模拟-${name}.${ext}" href="${src}">下载${name}</a></figcaption></figure>`
 }).join('')}</div>`
}
export function detail(c,solo=false){
 const m=c.m,prev=projects[(c.n+38)%40],next=projects[c.n%40],route=solo?demoUrl:caseUrl
 const {read,revert}=pilots[c.id]
 const bench=workbench(c)+`<div class="jf-next"><a class="inline" href="#delivery?part=assure&case=${c.id}&kind=flow">填写流程验收表</a><a class="inline" href="${diagUrl(c.id)}">拿「${c.output}」做试点</a><a class="inline" href="#delivery?case=${c.id}&part=budget">测算投入与工时</a></div>`
 const inSet=collections.find(t=>t.seq.includes(c.id))
 const nearby=!solo&&inSet?`<a class="inline" href="#cases?view=sets&set=${inSet.key}&step=${inSet.seq.indexOf(c.id)+1}">继续看「${esc(inSet.name)}」专题，共 ${inSet.seq.length} 例</a>`:''
 const nav=`<nav class="wrap jf-pager" aria-label="前后案例"><a href="${route(prev.id)}"><small>上一个案例</small><b>${prev.brand}</b></a><p>${nearby}<a class="inline" href="${esc(back(c))}" data-back>返回应用案例</a></p><a href="${route(next.id)}"><small>下一个案例</small><b>${next.brand}</b></a></nav>`
 if(solo)return buildTrial(c,back(c),true)+`<section class="fde-sheet jf-sheet jf-desk"><div class="wrap">${bench}</div></section>`+nav
 const folds=`<details class="jf-fold try-fold"><summary><span>亲手试一笔业务</span><small>逐步核对、修改和导出</small>${icon('plus',20)}</summary>${buildTrial(c,back(c),false)}${bench}</details>
  <details class="jf-fold"><summary><span>在自己的企业试用</span><small>试点步骤、工时与验收</small>${icon('plus',20)}</summary>
   <div class="jf-try"><h3>用同一批旧单做对照。</h3>
   <ol class="case-sop">
   <li><span>0–24 小时</span><h4>跟岗，记录基线</h4><p>${c.question} 请${c.owner}共同选出${c.sample}，留出未参与配置的样本。</p></li>
   <li><span>24–48 小时</span><h4>在副本上跑通业务</h4><p>${c.trial}。先用${read}，所有处理都在副本上进行。</p></li>
   <li><span>48–72 小时</span><h4>共同验收，再决定是否接入</h4><p>${m.test}</p><p>回退办法　${revert}</p></li>
   </ol>
   ${reviewPanel(c)}
   <p class="jf-hand"><b>建议交接</b>${c.output}、${m.path[2]}的规则表、异常处理说明与复测记录。由${c.owner}核准。${groups[c.group].method}可在试点验证后接入，当前演示采用本地确定性规则。</p>
   <a class="inline" href="${diagUrl(c.id)}">按此场景生成诊断简报</a></div></details>
  <details class="jf-fold"><summary><span>查看演示资料</span><small>截图、流程图与行业摄影</small>${icon('plus',20)}</summary><div class="jf-media">${gallery(c)}<div class="link-group"><button class="btn ghost thin" data-plan>${icon('save')}下载试点说明</button><button class="btn ghost thin" data-watch-movie>${icon('play',15)}播放操作短片</button><a class="inline" href="#films?case=${c.id}">在短片库查看横竖版</a></div>${material(c)}</div></details>`
 return showcase(c,back(c),panel(c))+fit(c,estimate(c))+pilotLog(c)+papers(c,folds)+nav+cta(c.id)
}
export function bindDetail(c){
 setPhrases($$('.phrased'))
 bindReading(c);bindBench(c);bindCalc();bindPilot(c);bindWork(c);bindPilotLog(c)
 const leave=bindOpener(c)
 const take=$('[data-sendable]')
 if(take)take.onclick=async()=>{
   const note=$('[data-saved]')
   take.disabled=true;note.textContent='正在准备离线文件…'
   try{
    const {savePacket}=await import('./dossier.js')
    await savePacket(c)
    note.textContent='已生成，请查看浏览器下载。'
   }catch{note.textContent='读取资料失败，请重试或直接下载应用。'}
   finally{take.disabled=false}
 }
 const forward=$('.cost-forward')
 if(forward)forward.addEventListener('click',e=>{
   const inputs=$$('[data-calc] input'),bad=inputs.find(f=>!f.value||!f.validity.valid)
   if(bad){e.preventDefault();bad.focus();return}
   carryEstimate(c.id,{...Object.fromEntries(inputs.map(f=>[f.name,f.valueAsNumber])),setup:measure(c).offer.range[0]*10000})
 })
 const go=$('[data-to-work]')
 if(go)go.onclick=()=>{const area=$('#try-one');$('.try-fold').open=true;area.tabIndex=-1;area.focus({preventScroll:true});area.scrollIntoView({block:'start'})}
 $('[data-movie]').onclick=()=>openMovie(c)
 $$('[data-flow]').forEach(el=>el.onclick=()=>{
   $$('[data-flow]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
   $$('[data-caption]').forEach(p=>p.hidden=p.dataset.caption!==el.dataset.flow)
 })
 $$('[data-zoom]').forEach(el=>el.onclick=()=>overlay(`<section><header><h2>${esc($('img',el).alt)}</h2><button data-close aria-label="关闭">${icon('close',24)}</button></header><div class="zoomed"><img src="${el.dataset.zoom}" alt="${esc($('img',el).alt)}"></div></section>`))
 $$('[data-back]').forEach(link=>link.addEventListener('click',e=>{
  try{const ref=JSON.parse(sessionStorage.getItem('gw:last'))
   if(ref?.hash===link.hash&&!e.ctrlKey&&!e.metaKey){window.addEventListener('hashchange',()=>requestAnimationFrame(()=>window.scrollTo(0,ref.scroll)),{once:true})}
  }catch{}
 }))
 const film=$('[data-watch-movie]');if(film)film.onclick=()=>openMovie(c)
 const plan=$('[data-plan]')
 if(plan)plan.onclick=()=>{
  const cset=$$('[data-calc] input'),[n,a,b]=cset.map(s=>s.valueAsNumber)
  saveText(c.id+'-'+c.brand+'-模拟试点说明.txt',[c.name+'  /  '+c.m.title,'国文信息科技独立模拟研究，非该企业合作或实施记录。','',c.fact,c.sourceLabel+' '+c.source,'','首访问法',c.question,'业务假设',c.input,c.m.method,'',...c.m.path.map((s,i)=>(i+1)+'  '+s),'',c.owner+'  /  '+c.sample,$('.case-sop').textContent,'',c.output,c.review,c.metric,'',reviewText(c),'',cset.every(f=>f.value&&f.validity.valid)?`示例测算（含复核）　每月 ${n} 笔 ×（${a} − ${b}）分钟 ÷ 60 = ${money((a-b)*n/60,2)} 小时。并非客户成绩。`:'工时参数未确认。'].join('\n'))
 }
 return leave
}
export const caseTitle=c=>stories[c.id].title
