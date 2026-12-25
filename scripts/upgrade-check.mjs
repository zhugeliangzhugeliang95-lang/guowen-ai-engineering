import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {projects} from '../public/src/models.js'
import {home} from '../public/src/home.js'
import {library,detail} from '../public/src/library.js'
import {LIVE_WORKBENCH_URL,verifiedProofs,homeProofSection,libraryProofStrip} from '../public/src/verified-proofs.js'
import {buildTrialCardText} from '../public/src/quick-connect.js'

const url=p=>new URL('../'+p,import.meta.url)
const read=p=>readFile(url(p),'utf8')

assert.equal(verifiedProofs.length,5)
assert.equal(verifiedProofs.filter(x=>x.tier==='live-sys').length,2)
assert.equal(verifiedProofs.filter(x=>x.tier==='field-pilot').length,3)
assert(LIVE_WORKBENCH_URL.startsWith('https://fde-workbench.'))

const front=home(),sec=homeProofSection(),strip=libraryProofStrip()
assert(front.includes('id="verified-systems"')&&front.includes('自研投产系统'))
assert(sec.includes('SYS-01')&&sec.includes('SYS-02')&&sec.includes('PILOT-01')&&sec.includes('PILOT-03'))
assert(!/data-case=/.test(strip),'libraryProofStrip must not inject extra data-case attributes')

const browse=library(new URLSearchParams())
assert(browse.includes('lb-proof-strip')&&browse.includes('打开 FDE 交付工作台'))

for(const c of projects){
 const card=buildTrialCardText({label:`${c.id.toUpperCase()} ${c.m.title}`,sampleHint:c.sample||'准备 3 份脱敏样本'})
 assert(card.includes('3 张脱敏旧单试跑评估')&&card.includes(c.id.toUpperCase())&&card.includes(c.m.title))
 const doc=detail(c)
 assert(doc.includes(`data-share-case="${c.id}"`)&&doc.includes(`data-quick-connect="${c.id}"`))
}
const defaultCard=buildTrialCardText({label:'72 小时驻场原型试点',sampleHint:'3 张历史脱敏旧单'})
assert(defaultCard.includes('72 小时原型')&&defaultCard.includes('3 张历史脱敏旧单'))

const plyCss=await read('public/styles/ply.css')
assert(!/\.fde-sheet,\s*\.cta-band\{[^}]*border-left:21px/.test(plyCss),'fde-sheet should not have 21px sprocket rail')

for(const f of ['public/styles/ply-upgrade.css','public/src/verified-proofs.js','public/src/quick-connect.js','app/seo-shell.ts','app/c/[id]/route.ts','app/sitemap.xml/route.ts','public/robots.txt']){
 await access(url(f))
}
console.log('Upgrade suite passed: tiered production proofs, quick-connect cards, sprocket restraint, SSR clean case routes & sitemap verified')
