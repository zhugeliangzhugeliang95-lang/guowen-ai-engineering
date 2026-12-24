import {$,$$,esc,csvValue,saveText,opt} from './common.js'
import {findCase,projects} from './models.js'
import {offers,byOffer} from '../data/offers.js'
import {piece} from './studio/selection.js'
import {checks} from '../data/decision.js'
import {stamp,calm} from './ply/parts.js'
const trial={
 data:['财务与仓库','一笔订单分两批发出，第二批有一件退货。','按订单行核对净量，可点开两张出库单与一张退货单。','同一个物料用两个编号，缺少对应表。','列入待配对清单。补上对应表再跑，汇总只记一次。'],
 agents:['业务与客服','有效产品编号、当前价目和一封条件齐全的来信。','只生成有依据的草稿，保留原来信和引用版本。','撤去关键规格或放入一份过期价目。','先追问。补齐后允许重新生成，仍由业务确认发送。'],
 rag:['文控与业务','已授权账号提问，准备新旧两版手册。','只引用现行版，页码和原文能逐字核实。','换成无权查看该手册的账号重复提问。','正文、片段和附件都不可见。恢复授权后再试。'],
 rpa:['经办与主管','同一个任务编号连点两次。','只落一条业务记录，两次操作都能追溯。','执行中断后，原任务再次入队。','接手人可从回执查明执行位置，恢复后不重复入账。'],
 gateway:['系统与数据负责人','一个已授权账号在隔离环境发起一次测试请求。','只访问许可的模型和地址，记录用量与授权依据。','用无权限、超配额和断开外网三种条件重放。','拒绝不合规请求，离线限定时无外发。恢复后可按配额重试。']
}
export const itemTypes=[['work','互动作品'],['flow','业务流程'],['solution','AI 工程']]
const stages=['待验证','通过','需修改','暂停']
const archive=new Map()
const poster=k=>k==='solution'?offers:projects
const heading=(k,c)=>k==='solution'?c.short:c.id.slice(3)+'　'+(k==='work'?piece(c).title:c.m.title)
const selection=(k,id)=>poster(k).map(c=>opt(c.id,heading(k,c),id)).join('')
export function acceptanceFor(k,id){
 const c=findCase(id)
 let title,rows,link,out,owner,scope
 if(k==='solution'){
  const a=byOffer(id)
  if(!a)return
  const [staff,given,ok,defect,fix]=trial[id]
  title=a.short;owner=staff;out=a.items.join('、');link='#solutions?solution='+id;scope='AI 单流程试点 · 示例条件'
  rows=[['正常运行',given,ok],['出现异常',defect,fix],['独立复测','换一组未参与调试的样本。',a.accept]]
 }else if(k==='flow'&&c){
  const [question,ok,stop]=checks[id]
  title=c.m.title;owner=c.owner;out=c.output;link='#demo?case='+c.id;scope=c.brand+'业务研究 · 模拟流程'
  rows=[
   ['留出样本',c.sample,'由经办人先做一份人工答案。记录'+c.metric+'。'],
   ['人工把关',question+' 分别试一遍满足和不满足条件的样本。','符合时，'+ok+' 若不符合，'+stop+' '+c.review],
   ['独立复测','留一批没用于调试的样本，由第二位经办人独立操作。',c.m.test]
  ]
 }else if(k==='work'&&c){
  const w=piece(c)
  title=w.title;owner=w.role+'与使用人';out=w.output;link='#cases?case='+c.id;scope=c.brand+'业务研究 · 独立作品'
  rows=w.results.map(([t,r,d])=>[t,d,r])
 }else return
 rows.push(
  ['交接成果','换一台约定的设备，按手册独立打开本次交付物。','逐项点收'+out+'。记下版本、使用范围及遗留问题。'],
  ['暂停与恢复','在测试环境模拟一份错误输入，演练停用和恢复。',k==='work'?'能回到上一份已核准文件。错误版不作为业务依据。':'经办人能接回原流程。恢复后检查重复和漏处理记录，用原样本复验。']
 )
 return {title,owner,link,rows,out,scope,id,k}
}
// Twenty slips, five of them known to be wrong. Four were found, one slipped through.
const wrong=[2,6,11,13,18],lost=13
const twenty=()=>`<svg viewBox="0 0 520 176" role="img" aria-label="20 张单里预留 5 张已知错单，找出 4 张，漏了 1 张">${Array.from({length:20},(_,i)=>{
 const x=6+i%10*51.500,y=14+Math.floor(i/10)*84,bad=wrong.includes(i)
 return `<g transform="translate(${x} ${y})"><path d="M0 0h42v54H0z" fill="#fff" stroke="#1b1d55" stroke-width="1.3"/><path d="M8 13h26M8 23h26M8 43h16" stroke="#1b1d5580" stroke-width="1.6"/>${bad?'<path d="M6 28h30v11H6z" fill="#ffb27a"/>':'<path d="M8 33h26" stroke="#1b1d5580" stroke-width="1.6"/>'}${bad&&i!==lost?'<path d="M21 -7C46 -9 55 20 47 46S5 68 -4 44 -4 -4 27 -6" fill="none" stroke="#2340d9" stroke-width="2.6" stroke-linecap="round"/>':''}</g>`
}).join('')}</svg>`
export const sampleCount=()=>`<figure class="twenty"><h2><span>放 5 张错单进去，</span><span>看它找出几张</span></h2>${twenty()}<figcaption><p class="twenty-sum"><b>4 ÷ 5</b>错单检出率</p><p>同一批 20 张单，预留 5 张已知错单。圈出来的 4 张找到了，没圈的那张就是漏检。再分别核对其余 15 张正常单的误报和总复核时间。这是示例口径，实际阈值由双方约定。</p></figcaption></figure>`
export function assuranceHeader(route){
 return `<ul class="pass-rules">
 <li><h3>先写下通过条件</h3><p>经办人留一批样本，主管给出对照答案。双方约定时限、允许的偏差和一票否决项。</p><a href="${route('pilot')}" class="inline">看 72 小时原型安排</a></li>
 <li><h3>停在出错的那一步</h3><p>保留问题单和出错版本。国文定位并列出修正项，业务方用原样本和新样本复测，未通过项不签收。</p><a href="${route('assure')}" class="inline">试填验收记录</a></li>
 <li><h3>让下一位同事接手</h3><p>操作手册、规则和回退步骤逐件点交。双方核对权限已撤、样本已归还或清理，另列支持期限。</p><a href="${route('modes')}" class="inline">查交接与费用</a></li></ul>`
}
// Three days on one length of fan-fold paper. Each sheet starts where the last one ends.
export const dayStrip=days=>`<ol class="day-strip">${days.map(([hours,title,text,facts],i)=>`<li class="ply-${i+1}"><p class="day-hours"><b>${hours}</b>小时</p><h3>${title}</h3><p>${text}</p><dl>${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></li>`).join('')}</ol>`
export const term=(id,title,line,body,beside='')=>`<details class="term"${id?` id="${id}"`:''}${beside?` data-beside="${beside}"`:''}><summary><h3>${title}</h3><span>${line}</span></summary><div class="term-body">${body}</div></details>`
// The router scrolls to a part of the page. A folded part also has to open, with the one that finishes its subject.
export function bindTerms(root){
 const show=hash=>{const part=new URLSearchParams(hash.split('?')[1]).get('part'),at=part&&CSS.escape(part);if(at)for(const box of $$(`details#${at},details[data-beside=${at}]`,root))box.open=true}
 const turn=()=>show(location.hash)
 root.addEventListener('click',e=>{const a=e.target.closest('a[href*="part="]');if(a)show(a.hash)})
 window.addEventListener('hashchange',turn);turn()
 return ()=>window.removeEventListener('hashchange',turn)
}
export function inspection(p){
 const c=findCase(p.get('case')),a=byOffer(p.get('solution'))
 const k=c?p.get('kind')==='work'?'work':'flow':'solution',id=c?.id||a?.id||'data'
 return `<section class="inspect" id="assure" data-kind="${k}" data-subject="${id}"><div class="slip inspect-slip">
 <div class="inspect-top"><div><h2><span>拿一份样本，</span><span>当场复测</span></h2><p>先选要验收的作品或流程，再一项一项试。五项都通过才盖章，有一项没过就盖不下去。</p></div><div data-inspect-label></div></div>
 <div class="cells"><label class="cell"><span>验收类别</span><select data-inspect-type>${itemTypes.map(([u,t])=>opt(u,t,k)).join('')}</select></label>
 <label class="cell"><span>检查对象</span><select data-inspect-id>${selection(k,id)}</select></label>
 <label class="cell"><span>版本或样本编号</span><input maxlength="48" placeholder="如样本 B07" data-check-field="version" autocomplete="off"></label>
 <label class="cell"><span>约定条件或否决项</span><input maxlength="120" placeholder="如漏掉关键项即暂停" data-check-field="target" autocomplete="off"></label></div>
 <div data-test-table></div>
 <div class="inspect-foot"><div class="inspect-seal"></div><div class="inspect-progress" role="status"></div>
 <div class="inspect-save"><div class="link-group"><button class="btn ghost" type="button" data-export-test>导出验收表 CSV</button><button type="button" class="inline" data-export-summary>保存复测记录</button><button type="button" class="inline" data-test-reset>全部重填</button></div>
 <p>以上是建议检查项，正式验收由双方另定标准和签收人。本页不上传填写内容，刷新后会清空，请先保存。表格可留空交给同事复测。</p></div></div></div></section>`
}
function blank(n){return {version:'',target:'',rows:Array.from({length:n},()=>({status:0,memo:''}))}}
export function verdict(record){
 const totals=stages.map((_,i)=>record.rows.filter(r=>r.status===i).length)
 const decision=totals[3]?'先暂停，恢复原流程，查清原因后再试。':totals[2]?'记录差异，修正后复测，暂不签收。':totals[0]?'还有 '+totals[0]+' 项待验证。':'检查项已通过，交双方核准。此记录不代替签收。'
 return {totals,decision}
}
export function reportFor(sample,record,csv=true){
 const {title,scope,owner,rows}=sample,{decision}=verdict(record)
 const first=[scope,title,record.version,owner,record.target]
 const cols=['范围','检查对象','版本或批次','建议复核岗位','通过条件或否决项','检查项','复测动作','预期结果','状态','实际结果与跟进','建议']
 const records=rows.map(([a,b,c],i)=>[...first,a,b,c,stages[record.rows[i].status],record.rows[i].memo,decision])
 if(csv)return [cols,...records].map(r=>r.map(csvValue).join(',')).join('\r\n')
 return ['国文信息科技　/　复测记录',scope,title,'版本或批次　'+(record.version||'待补充'),'建议复核　'+owner,'约定条件　'+(record.target||'待确认'),'当前建议　'+decision,'',...records.map((r,i)=>[i+1+'. '+r[5]+'　'+r[8],r[6],'预期　'+r[7],'实测与跟进　'+(r[9]||'未记录')].join('\n')+'\n'),'经办　＿＿＿＿　复核　＿＿＿＿　日期　＿＿＿＿','此为自主填写的演练记录，不证明任何企业委托、验收或实际收益。'].join('\n')
}
function renderRows(item,r){
 return `<p class="check-cols"><b>检查项</b><span>照这样试一遍</span><span>试完点一个结果</span></p><ol>${item.rows.map(([a,b,c],i)=>`<li data-index="${i}" data-flag="${r.rows[i].status}"><h3>${esc(a)}</h3>
 <div class="check-what"><p>${esc(b)}</p><p class="test-expect"><span>应看到</span><strong>${esc(c)}</strong></p></div>
 <div class="check-mark"><div role="group" aria-label="${esc(a)}的复测状态">${stages.slice(1).map((stage,j)=>`<button type="button" data-test-status="${j+1}" aria-pressed="${r.rows[i].status===j+1}">${stage}</button>`).join('')}</div>
 <input aria-label="${esc(a)}的实际结果与跟进" type="text" autocomplete="off" value="${esc(r.rows[i].memo)}" maxlength="240" placeholder="实测结果、差异或下一位处理人" data-test-note></div></li>`).join('')}</ol>`
}
export function bindInspection(){
 const wrap=$('#assure'),group=$('[data-inspect-type]',wrap),target=$('[data-inspect-id]',wrap),panel=$('[data-test-table]',wrap),headline=$('[data-inspect-label]',wrap),seal=$('.inspect-seal',wrap)
 let item,r,key
 // The stamp needs five passes. Anything else leaves its place empty and says why.
 const meter=(press=false)=>{
  const {totals,decision}=verdict(r),open=item.rows.map((row,i)=>[row[0],r.rows[i].status]).filter(x=>x[1]>1),full=totals[1]===item.rows.length,next=r.rows.findIndex(x=>!x.status)
  $('.inspect-progress',wrap).innerHTML=`<strong>${totals[1]} / ${item.rows.length} 项通过</strong>${open.length?`<ul>${open.map(([t,k])=>`<li>${esc(t)}，${stages[k]}</li>`).join('')}</ul>`:''}<p>${open.length||full?decision:totals[1]?'还有 '+totals[0]+' 项没试。':'五项都还没试。'}</p>${next<0?'':`<button type="button" class="inline" data-next-test="${next}">${totals[0]===item.rows.length?'从':'接着试'}「${esc(item.rows[next][0])}」${totals[0]===item.rows.length?'开始':''}</button>`}`
  if(full===!!$('.stamp',seal)&&full)return
  seal.classList.toggle('is-held',!!open.length)
  seal.innerHTML=full?stamp('演练通过','不代替正式签收'):open.length?`<b>盖不了章</b><span>${open.length} 项没过</span>`:`<b>检验章</b><span>${totals[1]?'还差 '+totals[0]+' 项':'五项都过才盖'}</span>`
  if(!full||!press)return
  $('.stamp',seal).classList.add('is-new')
  const at=seal.getBoundingClientRect()
  if(at.bottom>innerHeight-20||at.top<90)seal.scrollIntoView({block:'center',behavior:calm()?'instant':'smooth'})
 }
 const save=csv=>saveText('国文-'+item.title+(csv?'-验收表.csv':'-复测记录.txt'),reportFor(item,r,csv),csv?'text/csv':'text/plain')
 const draw=()=>{
  const type=group.value,id=target.value
  key=type+':'+id
  item=acceptanceFor(type,id)
  if(!archive.has(key))archive.set(key,blank(item.rows.length))
  r=archive.get(key)
  headline.innerHTML=`<h3>${esc(item.title)}</h3><p>${esc(item.scope.replaceAll(' · ','，'))}<br>复核岗位：${esc(item.owner)}</p><div class="link-group"><a href="${item.link}" class="inline">打开对应演示</a><a href="${type==='work'?'#solutions?work='+id:'#diagnosis?'+(type==='flow'?'case':'solution')+'='+id}" class="inline">估算费用</a></div>`
  if(type!==wrap.dataset.kind||id!==wrap.dataset.subject){
   const link=type==='solution'?'solution='+id:'case='+id+'&kind='+type
   headline.insertAdjacentHTML('beforeend',`<a class="inline shift-subject" href="#delivery?part=assure&${link}">将交付和预约一起切到此项</a>`)
  }
  for(const f of $$('[data-check-field]',wrap))f.value=r[f.dataset.checkField]
  panel.innerHTML=renderRows(item,r)
  seal.innerHTML='';meter()
 }
 group.onchange=()=>{
  const previous=target.value
  target.innerHTML=selection(group.value,previous);draw()
 }
 target.onchange=draw
 for(const f of $$('[data-check-field]',wrap))f.oninput=()=>{r[f.dataset.checkField]=f.value}
 panel.oninput=e=>{if(e.target.matches('[data-test-note]'))r.rows[+e.target.closest('li').dataset.index].memo=e.target.value}
 panel.onclick=e=>{
  const b=e.target.closest('[data-test-status]')
  if(!b)return
  // Pressing the same answer again takes it back.
  const li=b.closest('li'),row=r.rows[+li.dataset.index],now=+b.dataset.testStatus
  row.status=row.status===now?0:now;li.dataset.flag=row.status
  for(const x of $$('[data-test-status]',li))x.setAttribute('aria-pressed',String(+x.dataset.testStatus===row.status))
  meter(true)
 }
 // At the foot of a long slip, the way back to the first row still open.
 $('.inspect-progress',wrap).onclick=e=>{
  const b=e.target.closest('[data-next-test]')
  if(!b)return
  const li=$(`li[data-index="${b.dataset.nextTest}"]`,panel)
  li.scrollIntoView({block:'center',behavior:calm()?'instant':'smooth'});$('[data-test-status]',li).focus({preventScroll:true})
 }
 $('[data-export-test]',wrap).onclick=()=>save(true)
 $('[data-export-summary]',wrap).onclick=()=>save(false)
 $('[data-test-reset]',wrap).onclick=()=>{archive.delete(key);draw()}
 draw()
}
