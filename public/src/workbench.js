import {$,$$,icon,esc,saveText,formRows,overlay,caseUrl,diagUrl,art} from './common.js'
import {evaluate} from './solutions/schema.js'
import {plate} from './figures.js'
import {stamp} from './ply/parts.js'

const sampleNames=['原始来件','补齐示例','异常复测']
const layouts={draw:'参数预览',compare:'差异对照',lookup:'资料匹配',timeline:'条件核查'}
const showVal=(f,x)=>String(x??'')+(f.unit?' '+f.unit:'')
export function inputField(f,value){
 const shared=`name="${esc(f.key)}" id="gw-${esc(f.key)}" data-input="${esc(f.key)}"`
 const field=f.type==='select'?`<select ${shared}>${f.options.map(v=>`<option${v===value?' selected':''}>${esc(v)}</option>`).join('')}</select>`:
 f.type==='textarea'?`<textarea spellcheck="false" rows="3" maxlength="${f.max}" ${shared}>${esc(value)}</textarea>`:
 f.type==='number'?`<div class="num"><input type="number" min="${f.min}" max="${f.max}" step="${f.step}" inputmode="${f.step<1?'decimal':'numeric'}" ${shared} value="${esc(value)}"><span>${esc(f.unit)}</span></div>`:
 `<input type="text" spellcheck="false" maxlength="${f.max}" ${shared} value="${esc(value)}">`
 return `<div class="field f-${f.type}${f.label.length>9||f.type==='textarea'?' full':''}"><label for="gw-${esc(f.key)}">${esc(f.label)}</label>${field}</div>`
}
const phase=(r,decision)=>decision==='return'?'已退回补充':decision==='send'?'已交人工复核':!r.ok?'需补充资料':'等待人工复核'
export function ticket(c,values,r,decision,note=''){
 const pending=r.issues.length?r.issues.join('\n'):'所列演示规则已通过，仍需人工核准。'
 return [`国文信息科技  /  ${c.id.toUpperCase()}  /  ${c.output}`,`研究对象　${c.name}`,'独立模拟方案，样例数据仅供演示。未实际联络企业或写入生产系统。','',
 '处理状态　'+phase(r,decision),'建议接手　'+c.owner,'复核备注　'+(note.trim()||'未填写'),'','本次输入',...c.m.fields.map(f=>f.label+'　'+showVal(f,values[f.key])),'','核对结果',...r.rows.map(row=>row.join('　')),'',pending,'','沟通草稿',r.draft,'','人工边界',c.review,'','工作流',...c.m.path.map((t,i)=>(i+1)+'. '+t),'','规则说明',c.m.method,'','试点材料',c.sample,'','验收口径',c.m.test,'','公开资料（仅说明业务背景）',c.sourceLabel,c.source].join('\n')
}
export function workbench(c){
 const m=c.m
 return `<section class="bench ${c.type}" aria-label="${m.title}交互原型" data-bench="${c.id}">
  <div class="bench-header"><div><img width="30" height="30" src="./assets/mark.svg" alt=""><h2>${m.title}</h2><span>模拟工作台</span></div>
   <div class="segmented" role="group" aria-label="切换演示数据">${sampleNames.map((s,i)=>`<button data-sample="${i}" aria-pressed="${i===0}">${s}</button>`).join('')}</div></div>
  <div class="mobile-bench"><span role="status"></span><button data-jump="input">返回修改</button><button data-jump="output">查看结果</button></div><div class="workspace">
   <div class="edit-pane"><div class="pane-title"><h3>${c.type==='lookup'?'检索条件':c.type==='compare'?'原始记录':'业务输入'}</h3><button class="small-button" data-reset>${icon('reset',15)}重置</button></div>
   <div class="edit-grid">${m.fields.map(f=>inputField(f,f.start)).join('')}</div>
   <p class="edit-hint">可直接修改字段。${m.n===22?'每行填写一个位号和型号。':'使用虚构样本，请勿填入敏感资料。'}</p></div>
   <div class="chart-pane"><div class="pane-title"><h3>${layouts[c.type]}</h3><button class="small-button" data-expand>${icon('zoom',15)}放大</button></div>
    <div class="live-chart"></div><div class="bench-rows"></div></div>
   <div class="decision-pane"><div class="pane-title"><h3>${esc(c.output)}</h3></div>
    <div class="computed" role="status" aria-live="polite"></div>
    <label class="review-label">复核备注<input data-note type="text" maxlength="160" placeholder="可选，随工单导出"></label>
    <div class="review-actions"><button data-action="return">退回补充</button><button data-action="send">交人工复核</button></div>
    <div class="review-state" aria-live="polite"></div>
   </div>
  </div>
  <div class="bench-end"><p>${icon('scan')}<span>${esc(c.review)}</span></p><div><button class="soft" data-replay>${icon('play',16)}流程演示</button><button class="solid" data-ticket>${icon('save',16)}下载工单</button></div></div>
 </section>`
}
export function bindBench(c,box=$('[data-bench]')){
 if(!box)return
 const m=c.m,get=s=>$(s,box),all=s=>$$(s,box)
 let state={...m.samples[0]},result,decision='',sample=0,passed
 const first=new Map(evaluate(m,m.samples[0]).rows)
 const note=get('[data-note]')
 function stateText(){
  get('.review-state').textContent=decision==='return'?'模拟退回，尚未发送消息。':decision==='send'?'已标记交人工复核，仅此页有效。':result.ok?'可以移交，请保留人工签核。':'请先修正异常，再交人工复核。'
  for(const el of all('[data-action]'))el.setAttribute('aria-pressed',String(el.dataset.action===decision))
 }
 function draw(){
  result=evaluate(m,state)
  decision=''
  box.dataset.ready=String(result.ok)
  get('.mobile-bench span').textContent=result.ok?'可交复核':result.issues.length+' 项待处理'
  all('[data-sample]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.sample)===sample)))
  get('.live-chart').innerHTML=plate(c,result)
  get('.bench-rows').innerHTML=formRows(result.rows)
  // What the visitor has changed since the slip came in is written in pen.
  all('.bench-rows .pairs>div').forEach((el,i)=>el.classList.toggle('is-written',first.get(result.rows[i][0])!==result.rows[i][1]))
  get('.computed').innerHTML=`<div class="signal">${icon(result.ok?'check':'alert')}${result.ok?'规则通过，待复核':result.issues.length+' 项待处理'}</div>
    ${result.issues.length?`<ul>${result.issues.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
    <div class="paper-note"><b>${[14,35,37].includes(c.n)?'英文回复草稿':c.n===4?'英文跟进草稿':'处理意见'}</b><p>${esc(result.draft)}</p></div>${result.ok?stamp('规则通过','仍需人工复核').replace('role="img"','aria-hidden="true"'):''}`
  if(result.ok&&passed===false)get('.computed .stamp').classList.add('is-new')
  passed=result.ok
  get('[data-action="send"]').disabled=!result.ok
  get('[data-ticket]').disabled=!!result.invalid
  stateText()
 }
 const pick=i=>{
  sample=i;state={...m.samples[i]};note.value=''
  all('[data-input]').forEach(node=>{node.value=state[node.dataset.input]})
  draw()
 }
 box.addEventListener('input',e=>{
  const k=e.target.dataset.input
  if(k){state[k]=e.target.value;sample=-1;draw()}
  else if(e.target===note&&decision){decision='';stateText()}
 })
 box.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el||el.disabled)return
  const data=el.dataset
  if('sample' in data)pick(Number(data.sample))
  if('reset' in data)pick(0)
  if(data.jump)get(data.jump==='input'?'.bench-header':'.chart-pane').scrollIntoView({block:'start'})
  if(data.action){if(data.action==='send'&&!result.ok)return;decision=data.action;stateText()}
  if('ticket' in data&&!result.invalid)saveText(c.id+'-'+c.output+'-模拟工单.txt',ticket(c,state,result,decision,note.value))
  if('replay' in data)showReplay(c)
  if('expand' in data)overlay(`<section class="full-plate"><header><h2>${m.title}，模拟图示</h2><button data-close aria-label="关闭大图">${icon('close',24)}</button></header>${plate(c,result)}<p>${esc(m.method)}</p></section>`)
 })
 draw()
}

export function showReplay(c){
 const m=c.m
 const scenes=[
  ['来件',m.path[0],c.input,0],['处理',m.path[1],m.method,0],['拦截',m.path[2],evaluate(m,m.samples[0]).issues.join('。')+'。',0],
  ['补件',m.path[3],m.fields.filter(f=>m.samples[0][f.key]!==m.samples[1][f.key]).map(f=>f.label+'改为“'+showVal(f,m.samples[1][f.key])+'”').join('，')+'。',1],
  ['交接',m.path[4],evaluate(m,m.samples[1]).draft+' '+c.review,1]]
 let i=0,timer,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
 const modal=overlay(`<section class="cinema" aria-label="流程演示">
 <header><div><b>${m.title}</b><span>${c.brand}，独立模拟</span></div><button data-close aria-label="结束演示">${icon('close',25)}</button></header>
 <div class="scene" aria-live="polite"></div><div class="seek"><button class="play" aria-label="暂停"></button><div>${scenes.map(([name],i)=>`<button data-step="${i}">${name}</button>`).join('')}</div></div>
 <div class="track"><i></i></div><div class="end-replay"><span>演示固定样本，当前修改不会丢失。</span>${$('[data-bench="'+c.id+'"]')?'<button data-close>回到工作台</button>':'<a class="inline" href="'+caseUrl(c.id)+'">查看完整方案</a>'}</div></section>`,()=>{clearTimeout(timer)})
 const draw=()=>{
  clearTimeout(timer)
  const [,title,descr,k]=scenes[i],r=evaluate(m,m.samples[k])
  $('.scene',modal).innerHTML=`<div><small>${scenes[i][0]}，第 ${i+1} 步，共 ${scenes.length} 步</small><h2>${title}</h2><p>${esc(descr)}</p></div><div class="reveal-plate">${plate(c,r)}</div>`
  $$('[data-step]',modal).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.step===i)))
  const toggle=$('.play',modal)
  toggle.innerHTML=icon(playing?'pause':i===4?'reset':'play',24)
  toggle.setAttribute('aria-label',playing?'暂停':i===4?'重播':'播放')
  $('.track',modal).innerHTML=`<i class="${playing?'timing':''}"></i>`
  if(playing)timer=setTimeout(()=>{if(i<4)i++;else playing=false;draw()},5800)
 }
 modal.addEventListener('click',e=>{
   const s=e.target.closest('[data-step]')
   if(s){i=Number(s.dataset.step);playing=false;draw()}
   if(e.target.closest('.play')){if(!playing&&i===4)i=0;playing=!playing;draw()}
 })
 modal.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();i=Math.min(4,Math.max(0,i+(e.key==='ArrowRight'?1:-1)));playing=false;draw()}})
 draw()
}
