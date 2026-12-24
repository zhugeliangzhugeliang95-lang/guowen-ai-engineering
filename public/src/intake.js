import {files} from '../data/intake-files.js'
import {page,bindPage} from './intake-page.js'

export const arms=[
 {a:'A1',b:'B1',label:'换预约人',sub:'首期只用 ERP 副本',reason:'公司简称、经办人、邮箱和备注全部换掉。逐字节核对，原件没有变化。'},
 {a:'B1',b:'B2',label:'扩大范围',sub:'接入 Excel，增加跨岗位复测',reason:'预约人仍是乙。首期加上 Excel 的数据映射和跨岗位复测。原来暂缓的两笔工作，现在都能在报价明细里找到。'},
 {a:'A2',b:'B2',label:'再次换人',sub:'保留两套系统',reason:'保留 ERP 和 Excel，再换一次预约资料。两份导出文件仍然完全相同。业务同事凭回执另查联系人。'}
]
export const nfmt=n=>n.toLocaleString('zh-CN')
export const who=id=>id.startsWith('A')?'甲':'乙'
export const label=id=>id.endsWith('1')?'精简验证':'常规范围'
const source=id=>Uint8Array.from(atob(files[id]),x=>x.charCodeAt(0))
const enc=new TextDecoder('utf-8')
const memo={}
export function inspect(id){
 if(!Object.hasOwn(files,id))throw Error('未知样本')
 if(memo[id])return memo[id]
 const bytes=source(id),doc=enc.decode(bytes)
 const tag=doc.match(/<meta name="guowen-plan" content="([a-z\d|_,.-]+)"/i)?.[1]
 const rows=Array.from(doc.matchAll(/<tr><th scope="row">([^<]*)<\/th><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g),m=>m.slice(1))
 if(!tag||rows.length!==4)throw Error('样本缺少费用明细')
 const [,amount,time]=rows[3]
 return memo[id]={id,tag,amount,time,bytes,rows}
}
export const originals=id=>enc.decode(inspect(id).bytes)
export function compare(i){
 const test=arms[i]||arms[0],a=inspect(test.a),b=inspect(test.b)
 const equal=a.bytes.length===b.bytes.length&&a.bytes.every((v,j)=>v===b.bytes[j])
 return {a,b,equal,test}
}
const sheet=f=>`<div class="gh-sample"><div class="gh-n"><span>预约人${who(f.id)}</span><b>${f.id}</b></div>
 <section class="gh-page" aria-label="预约人${who(f.id)}的初诊单">
 <h2 class="gh-report-title">企业 AI 初诊单</h2>
 <p>${label(f.id)}</p>
 <div class="gh-fig"><span>首期接入</span><strong>${f.tag.startsWith('GW2')?'ERP 副本':'ERP + Excel'}</strong><b>${f.tag.startsWith('GW2')?'单组复测':'跨岗位复测'}</b></div>
 <p class="gh-size"><span>${f.amount}</span><span>${f.time}</span></p>
 <button type="button" data-gh-open="${f.id}" aria-haspopup="dialog" aria-label="看原件 ↗ · ${f.id}，预约人${who(f.id)}">看原件 ↗</button>
</section></div>`
function comparison(i){
 const {a,b,equal,test}=compare(i)
 return `<div class="gh-files">${sheet(a)}${sheet(b)}<span aria-hidden="true">${equal?'=':'≠'}</span></div>
  <div class="gh-eval">
    <strong>${equal?'两份文件完全相同':'两份文件不同，增加了两项工作'}</strong>
    <p>${test.reason}</p><small>原件逐字节比较　${a.id} · ${nfmt(a.bytes.length)}　/　${b.id} · ${nfmt(b.bytes.length)} 字节</small>
  </div>`
}
function extract(){
 const a=inspect('A1').rows,b=inspect('B2').rows
 return ['智能体基础功能','增加 Excel 数据映射','跨岗位权限与复测','首期合计'].map((key,i)=>`<tr><th scope="row">${key}</th>${[a,b].map(v=>`<td><b>${v[i][1]}</b><span>${v[i][2]}</span></td>`).join('')}</tr>`).join('')
}
export const intakeTitle='换了联系人，工程师收到的文件会变吗？'
export function intake(standalone=false){
 const title='初诊单交接实测 · 国文自研'
 if(!standalone)return {html:page(),title,bind:bindPage}
 const html=`<article class="wrap gw-handoff">
 <div class="gh-opening"><div class="gh-story">
  <div><p class="gh-kicker">国文官网实测　/　模拟预约资料</p>
  <h1><span>换了联系人，</span><span>工程师收到的</span><span>文件会变吗？</span></h1>
  <p class="gh-sub">业务同事要联系客户，工程师要复算预算。我们用两组预约资料、两种实施范围，测试国文初诊单会带走哪些内容。</p></div>
  <div class="gh-steps" role="group" aria-label="选择一次对照试验">${arms.map((t,i)=>`<button type="button" data-gh-step="${i}" aria-controls="gh-compare" aria-pressed="${i===0}"><small>0${i+1}</small><span><b>${t.label}</b><em>${t.sub}</em></span></button>`).join('')}</div>
 </div><div id="gh-compare" class="gh-compare" aria-live="polite">${comparison(0)}</div></div>
 <section class="gh-split gh-logic">
  <div><p class="gh-kicker">01　/　工作怎么交接</p><h2>一张初诊单，<br>两位接手人。</h2><p>外贸团队想先做好询盘跟进，之后再做对账。试点涉及 ERP 和 Excel，第一步究竟要读几套数据，是工程师接手时要确认的事。</p></div>
  <div class="gh-routes">
   <div><h3>业务同事留回执</h3><p>客户同意预约后，系统登记公司简称、称呼、联系方式与方便沟通的时间。业务同事按回执找回这条记录。</p></div>
   <div><h3>工程师收方案</h3><p>文件按行业、企业规模、系统、问题顺序和首期范围生成。工程师重新导入这些选项，就能复核预算和周期。自由填写的备注留在当前页面。</p></div>
   <div><h3>范围变了，重新估价</h3><p>表里既有 ERP 又有 Excel，也可能只先用 ERP 的脱敏副本。两份方案都把对账留到第二阶段，避免把将来的工作算进首期。</p></div>
  </div>
 </section>
 <section class="gh-split gh-money">
  <div><p class="gh-kicker">02　/　对照明细</p><h2>多出来的预算，<br>花在哪两项？</h2><p>下面的金额和周期直接取自原文件。切回第二步，打开两份原件，就能逐项核对。</p>
    <button data-gh-return type="button">回到第二步 ↗</button>
  </div>
  <div><table class="gh-table"><thead><tr><th scope="col">工作内容</th><th scope="col">精简验证</th><th scope="col">常规范围</th></tr></thead><tbody>${extract()}</tbody></table>
   <p class="gh-foot">示例按国文的初诊规则计算，正式报价另行确认。模型调用、许可、硬件和运维费用另计。</p>
  </div>
 </section>
 <section class="gh-verdict">
  <p class="gh-kicker">03　/　我们实际核对了什么</p>
  <h2>四份原件，可以下载再查。</h2>
  <p>2026 年 12 月 22 日，在本机隔离环境中，甲、乙两组各提交两种范围。四次均取得独立回执。用四份导出文件逐一复算，预算与原件一致。每份文件均未检出测试公司简称、经办人姓名、邮箱、备注或回执编号。</p>
  <div class="gh-downloads">${['A1','B1','A2','B2'].map(id=>`<button type="button" data-gh-save="${id}"><b>${id} · 预约人${who(id)}</b><span>${label(id)} ↓</span></button>`).join('')}</div>
  <p class="gh-foot">本页在浏览器内比较原文件。文件保留国文的业务电话。以上结果只针对这四份模拟样本，预约记录仍可由获准人员关联查询。真实项目的权限、留存期限和转发范围需另行确认。</p>
 </section>
 <footer class="gh-end"><div><h2>你们交接一张单时，<br>下一个人要知道什么？</h2><p>拿一张脱敏样单，让接手人圈出完成工作必须保留的字段。用这张单，先试一次。</p></div>
 <button class="gh-cta" type="button" data-gh-outline>保存沟通提纲 ↓</button></footer>
 <dialog class="gh-reader" aria-labelledby="gh-modal-title"><div class="gh-head"><b id="gh-modal-title">初诊方案</b><button type="button" data-gh-current>保存原件 ↓</button><button type="button" data-gh-close autofocus>关闭</button></div><div class="gh-view"></div></dialog>
 </article>`
 return {html,title,bind:bindIntake}
}
export function download(bytes,name,mime='text/html;charset=utf-8'){
 const address=URL.createObjectURL(new Blob([bytes],{type:mime}))
 const a=document.createElement('a');a.href=address;a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(address),30000)
}
function bindIntake(){
 const root=document.querySelector('.gw-handoff'),get=q=>root.querySelector(q)
 if(!root)return
 const panel=get('#gh-compare'),buttons=[...root.querySelectorAll('[data-gh-step]')],modal=get('.gh-reader')
 let opened='',last
 function switchTo(i){
  buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
  panel.innerHTML=comparison(i)
 }
 const save=id=>download(inspect(id).bytes,'国文初诊单-'+id+'-'+label(id)+'.html')
 function show(id,button){
  last=button;opened=id
  get('#gh-modal-title').textContent=id+' · '+label(id)
  const f=document.createElement('iframe')
  f.title=id+' · 初诊单原件'
  f.setAttribute('sandbox','')
  f.srcdoc=enc.decode(inspect(id).bytes)
  get('.gh-view').replaceChildren(f)
  modal.showModal()
 }
 modal.addEventListener('close',()=>{get('.gh-view').replaceChildren();last?.focus({preventScroll:true})})
 for(const [i,button] of buttons.entries())button.onclick=()=>{
  switchTo(i)
  if(matchMedia('(max-width:919px)').matches){
   const steps=get('.gh-steps'),bottom=get('.gh-eval strong').getBoundingClientRect().bottom
   if(bottom>innerHeight-74||steps.getBoundingClientRect().top<65)steps.scrollIntoView({block:'start',behavior:'instant'})
  }
 }
 get('[data-gh-return]').onclick=()=>{switchTo(1);buttons[1].focus({preventScroll:true});get('.gh-steps').scrollIntoView({block:'start',behavior:'instant'})}
 panel.onclick=e=>{const b=e.target.closest('[data-gh-open]');if(b)show(b.dataset.ghOpen,b)}
 get('[data-gh-close]').onclick=()=>modal.close()
 get('[data-gh-current]').onclick=()=>save(opened)
 for(const b of root.querySelectorAll('[data-gh-save]'))b.onclick=()=>save(b.dataset.ghSave)
 const outline=get('[data-gh-outline]')
 if(outline)outline.onclick=()=>download('国文信息科技　/　交接流程沟通提纲\n\n想先试的一张单　________\n经手人岗位　________\n接手人岗位　________\n必须保留的字段　________\n必须删去的字段　________\n可用的脱敏样本　________\n第一期只接入的系统　________\n哪一项做错就要暂停　________\n由谁复核结果　________\n\n请勿填写个人资料或真实订单细节。请将填好的提纲发给与你对接的同事。','国文信息科技-沟通提纲.txt','text/plain;charset=utf-8')
}

