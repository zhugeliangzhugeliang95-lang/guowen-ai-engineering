import {esc,$,icon} from './common.js'
import {stamp} from './ply/parts.js'
const fields={
 data:[['qty','订单 A01 · 订货数量',100,1,5000],['first','仓单 R01 · 首批实收',60,0,5000],['second','仓单 R02 · 第二批实收',32,0,5000],['join','第二批关联的订单',['A01','A02','缺订单号']]],
 agents:[['sku','客户提供的型号',['M-20','未注明']],['qty','询问数量',80,1,5000],['price','产品价表',['有效','已过期','未提供']],['area','交货地点',['广州','待确认']]],
 rag:[['role','当前使用人',['售后人员','经销商']],['ask','要查的问题',['标签尺寸','内部补发流程','保修年限']],['which','资料范围',['现行和旧版','只有旧版']]],
 rpa:[['code','本批记录',['A、B、B、C','A、B、C','A、A、A']],['interrupt','异常场景',['无异常','B 写入前中断','B 已回执后中断']],['retry','执行阶段',['首轮','带原编号重试']]]
}
const scenarios={
 data:['数据对齐','这单货收齐了吗？','把第二张仓单挂到另一张订单，看差额能不能追回原单。'],
 agents:['售前跟进','这封询价<wbr>能直接回吗？','让价表过期，看回复草稿会留下哪几个问题。'],
 rag:['资料问答','这个答案<wbr>是从哪一页来的？','换成经销商，或者只留过期资料，再查一次。'],
 rpa:['单据自动化','任务中断，<wbr>再跑会不会重复？','让任务中途断开再重试。已有回执的编号不应再写一次。']
}
// What the checks found, stamped only when nothing is left open.
const passes={data:['A01 数量相符','数量相符'],agents:['草稿交销售确认','可交复核'],rag:['找到一处现行依据','有出处'],rpa:['有效编号全部有回执','没有重复']}
const selectField=([k,t,opts,min,max])=>`<label><span>${t}</span>${Array.isArray(opts)?`<select name="${k}">${opts.map(t=>`<option>${esc(t)}</option>`).join('')}</select>`:`<input type="number" name="${k}" min="${min}" max="${max}" step="1" required value="${opts}">`}</label>`
const slip=(label,title,message,form,out,small)=>`<section class="slip ply-1 of-try" aria-label="${label}"><header><h2>${title}</h2><p>${message}</p></header>
 ${form}<hr class="perf">${out}<small>${small}</small></section>`
