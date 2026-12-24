import {rangeText,duration,planFor,byNeed,systems} from '../data/offers.js'
import {esc} from './common.js'
import {checks} from '../data/decision.js'

const clues={
 entry:['一张单，哪些栏必须自己看？','先拿一张字迹模糊的送货单，核对单号、单位和实收数。读不清的格子留给收货员。'],
 quote:['客户还缺哪一句确认？','拿一封少规格的邮件和一封有完整条件的邮件。前一封只追问，后一封才准备回复草稿。'],
 support:['哪些问题必须转给同事？','用相近型号、过保和查不到序号的报修单试。分错产品、承诺退款或引用旧说明都要记下来。'],
 ledger:['账上合计相同，明细就对了吗？','放入一笔重复扣费和一笔同额少收。验收时看明细能否分别回到原单。'],
 knowledge:['员工能查到哪一版？','让两位权限不同的员工搜同一个问题。要给出当前版本的页码，不能露出受限段落。'],
 review:['两版文件之间改了什么？','找一份改过交期的合同。逐项核对改前、改后和页码，再让复核人决定是否接受。'],
 islands:['一张订单分批出库，怎么算？','把一单两次发货和一次退货放在一起。核对看板、原单和库存数字能不能逐条还原。'],
 workflow:['任务卡在审批之后怎么办？','在同一张申请上试退回、重新提交和重复点击。收件人应只看到一件有效待办。'],
 privacy:['禁止外发时还能用吗？','只在隔离的试验环境里，用脱敏请求测允许、拒绝和超额三种情况，核对审计记录。']
}
export function illustration(need='entry'){
 const key=need||'entry',plan=planFor({issues:[key],systems:['excel'],scale:'small'})
 const [question,example]=clues[key]
 return `<div class="estimate-sample"><span>单流程示例 · ${byNeed(key).name}</span><h3>${question}</h3><p>${example}</p>
 <div><b>${rangeText(plan.amount)}</b><b>${duration(plan.weeks)}</b></div>
 <small>按${key==='privacy'?'已有算力、一个内网模型':key==='islands'?'一个小组、两份只读表':'一个小组、一份样本集'}试算。正式报价需核对资料。</small></div>`
}
export function depends(profile){
 const plan=planFor(profile)
 if(!plan)return ''
 const {first,product,amount,weeks,possible,access,join,narrow}=plan
 const opts=profile.issues.map((k,i)=>`<button type="button" data-priority="${k}" aria-pressed="${i===0}"><b>${i===0?'首期':i===1?'第二项':'第三项'}</b>${byNeed(k).name}</button>`).join('')
 const [question,sample]=clues[first.id]
 const alternatives=possible.length?`<div class="plan-alternatives" role="group" aria-label="首期实施范围">
  ${[false,true].map(v=>{
   const q=planFor({...profile,compact:v})
   return `<button type="button" data-band="${v?'compact':'normal'}" aria-pressed="${v===narrow}">
   <b>${v?'精简验证':'按当前范围'}</b><strong>${rangeText(q.amount)}</strong><span>${duration(q.weeks)}</span></button>`
  }).join('')}</div>
  <p>${narrow?'精简验证先做'+[join?'一份 '+systems[profile.systems[0]]+' 副本':'',access?'一个小组的复测':''].filter(Boolean).join('、')+'。':'当前试算含'+possible.map(e=>e[0]).join('、')+'。'}${access?'按规模预留跨岗位复测，实际只试一个小组时可选精简。':''}</p>`:
 `<p class="first-band">${rangeText(amount)}　/　${duration(weeks)}</p>
  <p>按${product.scope.replace(/。$/,'')}估算，没有额外增项。</p>`
 return `<div class="order-picker"><span>${profile.issues.length===1?'首期只估这一项':'点击想先做的事，其他项不计入首期'}</span><div>${opts}</div></div><div class="est-lens"><span>${product.short}　/　${first.task}</span><h3>${question}</h3><p>${sample}</p>${alternatives}
 ${plan.privateOnly?'<p>内网要求始终保留，只试脱敏副本。私有部署费用另议。</p>':''}</div>`
}
function plusRows(m){
 const stack=m.refs
 return m.possible.map(([title,lo,hi,week])=>[title+(title.includes('系统')?'（'+stack.slice(0,2).join('、')+'）':'（按规模预留）'),m.narrow?'未计入':'+'+lo+'–'+hi+' 万元',m.narrow?'暂缓':'上限 +'+week+' 周'])
}
export function priceRows(m){
 const rows=[[m.product.short+(/[A-Za-z]$/.test(m.product.short)?' ':'')+'基础范围',rangeText(m.product.range),duration(m.product.weeks)],...plusRows(m),[m.narrow?'首期，精简验证':'首期合计',rangeText(m.amount),duration(m.weeks)]]
 return `<table class="quote-lines"><caption>费用怎么算</caption><thead><tr><th scope="col">项目</th><th scope="col">人民币</th><th scope="col">工期</th></tr></thead><tbody>${rows.map(([k,t,v])=>`<tr><th scope="row">${esc(k)}</th><td>${esc(t)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table><p class="fee-note">${m.possible.length?(m.narrow?'保留基础权限和异常检查，未计入的工作可在二期另议。':'增项可与基础工作并行，只上调工期上限。'):'此次按基础范围估算，没有额外增项。'}${esc(m.boundary)}</p>`
}
export function priceNote(m){
 return [m.narrow?'精简验证':'首期预算',rangeText(m.amount),duration(m.weeks),...plusRows(m).map(a=>a.join(' ')),m.pilot.limit,m.boundary].join('　')
}
const branch={
 entry:['单号、数量、单位能和原件逐格对上吗？','附上原件位置，收货员复核后导出。','标出疑点，退回收货员查看原件。修正这一格，重验同一单号。'],
 quote:['型号、数量、交货地点和价表日期都确认了吗？','保存价表版本和回复草稿，交业务员审价。','只列缺项。业务员补问后再次核价，原草稿作废，保留修改原因。'],
 support:['故障对应的具体机型、选件和保修状态都查到了吗？','附上适用条款和处理建议，交售后确认。','追问机身标签或转人工。补充凭证后再判断，不先承诺退款或换机。'],
 ledger:['每条结算都能对上原单，金额也能解释吗？','保留逐行关联和平台回单，交财务核对。','单列差额、重复和缺失项。财务写明原因后重跑该批，复查净额和笔数。'],
 knowledge:['当前身份能读到有效版本的原文吗？','给出答案草稿、页码和版本，允许回看原文。','没有权限就停止显示内容。缺资料交文控补齐，再用同一账号重查。'],
 review:['同一条款的两个版本都能定位到原页吗？','并排显示新旧原文，交审阅人逐条决定。','对不齐的条款标记待核。补齐原页后重做差异表，保留原审核记录。'],
 islands:['订单行、出库单和退货单都找得到对应编号吗？','展示净发货量，可从看板下查每笔原单。','将缺编号的记录单列。仓库确认对应关系后只补算受影响的订单。'],
 workflow:['这个任务编号已经有成功回执吗？','展示原回执，记录本次重试，跳过已完成步骤。','先查目标系统。状态不明就暂停，经办人确认尚未写入才允许续跑。'],
 privacy:['账号权限、模型去向和剩余额度都满足要求吗？','按许可路径处理，只记录必要的调用信息。','禁止请求外发。管理员核对拒绝原因，修正权限后用脱敏请求重试。']
}
export function decisionPath(m){
 const [q,ok,stop]=checks[m.pilot?.c?.id]||branch[m.first.id]
 return `<section class="path-check"><h3>${q}</h3><div>
 <div><b>是　→　交接</b><p>${ok}</p></div>
 <div><b>否　→　暂停复核</b><p>${stop}</p></div></div></section>`
}
export const pricingStyles=`.quote-lines{width:100%;border-collapse:collapse;color:#1b1d55;font:inherit;font-size:.94em;font-variant-numeric:tabular-nums;line-height:1.45;margin-top:20px;break-inside:avoid}
.quote-lines caption{color:#1b1d55;text-align:left;font-weight:650;font-size:1.06em;padding-bottom:9px}
.quote-lines :is(th,td){text-align:left;font-weight:450;padding:10px 7px 10px 0;border-bottom:1px solid #1b1d5526;vertical-align:middle}
.quote-lines tr>:nth-child(n+2){text-align:right}
.quote-lines thead th{color:#46498a;font-size:.92em}
.quote-lines tbody tr:last-child :is(th,td){color:#2340d9;font-weight:650}
p.fee-note{font-size:.91em;color:#46498a;margin:12px 0 18px;line-height:1.6}
@media(max-width:520px){.quote-lines{font-size:.85em}.quote-lines :is(th,td){padding-right:3px}.quote-lines tr>:first-child{width:43%}}
.path-check{padding-top:14px;margin-bottom:16px;break-inside:avoid}
.path-check h3{font-size:1.1em;line-height:1.5;margin-bottom:10px}
.path-check>div{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.path-check>div>div{border-top:2px solid #1b1d55;padding:10px 0}.path-check>div>div:last-child{border-color:#d3302a}
.path-check b{color:#134884}.path-check>div>div:last-child b{color:#8c4712}
@media(max-width:530px){.path-check>div{grid-template-columns:1fr}}
@media print{.map-flow li{padding:9px 14px}.path-check{margin-bottom:0}.quote-lines{margin-top:8px}.quote-lines :is(th,td){padding-block:4px}.quote-lines caption{padding-bottom:3px}p.fee-note{margin:8px 0}}`
