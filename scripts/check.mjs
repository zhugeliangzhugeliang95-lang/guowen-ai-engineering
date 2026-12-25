
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {access,readFile,readdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import './verify-rules.mjs'
import './business-check.mjs'
import './product-check.mjs'
import {headline} from '../public/data/editorial.js'
import {photos} from '../public/data/photography.js'
import {company} from '../public/src/company.js'
import {outcome} from '../public/data/outcomes.js'
import {projects,matches} from '../public/src/models.js'
import {library,detail} from '../public/src/library.js'
import {home,navFooter} from '../public/src/home.js'
import {research} from '../public/src/research.js'
import {consult,brief,briefText} from '../public/src/diagnosis.js'
import {industries} from '../public/data/cases.js'
import {diagnose,pains,scales,sectors} from '../public/data/rules.js'
import {studies,ownProjects} from '../public/data/studies.js'
import {engineeringLinks,awards,repositories} from '../public/data/inspiration.js'
import {lab} from '../public/src/gfd-tools.js'
import {toolNames,toolPage,csvValue} from '../public/src/tools.js'
import {seen,mergeRecord} from '../public/src/visit-core.js'
import {plate} from '../public/src/figures.js'
import {ticket} from '../public/src/workbench.js'
import {evaluate} from '../public/src/solutions/schema.js'
import {esc} from '../public/src/common.js'
import {pilots} from '../public/data/pilots.js'
import {pilotCsv,compareCount} from '../public/src/pilot.js'
const url=p=>new URL('../'+p,import.meta.url)
const read=p=>readFile(url(p),'utf8')
const unique=(arr,key)=>assert.equal(new Set(arr).size,arr.length,'duplicate '+key)
const hashes=new Map()
async function verifyAsset(k,domain='',min=100){
 const buf=await readFile(url('public/assets/'+k))
 assert.ok(buf.length>min,'file size '+k)
 if(k.endsWith('.webp'))assert.equal(buf.toString('ascii',8,12),'WEBP',k+' file signature')
 if(k.endsWith('.mp4'))assert.equal(buf.toString('ascii',4,8),'ftyp',k+' file signature')
 if(domain){const key=domain+':'+createHash('sha256').update(buf).digest('hex')
 assert.ok(!hashes.has(key),k+' duplicate of '+hashes.get(key));hashes.set(key,k)}
 return buf
}
function valid(s,where){
 assert(s&&!/(undefined|NaN|Infinity|\[object Object\]|turn\d+(?:view|search)|file:\/\/|\/Users\/|example\.invalid)/.test(s),where)
}
for(const folder of ['public/src','public/src/show','public/src/solutions','public/src/products','public/data','scripts']){
 for(const f of await readdir(url(folder)))if(/\.(?:m?js)$/.test(f)){
  const path=folder+'/'+f,cp=spawnSync(process.execPath,['--check',fileURLToPath(url(path))])
  assert.equal(cp.status,0,String(cp.stderr))
  if(path.startsWith('public/'))assert.doesNotMatch(await read(path),/turn\d+(?:view|search)|\/Users\/|appgprj_|-----BEGIN PRIVATE KEY-----/)
 }
}
const h=await read('shell.html'),front=home(),nav=navFooter(),browse=library(new URLSearchParams())
for(const txt of [h,front,nav,browse])valid(txt,'page shell')
for(const file of ['public/src/app.js','public/styles/site.css','public/styles/pages.css','public/styles/products.css','app/route.ts','app/api/requests/route.ts','worker/index.ts','drizzle/0001_consultations.sql'])await access(url(file))
assert.match(h,/viewport-fit=cover/)
assert.match(h,/lang="zh-CN"/)
assert.equal(JSON.parse(await read('.openai/hosting.json')).d1,'DB')
assert((await read('app/api/requests/route.ts')).includes('ON CONFLICT(request_key) DO NOTHING'))
const guide=await readFile(url('public/field-guide.pdf'))
assert.equal(guide.toString('latin1',0,5),'%PDF-')
assert.match(browse,/href="\.\/field-guide\.pdf"/)
const ico=await readFile(url('public/favicon.ico'))
assert.equal(ico.readUInt16LE(2),1)
assert.equal(ico.readUInt16LE(4),7)
for(let i=0;i<7;i++){
 const frame=6+i*16,start=ico.readUInt32LE(frame+12),width=ico[frame]||256
 assert.equal(ico.readUInt32BE(start+16),width)
 assert.equal(ico.readUInt32BE(start+20),width)
 assert.equal(ico.toString('latin1',start+1,start+4),'PNG')
}
const apple=await readFile(url('public/apple-touch-icon.png'))
assert.equal(apple.readUInt32BE(16),180);assert.equal(apple.readUInt32BE(20),180)
assert.equal(projects.length,40)
assert.deepEqual(Object.keys(pilots),projects.map(c=>c.id))
for(const k of Object.keys(pilots['gw-01']))unique(Object.values(pilots).map(p=>p[k]),'pilot '+k)
unique(projects.map(c=>headline(c).join('')),'case headline');unique(projects.map(c=>c.name),'company');unique(projects.map(c=>c.id),'ordinal')
unique(projects.map(c=>c.m.path.join('\n')),'workflow');unique(projects.map(c=>c.m.run.toString()),'rules')
unique(projects.map(c=>c.m.test),'business acceptance criteria')
unique(projects.map(c=>c.output),'hand-off');unique(projects.map(c=>plate(c)),'drawing')
const q=str=>new URLSearchParams(str)
const browseIds=doc=>[...doc.matchAll(/data-case="(gw-\d+)"/g)].map(m=>m[1])
const pageIds=Array.from({length:7},(_,i)=>browseIds(library(q('page='+(i+1)))))
assert.deepEqual(pageIds.map(ids=>ids.length),[6,6,6,6,6,6,4])
assert.deepEqual(pageIds.flat(),projects.map(c=>c.id))
assert.deepEqual(browseIds(library(q('layout=list'))),projects.map(c=>c.id))
assert.deepEqual(browseIds(browse),pageIds[0])
assert.equal(matches(q('q=荣辉'))[0].id,'gw-04')
assert.equal(matches(q('q=__empty__')).length,0)
for(const c of projects){
 const m=c.m,id=c.id,doc=detail(c),solo=detail(c,true)
 const f=evaluate(m,m.samples[1])
 const p=pilots[id],csv=pilotCsv(c)
 for(const v of Object.values(p))assert(v.length>=5&&doc.includes(esc(v)),id+' '+v)
 for(const s of [c.name,c.owner,p.total,p.hit,p.measure,p.key,m.title,...m.fields.map(f=>f.label),'虚构样例','留样待填'])assert(csv.includes(s),s)
 assert.equal((csv.match(/留样待填/g)||[]).length,5)
 assert.equal((csv.match(/不计入统计/g)||[]).length,3)
 assert(compareCount(p,10,8).includes('80%'))
 assert(compareCount(p,'0','0').includes('分母为零'))
 assert(compareCount(p,10,11).includes('不能大于'))
 assert(compareCount(p,2,0).includes('0%'))
 assert(compareCount(p,100000,99999).includes('超过 99.99%'))
 assert(compareCount(p,100000,1).includes('不足 0.01%'))
 assert(compareCount(p,1,1).includes('100%'))
 for(const bad of ['-3','2.5','<a>','5e1','10000000'])assert(compareCount(p,bad,1).includes('整数'))
 assert(c.fact&&c.sourceLabel&&c.trial&&c.owner&&c.input&&c.sample&&c.output&&c.review&&c.metric&&c.status)
 assert(['http:','https:'].includes(new URL(c.source).protocol))
 if(c.gallery)assert(/^https?:/.test(new URL(c.gallery.href).protocol))
 assert.equal(matches(q('q='+encodeURIComponent(c.name)))[0].id,id)
 assert(matches(q('city='+c.city+'&sector='+c.group+'&pain='+c.pain)).includes(c))
 for(const word of [m.title,c.name,c.output,c.fact,c.review,esc(c.source),m.test,'虚构样本','行业应用','下载互动版','手机阅读版 PDF','看补正前后','下载工作台截图','下载完整流程图','data-watch-movie','回退办法',...m.path])assert.ok(doc.includes(word),id+' missing '+word)
 assert.ok(solo.includes(m.title)&&solo.includes('查看完整案例'))
 valid(doc,id);valid(solo,id+' standalone');valid(ticket(c,m.samples[1],f,'send'),id+' ticket')
 const b=brief({caseId:c.id,industry:c.sector,scale:'small',pain:c.pain})
 assert(briefText(b).includes(m.test)&&b.href.includes(c.id))
 await verifyAsset('screen/'+id+'.webp','screen',5000)
 const flow=await verifyAsset('workflow/'+id+'.svg','flow',1500)
 assert(flow.includes(c.name)&&flow.includes(m.title)&&flow.includes(c.review))
 for(const d of ['h','v']){
  await verifyAsset('film/'+id+'-'+d+'.mp4','film',80000)
  await verifyAsset('cover/'+id+'-'+d+'.webp','cover',2000)
 }
}
console.log('40 pilot contracts, 40 prefilled + blank review templates, 480 validation and precision cases passed')
console.log('40 distinct profiles, workspaces, SOP, acceptance criteria and hand-offs. Unique files: '+hashes.size)
for(const d of ['industry','scenes'])for(const f of await readdir(url('public/assets/'+d)))if(f.endsWith('.webp'))await verifyAsset(d+'/'+f,'licensed-or-generated',500)
assert.deepEqual(Object.keys(industries),Object.keys(sectors))
const combinations=[]
for(const industry of Object.keys(industries))for(const scale of Object.keys(scales))for(const pain of Object.keys(pains)){
 const r=brief({industry,scale,pain}),txt=briefText(r);valid(txt,r.profile)
 assert(r.owner&&r.guard&&r.materials.length===2&&r.steps.length===3&&studies.some(c=>r.href.endsWith(c.id)))
 combinations.push(txt)
}
assert.equal(combinations.length,144);unique(combinations,'brief')
assert.equal(diagnose({industry:'toString',scale:'small',pain:'quote'}),null)
assert.equal(diagnose({}),null)
for(const route of ['diagnosis','delivery'])valid(consult(route,q('')).html,route)
assert.equal(ownProjects.length,2)
for(const c of ownProjects)await verifyAsset('screen/'+c.file+'.webp','self-developed')
assert.equal(studies.length,13)
unique(studies.map(c=>c.id),'study')
for(const c of studies){
 const doc=research(q('focus='+c.id)).html;valid(doc,c.id)
 assert(c.industries.every(k=>Object.hasOwn(industries,k)))
 for(const t of [c.solution,c.pain,c.migration,c.basis,c.audience,c.evidence,c.guard,...c.stack])assert.ok(doc.includes(t),c.id+' '+t)
 if(c.type==='transfer')assert.equal(new URL(c.source.url).protocol,'https:')
}
for(const mode of ['view=refs','view=methods','type=transfer','type=sample','type=demo','type=own'])valid(research(q(mode)).html,mode)
assert.deepEqual([engineeringLinks.length,awards.length,repositories.length],[26,7,11])
assert.equal(Object.keys(lab).length,11)
for(const [k,x] of Object.entries(lab)){
 const r=x.run(x.inputs.map(([key,v])=>v))
 assert(r.cols.length&&r.rows.length&&toolNames[k],k);valid(JSON.stringify(r),k);valid(toolPage(q('tool='+k)).html,k)
}
assert.equal(csvValue('=1+1'),"\"'=1+1\"")
assert.equal(csvValue(-5),'"-5"')
const r={name:'样例',logs:[{id:'1',visited:true,at:1}],updatedAt:1}
assert(seen(r));assert.equal(mergeRecord(r,r),null)
assert.equal(mergeRecord(r,{...r,logs:[{id:'2',at:2}],updatedAt:2}).logs.length,2)
console.log('144 general profiles, 40 tailored briefs, 13 studies, 11 GFD tools and visit merge logic passed')

const intro=await read('public/company.html')
assert.ok(intro.includes('为企业定制')&&!/chatgpt\.site|example\.invalid|\/Users\/|appgprj_/.test(intro))
assert.equal((intro.match(/data-dl=/g)||[]).length>=3,true)
const info=company('about',q('part=intro'))
assert.equal(info.scrollTarget,'#intro')
assert.match(info.html,/href="\.\/company.html" download/)
assert.match(info.html,/href="\.\/company.pdf" download/)
assert.equal((await readFile(url('public/company.pdf'))).toString('ascii',0,5),'%PDF-')
for(const p of Object.values(photos)){
 assert.ok(p.author&&p.license&&p.source&&p.license_url&&p.file,p.title)
 assert.ok(p.source.startsWith('https://commons.wikimedia.org/wiki/File:'))
 await verifyAsset(p.file,'editorial')
}
for(const key of ['body','tryIt','title'])unique(projects.map(c=>outcome(c)[key]),key)
const binaries=[]
for(const c of projects){
 const {id,m}=c,html=await read('public/products/'+id+'.html'),report=await read('public/examples/'+id+'.html')
 assert.ok(photos[id]?.file==='editorial/'+id+'.webp')
 await verifyAsset('app/'+id+'.webp','apps',9000)
 assert(html.includes(m.title)&&html.includes("connect-src 'none'")&&!/\/Users\/|chatgpt\.site/.test(html),id)
 assert(report.includes('国文')&&report.length>=1600,id)
 if(['gw-11','gw-22','gw-26'].includes(id))assert(intro.includes(Buffer.from(html).toString('base64')),id+' updated leaflet')
 const pdf=await readFile(url('public/briefs/'+id+'.pdf'))
 assert.equal(pdf.toString('ascii',0,5),'%PDF-')
 assert.ok(pdf.length>100000&&pdf.length<2400000)
 const cpage=detail(c)
 assert(cpage.includes('./briefs/'+id+'.pdf')&&cpage.includes('./products/'+id+'.html#practice'))
 assert(headline(c).length===2&&headline(c).every(v=>cpage.includes(esc(v))))
 assert(html.includes('起始值')&&html.includes('字段改动')&&html.includes('单条练习对照'))
 assert.ok(c.gallery.href!==c.source)
 for(const v of [html,report,pdf])binaries.push(createHash('sha256').update(v).digest('hex'))
}
unique(binaries,'program or handover file')
console.log('40 independent apps, photos, handovers, unique film subjects and self-contained company profiles verified')
await import('./enterprise-check.mjs')
await import('./portfolio-check.mjs')
await import('./series-check.mjs')
await import('./intake-check.mjs')
await import('./show-check.mjs')
await import('./upgrade-check.mjs')
