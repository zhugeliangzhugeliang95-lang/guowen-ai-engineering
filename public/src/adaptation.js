import {byNeed,byOffer,rangeText,duration} from '../data/offers.js'
import {topicsForStudy} from './bench-offers.js'
import {photos} from '../data/photography.js'
import {$,$$,icon,opt,esc,ext,saveText} from './common.js'
import {adaptations,studiesOrder} from '../data/adaptations.js'
import {serviceBy} from '../data/services.js'
import {origin,stamp,plyOf} from './ply/parts.js'
import {figure,scaleBars,watchBars} from './figure.js'
import {phrase} from './shelf.js'

// A space belongs between Chinese and a Latin name, not between two Chinese words.
const spaced=name=>/[a-z]$/i.test(name)?name+' ':name
const offerOf=c=>byOffer(byNeed(topicsForStudy[c.id]).offer)
const drawing=()=>`<svg class="diagram-fh" viewBox="0 0 356 238" aria-hidden="true">
 <g fill="none" stroke="currentColor" stroke-width="1.4">
  <g transform="translate(122 115)"><circle r="88"/><circle r="83"/><circle r="68" stroke-dasharray="6 4"/><circle r="49"/><circle r="42"/>
  <path d="M-104 0h208M0-106v211" stroke-width=".75" stroke-dasharray="6 3"/>
  ${Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60})"><circle cy="-68" r="8"/><path d="M0 -80v24M-13-68h26" stroke-width=".75"/></g>`).join('')}</g>
  <path d="M209 27h100M209 203h100M276 27v176M288 27v176M276 67h-9v96h9M256 115h55" stroke-dasharray="4 4" stroke-width=".85"/>
  <path d="M276 27h12v45h-21v-5h9ZM276 203h12v-45h-21v5h9ZM242 60l28-41M242 170l28 41" />
  <g stroke="var(--pen)"><circle cx="122" cy="47" r="12"/><path d="m130 38 27-23h65M310 27h14M310 203h14M317 27v176m-5-171 10-10m-10 186 10-10"/></g>
 </g>
 <g fill="currentColor" font-size="11" font-family="Arial"><text x="162" y="12">6 × Ø 16</text><text x="340" y="114" transform="rotate(90 340 114)" text-anchor="middle">Ø 176</text><text x="17" y="227">FH-21</text></g>
