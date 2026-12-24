import {$,$$,opt,esc,icon,saveText} from './common.js'
import {industries} from '../data/cases.js'
import {scales} from '../data/rules.js'
import {systems,needs,byNeed,byOffer,caseNeeds,offerNeeds,rangeText,duration,planFor,technologies} from '../data/offers.js'
import {phone,designFlow} from './offer-ui.js'
import {findCase,projects} from './models.js'
import {reference} from './lead.js'
import {topic} from './topics.js'
import {tear,calm} from './ply/parts.js'
import {phrases} from './ply/phrase.js'
import {illustration,depends,priceRows,priceNote,pricingStyles,decisionPath} from './price-guide.js'
const select=(k,label,options,value='')=>`<label class="cell"><span>${label}</span><select required name="${k}">${opt('','请选择',value)}${Object.entries(options).map(([key,row])=>opt(key,row.label||row,value)).join('')}</select></label>`
// One box on the printed form. The pen stroke is drawn when it is ticked.
const tick=(name,id,title,on=false,type='checkbox')=>`<label class="tick"><input name="${name}" type="${type}" value="${id}"${on?' checked':''}><svg viewBox="0 0 26 26" aria-hidden="true"><path class="tick-box" d="M2.500 5.500h18v18h-18z"/><path class="tick-pen" pathLength="1" d="M6 13.500 11 19 23.500 2.500"/></svg><span>${title}</span></label>`
const line=(k,title,hint,body,type='group')=>`<div class="form-line" role="${type}" aria-labelledby="line-${k}" data-line="${k}"><div class="line-name" id="line-${k}">${title}${hint?`<small>${hint.split('，').map(t=>`<i>${t}</i>`).join('')}</small>`:''}</div><div class="line-body">${body}<p class="line-error" role="alert"></p></div></div>`
const boxes=(k,options,on)=>`<div class="ticks ticks-${k}">${Object.entries(options).map(([id,v])=>tick(k,id,v.label||v,on(id),k==='systems'?'checkbox':'radio')).join('')}</div>`
const first=(d={})=>`${line('industry','行业','',boxes('industry',industries,id=>d.industry===id),'radiogroup')}
 ${line('scale','企业规模','',boxes('scale',scales,id=>d.scale===id),'radiogroup')}
 ${line('systems','现有系统','可多选，先选常用的',boxes('systems',systems,id=>!!d.systems?.includes(id))+'<p class="system-order" role="status"></p>')}
 <div class="leaf-end"><button type="submit" class="btn accent">下一步，选择业务卡点</button></div>`
