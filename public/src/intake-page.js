// The website's version of the estimate hand-over: two real files, read line by line in front of the visitor.
// The portable file keeps its own page in intake.js. Both use the same byte comparison.
import {icon,esc} from './common.js'
import {stamp,calm} from './ply/parts.js'
import {whenSeen} from './printer.js'
import {arms,compare,inspect,download,who,label,nfmt,originals} from './intake.js'
const text=new TextDecoder,lean=f=>f.tag.startsWith('GW2')
const lines=f=>text.decode(f.bytes).split('\n')
const size=s=>new TextEncoder().encode(s).length
// Which part of the document a line belongs to, and what it says there.
const parts=[
 [/guowen-plan/,'方案编号',f=>f.tag.split('|')[0]],
 [/预计实施周期/,'预算与周期',f=>f.amount+'，'+f.time],
 [/费用怎么算/,'两项增加的工作',f=>f.rows.slice(1,3).map(r=>r[1]).filter((v,i,a)=>a.indexOf(v)===i).join('，')],
 [/首期范围/,'首期范围',f=>lean(f)?'只读 ERP 副本，单组复测':'ERP 与 Excel 副本']
]
export function lineCheck(i){
 const {a,b,equal,test}=compare(i),A=lines(a),B=lines(b),bars=[],odd=[]
 for(let n=0;n<Math.max(A.length,B.length);n++){
  const x=A[n]??'',y=B[n]??'',same=x===y
  bars.push([size(x),size(y),same])
  if(!same){const [,name,say]=parts.find(([re])=>re.test(x))||[0,'其他内容',()=>''];odd.push({n:n+1,name,from:say(a),to:say(b)})}
 }
 return {a,b,equal,test,bars,odd}
}
const file=(f,other)=>{const odd=k=>other&&f[k]!==other[k]?' class="is-odd"':'',scope=other&&lean(f)!==lean(other)?' class="is-odd"':''
 return `<section class="slip in-file" aria-label="预约人${who(f.id)}的初诊单"><header><p>预约人${who(f.id)}</p><span class="slip-no">${f.id}</span></header>
 <h3>企业 AI 初诊单</h3><p>${label(f.id)}</p>
 <dl><div${scope}><dt>首期接入</dt><dd>${lean(f)?'ERP 副本':'ERP + Excel'}</dd></div><div${scope}><dt>复测</dt><dd>${lean(f)?'单组复测':'跨岗位复测'}</dd></div><div${odd('amount')}><dt>参考预算</dt><dd>${f.amount}</dd></div><div${odd('time')}><dt>实施周期</dt><dd>${f.time}</dd></div></dl>
 <button type="button" class="btn ghost" data-gh-open="${f.id}" aria-haspopup="dialog" aria-label="看原件 ${f.id}，预约人${who(f.id)}">看原件</button></section>`}
