import {workTitle} from './studio/page.js'
import {reading} from './fieldnotes.js'
import {measure} from './metrics.js'
import {esc,icon,caseUrl,demoUrl,ext} from './common.js'
import {outcome} from '../data/outcomes.js'
import {headline,framingStyle} from '../data/editorial.js'
import {photos} from '../data/photography.js'
import {sampleBatch,edition,productFile} from './products/index.js'
import {manifest} from './products/schedules.js'
import {origin,plyOf} from './ply/parts.js'
import {caseNo,sourceNote} from './field-story.js'
const newTab='target="_blank" rel="noopener noreferrer"'
export const aboutPhoto=id=>{
 const a=photos[id]
 return `<span class="image-credit">${ext(a.source,a.author)}${ext(a.license_url,a.license)}</span>`
}
const tryLink=(c,style,text,fragment='')=>`<a href="${productFile(c)+fragment}" ${newTab} data-open-app="${c.id}" class="${style}" aria-label="${esc(text+' · '+c.m.title+'，新窗口')}">${text}</a>`
function research(c){
 const photo=photos[c.id]
 return `<div class="fact-rail">
  <section class="evidence">
   <h3>研究资料</h3><p>${esc(c.fact)}</p>
   <div class="source-links">${ext(c.source,c.sourceLabel)+(c.gallery?ext(c.gallery.href,c.gallery.text):'')}</div>
   ${c.access?'<p class="mini">'+esc(c.access)+'</p>':''}
  </section>
  <section class="image-origin">
   <h3>行业摄影</h3><p>${photo.caption}。照片用于说明相关工序或产品，非该企业项目现场。</p>
   ${aboutPhoto(c.id)}<p class="mini">${esc(photo.modification)}</p>
  </section></div>`
}
export function showcase(c,back,flow){
 const {m,id}=c,s=edition(c),x=outcome(c),run=sampleBatch(c),document=manifest(c,run),photo=photos[id],{offer}=measure(c)
 return `${workTitle(c,back)}
 <section class="fde-sheet jf-sheet jf-app ply-${plyOf[offer.id]}" id="business-app"><div class="wrap">
  <div class="jf-app-top"><div>
    ${origin('配套行业应用')}
    <h2 class="phrased">${headline(c).map(t=>`<span>${esc(t)}</span>`).join('')}</h2>
    <p>${s.story}</p>
    <p class="jf-makes"><b>${esc(m.title)}</b>产出<b>${esc(c.output)}</b></p>
    <div class="link-group">${tryLink(c,'btn accent','打开业务程序')}<button class="btn ghost" data-movie>${icon('play',15)}24 秒演示</button></div>
    <small>公开业务研究，虚构样本。未接入该企业系统。</small>
   </div>
   <figure class="jf-screen"><button data-zoom="./assets/app/${id}.webp" aria-label="放大应用运行截图"><img src="./assets/app/${id}.webp" width="1728" height="1250" loading="lazy" alt="${m.title}，应用运行截图"><span>${icon('zoom',17)}放大</span></button><figcaption>应用实机截图，示例数据<a class="inline" href="${productFile(c)}" download="国文信息科技-${id}-${m.title}.html" data-download-app>下载离线应用</a></figcaption></figure>
  </div>
  <div class="jf-flow" id="solution-flow"><header><h3>${esc(c.title)}</h3><p>${esc(m.method)}</p></header>${flow}
   <p class="jf-bounds">当前原型在本机按规则运行。正式试点用的是<a class="inline" href="#solutions?solution=${offer.id}">${offer.name}</a>。${esc(c.review)}</p></div>
  <div class="jf-result" id="results"><div>
    ${origin('原型实测，五条虚构样本')}
    <h3>${x.result}</h3><p>${x.body}</p>
    <div class="link-group"><a class="inline" href="./examples/${id}.html" ${newTab} data-report="${id}">查看${/^\w/.test(document.name)?' ':''}${document.name}</a><button type="button" class="inline" data-field-dossier>下载模拟走访记录</button></div>
   </div><div><dl class="jf-cells" aria-label="内置批次结果">${[['输入',run.all.length+' 条'],['待处理',run.blocked+' 条'],['交接明细',document.rows.length+' 行']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <h4>换一个条件验证</h4><p>${x.tryIt}</p>
    <div class="link-group">${tryLink(c,'btn dark','看补正前后','#practice')}<button class="inline" data-to-work>在本页试一条</button></div>
   </div></div>
 </div></section>`
}
// Where the exercise came from, and what can be taken away. Everything secondary folds.
export function papers(c,folds){
 const photo=photos[c.id]
 return `<section class="fde-sheet jf-sheet jf-papers" id="case-papers"><div class="wrap">
  <div class="jf-origin"><figure><button data-zoom="./assets/${photo.file}" aria-label="放大行业照片，${esc(photo.caption)}"><img loading="lazy" src="./assets/${photo.file}" style="${framingStyle(c)}" alt="${esc(photo.caption)}，行业实拍" width="960" height="860"></button><figcaption>行业实拍，${esc(photo.caption)}</figcaption></figure>
   <div><h2>这一单的来路</h2><h3>${esc(c.name)}</h3>${sourceNote(c)}
    <div class="jf-send"><h3>发给同事一起看</h3><p>手机简报讲解配套流程。互动版把两件作品、样本、岗位访谈和两张验收表装进一个网页，下载后可以离线操作。</p>
     <div class="link-group"><a class="btn dark" href="./briefs/${c.id}.pdf" download="国文信息科技-${c.brand}业务研究-${c.m.title}.pdf" data-case-pdf>${icon('save',18)}手机阅读版 PDF</a><button type="button" class="inline" data-sendable>下载互动版案例</button></div>
     <div class="jf-share-bar">
      <button type="button" class="inline" data-share-case="${c.id}">${icon('copy',16)}复制本案独立分享链接（含微信预览卡片）</button>
      <button type="button" class="inline" data-quick-connect="${c.id}">拿我的 3 张旧单试跑同款流程 →</button>
      <span class="jf-share-status" data-share-msg role="status"></span>
     </div>
     <p data-saved role="status"></p></div>
   </div></div>
  <div class="jf-folds">${reading(c)}${folds}</div>
 </div></section>`
}
export function buildTrial(c,back,solo){
 const t=c.m.title
 return `${solo?`<div class="wrap jf-ask jf-solo"><div class="jf-trail"><a href="${esc(back)}" data-back>返回应用案例</a><span>${c.city}，${c.industry}</span><span>行业应用，虚构样本</span></div>
 <header><h1>${t}</h1><p class="slip-no">${caseNo(c)}</p></header>
 <div class="jf-order"><p><small>模拟来件</small>${esc(c.input)}</p><div class="link-group"><button class="btn ghost" data-movie>${icon('play',15)}24 秒演示</button><a class="btn" href="${caseUrl(c.id)}">查看完整案例</a></div></div>
 <p class="jf-subject">研究对象　${c.name}。虚构样本，未在该企业实施。</p></div>`:
 `<div class="jf-trial" id="try-one"><div><h3>${c.m.question}</h3><p><small>模拟来件</small>${esc(c.input)}</p></div><a class="inline" href="${demoUrl(c.id)}">单独打开这个工作台</a></div>`}`
}
export const material=research
