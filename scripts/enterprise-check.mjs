import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {projects} from '../public/src/models.js'
import {profiles} from '../public/data/discovery.js'
import {offers,caseNeeds,needs,systems,planFor} from '../public/data/offers.js'
import {scales} from '../public/data/rules.js'
import {industries} from '../public/data/cases.js'
import {recommend,predict} from '../public/src/recommend.js'
import {libraryGlobal,deep,evidenceGlobal,researchTable} from '../public/data/global.js'
import {readSelection,selectionTag} from '../public/data/selection.js'
import {measure,impactCard} from '../public/src/metrics.js'
import {sampleBatch,productFile} from '../public/src/products/index.js'
import {outcome} from '../public/data/outcomes.js'
import {esc} from '../public/src/common.js'
import {home,featured} from '../public/src/home.js'
import {solutions} from '../public/src/offer-ui.js'
import {library,detail} from '../public/src/library.js'
import {studies} from '../public/data/studies.js'
import {studiesOrder} from '../public/data/adaptations.js'
import {transferStory} from '../public/src/adaptation.js'
const file=f=>readFile(new URL('../public/'+f,import.meta.url))
const app=home(),intro=(await file('company.html')).toString()
assert.equal(offers.length,5)
assert.equal(new Set(featured).size,6)
assert.equal((app.match(/class="impact"/g)||[]).length,6)
assert.equal((app.match(/class="offer-chapter"/g)||[]).length,5)
for(const item of ['一张单','只写一次','从您的一张旧单做起','免费测算企业 AI 改造方案','浏览 40+ 行业落地案例','72 小时'])assert(app.includes(item),item)
for(const o of offers){
 const content=solutions(new URLSearchParams({solution:o.id})).html
 for(const field of [o.name,o.scope,o.accept,o.limit,...o.items])assert(content.includes(field),field)
 assert(app.includes(o.name)&&intro.includes(o.name))
}
assert.equal(studiesOrder.length,9)
for(const id of studiesOrder){
 const txt=transferStory(studies.find(s=>s.id===id))
 assert(txt.includes('适合您的企业吗')&&txt.includes('预约同款方案演示与报价'))
}
assert.equal(Object.keys(profiles).length,40)
assert.equal(caseNeeds.length,40)
assert.equal(new Set(libraryGlobal.map(r=>r.name)).size,40)
assert.equal(deep.length,8);assert.equal(evidenceGlobal.length,8)
const table=researchTable()
assert.equal(table.length,41)
for(const row of table)assert.equal(row.length,table[0].length)
for(const x of [...libraryGlobal.map(r=>r.link),...evidenceGlobal.map(e=>e.url)])assert.equal(new URL(x).protocol,'https:')
for(const [i,item] of deep.entries()){
 assert(projects.some(c=>c.id===item[4]))
 assert(evidenceGlobal[i].number&&evidenceGlobal[i].limit)
}
const roundTrip=x=>readSelection(selectionTag(x).match(/content="([^"]+)"/)?.[1])
for(const s of ['','GW1|trade|small|none,excel|quote|','GW1|trade|small|excel|quote,quote|gw-22','GW1|trade|small|excel|quote|gw-41','GW1|trade|small|excel|quote,entry,support,islands|','GW1|none|small|excel|quote|'])assert.equal(readSelection(s),undefined)
assert(intro.includes('id="get-plan"')&&intro.includes('guowen-plan'))
for(const key of ['engineer_roles','vendor_brief','内部底价','加价率'])assert(!intro.includes(key))
let turns=0,count=0
for(const c of projects){
 const x={caseId:c.id,scale:'small',industry:c.sector,systems:['excel'],issues:[caseNeeds[c.n-1]]},m=measure(c),r=recommend(x),d=profiles[c.id]
 assert.equal(r.pilot.c.id,c.id)
 assert(intro.includes('data-adopt="'+c.id+'"'))
 assert.deepEqual(roundTrip({...x,org:'不传回',note:'不传回'}),x)
 assert.equal(r.example.id,c.id)
 assert.equal(r.product.id,m.offer.id)
 assert.deepEqual(r.amount,m.offer.range)
 assert.equal(r.pilot.diagram.length,6)
 for(const value of [c.output,c.review,c.trial])assert(r.pilot.diagram.includes(value))
 assert(d.talks.length>=3&&d.scale&&d.staff&&d.profile&&d.pilot&&d.risk)
 assert.equal(new Set(d.talks.map(x=>x.role)).size,d.talks.length)
 for(const ref of [d.gallery,...d.sources])assert(['https:','http:'].includes(new URL(ref.url).protocol))
 const text=detail(c),card=impactCard(c,c.n)
 for(const k of [d.entry,d.profile,d.pilot,d.risk,...d.talks.flatMap(r=>[r.role,r.ask,r.answer,r.decision])])assert(text.includes(esc(k)),c.id+' '+k)
 assert(card.includes(esc(outcome(c).result))&&card.includes('工时假设'))
 assert.equal(sampleBatch(c).all.length,5)
 assert(intro.includes('data-dl="'+c.id+'"'))
 assert(intro.includes((await file(productFile(c))).toString('base64')))
 assert(library(new URLSearchParams({q:c.id})).includes('data-case="'+c.id+'"'))
 turns+=d.talks.length
}
for(const scale of Object.keys(scales))for(const industry of Object.keys(industries))for(const s of Object.keys(systems))for(const n of needs){
 const x={industry,scale,systems:[s],issues:[n.id]},r=recommend(x)
 assert.equal(r.product.id,n.offer)
 assert.deepEqual(roundTrip(x),{...x,caseId:''})
 assert.deepEqual(r.amount,planFor(x).amount)
 assert(r.next.id!==n.id&&r.pilot.diagram.every(Boolean)&&r.pilot.diagram.length===6)
 assert(r.weeks[0]<=r.weeks[1]&&r.amount[0]<=r.amount[1])
 count++
}
assert.equal(predict('外贸询价跟进慢')[0],'quote')
assert.equal(predict('纸质单据录入')[0],'entry')
assert.deepEqual(predict(''),[])
console.log(`40 enterprise studies, ${turns} simulated dialogues, 40 runnable portable apps, 9 adaptations, 5 modules, ${count} estimates, 40 global references and 8 case reviews passed`)
