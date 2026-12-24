
// A self-contained case preview built exclusively from immutable public fixtures.
// No copy of form data, imported rows, navigation state or customer details is taken.
import {esc} from './common.js'
import {stories} from '../data/field-stories.js'
import {batchLog} from './test-batch.js'
import {caseHeading} from './type.js'
import {handoffs} from '../data/handoffs.js'
import {piece} from './studio/selection.js'
import {sources} from './studio/sources.js'
import {acceptanceFor,reportFor} from './acceptance.js'
import {workPlan} from './studio/estimate.js'
import {headline,framingStyle} from '../data/editorial.js'
import {profiles} from '../data/discovery.js'
import {measure} from './metrics.js'
import {rangeText,duration} from '../data/offers.js'
import {phone} from './offer-ui.js'
import {photos} from '../data/photography.js'
import {outcome} from '../data/outcomes.js'
import {pilots} from '../data/pilots.js'
import {edition,sampleBatch} from './products/index.js'
import {manifest} from './products/schedules.js'

export const packetName=c=>'国文信息科技-'+c.brand+'业务研究-'+c.m.title+'.html'
const hyperlink=(href,text)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`
const assets=c=>[
 'assets/brand/guowen-light.svg','assets/editorial/'+c.id+'.webp',
 'assets/app/'+c.id+'.webp','assets/workflow/'+c.id+'.svg',
 'products/'+c.id+'.html','examples/'+c.id+'.html',
 'showroom/'+c.id+'.html','assets/showroom/'+c.id+'.webp',
 'assets/scenes/'+c.id+'-1.webp','assets/scenes/'+c.id+'-2.webp','assets/reel/'+c.id+'.mp4'
]
const mount=`
const $=id=>document.getElementById(id)
const form=$('times')
const movie=$('scene-film'),video=$('case-video')
movie.ontoggle=()=>{
 if(!movie.open){video.pause();return}
 if(!video.hasAttribute('src'))video.src=$('video-save').getAttribute('href')
}
$('watch-now').onclick=()=>{
 movie.open=true
 if(!video.hasAttribute('src'))video.src=$('video-save').getAttribute('href')
 movie.scrollIntoView({block:'start'})
 video.play().catch(()=>{})
}
function showTime(){
 const [n,b,a]=[...form.querySelectorAll('input')].map(field=>field.valueAsNumber)
 const delta=Math.round((b-a)*n/6)/10
 $('balance').textContent=!form.checkValidity()||!Number.isFinite(delta)?'请填写有效月单量及每笔分钟数。':delta===0?'工时持平':(delta>0?'每月可释放 ':'每月增加 ')+Math.abs(delta).toLocaleString('zh-CN')+' 小时'
}
form.oninput=showTime
form.onreset=()=>setTimeout(showTime,0)
form.onsubmit=e=>e.preventDefault()
showTime()
const dlg=$('viewer'),frame=$('application')
let pageUrl=''
for(const b of document.querySelectorAll('[data-preview]'))b.onclick=()=>{
 const target=$(b.dataset.preview)
 if(!dlg.showModal){target.click();return}
 const buf=atob(target.getAttribute('href').split(',')[1])
 pageUrl=URL.createObjectURL(new Blob([Uint8Array.from(buf,v=>v.charCodeAt(0))],{type:'text/html;charset=utf-8'}))
 $('focus').textContent=b.textContent
 dlg.showModal()
 frame.src=pageUrl+(b.dataset.practice?'#practice':'')
 document.documentElement.classList.add('locked')
}
$('close').onclick=()=>dlg.close()
dlg.onclose=()=>{
 frame.removeAttribute('src')
 URL.revokeObjectURL(pageUrl)
 document.documentElement.classList.remove('locked')
}
$('copy').onclick=async()=>{
 const line=$('message')
 try{
  await navigator.clipboard.writeText(line.innerText)
  $('hint').textContent='已复制。在收到这份资料的对话中补好空白并回复。'
 }catch{
  line.focus()
  const range=document.createRange()
  range.selectNodeContents(line)
  const sel=getSelection()
  sel.removeAllRanges();sel.addRange(range)
  $('hint').textContent='文字已选中。请长按或用复制快捷键。'
 }
}
`

export async function makePacket(c,load){
 const files=assets(c),story=stories[c.id]
 const [logo,photo,screen,flow,program,report,work,shot,alertImage,fixedImage,clip]=await Promise.all(files.map(load))
 if(![logo,photo,screen,flow,program,report,work,shot,alertImage,fixedImage,clip].every(x=>x&&/^[a-zA-Z0-9+/]+=*$/.test(x)))throw Error('资源读取失败')
 const {unit,before,after,count,offer:o}=measure(c),d=profiles[c.id]
 const ref=s=>/asealogistics\.com|dgjzjc\.com\.cn/.test(s.url)?esc(s.title)+'（访问受限）':hyperlink(s.url,s.title)
 const w=piece(c),h=handoffs[c.id],mat=sources[c.id],base=workPlan(c)
 const blankCSV=k=>{
  const a=acceptanceFor(k,c.id)
  return 'data:text/csv;charset=utf-8,%EF%BB%BF'+encodeURIComponent(reportFor(a,{version:'',target:'',rows:a.rows.map(()=>({status:0,memo:''}))}))
 }
 const {m,id}=c,p=photos[id],a=outcome(c),s=edition(c),pilot=pilots[id]
 const run=sampleBatch(c),doc=manifest(c,run),label=c.groupName+'　/　'+id.toUpperCase()
 const line=(k,v)=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`
 const card=(d)=>`<div><strong>${d[1]}</strong><span>${d[0]}</span></div>`
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'none'; frame-src blob:; img-src data:; media-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="referrer" content="no-referrer"><meta name="theme-color" content="#0b1019">
<title>${esc(w.title)}与${m.title} · ${c.brand}业务研究 · 国文信息科技</title>
<style>${styles}</style></head><body>
<header class="wrap"><img class="logo" src="data:image/svg+xml;base64,${logo}" alt="国文信息科技 · GUOWEN TECH"><span>${label}</span></header>
<main>
<section class="wrap top work-first">
 <div><small>${esc(h.trade)}　/　模拟来件</small>
 <h1>${caseHeading(story.title)}</h1><p>${esc(h.order)}</p>
 <div class="cta"><button type="button" id="watch-now" class="accent">看 66 秒案例</button><button data-preview="work" type="button">操作${esc(w.title)}</button>
 <a href="data:text/html;base64,${work}" id="work" download="${esc(w.title)}.html">保存作品</a></div>
 <div class="note">${esc(c.name)}　/　公开资料研究<br>国文独立设计，访谈和样本由国文模拟。独立演示不代表该企业委托或验收。</div></div>
 <figure><img src="data:image/webp;base64,${shot}" alt="${esc(w.title)}运行截图"><figcaption>${esc(w.craft)}　/　${esc(w.output)}</figcaption></figure>