// Two amounts in one cell may stand on two lines, but each stays in one piece.
const whole=t=>t.split('，').map(v=>`<span class="nowrap">${esc(v)}</span>`).join('，')
const long=v=>(Math.min(1,.12+Math.sqrt(v)/52)).toFixed(3)
function check(i){
 const {a,b,equal,test,bars,odd}=lineCheck(i)
 return `<div class="in-desk">${file(a)}<div class="in-read" aria-hidden="true"><p><span>${a.id}</span><b data-in-count>${nfmt(a.bytes.length)}</b> 字节已核对<span>${b.id}</span></p>
  <div class="in-lines">${bars.map(([x,y,same],n)=>`<i class="${same?'':'is-odd'}"><u data-w="${long(x)}"></u><em>${same?'':n+1}</em><u data-w="${long(y)}"></u></i>`).join('')}<span class="in-eye"></span></div>
  <div class="in-seal">${equal?stamp('完全相同','逐字节比对 '+nfmt(a.bytes.length)+' 字节'):''}</div></div>${file(b,a)}</div>
 <div class="in-verdict"><h3>${equal?'两份文件完全相同':'两份文件不同，增加了两项工作'}</h3><p>${test.reason}</p></div>
 ${odd.length?`<table class="in-odd"><caption>共 ${bars.length} 行，${odd.length} 行不同</caption><tbody>${odd.map(o=>`<tr><th scope="row"><b>第 ${o.n} 行</b>${o.name}</th><td>${whole(o.from)}</td><td>${whole(o.to)}</td></tr>`).join('')}</tbody></table>`:''}
 <p class="in-count">原件逐字节比较，${a.id} 为 ${nfmt(a.bytes.length)} 字节，${b.id} 为 ${nfmt(b.bytes.length)} 字节。</p>`
}
function money(){
 const a=inspect('A1').rows,b=inspect('B2').rows
 return ['智能体基础功能','增加 Excel 数据映射','跨岗位权限与复测','首期合计'].map((key,i)=>`<tr${i===1||i===2?' class="is-more"':''}><th scope="row">${key}</th>${[a,b].map(v=>`<td><b>${v[i][1]}</b><span>${v[i][2]}</span></td>`).join('')}</tr>`).join('')
}
const form=(title,body,fields,tint='')=>`<div class="slip in-part ${tint}"><h3>${title}</h3><ul>${fields.map(t=>`<li>${icon('check',18)}${t}</li>`).join('')}</ul><p>${body}</p></div>`
export function page(){
 return `<article class="pj in">
 <header class="wrap in-head"><p class="jf-trail"><a href="#cases?type=own">国文自研项目</a><span>国文官网实测，模拟预约资料</span><span class="in-take"><a href="./intake.html" download="国文信息科技-初诊单交接实测.html">保存互动版</a><a href="./intake.pdf" download="国文信息科技-初诊单交接实测.pdf">两页 PDF</a></span></p>
  <h1><span>换了联系人，</span><span>工程师收到的</span><span>文件会变吗？</span></h1>
  <p>业务同事要联系客户，工程师要复算预算。我们用两组预约资料、两种实施范围，测试国文初诊单会带走哪些内容。</p>
  <div class="in-tabs" role="group" aria-label="选择一次对照试验">${arms.map((t,i)=>`<button type="button" data-gh-step="${i}" aria-controls="gh-compare" aria-pressed="${!i}"><b>${t.label}</b><small>${t.sub}</small></button>`).join('')}</div></header>
 <section class="fde-sheet jf-sheet in-stage"><div class="wrap" id="gh-compare" aria-live="polite">${check(0)}</div></section>
 <section class="wrap in-hand"><header><h2><span>一张初诊单，</span><span>两位接手人。</span></h2><p>外贸团队想先做好询盘跟进，之后再做对账。试点涉及 ERP 和 Excel，第一步究竟要读几套数据，是工程师接手时要确认的事。</p></header>
  <div class="in-parts">${form('业务同事留回执','客户同意预约后，系统登记这四项。业务同事按回执找回这条记录。',['公司简称','称呼','联系方式','方便沟通的时间'])}${form('工程师收方案','文件按这五项生成。工程师重新导入这些选项，就能复核预算和周期。自由填写的备注留在当前页面。',['行业','企业规模','系统','问题顺序','首期范围'],'ply-2')}</div>
  <p class="in-note"><b>范围变了，重新估价</b>表里既有 ERP 又有 Excel，也可能只先用 ERP 的脱敏副本。两份方案都把对账留到第二阶段，避免把将来的工作算进首期。</p>
 </section>
 <section class="fde-sheet jf-sheet in-money"><div class="wrap"><header><h2><span>多出来的预算，</span><span>花在哪两项？</span></h2><p>下面的金额和周期直接取自原文件。切回「扩大范围」，打开两份原件，就能逐项核对。</p><button class="inline" data-gh-return type="button">回到「扩大范围」</button></header>
  <div><table><thead><tr><th scope="col">工作内容</th><th scope="col">精简验证</th><th scope="col">常规范围</th></tr></thead><tbody>${money()}</tbody></table><p>示例按国文的初诊规则计算，正式报价另行确认。模型调用、许可、硬件和运维费用另计。</p></div></div></section>
 <section class="wrap in-verify"><h2>四份原件，<span>可以下载再查。</span></h2>
  <p>2026 年 12 月 22 日，在本机隔离环境中，甲、乙两组各提交两种范围。四次均取得独立回执。用四份导出文件逐一复算，预算与原件一致。每份文件均未检出测试公司简称、经办人姓名、邮箱、备注或回执编号。</p>
  <div class="in-files">${['A1','B1','A2','B2'].map(id=>`<button type="button" data-gh-save="${id}"><span class="slip-no">${id}</span><b>预约人${who(id)}</b><span>${label(id)}</span><em>${icon('save',17)}下载原件</em></button>`).join('')}</div>
  <p class="in-limit">本页在浏览器内比较原文件。文件保留国文的业务电话。以上结果只针对这四份模拟样本，预约记录仍可由获准人员关联查询。真实项目的权限、留存期限和转发范围需另行确认。</p></section>
 <section class="cta-band"><div class="wrap pj-next"><div><h2>交接一张单时，<span>下一个人要知道什么？</span></h2><p>拿一张脱敏样单，让接手人圈出完成工作必须保留的字段。用这张单，先试一次。</p></div><a class="btn accent" href="#diagnosis?solution=agents">试用国文初诊</a></div></section>
 <dialog class="in-reader" aria-labelledby="gh-modal-title"><header><b id="gh-modal-title">初诊方案</b><button type="button" class="btn ghost" data-gh-current>保存原件</button><button type="button" class="btn dark" data-gh-close autofocus>关闭</button></header><div class="gh-view"></div></dialog>
 </article>`
}
// A reading line runs down both files at once. Lines turn to ink as they are read.
function read(stage){
 const rows=[...stage.querySelectorAll('.in-lines i')],eye=stage.querySelector('.in-eye'),count=stage.querySelector('[data-in-count]'),seal=stage.querySelector('.in-seal svg'),total=count.textContent,sizes=rows.length
 for(const u of stage.querySelectorAll('[data-w]'))u.style.transform=`scaleX(${u.dataset.w})`
 let raf=0,start=0,t=1
 const paint=k=>{
  stage.querySelector('.in-lines').classList.toggle('is-sealed',!!seal&&k>=1)
  rows.forEach((r,i)=>r.classList.toggle('is-read',(i+.5)/sizes<=k))
  eye.style.transform=`translateY(${k*eye.parentElement.clientHeight}px)`;eye.style.opacity=k>0&&k<1?1:0
  count.textContent=k>=1?total:nfmt(Math.round(k*+total.replaceAll(',','')))
 }
 const frame=now=>{raf=0;if(!stage.isConnected)return;start||=now;t=Math.min(1,(now-start)/1900);paint(t);if(t<1)raf=requestAnimationFrame(frame);else if(seal){seal.style.visibility='';seal.classList.add('is-new')}}
 return {
  rest(){cancelAnimationFrame(raf);paint(1);if(seal)seal.style.visibility=''},
  hold(){paint(0);if(seal)seal.style.visibility='hidden'},
  play(){cancelAnimationFrame(raf);start=0;if(calm())return this.rest();this.hold();raf=requestAnimationFrame(frame)},
  stop(){cancelAnimationFrame(raf)}
 }
}
export function bindPage(){
 const root=document.querySelector('.in'),get=q=>root.querySelector(q)
 const panel=get('#gh-compare'),buttons=[...root.querySelectorAll('[data-gh-step]')],modal=get('.in-reader')
 let opened='',last,run=read(panel)
 if(calm())run.rest();else run.hold()
 let unwatch=whenSeen(get('.in-desk'),still=>still?run.rest():run.play(),.3)
 function switchTo(i){
  unwatch();run.stop()
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  panel.innerHTML=check(i);run=read(panel);run.play()
 }
 const save=id=>download(inspect(id).bytes,'国文初诊单-'+id+'-'+label(id)+'.html')
 function show(id,button){
  last=button;opened=id
  get('#gh-modal-title').textContent=id+'，'+label(id)
  const f=document.createElement('iframe')
  f.title=id+' 初诊单原件';f.setAttribute('sandbox','');f.srcdoc=originals(id)
  get('.gh-view').replaceChildren(f);modal.showModal()
 }
 modal.addEventListener('close',()=>{get('.gh-view').replaceChildren();last?.focus({preventScroll:true})})
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
 buttons.forEach((b,i)=>{b.onclick=()=>switchTo(i)})
 get('[data-gh-return]').onclick=()=>{switchTo(1);buttons[1].focus({preventScroll:true});get('.in-tabs').scrollIntoView({block:'start',behavior:'instant'})}
 panel.onclick=e=>{const b=e.target.closest('[data-gh-open]');if(b)show(b.dataset.ghOpen,b)}
 get('[data-gh-close]').onclick=()=>modal.close()
 get('[data-gh-current]').onclick=()=>save(opened)
 for(const b of root.querySelectorAll('[data-gh-save]'))b.onclick=()=>save(b.dataset.ghSave)
 return ()=>{unwatch();run.stop()}
}