const sheets=['企业情况','业务卡点','初诊方案'],leafNo=['第一联','第二联','第三联']
const leafTop=(n,level='h2',title=sheets[n-1])=>`<div class="leaf-top"><${level} tabindex="-1">${title}</${level}><span>${leafNo[n-1]}，共三联</span></div>`
const selectedStack=new WeakMap()
function exclusive(f,initial=[],after=()=>{}){
 const order=()=>{
  const keys=new FormData(f).getAll('systems')
  const sorted=[...new Set([...(selectedStack.get(f)||initial).filter(k=>keys.includes(k)),...keys])]
  selectedStack.set(f,sorted)
  $('.system-order',f).textContent=sorted.length>1?'主要来源：'+systems[sorted[0]]+'。第二来源：'+systems[sorted[1]]+'。'+(sorted.length>2?'其余系统另议。':''):''
 }
 order()
 f.noValidate=true
 f.onchange=e=>{
  const t=e.target
  if(t.name==='systems'&&t.checked)for(const x of $$('[name=systems]',f))if(t.value==='none'?x!==t:x.value==='none')x.checked=false
  order()
  $('.line-error',t.closest('[data-line]')).textContent=''
  after({industry:f.elements.industry.value,scale:f.elements.scale.value,systems:selectedStack.get(f)})
 }
}
// Every gap is named where it is, and the cursor goes to the first one.
const profileInput=f=>{
 const out={industry:f.elements.industry.value,scale:f.elements.scale.value,systems:selectedStack.get(f)}
 const gaps=[['industry',!out.industry,'请选一个行业。'],['scale',!out.scale,'请选企业人数。'],['systems',!out.systems.length,'请选择现有系统，也可以选暂未使用。']].filter(r=>r[1])
 for(const k of ['industry','scale','systems'])$('[data-line='+k+'] .line-error',f).textContent=gaps.find(r=>r[0]===k)?.[2]||''
 if(!gaps.length)return out
 $('[name='+gaps[0][0]+']',f).focus()
 return null
}
export function embed(box){
 box.innerHTML=`<div class="bed" data-left="2"><form class="leaf ply-1 slip-form" id="mini-form">${leafTop(1,'h3')}${first()}</form></div>`
 const f=$('form',box);exclusive(f)
 f.onsubmit=e=>{
  e.preventDefault()
  const profile=profileInput(f)
  if(!profile||box.dataset.torn)return
  const go=()=>{if(box.isConnected)location.hash='diagnosis?'+new URLSearchParams({...profile,systems:profile.systems.join(','),step:'2'})}
  if(calm())return go()
  // The white sheet leaves, the pink one is what the next page opens with.
  box.dataset.torn='1'
  tear(f,()=>{f.classList.replace('ply-1','ply-2');f.parentNode.dataset.left='1';f.innerHTML=leafTop(2,'h3')})
  setTimeout(go,460)
 }
}
import {predict,recommend} from './recommend.js'
import {topicsForStudy} from './bench-offers.js'
const issueFrom={quote:'quote',knowledge:'knowledge',docs:'entry',support:'support',workflow:'workflow',ledger:'ledger'}
const allowed=(o,k)=>Object.hasOwn(o,k)?k:''
const makeKey=()=>crypto.randomUUID()
const edit=(n,name)=>`<button type="button" class="edit-step inline" data-step="${n}">${name}</button>`
const offline=()=>globalThis.location?.protocol==='file:'
const isLocal=()=>['localhost','127.0.0.1'].includes(globalThis.location?.hostname)
const issueTicks=s=>needs.map(n=>tick('issues',n.id,n.name,s.issues.includes(n.id)).replace('</svg>','</svg><b class="tick-n" aria-hidden="true"></b>')).join('')
const labelsToString=(ids)=>ids.map(k=>byNeed(k).name).join('、')
function initial(p){
 const ref=reference(topic('diagnosis',p)),from=byOffer(p.get('solution'))
 const c=findCase(p.get('case'))
 const hint=(allowed(topicsForStudy,p.get('focus'))?topicsForStudy[p.get('focus')]:null)||offerNeeds[from?.id]||caseNeeds[c?.n-1]||issueFrom[ref?.pain]||(allowed(issueFrom,p.get('pain'))?issueFrom[p.get('pain')]:null)
 const stack=[...new Set((p.get('systems')||'').split(',').filter(k=>allowed(systems,k)))]
 const data={caseId:ref?.code||(from?'solution:'+from.id:''),industry:allowed(industries,p.get('industry'))||ref?.industry||'',scale:allowed(scales,p.get('scale')),systems:stack.includes('none')?['none']:stack,issues:hint?[hint]:[]}
 return {data,context:(ref?.name||from?.name||'').replaceAll(' · ','，'),hint}
}
const assets=()=>`<div class="assessment-brand"><img src="./assets/brand/guowen-ink.svg" alt="国文信息科技 GUOWEN TECH" width="160" height="40"><span>企业 AI 初诊</span></div>`
function leadSummary(data,context){
 const industry=industries[data.industry],size=scales[data.scale]?.label
 return [industry,size,data.systems.map(k=>systems[k]).join('、'),labelsToString(data.issues),context].filter(Boolean).join('，')
}
function notes(data,context){
 const plan=data.issues.length&&data.systems.length&&data.scale&&data.industry?recommend(data):null
 return ['您好，想和国文信息科技预约一次企业 AI 方案评估。',context?'参考方向　'+context:'',
  '企业情况　'+[industries[data.industry]||'＿＿行业',scales[data.scale]?.label||'＿＿人',data.systems.map(k=>systems[k]).join('、')||'现用系统＿＿'].join(' / '),
  '希望改善　'+(labelsToString(data.issues)||'＿＿'),plan?'首项建议　'+plan.pilot.focus:'',plan?priceNote(plan):'',
  '目前每月处理＿＿笔，每笔含复核约＿＿分钟。最常返工的原因是＿＿。',
  '需要保留的人工确认步骤是＿＿。可以提供的脱敏样本有＿＿。',
  plan?'希望确认　'+plan.pilot.deliverables.join('、')+'。':'希望拿到的结果是＿＿。',
  '请帮我们确认试点可行性、接口条件、实施周期和正式报价。方便沟通的时间是＿＿。'].filter(Boolean).join('\n')
}
const outline=()=>`<div class="agenda-copy">
 <div class="link-group"><button class="inline" type="button" data-copy-outline>${icon('copy',17)} 复制咨询提纲</button><button type="button" class="inline" data-save-outline>下载提纲</button></div>
 <div role="status" class="outline-msg"></div><textarea aria-label="可复制的咨询提纲" rows="9" readonly hidden></textarea>
</div>`
function attachOutline(box,fn){
 const msg=$('.outline-msg',box),out=$('textarea',box)
 $('[data-copy-outline]',box).onclick=async()=>{
  out.value=fn()
  try{await navigator.clipboard.writeText(out.value);msg.textContent='提纲已复制，可补充业务量和时间后转发。'}
  catch{out.hidden=false;out.focus();out.select();msg.textContent='已选中提纲，可长按或使用复制快捷键。'}
 }
 $('[data-save-outline]',box).onclick=()=>saveText('国文信息科技-咨询提纲.txt',fn())
}
// Headings from the price guide break between words on a narrow sheet.
const headings=html=>html.replace(/(<h3>)(.*?)(?=<\/h3>)/g,(_,tag,text)=>tag+phrases(text))
// The estimate comes from the price guide. Its separators read better as commas on a form.
const estimate=d=>headings(depends(d).replace(/("first-band">)(.*?)　\/　(.*?)</,'$1<span>$2，</span><span>$3</span><').replaceAll('　/　','，'))
const points=d=>`<form class="slip-form" id="problem-form" novalidate>${leafTop(2)}
 ${line('issues','最头疼的工作','选 1–3 项，先选的优先','<div class="ticks ticks-issues">'+issueTicks(d)+'</div>')}
 ${line('problem','或写一句话','可选，仅在本机匹配','<div class="say-it"><input id="problem" type="text" aria-labelledby="line-problem" maxlength="150" autocomplete="off" placeholder="例如，外贸邮件经常漏回"><button type="button" class="btn ghost" data-predict>匹配卡点</button></div><p class="predict-message" role="status"></p>')}
 <div class="form-line line-price"><div class="line-name">首期估价</div><div class="line-body"><p class="price-wait">勾一项，这里就算出首期价格和周期。</p><div class="answer-order" aria-live="polite" aria-atomic="true"></div></div></div>
 <div class="leaf-end">${offline()?'':tick('share','1','允许国文保存勾选项和估价，供需求分析。取消勾选也能生成方案。文字描述留在本机。',true)}
 <div class="link-group"><button type="submit" class="btn accent">生成初诊方案与预算</button>${edit(1,'上一步')}</div></div>
 </form>`
