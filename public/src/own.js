// Three things we built for ourselves. Each one runs its real rule on made-up records, right on the page.
import {$,$$,esc} from './common.js'
import {cta} from './home.js'
import {lab} from './gfd-tools.js'
import {changedSample} from './experiments.js'
import {mergeRecord,seen} from './visit-core.js'
import {stamp,calm} from './ply/parts.js'
import {shelfHead,showCurrent} from './shelf.js'
import {whenSeen} from './printer.js'
const steps=(name,list)=>`<div class="mine-steps" role="group" aria-label="${name}">${list.map((t,i)=>`<button type="button" data-step="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`
const brief=(id,who)=>`<div class="slip mine-brief" data-brief="${id}"><header><h3>企业 AI 初诊单</h3><p>预约人${who}</p></header><dl>${['智能体基础功能','Excel 数据映射','跨岗位权限与复测','首期合计'].map((n,i)=>`<div><dt>${n}</dt><dd data-cell="${i}"></dd></div>`).join('')}</dl></div>`
const say='<p class="mine-say" role="status"></p>'
export function own(){
 return `<div class="lb-page mine">${shelfHead('own','国文的<span>自研项目</span>','<p>从初诊单、走访记录到采购复核，三件工作都来自国文自己。这里用模拟数据重跑，原件和操作过程都可以查。</p>')}
 <article class="mine-work is-brief"><div class="wrap">
  <div class="mine-words"><h2>换了联系人，<span>工程师收到的</span><span>文件会变吗？</span></h2><p>同一笔外贸询盘，换两组预约资料，再变更一次接入范围。看看哪些内容留下了，哪两项工作让预算发生变化。</p><a class="btn accent" href="#project?name=intake">核对四份原件</a></div>
  <div class="mine-play" data-mine="intake">${steps('对照两份初诊单',['只换联系人','再扩大范围'])}<div class="mine-pair">${brief('A','甲')}${brief('B','乙')}</div>${say}</div></div></article>
 <article class="mine-work is-visit fde-sheet"><div class="wrap">
  <div class="mine-play" data-mine="field">${steps('登记走访',['两家到访过','首次拜访货代 B','再回访一次','重复导入'])}<div class="mine-ledger"></div>${say}</div>
  <div class="mine-words"><h2>企业走访管理系统</h2><p>从第一次接洽，到下一位同事接手。负责人看企业覆盖，经办人看每次沟通。人员交接时可以沿时间线读到下一步。</p><a class="btn accent" href="#project?name=field">查看项目</a><a class="inline" href="#demo?tool=field">操作原型</a></div></div></article>
 <article class="mine-work is-audit"><div class="wrap">
  <div class="mine-words"><h2>GFD 业务工具箱</h2><div><p>让业务员看清每一行单据的差异。采购可以区分少收一箱和发票币种不符，分别向仓库和供应商核实。即使全部相符，也要交给财务确认。</p><a class="btn accent" href="#project?name=gfd">查看项目</a><a class="inline" href="#demo?tool=threeway">操作原型</a></div></div>
  <div class="mine-play slip" data-mine="gfd"><h3>采购三单核对</h3>${steps('处理单据',['原始单据','补收 1 箱','再换新发票'])}<table><thead><tr>${['订单行','订购','实收','票面','核对结果'].map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody></tbody></table>${say}<div class="mine-stamp"></div></div></div></article>
 <section class="fde-sheet mine-trust"><div class="wrap"><h2>哪些内容可以<span>亲手验证？</span></h2><div><p>可以对照四份初诊单，录入一条虚构走访记录，或在业务工具箱的 11 个模块中检查异常、导出结果。三个演示均未使用客户业务数据。</p><a href="#demo" class="btn ghost">查看工具目录</a></div></div></section></div>${cta()}`
}
// A value that has just been written, or a mark that has just been made.
const written=el=>{if(!calm())el?.animate([{opacity:0,transform:'translateY(5px) rotate(-3deg) scale(1.16)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.3,1)'})}
const plays={
 intake(root){
  const box=k=>$(`[data-brief="${k}"]`,root)
  let show=()=>{}
  const ready=import('./intake.js').then(({inspect})=>{
   const put=(k,id,mark)=>inspect(id).rows.forEach((r,i)=>{const cell=$(`[data-cell="${i}"]`,box(k)),fresh=mark&&cell.textContent!==r[1];cell.textContent=r[1];cell.parentElement.classList.toggle('is-odd',!!mark&&r[1]!==inspect('A1').rows[i][1]);if(fresh)written(cell)})
   put('A','A1')
   show=n=>{put('B',n?'B2':'B1',n)}
  })
  return {count:2,draw:n=>{ready.then(()=>show(n)).catch(()=>{})
   return n?'多接一套 Excel，再加跨岗位复测。多出的两项，正是预算变化的来处。':'预约人换了，两份原件逐字节比对，完全相同。'}}
 },
 field(root){
  const who=['工厂 A','货代 B','门店 C']
  const log=(k,n)=>({id:k+'-'+n,at:n,visited:true,note:''})
  const first=()=>who.map((name,i)=>({name,updatedAt:0,status:'待跟进',logs:i===1?[]:[log('ABC'[i],1)]}))
  const visit=(rows,n)=>{const next={...rows[1],updatedAt:n,logs:[log('B',n)]};rows[1]=mergeRecord(rows[1],next)||rows[1]}
  const before=new Set()
  return {count:4,draw(n){
   const rows=first()
   if(n>0)visit(rows,1)
   if(n>1)visit(rows,2)
   if(n>2)visit(rows,2)
   const logs=rows.reduce((s,r)=>s+r.logs.length,0)
   $('.mine-ledger',root).innerHTML=`<div class="mine-rows">${rows.map(r=>`<div class="${seen(r)?'':'is-empty'}"><b>${r.name}</b><p>${r.logs.length?r.logs.slice().reverse().map(l=>`<span data-id="${l.id}">${l.id}</span>`).join(''):'<em>还没有到访</em>'}</p></div>`).join('')}</div><dl><div><dt>到访企业</dt><dd>${rows.filter(seen).length}<small>家</small></dd></div><div><dt>走访记录</dt><dd>${logs}<small>条</small></dd></div></dl>`
   for(const el of $$('[data-id]',root)){if(before.size&&!before.has(el.dataset.id))written(el)}
   before.clear();for(const r of rows)for(const l of r.logs)before.add(l.id)
   return ['工厂 A 和门店 C 各有一条到访记录。','货代 B 首次到访，企业数加一。','同一家再去一次，记录多一条，企业数不变。','相同编号已经登记过，两个数都不变。'][n]
  }}
 },
 gfd(root){
  const model=lab.threeway
  let last
  return {count:3,draw(n){
   const rows=model.run(n?changedSample('threeway',n-1):model.inputs.map(i=>i[1])).rows
   $('tbody',root).innerHTML=rows.map(([id,line,q,r,inv,a],i)=>`<tr class="${a==='相符'?'':'is-odd'}"><th scope="row">${id}<span>第 ${line} 行</span></th>${[q,r,inv,a].map((v,j)=>`<td${last&&String(last[i][j+2])!==String(v)?' class="is-new"':''}>${esc(v)}</td>`).join('')}</tr>`).join('')
   for(const el of $$('.is-new',root))written(el)
   last=rows
   const clear=rows.every(r=>r[5]==='相符'),box=$('.mine-stamp',root)
   box.innerHTML=clear?stamp('三单相符','转财务复核'):''
   if(clear)box.firstElementChild.classList.add('is-new')
   return ['P100 第二行少收 1 箱。P101 以人民币采购，发票为美元。','已补收第 4 箱。P101 仍需要核准发票币种。','假设供应商已开具正确发票。转财务复核，未执行付款。'][n]
  }}
 }
}
// Runs through its steps once when it is seen. A click takes over.
function mount(root){
 const {count,draw}=plays[root.dataset.mine](root),buttons=$$('[data-step]',root),timers=[]
 const go=n=>{$('.mine-say',root).textContent=draw(n);buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))}
 const hold=()=>timers.splice(0).forEach(clearTimeout)
 buttons.forEach((b,i)=>b.onclick=()=>{hold();go(i)})
 go(0)
 const unwatch=whenSeen(root,still=>{if(still)go(count-1);else for(let n=1;n<count;n++)timers.push(setTimeout(()=>go(n),n*1700))},.6)
 return ()=>{hold();unwatch()}
}
export function bindOwn(){
 showCurrent()
 const stops=$$('[data-mine]').map(mount)
 return ()=>stops.forEach(f=>f())
}