</svg>`
function editor(c,x){
 return `<section class="fde-sheet bm-trial" id="case-test"><div class="wrap">
  <div class="bm-ask">${origin('国文独立模拟')}<h2>${phrase(x.headline)}</h2><p>${x.fixture}</p>${c.id==='kuken'?drawing():''}
  <p class="bm-note">虚构数据，仅演示判断规则。未接入${/^[a-z]/i.test(x.name)?' ':''}${spaced(x.name)}的系统，未使用该企业的内部资料。</p></div>
  <div class="slip bm-slip"><header><h3>${x.artifact}</h3><p>${x.sample.replace(/　[·/]　/g,'，')}</p></header>
   <div class="bm-fields">${x.fields.map(({title,options},i)=>`<label>${title}<select name="sample-${i}" data-vary="${i}">${options.map((s,j)=>opt(j,s,0)).join('')}</select></label>`).join('')}</div>
   <div class="bm-out" aria-live="polite"></div>
   <div class="bm-acts"><button type="button" data-adapt-save>${icon('save',16)}保存本次判断</button><button type="button" data-adapt-reset>${icon('reset',16)}恢复样本</button></div>
  </div></div></section>`
}
export function transferStory(c){
 const o=offerOf(c),x=adaptations[c.id],photo=photos[x.photo],next=studiesOrder[(studiesOrder.indexOf(c.id)+1)%studiesOrder.length]
 return `<article class="lb-page bm">
  <div class="wrap lb-trail"><a class="inline" href="#cases?type=transfer">全部标杆架构复刻</a><span>${x.category}</span></div>
  <header class="wrap bm-top"><div>${origin(spaced(x.name)+'的公开项目')}<h1>${phrase(c.title)}</h1></div><div><p>${c.summary}</p><div class="bm-links"><a href="#cases?focus=${c.id}&part=trial" class="btn accent">看国文的模拟设计</a>${ext(c.source.url,c.id==='invoice'?'查看案例目录':'阅读原始材料')}</div></div></header>
  <section class="wrap bm-result"><div class="slip ply-${plyOf[o.id]}">${figure(c)}${scaleBars(c)}<p class="hub-whose"><b>${c.evidence}</b><span>${c.basis}</span></p><p class="bm-scope">${x.scope}</p>${ext(c.source.url,x.sourceTitle)}</div>
  <figure><img src="./assets/${photo.file}" fetchpriority="high" width="1440" height="960" alt="${esc(photo.caption)}"><figcaption>${esc(photo.caption)}，行业参考图。${ext(photo.source,photo.author)} ${ext(photo.license_url,photo.license)}</figcaption></figure></section>
  <section class="wrap bm-did"><h2>${spaced(x.name)}的做法</h2><p>${x.original}</p></section>
  ${editor(c,x)}
  <section class="wrap bm-move"><div>${origin('国文迁移建议')}<h2>放到您的团队里，<span>从哪一步开始？</span></h2><p>${c.audience}</p><div class="bm-links"><a class="btn ghost" href="${c.demo}">${c.action}</a><a class="inline" href="#services?job=${x.job}">${serviceBy(x.job).name}</a></div></div>
   <dl>${[['常见问题',c.pain],['设计思路',c.solution],['验证办法',c.migration],['人工接管',c.guard]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
  <section class="wrap bm-price"><div class="bm-price-head"><h2>适合您的企业吗？</h2><p>从「${x.category}」切入，复用原项目的工作方法。下方是国文的小范围试点建议。原案例的指标只适用于来源所述项目。</p></div>
   <ol class="bm-flow" aria-label="轻量化方案架构">${['脱敏样本',...c.stack,'人工复核与验收'].map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
   <div class="bm-quote"><div><h3>${o.name}</h3><p>${o.scope}${o.limit}</p></div><p class="bm-range"><b>${rangeText(o.range)}</b><span>${duration(o.weeks)}，单流程试点参考，待接口确认</span></p></div>
   <div class="bm-links"><a class="btn accent" href="#diagnosis?focus=${c.id}&amp;reply=form">预约同款方案演示与报价</a><a class="inline" href="#diagnosis?focus=${c.id}">按此方向生成初诊方案</a></div></section>
  <nav class="wrap bm-next" aria-label="继续看"><a class="inline" href="#cases?focus=${next}">下一篇，${adaptations[next].name}</a></nav>
 </article>`
}
export function bindTransfer(c){
 const editor=$('#case-test'),inputs=$$('[data-vary]',editor),out=$('.bm-out',editor),x=adaptations[c.id]
 const result=()=>x.rule(inputs.map(i=>Number(i.value)))
 let last
 const render=()=>{
  const r=result()
  out.classList.toggle('good',r.ok)
  out.innerHTML=`<h3>${esc(r.headline)}</h3><p>${esc(r.note)}</p>${stamp(r.ok?'可交复核':'先停下')}`
  // The stamp comes down only when the verdict has really changed.
  if(last!==undefined&&last!==r.ok)$('.stamp',out).classList.add('is-new')
  last=r.ok
 }
 inputs.forEach(i=>i.onchange=render)
 $('[data-adapt-reset]',editor).onclick=()=>{inputs.forEach(i=>i.selectedIndex=0);render()}
 $('[data-adapt-save]',editor).onclick=()=>{
  const r=result()
  saveText('国文信息科技-'+x.artifact+'.txt',['国文信息科技 · '+x.artifact,'国文独立模拟，虚构样本，仅用于讨论。',x.fixture,...x.fields.map((f,i)=>f.title+'　'+f.options[+inputs[i].value]),'',r.headline,r.note,'','建议验证　'+c.migration,'人工接管　'+c.guard,'','第三方阅读参考　'+c.source.name,c.source.url,'本模拟与上列企业相互独立。'].join('\n'))
 }
 render()
 return watchBars($('.bm-result'))
}
