// Whose work we learned from, and whose pictures we use. Every entry keeps its author, licence and address.
import {photos} from '../data/photography.js'
import {photoCredits} from '../data/photo-credits.js'
import {toolCredits} from '../data/tool-credits.js'
import {awards,engineeringLinks,repositories} from '../data/inspiration.js'
import {referenceMaterials} from '../data/field-guide.js'
import {$,$$,esc,ext,icon,overlay} from './common.js'
import {cta} from './home.js'
import {findCase} from './models.js'
import {plate} from './figures.js'
import {showReplay} from './workbench.js'
import {origin,calm} from './ply/parts.js'
import {shelfHead,showCurrent} from './shelf.js'
const groups=[
 ['产品与文档',referenceMaterials.map(r=>[r.by+'，'+r.title,r.page,r.body]),'企业如何界定工程师的工作、让用户核准一个动作、在原始资料旁边保留人工复核入口。'],
 ['设计奖项与制作分享',awards,''],['工程项目',repositories,'GitHub 上的开源项目。'],
 ...[...new Set(engineeringLinks.map(a=>a[0]))].map(k=>[k,engineeringLinks.filter(a=>a[0]===k).map(a=>a.slice(1)),''])
]
const https=url=>url.replace(/^http:/,'https:')
const all=Object.values(photos),scenes=all.filter(x=>x.file.startsWith('scenes/')).concat(Object.values(photoCredits)),editorial=all.filter(x=>x.file.startsWith('editorial/'))
const sheet=[...scenes,...toolCredits,...editorial]
const src=x=>'./assets/'+(x.file.includes('/')?x.file:'industry/'+x.file)
const frame=x=>`<figure><button type="button" data-photo="${sheet.indexOf(x)}" aria-haspopup="dialog" aria-label="放大看${esc(x.caption)}"><img loading="lazy" src="${src(x)}" alt="${esc(x.caption)}" width="360" height="240"></button><figcaption><b>${esc(x.caption)}</b><span>${esc(x.author)}</span><span>${ext(https(x.license_url),x.license)} ${ext(x.source,'原作')}</span></figcaption></figure>`
export function sources(){
 const c=findCase('gw-34')
 return `<div class="lb-page src">${shelfHead('refs','作品与来源','<p>从真实产品、创意作品和工程实践中学到的做法。下列外部作品归原作者或所属团队所有。</p>')}
 <section class="fde-sheet src-play"><div class="wrap"><div>${origin('国文流程演示')}<h2>灯是 16 通道，<span>控台为什么</span><span>只认 12 个？</span></h2><p>核对两种通道模式，找出缺少的四个地址，再交给灯光师复查。可暂停，也可以用左右方向键逐步查看。</p><button type="button" class="btn accent" data-feature>${icon('play',15)}播放演示</button></div>
  <button type="button" class="src-plate" data-feature><span class="sr-only">播放 DMX 通道对照台流程</span>${plate(c)}</button></div></section>
 <section class="wrap src-credit"><h2>创作参考，The Last Boring Slide</h2><div><p>@fluxxrider 使用 Claude 制作的交互演示。可查看原作和报道。原作可能需要登录，国文演示使用独立设计的业务样例。</p><p>${ext('https://claude.ai/artifact/Cy2d8Vn63CnzCtonA1LSah','打开 Claude 原作')}${ext('https://www.ifanr.com/1695831','爱范儿报道')}</p></div></section>
 <section class="src-index"><div class="wrap src-index-head"><h2>我们读过的资料</h2><p>每条旁边附有国文的设计笔记。引用仅用于研究和说明。</p></div>
  <div class="wrap"><div class="lb-tabs src-tabs" role="tablist" aria-label="资料分类">${groups.map(([n,rows],i)=>`<button type="button" role="tab" id="src-tab-${i}" aria-controls="src-panel-${i}" aria-selected="${!i}" aria-pressed="${!i}" tabindex="${i?-1:0}">${n}<span>${rows.length}</span></button>`).join('')}</div></div>
  <div class="fde-sheet"><div class="wrap">${groups.map(([n,rows,note],i)=>`<div class="src-panel" id="src-panel-${i}" role="tabpanel" aria-labelledby="src-tab-${i}"${i?' hidden="until-found"':''}>${note?`<p>${note}</p>`:''}<dl>${rows.map(([name,url,role])=>`<div><dt>${ext(url,name.replace(' · ','，'))}</dt><dd>${esc(role)}</dd></div>`).join('')}</dl></div>`).join('')}</div></div></section>
 <section class="wrap src-photos"><div class="src-index-head"><h2>行业现场与授权记录</h2><p>行业实拍只用于说明相关工序、设备与产品，均可追溯到原作品与许可。企业业务资料请看各案例原文。应用界面来自国文实际运行的软件，演示数据为虚构样本。</p></div>
  <div class="src-sheet">${scenes.concat(toolCredits).map(frame).join('')}</div>
  <details><summary>40 项应用对应的行业实拍<span>${editorial.length} 张</span></summary><div class="src-sheet">${editorial.map(frame).join('')}</div></details>
  <p class="src-note">图片为网页展示做过等比缩放并转为 WebP，页面按比例取景，沿用原图许可。点开任意一张，可以看到完整的授权记录。</p></section></div>${cta()}`
}
function showPhoto(n,thumb){
 const dlg=overlay('<section class="src-view"></section>'),box=$('.src-view',dlg)
 dlg.classList.add('src-dialog');dlg.setAttribute('aria-label','图片与授权记录')
 function draw(i){
  n=(i+sheet.length)%sheet.length
  const x=sheet[n]
  box.innerHTML=`<img src="${src(x)}" alt="${esc(x.caption)}"><div><h2>${esc(x.caption)}</h2><dl>${[['原作名',esc(x.title)],['作者',esc(x.attribution||x.author)],['许可',ext(https(x.license_url),x.license)],['处理',esc(x.modification)]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${ext(x.source,'原作及授权')}</p><p class="src-turn"><button type="button" data-turn="-1">上一张</button><button type="button" data-turn="1">下一张</button><span>${n+1} / ${sheet.length}</span></p></div><button type="button" class="src-close" data-close aria-label="关闭">${icon('close',24)}</button>`
 }
 draw(n)
 box.addEventListener('click',e=>{const b=e.target.closest('[data-turn]');if(b){const step=b.dataset.turn;draw(n+Number(step));$(`[data-turn="${step}"]`,box).focus()}})
 dlg.addEventListener('keydown',e=>{const step={ArrowLeft:-1,ArrowRight:1}[e.key];if(step){e.preventDefault();draw(n+step);$(`[data-turn="${step}"]`,box).focus()}})
 // The frame that was pointed at on the contact sheet is the one that grows.
 const img=$('img',box),grow=()=>{
  if(calm()||!img.offsetWidth)return
  const a=thumb.getBoundingClientRect(),b=img.getBoundingClientRect(),s=Math.max(a.width/b.width,a.height/b.height)
  img.animate([{transformOrigin:'0 0',transform:`translate(${a.x-b.x}px,${a.y-b.y}px) scale(${s})`},{transformOrigin:'0 0',transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'})
 }
 img.complete?grow():img.onload=grow
}
export function bindSources(){
 showCurrent()
 $$('[data-feature]').forEach(el=>el.onclick=()=>showReplay(findCase('gw-34')))
 $$('[data-photo]').forEach(b=>b.onclick=()=>showPhoto(+b.dataset.photo,$('img',b)))
 const tabs=$$('.src-tabs [role=tab]'),panels=$$('.src-panel')
 const pick=(i,focus)=>{
  tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(i===j));t.setAttribute('aria-pressed',String(i===j));t.tabIndex=i===j?0:-1})
  panels.forEach((p,j)=>{if(i===j)p.removeAttribute('hidden');else p.setAttribute('hidden','until-found')})
  if(focus)tabs[i].focus()
 }
 tabs.forEach((t,i)=>{t.onclick=()=>pick(i);t.onkeydown=e=>{const to={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];if(to!==undefined){e.preventDefault();pick((to+tabs.length)%tabs.length,true)}}})
 // The browser's own page search may open a closed group.
 panels.forEach((p,i)=>p.addEventListener('beforematch',()=>pick(i)))
}