const resetButton=`<button type="reset" class="inline">${icon('reset',15)}恢复示例</button>`
export function tryCapability(o){
 const [short,task,message]=scenarios[o.id]
 return slip(short+'演练',task,message,`<form data-offer-run="${o.id}"><div class="of-form">${fields[o.id].map(selectField).join('')}</div>${resetButton}</form>`,
 '<output aria-live="polite" data-offer-response></output>','模拟单据，按固定规则在您的浏览器里计算。没有连接模型、企业数据库或自动化账号。')
}
export function gateway(){
 return slip('模型网关演练','这次调用<wbr>能通过吗？','换一个身份或资料级别，看网关拦不拦。',`<form id="gate-test"><div class="of-form"><label><span>谁在用</span><select name="access"><option value="staff">已授权员工</option><option value="visitor">访客</option></select></label>
 <label><span>资料级别</span><select name="data"><option value="inside">内部资料</option><option value="public">公开样例</option></select></label>
 <label><span>发给哪个模型</span><select name="model"><option value="local">内网模型</option><option value="cloud">云端模型</option></select></label>
 <label><span>本次用量，剩余 2,000 Token</span><input type="number" step="1" name="count" min="1" max="999999" required value="800"></label></div>${resetButton}</form>`,
 '<output role="status"></output>','规则在您的浏览器里执行，没有连接模型。')
}
const rows=pairs=>`<dl>${pairs.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
const refuse=(out,f)=>{const n=$('input:invalid',f),max=Number(n.max).toLocaleString('zh-CN');delete out.dataset.seal;out.innerHTML=`<b class="is-off">请填 ${n.min} 至 ${max} 的整数</b><p>“${$('span',n.parentNode).textContent.split('，')[0]}”改好后会重新核对。</p>`}
// Long verdicts break between words when the stamp takes part of the line.
const joints=/(有效编号|草稿交|找到一处)(?=.)/
// The stamp comes down again only when the verdict has changed.
function answer(out,{title,body,pairs,seal=''}){
 const fresh=out.dataset.seal!==seal&&out.dataset.seal!==undefined
 out.dataset.seal=seal
 out.innerHTML=`<b>${esc(title).replace(joints,'$1<wbr>')}</b><p>${esc(body)}</p>${pairs?rows(pairs):''}${seal?stamp(seal):''}`
 if(fresh)$('.stamp',out)?.classList.add('is-new')
}
export function bindGate(){
 const f=$('#gate-test')
 if(!f)return
 f.onsubmit=e=>e.preventDefault()
 const update=()=>{
  const {access,data,model,count}=Object.fromEntries(new FormData(f)),out=$('.of-try output')
  if(!f.elements.count.validity.valid){out.dataset.rejected='true';return refuse(out,f)}
  const stop=access!=='staff'?'此身份没有调用权限。':data==='inside'&&model!=='local'?'内部资料只能发往内网模型。':+count>2000?'余额不足，请降低请求长度或申请额度。':''
  out.dataset.rejected=String(!!stop)
  answer(out,{title:stop?'已拦截':'可放行',body:stop||(model==='local'?'交给内网':'交给云端')+'模型处理，记一笔用量。',pairs:[['本次用量',stop?'不计':Number(count).toLocaleString('zh-CN')+' Token'],['模拟后余额',(stop?2000:2000-count).toLocaleString('zh-CN')+' Token']],seal:stop?'拦截':'放行'})
 }
 f.onreset=()=>setTimeout(update,0)
 f.oninput=update;update()
}
export function labOutput(id,s){
 if(id==='data'){
  const received=+s.first+(s.join==='A01'?+s.second:0),diff=+s.qty-received
  return [diff===0?'A01 数量相符':diff>0?'还差 '+diff+' 件':'多收 '+(-diff)+' 件',`本单已收 ${received} / ${s.qty} 件。只合并能追到本单的记录。`,[['R01 → A01',s.first+' 件'],['R02 → '+s.join,s.join==='A01'?s.second+' 件':s.second+' 件单列'],['未关联到 A01',s.join==='A01'?'0 件':s.second+' 件']]]
 }
 if(id==='agents'){
  const missing=s.sku==='未注明',late=s.price!=='有效',where=s.area==='待确认'
  const intro='您好，已收到贵司对 '+s.qty+' 件产品的询价。'
  return [missing||late||where?'先把信息问全':'草稿交销售确认',intro+(missing?'烦请补充具体型号。':'我们已记录型号 M-20。')+(where?'请确认交货城市。':'送达地为广州。')+(late||missing?'价格核实后再回复您。':'按本次示例价每件 25 元，货款小计 '+(+s.qty*25).toLocaleString('zh-CN')+' 元，运费和交期另行确认。'),[['价格依据',late?s.price+' · 不引用':missing?'型号待核':'演示价表 A · 第 2 行'],['下一步',late?'业务主管更新价目':missing||where?'补充资料':'复核数量、运费与交期'],['发送状态','未发送']]]
 }
 if(id==='rag'){
  const docs=[['标签尺寸','商品手册 B / 第 12 页','销售与售后','示例标签为 45 × 15 毫米。'],['内部补发流程','售后规程 C / 第 8 页','仅售后','补发草稿先记原单号，再交主管核对。']]
  const d=docs.find(v=>v[0]===s.ask)
  if(!d||s.which==='只有旧版'||d===docs[1]&&s.role!=='售后人员')return ['当前资料不足','没有找到可引用、在权限内且有效的段落。暂停生成答案，转资料负责人确认。',[['检索身份',s.role],['可用引文','0 条'],['已排除','失效和未授权资料']]]
  return ['找到一处现行依据',d[3],[['来源',d[1]],['可见范围',d[2]],['排除','旧版第 6 页']]]
 }
 const ids=s.code.split('、'),seen=new Set(),done=[],again=[],failed=[]
 let stopped=false
 for(const v of ids){
  if(stopped)continue
  if(seen.has(v)){again.push(v);continue}
  if(v==='B'&&s.interrupt==='B 写入前中断'){stopped=true;continue}
  done.push(v);seen.add(v)
  if(v==='B'&&s.interrupt==='B 已回执后中断')stopped=true
 }
 const first=[...done]
 if(s.retry==='带原编号重试'&&stopped){
  for(const v of ids)if(!seen.has(v)){done.push(v);seen.add(v)}
 }
 const left=[...new Set(ids.filter(v=>!seen.has(v)))]
 return [left.length?'有 '+left.length+' 笔待恢复':'有效编号全部有回执',`本批 ${ids.length} 行，${new Set(ids).size} 个不同编号。${stopped?'模拟任务曾中断。':'首轮无中断。'}当前回执共 ${done.length} 张。`,[['首轮回执',first.join('、')||'无'],['重试新增',done.slice(first.length).join('、')||'无'],['待处理',left.join('、')||'无'],['全部回执',done.map(t=>'R-'+t).join('、')]]]
}
export function bindLab(){
 const f=$('[data-offer-run]')
 if(!f)return
 const update=()=>{
  const out=$('[data-offer-response]')
  if(!f.checkValidity())return refuse(out,f)
  const id=f.dataset.offerRun,[title,body,pairs]=labOutput(id,Object.fromEntries(new FormData(f)))
  answer(out,{title,body,pairs,seal:passes[id][0]===title?passes[id][1]:''})
 }
 f.onsubmit=e=>e.preventDefault()
 f.onreset=()=>setTimeout(update,0)
 f.oninput=update;update()
}