</section>
<section class="wrap story-file">
 <details id="scene-film"><summary>播放或保存短片　/　66 秒 · 无声字幕</summary><div class="reelbox">
 <video controls playsinline muted preload="none" id="case-video" aria-label="${esc(w.title)}业务演示"></video>
 <div><h2>${esc(story.request)}</h2><p>${esc(story.found)}</p><a id="video-save" href="data:video/mp4;base64,${clip}" download="国文-${c.id}-${esc(w.title)}.mp4">下载 MP4</a></div></div></details>
 <div class="s-facts">${story.fig.map(([v,k])=>`<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div>
 <div class="s-columns"><div><small>起初的需求　/　情境推演</small><h2>${esc(story.request)}</h2><p>${esc(story.found)}</p></div>
 <div><small>我们改了哪一步</small><h2>${esc(w.title)}</h2><p>${esc(story.design)}</p></div></div>
 <div class="s-columns">
 ${[alertImage,fixedImage].map((img,i)=>`<figure><img src="data:image/webp;base64,${img}" alt="${esc(w.results[i+1][0])}"><figcaption>${esc(w.results[i+1][0])}　/　${esc(w.results[i+1][1])}</figcaption></figure>`).join('')}</div>
 <div class="s-route"><p>原做法　${esc(story.before.join(' → '))}</p><p>用原型　${esc(story.after.join(' → '))}</p></div>
 <details><summary>下一次怎样复测</summary><p>${esc(story.next)}</p><p>建议记录　${esc(story.kpi)}</p><p>目前没有该企业实测数据。建议用同一批样本分别跑原流程和试用版本。计入复核和返工的人工时间，扣除等待。每交给另一位同事处理一次，记一次接手。</p>
 <p><a data-blank-run href="data:text/csv;charset=utf-8,%EF%BB%BF${encodeURIComponent(batchLog(c))}" download="国文-${c.id}-同批试用对照.csv">保存空白对照表 CSV</a></p></details>
</section>
<section class="light"><div class="wrap process">
 <div><small>第一件作品　/　${esc(w.kind)}</small><h2>${esc(w.title)}</h2><p>${esc(h.move)}</p><p>${esc(h.pass)}</p><div class="cta"><a href="${blankCSV('work')}" download="${esc(w.title)}-验收表.csv">取作品验收表</a><a href="${blankCSV('flow')}" download="${esc(m.title)}-验收表.csv">取流程验收表</a></div></div>
 <dl>${w.results.map(([t,r])=>line(t,r)).join('')}${line('工作量假设',base.days.join('–')+' 人日。'+base.bundle.limit+'业务系统对接另计。')}<div><dt>公开线索</dt><dd>${esc(mat.fact)}<br>${mat.evidence==='正文'?hyperlink(mat.url,mat.title):esc(mat.title)+'（检索收录，原页访问受限）'}</dd></div></dl>
</div></section>
<section class="wrap top">
 <div><small>配套程序　/　另一组样本</small>
  <h1>${headline(c).map(t=>`<span>${esc(t)}</span>`).join('')}</h1><p>${esc(s.story)}</p>
  <div class="cta"><button class="accent" data-preview="program">打开${m.title}</button>
   <a href="data:text/html;base64,${program}" id="program" download="${m.title}.html">下载程序</a></div>
  <div class="note">研究对象　${esc(c.name)}<br>根据公开业务资料独立设计。样本虚构，未接入该企业系统。</div>
 </div>
 <figure><img class="photo" style="${framingStyle(c)}" alt="${esc(p.caption)}" src="data:image/webp;base64,${photo}"><figcaption>行业实拍　/　${esc(p.caption)}　·　<a href="#sources">摄影来源</a></figcaption></figure>
</section>
<section class="light"><div class="wrap process background">
 <div><small>企业公开资料</small><h2>${esc(c.name)}</h2><p>${esc(d.profile)}</p><p>${hyperlink(d.gallery.url,d.gallery.title)}</p></div>
 <dl>${line('公开规模',d.scale)+line('岗位线索',d.staff)}<div><dt>相关出处</dt><dd>${d.sources.map(ref).join('<br>')}</dd></div></dl>
</div></section>
<section class="wrap process interview"><div><small>模拟走访</small><h2>从一个问题找到流程里的分歧</h2><p>${esc(d.entry)}</p><p class="note">以下情境由国文推演。角色代表业务岗位，问答不对应企业员工的真实发言。</p></div>
 <div>${d.talks.map((t,i)=>`<details ${i?'':'open'}><summary>${esc(t.role)}</summary><h3>${esc(t.ask)}</h3><p>${esc(t.answer)}</p><p class="decision">对应设计　${esc(t.decision)}</p></details>`).join('')}</div>
</section>
<section class="light"><div class="wrap proof">
 <div><small>样本运行结果</small><h2>${esc(a.result)}</h2><p>${esc(a.body)}</p>
  <div class="stats">${[['输入记录',run.all.length+' 条'],['待处理',run.blocked+' 条'],['明细行',doc.rows.length+' 行']].map(card).join('')}</div>
  <div class="cta"><button class="accent" data-preview="report">查看${/^\w/.test(doc.name)?' ':''}${doc.name}</button>
  <a href="data:text/html;base64,${report}" id="report" download="${doc.name}.html">下载明细</a></div></div>
 <figure><img src="data:image/webp;base64,${screen}" alt="${m.title}运行截图"><figcaption>国文信息科技　/　${m.title}　/　虚构示例</figcaption></figure>
 </div>
 <div class="wrap verify"><b>换个条件试试</b><p>${esc(a.tryIt)}</p><p>可在程序里修改样本，或下载 Excel 样表填入脱敏数据再导入。复核时能对照原值与现值，导出改动清单。请在关闭前保存进度。</p><div class="cta"><button class="accent" data-preview="program" data-practice="1">看一笔补正前后</button></div></div>
</section>
<section class="wrap workflow">
 <div><small>岗位与交接</small><h2>${esc(m.question)}</h2><ol>${m.path.map(t=>'<li>'+esc(t)+'</li>').join('')}</ol></div>
 <figure><img src="data:image/svg+xml;base64,${flow}" alt="${m.title}从输入到交接的工作流"><figcaption>操作流程　/　<a href="data:image/svg+xml;base64,${flow}" download="${m.title}-流程图.svg">保存流程图</a></figcaption></figure>
</section>
<section class="light"><div class="wrap process"><div><small>建议的单流程试点</small><h2>怎样验证能否接手？</h2>
 <p>${esc(c.question)}</p><p>以同一批留样请第二位同事复测，对照人工结果，连复核、退回和返工一起计时。</p></div>
 <dl>${[['参与岗位',c.owner],['试点材料',c.sample],['拟交付',c.output],['人工把关',c.review],['复测动作',m.test],['记录口径',pilot.measure],['异常回退',pilot.revert]].map(v=>line(...v)).join('')}</dl>
</div></section>
<section class="wrap process plan">
 <div><small>适合您的企业吗？</small><h2>${o.name}</h2><p>参考预算 ${rangeText(o.range)}　/　${duration(o.weeks)}</p>
 <p>${esc(o.scope)}${esc(o.limit)}具体费用需按样本和接口条件另行确认。</p><h3>试点与推广</h3><p>${esc(d.pilot)}</p><h3>应当暂停的情形</h3><p>${esc(d.risk)}</p></div>
 <div><small>工时估算</small><h2>${unit}</h2>
 <form id="times">${[['每月处理量（次）',count],['当前单次工时（分钟）',before],['预期单次工时（分钟）',after]].map(([t,n],i)=>`<label>${t}<input required type="number" inputmode="${i?'decimal':'numeric'}" value="${n}" min="${i?0:1}" max="${i?100000:10000000}" step="${i?0.1:1}"></label>`).join('')}<output aria-live="polite" id="balance"></output><button type="reset">恢复示例</button></form>
 <p class="note">示例使用假设值，不代表客户实测。将每次含复核和返工的工时差乘以月处理量，除以 60，估算每月工时变化。工时变化无法直接换算为现金回报。</p></div>
</section>
<section class="wrap ending">
 <div><small>首次沟通</small><h2>用 20 分钟看一条流程</h2><p>请在收到这份资料的原对话中回复。第一次沟通，说明岗位、遇到的问题和希望拿到的结果即可。</p>
 <p id="message" tabindex="0">想与国文信息科技讨论「${esc(m.title)}」。我们由＿＿处理＿＿，每月约＿＿笔。希望先测试「${esc(c.output)}」，保留＿＿环节由人复核。方便在＿＿沟通吗？</p>
 <div class="cta"><button class="accent" id="copy">复制咨询提纲</button><a href="tel:+86${phone}">189 2558 9564</a></div><p id="hint" role="status"></p></div>
 <div id="sources"><h3>公开资料与归属</h3>
  <p>${esc(c.fact)}</p><p>${hyperlink(c.source,c.sourceLabel)}${c.gallery?'　'+hyperlink(c.gallery.href,c.gallery.text):''}</p>
  ${c.access?'<p>'+esc(c.access)+'</p>':''}
  <p>行业图片仅作相关工序或产品说明。<br>${hyperlink(p.source,p.title)} · ${esc(p.author)} · ${hyperlink(p.license_url,p.license)}<br>${esc(p.modification)}。</p>
  <p>程序、工作流及示例结果由国文信息科技制作。企业名称用于注明研究对象，不表示合作、上线或客户验收。</p></div>
</section></main>
<footer class="wrap">东莞市国文信息科技有限公司　 /　企业 AI 应用与软件定制</footer>
<dialog id="viewer" aria-label="查看应用或样本"><div><strong id="focus"></strong><button id="close">返回案例　×</button></div><iframe id="application" title="应用或样本明细" sandbox="allow-scripts allow-downloads allow-modals"></iframe></dialog>
<script>${mount}</script></body></html>`
}

async function localAsset(file){
 let blob
 if(location.protocol==='file:')blob=await window.gwOfflineMedia('./'+file)
 else{
  const res=await fetch('./'+file,{credentials:'same-origin'})
  if(!res.ok)throw Error('未取得案例材料')
  blob=await res.blob()
 }
 if(!blob?.size||blob.size>8*1024*1024)throw Error('文件格式异常')
 if((file.startsWith('products/')||file.startsWith('showroom/'))&&!(await blob.text()).includes('Content-Security-Policy'))throw Error('文件不完整')
 return await new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result.split(',')[1])
  reader.onerror=reject
  reader.readAsDataURL(blob)
 })
}
export async function savePacket(c){
 const html=await makePacket(c,localAsset)
 const a=document.createElement('a')
 a.download=packetName(c)
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
 document.body.appendChild(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),12000)
}

