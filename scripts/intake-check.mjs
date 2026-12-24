import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {files} from '../public/data/intake-files.js'
import {readSelection} from '../public/data/selection.js'
import {intake,compare,inspect} from '../public/src/intake.js'
import {recommend} from '../public/src/recommend.js'
import {topic} from '../public/src/topics.js'
import {research} from '../public/src/research.js'
const file=name=>readFile(new URL('../public/'+name,import.meta.url))
const self=research(new URLSearchParams('type=own')).html
for(const name of ['intake','field','gfd'])assert(self.includes('#project?name='+name)&&self.includes('data-mine="'+name+'"'),name)
assert.equal(topic('project',new URLSearchParams('name=intake')),'solution=agents')
const web=intake().html,portable=intake(true).html
for(const ext of ['html','pdf'])assert(web.includes('href="./intake.'+ext+'" download='))
assert(web.includes('href="#diagnosis?solution=agents"'))
assert(!portable.includes('href=')&&portable.includes('data-gh-outline'))
const html=(await file('intake.html')).toString()
assert(html.includes("connect-src 'none'")&&html.includes("form-action 'none'"))
assert(!/localhost|127\.0\.0\.1|\/Users\/|@example\.invalid|chatgpt\.site|appgprj_|内部询价/.test(html))
assert.equal((await file('intake.pdf')).toString('ascii',0,5),'%PDF-')
assert.equal((await file('assets/brand/intake-check.webp')).toString('ascii',8,12),'WEBP')
assert.deepEqual(Object.keys(files).sort(),['A1','A2','B1','B2'])
assert.throws(()=>inspect('missing'))
for(const id of Object.keys(files)){
 const doc=inspect(id),src=Buffer.from(doc.bytes)
 const s=src.toString('utf8')
 const compact=id.endsWith('1')
 const plan=recommend(readSelection(doc.tag))
 const sha=createHash('sha256').update(src).digest('hex')
 assert.equal(sha,compact?'86cfc8c028c886b87b6f914ce54111b66459f81f1c9df09f1fdfe90fedf2ff1c':'e2ce43a918559369ec528865495143b7904dae1b5d7cb8a0fb850aea54577c97')
 assert(html.includes(files[id])&&web.includes('data-gh-save="'+id+'"'))
 assert(!/<script|<form|@example\.invalid|测试[甲乙]经办|恒星演练|独立演练字符|\/Users\/|127\.0\.0\.1/i.test(s))
 assert.deepEqual(plan.amount,compact?[2,5]:[3,7.5])
 assert.deepEqual(plan.weeks,compact?[2,4]:[2,6])
 assert.equal(doc.amount,plan.amount.join('–')+' 万元')
 assert.equal(doc.time,plan.weeks.join('–')+' 周')
 assert.deepEqual(doc.rows.slice(1,3).map(r=>r.slice(1)),compact?[['未计入','暂缓'],['未计入','暂缓']]:[['+0.5–1 万元','上限 +1 周'],['+0.5–1.5 万元','上限 +1 周']])
}
for(const [i,x,y,same] of [[0,'A1','B1',true],[1,'B1','B2',false],[2,'A2','B2',true]]){
 const {a,b,equal}=compare(i)
 assert.deepEqual([a.id,b.id,equal],[x,y,same])
}
console.log('4 original estimates, 3 byte comparisons and 2 scope calculations checked')
