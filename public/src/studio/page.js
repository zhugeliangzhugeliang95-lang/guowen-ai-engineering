import {opener,afterWork} from '../field-story.js'
import {loaders} from './catalog.js'
import {piece,modelLink} from './selection.js'
import {sources} from './sources.js'
import {buildStage,bindStage,workNotes} from './runtime.js'
import {photos} from '../../data/photography.js'
import {esc} from '../common.js'
export function workTitle(c,back){
 const w=piece(c),file=modelLink(c.id)
 return `${opener(c,back)}
 <div data-mount-work="${c.id}" aria-busy="true"><a class="work-placeholder" href="${file}"><img src="./assets/showroom/${c.id}.webp" width="900" height="540" alt="直接打开${esc(w.title)}"></a></div>
 ${afterWork(c)}`
}
export async function bindWork(c){
 const root=document.querySelector('[data-mount-work="'+c.id+'"]')
 if(!root)return
 const note=root.parentNode.querySelector('[data-work-note]'),pic=photos[c.id]
 try{
  const p=(await loaders[c.id]()).default
  if(!root.isConnected)return
  root.innerHTML=buildStage(p,c)
  bindStage(root.querySelector('[data-studio]'),p,c,sources[c.id],'./assets/'+pic.file)
  note.innerHTML=workNotes(p,c,sources[c.id])
  if(root.dataset.wanted)root.querySelector('[data-preset="'+root.dataset.wanted+'"]').click()
  root.setAttribute('aria-busy','false')
 }catch(e){
  for(const b of root.closest('#work-top').querySelectorAll('[data-run-issue],[data-run-fix]'))b.hidden=true
  root.setAttribute('aria-busy','false')
  root.innerHTML=`<div class="empty"><p>互动作品载入遇到问题，离线版可以独立打开。</p><a class="btn" href="${modelLink(c.id)}" target="_blank" rel="noreferrer">直接打开作品</a></div>`
  console.error(e)
 }
}
