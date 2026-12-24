import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {projects} from '../public/src/models.js'
import {offers,planFor,caseNeeds} from '../public/data/offers.js'
import {people} from '../public/src/capabilities.js'
import {stories} from '../public/data/field-stories.js'
import {handoffs} from '../public/data/handoffs.js'
import {piece} from '../public/src/studio/selection.js'
import {sources} from '../public/src/studio/sources.js'
import {workPlan,briefText} from '../public/src/studio/estimate.js'
import {opener,comparePilot} from '../public/src/field-story.js'
import {acceptanceFor,verdict,reportFor} from '../public/src/acceptance.js'
import {readSelection,selectionTag} from '../public/data/selection.js'
import {labOutput} from '../public/src/capability-labs.js'
import {checks} from '../public/data/decision.js'
import {batchLog,batchStats} from '../public/src/test-batch.js'
import {decisionPath} from '../public/src/price-guide.js'
import {recommend} from '../public/src/recommend.js'
import {detail} from '../public/src/library.js'
import {deliveryForWork} from '../public/src/studio/delivery.js'
const file=f=>readFile(new URL('../public/'+f,import.meta.url))
const intro=(await file('company.html')).toString()
const different=items=>assert.equal(new Set(items).size,items.length)
const signature=b=>createHash('sha256').update(b).digest('hex')
const all=[],clips=[],rates=[]
assert.deepEqual(Object.keys(stories),projects.map(c=>c.id))
assert.equal(people.length,8)
different(people.map(r=>r[0]))
for(const [role,title,q,action,out,url,t,n] of people){
 assert(role&&title&&q&&action&&out&&url.startsWith('#')&&t&&projects[n-1])
 assert(intro.includes(role))
}
for(const name of ['title','request','found','design','next','kpi','before','after','fig']){
 different(Object.values(stories).map(s=>JSON.stringify(s[name])))
}
for(const c of projects){
 const id=c.id,w=piece(c),s=stories[id],m=workPlan(c),context=handoffs[id]
 const page=detail(c),markup=opener(c,'#cases')+page,words=page.replace(/<[^>]+>/g,'')
 for(const v of [s.request,s.found,s.design,s.next,context.order])assert(words.includes(v),id+' '+v)
 assert(!markup.includes('undefined')&&!markup.includes('NaN'))
 assert(s.before.length===4&&s.after.length===4&&s.fig.length===3&&s.kpi.split('／').length===2)
 assert(sources[id].fact&&sources[id].title&&sources[id].url.startsWith('http'))
 assert(intro.includes(s.design)&&intro.includes(s.kpi)&&intro.includes((await file('showroom/'+id+'.html')).toString('base64')))
 const movie=await file('assets/reel/'+id+'.mp4')
 assert.equal(movie.subarray(4,8).toString(),'ftyp');clips.push(signature(movie))
 for(const i of [1,2])assert.equal((await file('assets/scenes/'+id+'-'+i+'.webp')).subarray(8,12).toString(),'WEBP')
 for(const invalid of [0,-1,100000,NaN,1.1,'1000'])assert.equal(workPlan(c,invalid),null)
 for(let i=0;i<8;i++){
  const flags=i.toString(2).padStart(3,'0'),m2=workPlan(c,1300,flags)
  const days=m.days.map((d,j)=>m.selectable.reduce((a,r,k)=>a+(flags[k]==='1'?r[j+1]:0),d))
  assert.deepEqual(m2.amount,days.map(d=>d*1300))
  assert.deepEqual(m2.weeks,days.map(d=>Math.ceil(d/5)))
  assert(briefText(c,m2).includes(w.output))
  rates.push(m2.tag)
 }
 for(const k of ['work','flow'])all.push(acceptanceFor(k,id))
 for(const compact of [false,true]){
  const input={industry:c.sector,systems:['feishu','excel'],issues:[caseNeeds[c.n-1]],caseId:id,scale:'medium',...(compact?{compact:true}:{})}
  const tag=selectionTag({...input,contact:'privacy',notes:'private'})
  assert(!tag.includes('private')&&!tag.includes('contact'))
  const q=readSelection(tag.match(/content="([^"]+)"/)[1])
  assert.deepEqual(q,input)
  assert.equal(planFor(q).narrow,compact)
 }
}
assert.deepEqual(Object.keys(checks),projects.map(c=>c.id))
for(let idx=0;idx<3;idx++)different(Object.values(checks).map(rec=>rec[idx]))
for(const c of projects){
 const params=new URLSearchParams({kind:'work',case:c.id})
 const content=deliveryForWork(c,params)
 for(const v of [piece(c).title,stories[c.id].request,stories[c.id].next,'./assets/scenes/'+c.id+'-1.webp','work='+c.id+'&part=contact'])assert(content.includes(v),c.id+' '+v)
 const data={industry:c.sector,caseId:c.id,issues:[caseNeeds[c.n-1]],scale:'medium',systems:['erp','excel']}
 const route=decisionPath(recommend(data)),flow=acceptanceFor('flow',c.id)
 for(const value of checks[c.id])assert(route.includes(value)&&JSON.stringify(flow.rows).includes(value))
 assert(!route.includes('undefined')&&!content.includes('undefined'))
}
different(clips);different(rates)
assert.equal(clips.length,40);assert.equal(rates.length,320)
for(const offer of offers)all.push(acceptanceFor('solution',offer.id))
assert.equal(all.length,85)
different(all.map(s=>s.title))
for(const a of all){
 assert.equal(a.rows.length,5)
 assert(a.title&&a.owner&&a.out&&a.link.startsWith('#')&&a.scope)
 assert(a.rows.every(r=>r.length===3&&r.every(v=>typeof v==='string'&&v.length)))
 const r={version:'B8',target:'=2+3',rows:a.rows.map((_,i)=>({status:0,memo:i?'@test':' +a,"b"'}))}
 assert(verdict(r).decision.includes('5 项待验证'))
 r.rows[1].status=2;assert(verdict(r).decision.includes('暂不签收'))
 r.rows[3].status=3;assert(verdict(r).decision.includes('暂停'))
 const csv=reportFor(a,r)
 assert(csv.includes("'=2+3")&&csv.includes("'@test")&&csv.includes("' +a,\"\"b\"\""))
 assert.equal(csv.split('\r\n').length,6)
 assert(reportFor(a,r,false).includes('暂停'))
 for(const row of r.rows)row.status=1
 assert(verdict(r).decision.includes('交双方核准'))
}
for(const encoded of ['GW3|trade|large|excel|entry|','GW2|trade|small|none,erp|quote|','GW2|trade|medium|excel|entry,entry|','GW2|trade|medium|erp|quote|gw-41','GW2|trade|large|excel|entry|<private>'])assert.equal(readSelection(encoded),undefined)
for(const args of [[0,1,1],[-1,0,1],[10,11,2],['1e3',2,1],[2,1.1,0],[1,1,'']])assert(!comparePilot(...args).ok)
assert(comparePilot('','','').blank)
for(const bad of [['3','','','',''],['0','-2','1','1',''],['','','','','16'],['1','1','.2','0','1'],['1e4','12','','','15'],['10','5','-2','0','10'],['10','5','4','0','3.4'],['1','2.003','','',''],['','','0','','']])assert(!batchStats(bad).ok)
for(const x of projects){
 const items=['10','4','1'],counts=comparePilot(...items),h=['15.5','5.5','24','13','180']
 const b=batchStats(h),csv=batchLog(x,items,counts,h,'=1+2')
 assert(b.ok&&b.minutes==='减少 10 分钟'&&b.hands==='减少 11 次'&&b.hours==='减少 30 小时')
 assert(csv.includes(stories[x.id].kpi)&&csv.includes('减少 30 小时')&&csv.includes("'=1+2"))
 assert.equal(batchStats(['3','5','0','0','120']).hours,'增加 4 小时')
 assert.equal(batchStats(['12','12','','','10']).hours,'相同')
 assert(!batchLog(x).includes('undefined'))
}
assert(comparePilot(10,4,1).change.includes('减少 30'))
assert(comparePilot(20,0,20).change.includes('增加 100'))
assert(comparePilot(1e6,999999,1e6).old==='超过 99.99%')
assert(!labOutput('agents',{sku:'M-20',qty:'80',price:'已过期',area:'广州'})[1].includes('2000'))
assert(!JSON.stringify(labOutput('rag',{ask:'内部补发流程',which:'现行和旧版',role:'经销商'})).includes('补发草稿'))
assert.equal(labOutput('data',{qty:'100',first:'60',second:'40',join:'A02'})[0],'还差 40 件')
for(const interrupt of ['无异常','B 写入前中断','B 已回执后中断']){
 const response=labOutput('rpa',{code:'A、B、B、C',interrupt,retry:'带原编号重试'})
 assert.equal(response[2].at(-1)[1],'R-A、R-B、R-C')
}
console.log('40 narratives, 40 films, 320 estimates, 8 roles, 80 profile handoffs and 85 inspection forms and 40 workflow decisions verified')

const highlights=await file('assets/brand/field-demo.mp4')
assert.equal(highlights.toString('ascii',4,8),'ftyp')
assert(highlights.length>100000&&highlights.length<9*1024*1024)
const poster=await file('assets/brand/field-demo.jpg')
assert.equal(poster.readUInt16BE(),0xffd8)
const source=(await file('src/films.js')).toString()
for(const entry of ['gw-01', 'gw-26', 'gw-08', 'gw-34'].entries()){
 const [i,id]=entry
 assert(source.includes("['"+id+"',"+i*15+","))
}
for(const mod of ['home','library'])assert((await file('src/'+mod+'.js')).toString().includes('data-brief-film'))
console.log('65-second case selection, 4 interactive chapters, home and library entries checked')