const styles=`
.story-file{padding:0 0 45px}.story-file summary{padding:15px 0;color:#9ee8ff;cursor:pointer;line-height:1.6;font-size:1.06rem}.story-file details{border-top:1px solid #38516a}
.story-file h2{margin:10px 0;font-size:clamp(23px,2vw,34px);text-wrap:balance}
.reelbox,.s-columns{display:grid;grid-template-columns:1fr 1fr;gap:22px 5%;margin-bottom:24px}
.reelbox{align-items:center}.reelbox video{width:100%;max-height:72vh;background:#060b14;aspect-ratio:4/5}
.s-columns figure img{width:100%;aspect-ratio:5/3;object-fit:contain}
.s-facts{border-block:1px solid #33536a;padding:24px 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:10px 0 32px;gap:9px}
.s-facts b,.s-facts span{display:block}.s-facts b{color:#97e4ff;font-size:clamp(17px,3vw,40px);line-height:1.3}.s-facts span{font-size:clamp(13px,1.22vw,18px);margin-top:7px;line-height:1.5}
.s-route{padding:9px 0 20px}.s-route p+p{color:#9ee4ff}
.work-first h1 span.nowrap{display:inline;white-space:nowrap}
@media(max-width:750px){.reelbox,.s-columns{grid-template-columns:1fr}}
@media print{#scene-film,#watch-now{display:none}.s-facts b,.s-route p+p{color:#1056ac}.s-columns,.s-facts,.s-route{break-inside:avoid}}

*{box-sizing:border-box}body,h1,h2,h3,p,dl,dd,ol,figure{margin:0}body{font:400 17px/1.75 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;--fg:#fff;--muted:#bfcee2;--border:#253850;--sky:#7bdfff;--bg:#0b1019;background:var(--bg);color:var(--fg);overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}.light{--fg:#0b192c;--muted:#374d6a;--border:#c4d4ea;--sky:#1451c2;color:var(--fg);background:#f2f7fd}.wrap{max-width:1160px;width:88%;margin:auto}img{width:100%;height:auto;display:block}header,footer{font-size:15px;color:#b5c5dc}header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);padding:22px 0}.logo{width:174px}footer{padding:32px 0;border-top:1px solid var(--border)}
a,button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation;text-underline-offset:5px}button{padding:0;background:none;border:none}button:hover,a:hover{color:var(--sky)}:focus-visible{outline:3px solid #6498ff;outline-offset:3px}
.top,.proof,.process,.ending,.workflow{display:grid;grid-template-columns:minmax(0,.96fr) minmax(0,1fr);gap:7%;align-items:center;padding-block:clamp(64px,7vw,116px)}.photo{aspect-ratio:1.18;object-fit:cover;background:#142239}.top figure img,.proof img,.workflow img{border-radius:5px}.proof img,.workflow img{box-shadow:0 12px 40px #0b234922}.process,.ending{align-items:start}.proof{padding-bottom:62px}h1,h2{font-size:clamp(37px,3.6vw,58px);font-weight:650;line-height:1.24;letter-spacing:-.03em;text-wrap:balance;margin:19px 0 24px}h2{font-size:clamp(32px,3vw,44px)}h3{font-size:22px;margin-bottom:17px}p{color:var(--muted)}p+p{margin-top:17px}
small{font-size:15px;color:var(--sky);display:flex;gap:12px;align-items:center;font-weight:550}small:before{content:'';width:22px;height:2px;background:currentColor}
.cta{display:flex;align-items:center;gap:13px 26px;flex-wrap:wrap;margin-top:30px}.cta a{font-size:16px;display:inline-flex;align-items:center;min-height:44px}.accent{display:inline-flex;min-height:50px;align-items:center;padding:10px 21px;background:#2359dd;color:white;border-radius:5px;font-size:16px;font-weight:550;text-align:left}.accent:hover{background:#1149bf;color:white}
.note{border-top:1px solid var(--border);margin-top:35px;padding-top:20px;color:var(--muted);font-size:15px}figcaption{font-size:14px;color:var(--muted);margin-top:12px}figcaption a{color:var(--sky)}.stats{display:flex;gap:44px;margin-top:29px}.stats strong,.stats span{display:block}.stats strong{font-size:26px;line-height:1.4;font-weight:600}.stats span{font-size:15px;color:var(--muted)}.verify{padding:27px 0 64px;border-top:1px solid var(--border)}.verify b{color:#1856bd}.verify p{margin-top:6px}.verify p+p{font-size:15px}
ol{padding:0;list-style:none;counter-reset:way}li{counter-increment:way;border-top:1px solid var(--border);padding:13px 0 13px 52px;position:relative}li:before{content:'0' counter(way);position:absolute;left:0;color:var(--sky);font-size:15px}dl>div{display:grid;grid-template-columns:5em 1fr;gap:16px;border-top:1px solid var(--border);padding:14px 0}dt{color:#144dad;font-weight:550}dd{color:#223757}#message{user-select:all;padding:20px 24px;background:#12233b;border-radius:5px;color:white}#hint{margin-top:15px;color:var(--sky);font-size:15px}#sources p{font-size:15px;line-height:1.82}#sources a{color:#90e7ff}
.interview summary{cursor:pointer;color:var(--sky);font-weight:600;padding:16px 0}.interview details{border-top:1px solid var(--border)}.decision{padding:12px 18px;background:#112640;color:#95e1ff;margin-bottom:24px}.plan,.ending{border-top:1px solid var(--border)}.plan h3{margin:26px 0 8px;font-size:18px}#times label{display:flex;gap:8px;align-items:center;justify-content:space-between;color:var(--muted);padding:10px 0}#times input{max-width:38%;font:inherit;color:inherit;background:#112039;border:1px solid #6383ac;border-radius:5px;text-align:right;padding:7px 10px}#times output{display:block;font-size:clamp(22px,2.2vw,30px);margin-top:16px;font-weight:600;color:var(--sky)}#times button{min-height:44px;text-decoration:underline}.interview .note{margin-top:19px}.locked{overflow:hidden}dialog{padding:0;border:none;max-height:none;max-width:none;width:100%;height:100%;height:100dvh;background:#fff}dialog[open]{display:flex;flex-direction:column}dialog>div{background:#14273f;color:#fff;display:flex;justify-content:space-between;align-items:center;font-size:15px;padding:4px 4%;gap:12px}dialog strong{font-weight:550}dialog button{flex:none;color:#a0e2ff;min-height:44px}iframe{flex:1;min-height:0;width:100%;display:block;border:none}
@media screen and (max-width:830px){
 .wrap{max-width:640px;width:89%}.top,.proof,.process,.ending,.workflow{grid-template-columns:minmax(0,1fr);gap:33px;padding:49px 0}.photo{aspect-ratio:1.8}.logo{width:150px}.proof{padding-bottom:29px}.verify{padding-bottom:41px}.stats{gap:10vw}#sources{padding-top:30px;border-top:1px solid var(--border)}
}
@media screen and (max-width:600px){
 body{font-size:16px}.wrap{width:90%}header,footer{font-size:13px}header{padding:16px 0}.logo{width:126px}small{font-size:14px}h1,h2{margin:14px 0 17px}h1{font-size:clamp(29px,7.7vw,39px)}h2{font-size:clamp(25px,6.8vw,32px)}.top,.proof,.process,.ending,.workflow{padding-block:38px;gap:27px}.photo{aspect-ratio:1.5}.note{margin-top:23px;padding-top:16px;font-size:14px}.cta{margin-top:20px;gap:8px 17px}.accent{padding:11px 14px}.accent,.cta a{font-size:15px}.stats{gap:12vw}.stats strong{font-size:23px}.stats span{font-size:14px}figcaption{font-size:13px}li{padding-left:39px}dl>div{grid-template-columns:4em auto}#message{padding:16px}.proof{padding-bottom:25px}
}
@media screen and (max-width:360px){header{font-size:12px}.logo{width:111px}.stats{gap:9vw}.cta{gap:7px 14px}.cta a,.accent{font-size:14px}.accent{padding-inline:11px}.stats strong{font-size:20px}}
h1 span{display:block;text-wrap:balance} .top>div{container-type:inline-size}@media screen{.top h1{font-size:clamp(1.7rem,9.65cqi,3.3rem);letter-spacing:-.035em}} @page{size:A4;margin:12mm 13mm}
@media print{.plan{break-before:page}#times input,.decision{color:#123;background:white}#times button{display:none}.interview details{break-inside:avoid}
 *{print-color-adjust:exact;-webkit-print-color-adjust:exact}body{font-size:11pt;line-height:1.55;background:#fff;--fg:#111d30;--border:#c3cde0;--sky:#144dad;--muted:#33465e}.wrap{width:100%}header{background:#0b1019;padding:14px;color:#d7eaff}.logo{width:142px}h1,h2{margin:12px 0;font-size:20pt}h2{font-size:16pt}.cta,dialog,#hint{display:none!important}.top,.proof,.workflow,.process,.ending{grid-template-columns:1fr 1fr;gap:24px;padding:24px 0}.proof,.process,.verify{padding:18px}.light{break-inside:avoid}.note{margin-top:15px;padding-top:13px;font-size:9pt}figcaption{font-size:9pt}.stats{gap:22px;margin-top:11px}.stats strong{font-size:15pt}.workflow{break-before:page}.workflow li{padding-block:5px}.process{grid-template-columns:1fr 1.5fr}dl>div{padding:6px 0}#sources p,footer{font-size:9pt;color:#33465e}#sources a{color:#144dad}.ending{break-inside:avoid;padding-bottom:15px}p+p{margin-top:9px}footer{padding:12px 0}#message{color:#102441;background:#eff4fc;font-size:10pt;padding:12px}.ending h2{margin-top:9px}h3{font-size:14pt;margin-bottom:10px}
}
`