const cell=(label,field)=>`<label class="cell"><span>${label}</span>${field}</label>`
const callUs=`<p class="ask-phone">也可以直接打电话<a href="tel:+86${phone}">189 2558 9564</a></p>`
function booking(d,direct,context,method,level='h2'){
 const phrase=(...t)=>t.map(x=>`<span>${x}</span>`).join('')
 const heading=direct?(level==='h1'&&method==='wechat'?phrase('预约','微信回联'):level==='h1'?'预约咨询':phrase('预约方案','演示与报价')):phrase('完整架构图，','预约后就能看')
 if(offline())return `<section class="callback ask is-offline"><div class="ask-words"><${level}>${direct?heading:'预约 1 对 1 评估'}</${level}><p>当前为离线版。复制咨询提纲发给国文，或拨打电话确认演示和报价。离线版不会提交预约。</p>${callUs}${outline()}</div></section>`
 return `<section class="callback ask" id="book-now">
 <div class="ask-words callback-top"><${level}>${heading}</${level}>
 <p>${direct?'留下联系方式，预约 1 对 1 评估。提交以后可以马上看到建议架构图。':'留下联系方式，预约 1 对 1 评估。提交成功后，即可查看并保存完整的建议架构图。'}</p>
 ${isLocal()?'<p class="local-label">本机预览，预约只写入本机测试库。</p>':''}
 ${callUs}<p class="call-profile">${esc(leadSummary(d,context))}</p>${outline()}</div>
 <div class="call-ui"><form id="lead-form" class="slip ply-1 ask-form" method="post" action="/api/assessments"><fieldset>
  <h3>怎么联系您</h3>
  <div class="cells">${cell('企业名称','<input name="org" required autocomplete="organization" maxlength="64" placeholder="公司或品牌">')}${cell('您的称呼','<input name="contact" required autocomplete="name" maxlength="24" placeholder="姓名或称呼">')}
  ${cell('回联方式','<select name="method">'+opt('regular','电话或邮箱',method)+opt('wechat','微信回联',method)+'</select>')}${cell('方便联系的时间','<select name="window"><option>均可</option><option>工作日上午</option><option>工作日下午</option></select>')}
  <label class="cell is-wide"><span data-contact-label>手机号或邮箱</span><input name="channel" required maxlength="100" spellcheck="false" autocomplete="off"></label></div>
  ${direct?`<h3>想改哪一件事</h3><div class="cells">${select('industry','行业',industries,d.industry)}${select('scale','企业规模',scales,d.scale)}${select('issue','首要需求',Object.fromEntries(needs.map(n=>[n.id,n.name])),d.issues[0])}${select('system','主要系统',systems,d.systems[0])}</div>`:''}
  <input name="website" autocomplete="off" tabindex="-1" hidden>
  <div class="consent">${tick('consent','on','同意国文把预约资料和本次需求按回执关联，用于方案评估与回联。请勿填写客户隐私、密码或经营机密。').replace('<input ','<input required ')}</div>
  <div class="diag-error" role="alert"></div><button type="submit" class="btn accent">提交预约，获取架构图</button>
  </fieldset></form><div class="call-result" tabindex="-1" role="status" hidden></div></div>
 </section>`
}
async function send(body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000)
 try{
  const r=await fetch('/api/assessments',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal})
  const data=await r.json().catch(()=>null)
  if(!r.ok||!data)throw new Error(data?.error||'此预览暂时无法登记，请保存提纲或电话预约。')
  return data
 }finally{clearTimeout(timer)}
}
// The customer's copy of the booking, with what happens after it.
function receiptBox(reply,model){
 return `<div class="slip ply-2 call-receipt"><h3>${isLocal()?'已写入本机测试库':'已登记，等候回联'}</h3><p class="receipt-no">回执编号<b class="slip-no">${esc(reply.receipt)}</b></p>
 <ol><li><b>现在</b>下方可以查看并保存建议架构图。</li><li><b>回联时</b>请保留回执编号。具体时间由双方确认。</li><li><b>沟通前</b>备好样本。${esc(model.pilot.sample)}</li></ol></div>`
}
const unfolded=(model,diagram)=>`<section class="unlocked"><h2>建议架构图</h2><p>${esc(model.header.replaceAll('　/　','，'))}，${model.product.name}</p>
 ${designFlow(diagram)}${decisionPath(model).replaceAll('　→　','，')}<div class="guard-rail"><b>怎么验收</b><p>${esc(model.pilot.c?model.example.m.test:model.product.accept)}</p><b>人工接管</b><p>${esc(model.pilot.review)}</p></div></section>`
