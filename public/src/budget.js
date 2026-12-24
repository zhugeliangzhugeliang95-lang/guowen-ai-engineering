import {$,$$,icon,esc,saveText} from './common.js'
import {currentRef} from './lead.js'
const fields=[
 ['volume','每月处理量','笔',1000000,1],['share','预计采用比例','%',100,.1],
 ['before','原流程每笔','分钟',100000,.1],['after','试用后每笔','分钟',100000,.1],
 ['labor','每工时综合成本','元',100000,.01],['setup','一次性投入','元',100000000,.01],
 ['running','每月维护与用量','元',10000000,.01]
]
const defaults={volume:600,share:70,before:12,after:7,labor:60,setup:8000,running:600}
const presets=new Map()
export function carryEstimate(id,params){if(id&&params)presets.set(id,{...defaults,...params})}
const number=(n,d=2)=>Math.abs(n)>0&&Math.abs(n)<.005?(n>0?'不足 0.01':'负值，绝对值不足 0.01'):n.toLocaleString('zh-CN',{maximumFractionDigits:d})
const money=n=>number(n)+' 元'
export function compute(value){
 const v={}
 for(const [k,title,,max,step] of fields){
   const str=String(value[k]??'').trim(),n=Number(str)
   if(!str||!Number.isFinite(n)||n<0||n>max||Math.abs(n/step-Math.round(n/step))>.00001)
     return {invalid:k,reason:'请把「'+title+'」填写为 0 到 '+number(max)+' 之间的'+(step===1?'整数。':'数值，最小单位 '+step+'。')}
   v[k]=n
 }
 const {volume,before,after,share,labor,running,setup}=v
 const calc=p=>{
   const used=volume*p/100,hours=used*(before-after)/60,capacity=hours*labor,net=Math.round((capacity-running)*1e8)/1e8
   const months=net>0?setup/net:null
   return {used,hours,capacity,net,months}
 }
 const main=calc(share),low=calc(share/2)
 const hint=!volume||!share?'当前没有计入试用的业务量，先确定可覆盖范围。':before<=after?'含复核的时间没有缩短。先找出增加的工作，保留原流程。':!labor?'未计工时价值，暂时只能比较时间。':main.net<=0?'按当前假设，释放的工时价值还不能抵销每月成本。':low.net<=0?'采用比例减半后，月度差额不再为正。先用小批量复测实际采用率。':'用同一批历史单复测，尤其要记录退回重做和人工复核时间。'
 return {v,main,low,hint}
}
function outcome(r){
 if(r.months===null)return '无法回收'
 if(!r.months)return '无需回收'
 return r.months<.01?'不足 0.01 个月':'约 '+number(r.months)+' 个月'
}
const textFor=(r,caseText)=>['国文信息科技　/　试点投入测算',caseText,'本地情景测算。所有数值均为假设，非报价或客户实绩。','',...fields.map(([k,t,u])=>t+'　'+number(r.v[k])+' '+u),'','每月工时差 = 月处理量 × 采用比例 ×（原流程分钟数 − 试用后分钟数）÷ 60','月度差额 = 每月工时差 × 工时成本 − 每月维护与用量','理论回收期 = 一次性投入 ÷ 正数月度差额','','按当前采用比例',...rows(r.main).map(a=>a.join('　')),'','采用比例减半',...rows(r.low).map(a=>a.join('　')),'',r.hint,'释放的工时只有被重新利用，才可能兑现为价值。测算未计资金时间价值、税费和其他收益。'].join('\n')
const rows=r=>[['工时差',number(r.hours)+' 小时'],['工时折算',money(r.capacity)],['月度差额',money(r.net)],['理论回收期',outcome(r)]]
const groups=[['一个月做多少',['volume','share']],['每笔几分钟',['before','after']],['花多少钱',['labor','setup','running']]]
export function budget(state){
 const source=currentRef(state),carried=presets.has(source?.code),initial=presets.get(source?.code)||defaults
 const entry=k=>{const [,t,u,max,step]=fields.find(f=>f[0]===k);return `<label class="cell${k==='labor'?' is-wide':''}"><span>${t}<i>（${u}）</i></span><input name="${k}" type="number" inputmode="${step===1?'numeric':'decimal'}" required min="0" step="${step}" max="${max}" value="${initial[k]}"></label>`}
 return `<section class="deliver-part" id="budget"><div class="part-head"><h2><span>先把复核时间</span><span>也算进去</span></h2><p>把实施、培训和内部投入计入一次性费用，维护、算力和模型用量按月计算。所有输入和结果只留在本页，不随预约提交。</p></div>
  <div class="budget-desk"><form data-cost><p>${source?'按「'+esc(source.name.replaceAll(' · ','，'))+'」试算。':''}${carried?'已带入案例中的工作量与时间，':'初始数据为演示假设，'}请改成自己的数据。两次用时都应包含经办、复核和返工。</p>
   ${groups.map(([t,ks])=>`<h3>${t}</h3><div class="cells">${ks.map(entry).join('')}</div>`).join('')}
   <div class="link-group"><button type="button" class="inline" data-cost-default>载入示例</button><button type="button" class="inline" data-cost-clear>清空</button></div></form>
  <div class="slip ply-1 cost-slip"><div class="cost-live" aria-live="polite"></div>
   <button type="button" data-cost-out class="btn ghost">${icon('save',16)}保存本次测算</button>
   <details><summary>计算方法与限制</summary><p>每月工时差 = 月处理量 × 采用比例 × 每笔节省分钟数 ÷ 60。负数表示增加用时。</p><p>月度差额 = 工时差 × 每工时成本 − 每月费用。差额大于零时，用一次性投入除以该差额估算回收月数。</p><p>释放的工时需要被重新使用，才可能产生价值。此表未计资金时间价值、税费与其他收益。结果不等于实际现金节省，也不构成报价。</p></details>
  </div></div></section>`
}
export function bindBudget(state){
 const form=$('[data-cost]')
 if(!form)return
 const output=$('.cost-live'),save=$('[data-cost-out]')
 let shown=''
 const refresh=()=>{
   const r=compute(Object.fromEntries(new FormData(form)))
   for(const f of $$('input',form)){
    const bad=f.name===r.invalid,box=f.closest('.cell')
    f.setAttribute('aria-invalid',String(bad));$('.cell-error',box)?.remove()
    if(bad)box.insertAdjacentHTML('beforeend','<em class="cell-error">'+esc(r.reason)+'</em>')
   }
   save.disabled=!!r.invalid
   if(r.invalid){shown='';output.innerHTML=`<h3>理论回收期</h3><p class="cost-key is-empty">待补充</p><p>填好标出的那一格，这里会重新计算。</p>`;return}
   const a=rows(r.main),b=rows(r.low),key=outcome(r.main)
   output.innerHTML=`<h3>理论回收期</h3><p class="cost-key${shown&&shown!==key?' is-written':''}">${key.replace(/[\d.,]+/,'<b>$&</b>')}</p><p>${r.hint}</p>
    <table><thead><tr><th scope="col">采用比例</th><th scope="col">${number(r.v.share)}%</th><th scope="col">${number(r.v.share/2)}%</th></tr></thead>
    <tbody>${a.map(([t,v],i)=>`<tr><th scope="row">${i<2?'每月<wbr>'+t:t.replace('回收期','<wbr>回收期')}</th><td>${v}</td><td>${b[i][1]}</td></tr>`).join('')}</tbody></table>
    <p class="cost-note">工时折算值未必转化为现金节省。</p>`
   shown=key
   save.onclick=()=>saveText('国文信息科技-试点投入测算.txt',textFor(r,currentRef(state)?.name||'单流程试点'))
 }
 form.addEventListener('input',refresh);form.onsubmit=e=>e.preventDefault()
 for(const [sel,v]of [['[data-cost-default]',defaults],['[data-cost-clear]',{}]])$(sel).onclick=()=>{for(const [name] of fields)form.elements[name].value=v[name]??'';refresh()}
 refresh()
}