const measure=(range,unit)=>`${range.join('–')}<small>${unit}</small>`
// The third sheet of the pad: the number first, then what is behind it.
function slip(profile,model,context){
 const {amount,weeks,first,product,next,example,strategy,why,nextLine,later}=model
 const featured=example&&example.id===profile.caseId
 return `<div class="result" id="proposal">${leafTop(3,'h2','企业 AI 初诊单')}
 <dl class="result-key"><div><dt>${model.narrow?'精简验证预算':'首期工程预算'}</dt><dd>${measure(amount,'万元')}</dd></div><div><dt>预计实施周期</dt><dd>${measure(weeks,'周')}</dd></div></dl>
 <div class="result-first"><h3>${phrases(esc(featured?example.m.title+'，'+example.output:first.task))}</h3><p>优先场景是 ${product.short}。${esc(strategy)}</p></div>
 ${priceRows(model)}
 <dl class="result-rows"><div><dt>首期范围</dt><dd>${esc(model.pilot.scope)}${esc(why)}</dd></div>
 <div><dt>样本与验收</dt><dd>${esc(featured?example.sample.replace(/[。；，]+$/,'')+'。':product.input)}${esc(featured?example.m.test:product.accept)}</dd></div>
 <div><dt>人员与边界</dt><dd>${esc(model.context)}</dd></div>
 <div><dt>试点输出</dt><dd>${esc(model.pilot.deliverables.join('、'))}。</dd></div>
 <div class="is-later"><dt>${nextLine}，分开估价</dt><dd><b>${esc(next.task)}</b>确认首期效果后，再考察${next.metric}。${later?'另将「'+later.name+'」保留在后续清单。':''}</dd></div></dl>
 <p class="mini">本地案例匹配与规则估算，供首次讨论。正式报价和工期需核对接口、样本及验收范围。</p></div>`
}
function sheet(profile,model,context){
 const {amount,weeks,first,product,second,next,example,strategy,why,boundary,nextLine,later,increments}=model
 const {industry,scale}=profile
 const featured=example&&example.id===profile.caseId
 const detail=featured?example.m.title+'，'+example.output:first.task
 return `<div class="report-sheet" id="proposal">
 ${assets()}
 <h2>企业 AI 落地初诊方案与参考预算区间</h2>
 <p class="profile-tag">${esc(model.header.replaceAll('　/　','，'))}</p>
 <p class="profile-tag">业务卡点　${esc(labelsToString(profile.issues))}</p>
 ${context?`<p class="profile-tag">咨询方向　${esc(context)}</p>`:''}
 <div class="estimate-cells"><div><span>${model.narrow?'精简验证预算':'首期工程预算'}</span><strong>${rangeText(amount)}</strong></div><div><span>预计实施周期</span><strong>${duration(weeks)}</strong></div></div>
 <div class="plan-line"><small>优先场景，${product.short}</small><h3>${esc(detail)}</h3><p>${esc(strategy)}</p></div>
 ${priceRows(model)}
 <div class="plan-line"><small>${nextLine}，分开估价</small><h3>${esc(next.task)}</h3><p>确认首期效果后，再考察${next.metric}。${later?'另将「'+later.name+'」保留在后续清单。':''}</p></div>
 <div class="issue-table"><div><b>首期范围</b><p>${esc(model.pilot.scope)}${esc(why)}</p></div>
 <div><b>样本与验收</b><p>${esc(featured?example.sample.replace(/[。；，]+$/,'')+'。':product.input)}${esc(featured?example.m.test:product.accept)}</p></div>
 <div><b>人员与边界</b><p>${esc(model.context)}</p></div>
 <div><b>试点输出</b><p>${esc(model.pilot.deliverables.join('、'))}。</p></div></div>
 <p class="mini">国文信息科技，本地案例匹配与规则估算，供首次讨论。正式报价和工期需核对接口、样本及验收范围。</p>
 </div>`
}
import {embeddedMark} from '../data/wordmark.js'
import {selectionTag} from '../data/selection.js'
export function saveProposal(data,model,context,diagram,print=false){
 const content=sheet(data,model,context).replace('./assets/brand/guowen-ink.svg',embeddedMark)+(diagram?unfolded(model,diagram):'')
 const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">${selectionTag(data)}<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><title>国文信息科技 · 企业 AI 落地初诊方案与参考预算区间</title><style>
 *{box-sizing:border-box}body{color:#1b1d55;background:#eceef5;font:16px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;margin:0}main{width:min(100%,900px);margin:auto;background:white;padding:clamp(20px,5vw,68px);overflow-wrap:anywhere}p,h2,h3{margin:0}p{color:#46498a}.assessment-brand,.estimate-cells,.issue-table>div{display:flex;align-items:center;gap:20px}.assessment-brand{justify-content:space-between;margin-bottom:30px;font-size:.88rem}.assessment-brand img{height:auto;width:155px}h2{font-size:1.77rem;line-height:1.4;margin-bottom:10px}.estimate-cells{padding:18px 0;border-block:2px solid #1b1d55;margin:22px 0;gap:clamp(20px,12vw,110px)}.estimate-cells strong{display:block;font-size:1.9rem;line-height:1.4;color:#1b1d55}.plan-line{margin:20px 0}.plan-line small{color:#2340d9;font-size:.94rem;font-weight:600}.issue-table>div{border-top:1px solid #1b1d5540;padding:13px 0;align-items:flex-start}.issue-table b{flex:none;width:5.4em}.mini,footer{font-size:.88rem;color:#46498a;margin-top:20px}footer{border-top:1px solid #1b1d5540;padding:16px 0}.unlocked{margin-top:40px}.map-flow{padding:0;list-style:none}.map-flow li{display:flex;gap:11px;align-items:center;border-left:3px solid #1b1d55;padding:12px 14px;background:#eceef5;margin:4px 0}.map-flow svg{color:#2340d9;flex:none}.guard-rail b{display:block;margin-top:18px}
 @media(max-width:540px){.issue-table>div{display:block}.issue-table b{width:auto}h2{font-size:1.35rem}.estimate-cells strong{font-size:1.3rem}.estimate-cells{gap:10px}.estimate-cells span{font-size:.86rem}}
 @page{size:A4;margin:15mm 16mm}@media print{main{padding:0;width:100%}body{background:white;font-size:10.5pt;line-height:1.54}.unlocked{break-before:page;margin:0}.plan-line{margin:13px 0}.issue-table>div{padding:8px 0;break-inside:avoid}.estimate-cells{margin:12px 0;padding:13px 0}h2{font-size:19pt}.assessment-brand{margin-bottom:18px}}
 ${pricingStyles}</style></head><body><main>${content}<footer>东莞市国文信息科技有限公司　·　<a href="tel:+8618925589564" style="color:inherit">189 2558 9564</a><br>将这份初诊单发给国文，沟通时无需重复填表。文件不含您的联系方式，保存后不会自动预约。</footer></main></body></html>`
 if(print){
  const popup=window.open('','_blank')
  if(popup){
   popup.opener=null;popup.document.write(html);popup.document.close()
   const run=()=>{popup.focus();popup.print()}
   Promise.all([...popup.document.images].map(i=>i.decode().catch(()=>{}))).then(run)
   return
  }
 }
 saveText('国文信息科技-企业AI初诊方案'+(diagram?'与架构图':'')+'.html',html,'text/html')
}
const downloads=(lead=true)=>`<div class="link-group exports"><button type="button" class="btn ${lead?'accent':'ghost'}" data-export-plan>${icon('save',17)}保存方案</button><button type="button" class="btn ghost" data-print-plan>${icon('print',18)}打印或存 PDF</button></div>`
function unlockControls(el,d,m,context,diagram){
 $('[data-export-plan]',el).onclick=()=>saveProposal(d,m,context,diagram)
 $('[data-print-plan]',el).onclick=()=>saveProposal(d,m,context,diagram,true)
}
function mountBooking(container,as,method,direct,intake,question,done=()=>{}){
 const {data}=as
 let context=as.context
 const call=$('.callback',container),f=$('#lead-form',container)
 const value=()=>direct&&f?{...data,industry:f.elements.industry.value,scale:f.elements.scale.value,systems:[f.elements.system.value].filter(Boolean),issues:[f.elements.issue.value].filter(Boolean)}:data
 attachOutline(call,()=>notes(f?.hidden?data:value(),context))
 if(!f)return
 const msg=$('.diag-error',f),channel=f.elements.channel
 const settle=x=>{const box=x.closest('.cell,.consent');if(!box)return;$('.cell-error',box)?.remove();x.removeAttribute('aria-invalid');x.removeAttribute('aria-describedby')}
 const fault=(x,text)=>{settle(x);x.setAttribute('aria-invalid','true');x.setAttribute('aria-describedby','why-'+x.name);x.closest('.cell,.consent')?.insertAdjacentHTML('beforeend','<em class="cell-error" id="why-'+x.name+'">'+text+'</em>')}
 const missing={org:'请填企业名称。',contact:'请填怎么称呼您。',industry:'请选一项。',scale:'请选一项。',issue:'请选一项。',system:'请选一项。',consent:'需要您勾选同意，才能登记。'}
 f.noValidate=true
 const adjust=()=>{
  const wc=f.elements.namedItem("method").value==='wechat'
  $('[data-contact-label]',f).textContent=wc?'微信号或可加微信的手机号':'手机号或邮箱'
  channel.placeholder=wc?'请确认允许通过微信号或手机号添加':'方便回电的号码或邮箱'
  channel.autocomplete=wc?'off':'on'
  settle(channel);msg.textContent=''
 }
 f.elements.namedItem('method').addEventListener('change',()=>{channel.value='';adjust()});adjust()
 const notify=e=>{if(e?.target?.name)settle(e.target);msg.textContent='';const v=value();context=direct&&as.hint&&v.issues[0]!==as.hint?'':as.context;$('.call-profile',call).textContent=leadSummary(v,context)}
 f.oninput=notify
 let busy=false,signature='',key=makeKey()
 const result=$('.call-result',call)
 f.onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  const v=new FormData(f),selection=value(),wc=v.get('method')==='wechat',ch=channel.value.trim()
  const bad=[...f.elements].filter(x=>x.name&&x.required&&(x.type==='checkbox'?!x.checked:!x.value.trim())&&x!==channel)
  $$('[aria-invalid]',f).forEach(settle)
  for(const x of bad)fault(x,missing[x.name])
  if(wc?!/^(?:[a-zA-Z][a-zA-Z0-9_-]{5,19}|1\d{10})$/.test(ch):(!/^(\+?[\d -]{7,22}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(ch)||(!ch.includes('@')&&ch.replace(/\D/g,'').length<7))){
   fault(channel,wc?'请填写 6–20 位微信号，或可加微信的 11 位手机号。':ch?'请核对电话号码或邮箱。':'请填手机号或邮箱。');bad.push(channel)
  }
  if(bad.length){[...f.elements].find(x=>bad.includes(x)).focus();return}
  if(direct&&as.hint&&selection.issues[0]!==as.hint){selection.caseId='';context=''}
  const body={kind:'lead',selection,org:v.get('org'),contact:v.get('contact'),channel:ch,method:v.get('method'),website:v.get('website'),window:v.get('window'),consent:v.has('consent')}
  const signed=JSON.stringify(body)
  if(signed!==signature){if(signature)intake=makeKey();signature=signed;key=makeKey()}
  const buttons=$$('[data-step]',container)
  busy=true;$('fieldset',f).disabled=true;buttons.forEach(b=>b.disabled=true)
  msg.textContent='正在登记…'
  try{
   const res=await send({...body,key,intake})
   if(!/^GW-[A-F0-9]{16}$/.test(res.receipt)||!Array.isArray(res.diagram))throw Error('未能确认回执，请保持原信息重试。')
   if(!container.isConnected||!f.isConnected)return
   const model=recommend(selection,question)
   Object.assign(data,selection)
   const record=$('.record-status',container)
   if(record){
    record.dataset.booked='true'
    record.textContent='预约已登记，需求和联系方式可按回执查询。下载的方案不含您的联系方式。'
   }
   tear(f,()=>{f.reset();f.hidden=true;result.hidden=false;result.innerHTML=receiptBox(res,model)})
   call.dataset.done='1';done()
   if(!direct)$('.ask-words h2',call).textContent='完整架构图在下方'
   const more=document.createElement('div');more.className='arch-reveal';more.innerHTML=unfolded(model,res.diagram)+downloads()
   call.after(more);unlockControls(more,selection,model,context,res.diagram)
   if(!direct)unlockControls(container,selection,model,context,res.diagram)
   $('.call-profile',call).textContent=leadSummary(data,context)
   result.focus({preventScroll:true})
   result.scrollIntoView({block:'start'})
  }catch(err){
   msg.textContent=err.name==='AbortError'?'暂未收到回执，请保留原信息重试。':err instanceof TypeError?'网络未连接，请保留提纲后重试。':err.message
   if(msg.textContent.includes('选项已经更新'))intake=makeKey()
  }finally{busy=false;$('fieldset',f).disabled=false;buttons.forEach(b=>b.disabled=false)}
 }
}
const archive=new Map(),slipKey='gw:slip'
// After a reload the browser still knows which sheet lay on top, so what was ticked has to survive with it.
// Nothing typed in is kept, only the ticks, and only until this tab is closed.
function reopened(key){
 try{
  const step=history.state?.sheet,old=JSON.parse(sessionStorage.getItem(slipKey)),d=old.data
  if(step>1&&old.key===key&&allowed(industries,d.industry)&&allowed(scales,d.scale)&&d.systems.length&&d.systems.every(k=>allowed(systems,k))&&d.issues.every(k=>byNeed(k)))return {...old,step,question:''}
 }catch{}
}
export function assessment(p,restore=false){
 const as=initial(p),d=as.data,method=p.get('reply')==='wechat'?'wechat':'regular'
 const start=p.get('step')==='2'&&d.industry&&d.scale&&d.systems.length?2:1,stateKey=p.toString()
 let direct=['form','wechat'].includes(p.get('reply')),step=start
 let intake=makeKey(),question='',share=true,sent=false
 const old=restore&&archive.get(stateKey)||reopened(stateKey)
 if(!direct&&old){Object.assign(d,old.data);({step,share,question,intake,sent}=old);as.context=old.context}
 const known=()=>d.industry&&d.scale&&d.systems.length
 // A sheet can only lie on top once the ones above it are filled in.
 const reach=n=>n>1&&!known()?1:n>2&&!d.issues.length?2:n
 const linkTo=(changes={})=>{const q=new URLSearchParams([...p.entries()].filter(([k])=>['solution','case','focus','job'].includes(k)).concat(Object.entries(changes)));return '#diagnosis'+(q.size?'?'+q:'')}
 const heads=[
  ()=>`<h1><span>先估一条流程</span><span>要花多少</span></h1><p>企业 AI 初诊约 30 秒。选行业、人数和常用工具，再挑一件最想改的事，就能看到预算、工期和验收方法。无需留电话。</p>`,
  ()=>`<h1>哪件事值得先做？</h1><p>可选一到三项，点选后就能看费用。首期只算排在最前的那一项，后面的需求会随方案保存。</p>`,
  ()=>`<h1>您的初诊单</h1>${downloads(false)}`]
 const tabs=()=>`<ol class="leaf-tabs" aria-label="初诊步骤">${sheets.map((t,i)=>`<li class="ply-${i+1}${i<step-1?' is-torn':''}"${i===step-1?' aria-current="step"':''}>${i<step-1?`<button type="button" data-step="${i+1}" aria-label="回到${t}">${t}</button>`:`<span>${t}</span>`}</li>`).join('')}</ol>`
 // Everything written on a sheet is copied to the stub, as on a carbonless slip.
 const entries=()=>{
  const plan=d.issues.length?planFor(d):null,off=as.hint&&as.hint!==d.issues[0]
  return [['industry','行业',industries[d.industry]],['scale','企业规模',scales[d.scale]?.label],['systems','现有系统',d.systems.map(k=>systems[k]).join('、')],
   ['issues','想先改的事',d.issues.map((k,i)=>(d.issues.length>1?i+1+'. ':'')+byNeed(k).name).join('\n')],['amount',plan?.narrow?'精简验证':'首期预算',plan&&rangeText(plan.amount)],['weeks','工期',plan&&duration(plan.weeks)],
   ...(as.context&&!off?[['context','咨询方向',as.context]]:[])]
 }
 const stub=()=>`<h2>存根</h2><p class="stub-note">您勾的，这里自动抄一份。</p><dl></dl>
  <div class="stub-links">${step===3?edit(1,'修改企业情况')+edit(2,'调整业务卡点'):step===2?edit(1,'修改企业情况'):''}</div>
  ${step===3?`<p class="record-status" role="status"></p><a href="./intake.html" target="_blank" rel="noopener noreferrer" class="inline gh-scope-help" title="新窗口打开国文初诊单交接实测">转发初诊单，会带走哪些信息？</a>`:''}`
 const copy=(box,quiet=false)=>{
  const list=$('.stub dl',box),rows=entries()
  for(const x of $$('[data-entry]',list))if(!rows.some(r=>r[0]===x.dataset.entry))x.remove()
  for(const [k,label,text] of rows){
   let row=$(`[data-entry=${k}]`,list)
   if(!row){list.insertAdjacentHTML('beforeend',`<div data-entry="${k}"><dt></dt><dd></dd></div>`);row=list.lastElementChild}
   const dd=$('dd',row);$('dt',row).textContent=label
   if(dd.textContent===(text||''))continue
   dd.textContent=text||'';dd.classList.remove('is-written')
   if(text&&!quiet){void dd.offsetWidth;dd.classList.add('is-written')}
  }
  box.dataset.filled=rows.some(r=>r[2])?'1':''
  const link=$('[data-direct]',box)
  if(link)link.href=as.hint&&as.hint!==d.issues[0]?'#diagnosis?reply=form':linkTo({reply:'form'})
 }
 const below=()=>{
  if(step<3)return `${step===1?headings(illustration(as.hint).replaceAll(' · ','，')):''}<div class="pad-links"><a class="inline" data-direct href="${esc(linkTo({reply:'form'}))}">已有需求，直接预约</a>${step===1?'<a class="inline" href="#solutions">只做一个网站、模型或工具？看单件费用</a>':''}${as.context?'<a class="inline" href="#diagnosis">改为通用初诊</a>':''}</div>`
  const m=recommend(d,question),c=m.example
  return `<section class="next-up"><h2>下一步准备什么</h2><ol><li><h3>备好样本</h3><p>${esc(m.pilot.sample)}</p><p>${esc(m.pilot.review)}</p></li>
   <li><h3>先自己试一遍</h3><p>${c?`<a class="inline" href="#demo?case=${c.id}">参考演示，${c.m.title}</a>`:`<a class="inline" href="#solutions?solution=${m.product.id}">查看推荐方案</a>`}</p><p><a class="inline acceptance-link" href="#delivery?part=assure&solution=${m.product.id}${m.pilot.c?'&case='+m.pilot.c.id+'&kind=flow':''}">查看并填写验收表</a></p></li>
   <li><h3>约一次评估</h3><p>1 对 1 核对接口、样本和正式报价。</p><button type="button" data-scroll-lead class="btn accent">预约并查看架构图</button></li></ol></section>
  ${booking(d,false,as.context,method)}`
 }
 const keep=()=>{archive.set(stateKey,{data:structuredClone(d),step,share,question,intake,sent,context:as.context});if(archive.size>20)archive.delete(archive.keys().next().value)
  try{sessionStorage.setItem(slipKey,JSON.stringify({key:stateKey,data:d,share,intake,sent,context:as.context}))}catch{}}
 const paint=box=>{
  const m=step===3?recommend(d,question):null,leaf=$('.leaf',box)
  box.dataset.step=step
  $('.pad-head',box).innerHTML=heads[step-1]()
  $('.leaf-tabs',box).outerHTML=tabs()
  $('.stub',box).innerHTML=stub();copy(box,true)
  $('.bed',box).dataset.left=3-step
  leaf.className='leaf ply-'+step
  leaf.innerHTML=step===1?`<form class="slip-form" id="firm-form">${leafTop(1)}${first(d)}</form>`:step===2?points(d):slip(d,m,as.context)
  $('.pad-below',box).innerHTML=below()
  for(const b of $$('[data-step]',box))if(b!==box)b.onclick=()=>turn(box,Number(b.dataset.step))
  ;[bindFirm,bindIssues,bindResult][step-1](box,m)
  keep()
 }
 // Tears the top sheet off, or lays the previous one back. The browser's back button does the same.
 const turn=(box,to,log=true)=>{
  const n=reach(to),back=n<step
  if(n===step)return
  if(log){
   try{
    if(back&&history.state?.from===n){history.back();return}
    history.pushState({seen:true,sheet:n,from:step},'')
   }catch{}
  }
  step=n
  tear($('.leaf',box),()=>paint(box),{back})
  $('[data-said]',box).textContent=(back?'回到':'已翻到')+leafNo[n-1]+'，'+sheets[n-1]+'。'
  window.scrollTo(0,0)
  $('.leaf h2',box).focus({preventScroll:true})
 }
 function bindFirm(box){
  const f=$('#firm-form',box)
  exclusive(f,d.systems,now=>{Object.assign(d,now);copy(box)})
  f.onsubmit=e=>{e.preventDefault();const out=profileInput(f);if(out){Object.assign(d,out);copy(box,true);turn(box,2)}}
 }
 function bindIssues(box){
  const f=$('#problem-form',box),error=$('[data-line=issues] .line-error',f),src=$('#problem',f),shareBox=f.elements.share,order=$('.answer-order',f)
  if(shareBox)shareBox.checked=share
  src.value=question
  const refresh=()=>{
   for(const x of $$('input[name=issues]',f)){
    const at=d.issues.indexOf(x.value)
    x.checked=at>-1;$('.tick-n',x.parentNode).textContent=at>-1?at+1:''
   }
   if(!planFor(d)?.narrow)delete d.compact
   order.innerHTML=estimate(d);copy(box)
  }
  refresh()
  order.onclick=e=>{
   const pick=e.target.closest('[data-priority],[data-band]')
   if(!pick)return
   const {priority,band}=pick.dataset
   if(priority){d.issues=[priority,...d.issues.filter(k=>k!==priority)];delete d.compact}
   if(band)d.compact=band==='compact'
   refresh()
   $(priority?'[data-priority="'+priority+'"]':'[data-band="'+band+'"]',f)?.focus({preventScroll:true})
  }
  f.onchange=e=>{
   const t=e.target
   if(t.name==='share'){share=t.checked;return}
   if(t.name!=='issues')return
   error.textContent=''
   if(t.checked&&d.issues.length===3){t.checked=false;error.textContent='最多选择三项，请先取消一项。';return}
   d.issues=d.issues.filter(k=>k!==t.value)
   if(t.checked)d.issues.push(t.value)
   refresh()
  }
  const match=()=>{
   const ids=predict(src.value),message=$('.predict-message',f)
   if(!ids.length){message.textContent='暂时匹配不到，请直接勾选上方的卡点。';return}
   d.issues=[...new Set([...d.issues,...ids])].slice(0,3)
   error.textContent=''
   message.textContent='本机匹配到「'+labelsToString(ids)+'」，请核对已选顺序。'
   refresh()
  }
  src.oninput=()=>{question=src.value;$('.predict-message',f).textContent=''}
  src.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();match()}}
  $('[data-predict]',f).onclick=match
  f.onsubmit=e=>{
   e.preventDefault()
   if(!d.issues.length){error.textContent='请至少选择一个卡点。';$('[name=issues]',f).focus();return}
   if(as.hint&&d.issues[0]!==as.hint){as.context='';d.caseId=''}
   else if(as.hint){const origin=initial(p);as.context=origin.context;d.caseId=origin.data.caseId}
   intake=makeKey();sent=false;share=Boolean(shareBox?.checked);turn(box,3)
  }
 }
 function bindResult(box,m){
  unlockControls(box,d,m,as.context)
  $('[data-scroll-lead]',box).onclick=()=>$('.callback',box).scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'})
  const saved=$('.record-status',box),stored=isLocal()?'初诊选项已保存到本机测试库。':'已保存初诊选项与估价。另行提交预约后，可按回执关联联系方式。'
  if(!share||offline())saved.textContent='已在本机生成方案，未上传本次选项。'
  else if(sent)saved.textContent=stored
  else{
   saved.textContent='正在保存初诊选项…'
   send({kind:'assessment',intake,selection:d,consent:true}).then(()=>{sent=true;keep();if(!saved.dataset.booked)saved.textContent=stored}).catch(()=>{if(!saved.dataset.booked)saved.textContent='初诊选项未能保存。初诊方案仍可在本机使用。'})
  }
  // A booked intake is closed on the server. The next request from this page needs its own.
  mountBooking(box,as,method,false,intake,question,()=>{intake=makeKey();keep()})
 }
 const pad=box=>{
  box.innerHTML='<div class="pad-head"></div><p class="sr-only" role="status" data-said></p><div class="slip-pad"><ol class="leaf-tabs"></ol><aside class="stub" aria-label="存根，您填过的内容"></aside><div class="bed"><div class="leaf"></div></div></div><div class="pad-below"></div>'
  paint(box)
 }
 const bind=()=>{
  const box=$('.diagnose'),route=location.hash
  if(direct){
   box.innerHTML=booking(d,true,as.context,method,'h1')
   $('.ask-words',box).insertAdjacentHTML('beforeend',`<a class="inline ask-first" href="${esc(linkTo())}">先免费测算方案</a>`)
   mountBooking(box,as,method,true,intake,question)
   return
  }
  step=reach(step);pad(box)
  const flip=()=>{if(location.hash===route&&box.isConnected)turn(box,history.state?.sheet||start,false)}
  window.addEventListener('popstate',flip)
  return ()=>window.removeEventListener('popstate',flip)
 }
 return {html:`<section class="wrap diagnose${direct?' is-direct':''}" tabindex="-1"></section>`,title:direct?'预约咨询':'企业 AI 诊断与估价',bind}
}

// Reuse the same consent, offline fallback, database and receipt flow everywhere.
export function deliveryContact(p){
 const as=initial(p)
 const html=`<section class="delivery-contact" id="booking">${booking(as.data,true,as.context,'regular')}</section>`
 return {html,bind(){
  const area=$('#booking'),ref=topic('delivery',p)
  $('.ask-words',area).insertAdjacentHTML('beforeend',`<a class="inline ask-first" href="#diagnosis${ref?'?'+esc(ref):''}" data-diag>先免费测算方案</a>`)
  mountBooking(area,as,'regular',true,makeKey(),'')
 }}
}
