import {characters,stones,byId} from './catalog.mjs'
import {leadFilms} from './heroes.mjs'
import {ink,label} from './routes.mjs'
import {button,esc} from './ui.mjs'

const dot=key=>`<i class="spot" style="--c:${ink(key)}"></i>`
const actor=key=>characters[key]&&characters[key][0]!==label(key)?' · '+characters[key][0]:''
export function roster(keys){
 return `<div class="roster">${keys.map(k=>{
   const film=byId[leadFilms[k]]
   const title=label(k)+actor(k)+(film?' · '+film.title:'')
   return `<button data-trace="${k}" style="--c:${ink(k)}" aria-pressed="${k===locked}" title="Trace ${esc(title)}">${dot(k)}${label(k)}</button>`
 }).join('')}</div>`
}
let locked='',painted='',rows=[],strands=[]
const $=selector=>document.querySelector(selector)
export function activeKeys(){
 return [...new Set(rows.flatMap(row=>row.dataset.roster.split(' ').filter(Boolean)))]
}
export function resetTrace(keep){
 const bar=$('#tracking')
 rows=[...document.querySelectorAll('#graph .node')]
 strands=[...document.querySelectorAll('#graph .strand')]
 painted=''
 $('.trace-tip').hidden=true
 if(!keep||!activeKeys().includes(locked))locked=''
 bar.hidden=!locked
 highlight(locked)
}
function highlight(key){
 const graph=$('#graph')
 graph.classList.toggle('tracing',!!key)
 if(key===painted)return
 painted=key
 graph.style.setProperty('--chosen',ink(key)||'transparent')
 for(const node of rows)node.classList.toggle('lit',!!key&&node.dataset.roster.split(' ').includes(key))
 for(const path of strands){
   const hit=path.dataset.track===key
   path.classList.toggle('lit',hit)
   if(hit)path.parentNode.insertBefore(path,path.parentNode.lastElementChild)
 }
 // Restore layering on exit to keep the bridges at crossings consistent.
 if(!key){
   const group=$('.tracks > g:last-child')
   if(group)for(const path of strands)group.before(path)
 }
}
function center(node){
 node.scrollIntoView({block:'center',inline:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function distance(node){
 const viewport=$('#viewport').getBoundingClientRect(),rect=node.getBoundingClientRect()
 return rect.top+rect.height/2-viewport.top-viewport.height/2
}
function move(direction){
 const selected=rows.filter(n=>n.classList.contains('lit'))
 const ordered=direction>0?selected:[...selected].reverse()
 const h=ordered[0]?.getBoundingClientRect().height||0
 const next=ordered.find(n=>direction*distance(n)>h*.15)
 center(next||ordered[0])
}
export function lockTrace(key){
 locked=key
 highlight(key)
 const bar=$('#tracking')
 bar.hidden=!key
 $('.trace-tip').hidden=true
 if(!key)return
 const nodes=rows.filter(n=>n.classList.contains('lit'))
 const query=new URLSearchParams(location.search)
 query.set(stones[key]?'stone':'character',key)
 const nearest=()=>rows.filter(n=>n.classList.contains('lit')).reduce((best,node)=>Math.abs(distance(node))<Math.abs(distance(best))?node:best)
 const href='/?'+query+'#'+nearest().querySelector('.event').dataset.event
 bar.innerHTML=`${dot(key)}<span>${label(key)}</span><a href="${esc(href)}" title="Show only this path">Isolate ↗</a>${nodes.length>1?button('prevPath','Previous appearance','arrow-up','plain')+button('nextPath','Next appearance','arrow-down','plain'):''}${button('stopPath','Clear highlight','x','plain')}`
 const viewport=$('#viewport').getBoundingClientRect()
 bar.querySelector('a').addEventListener('click',e=>{
   e.currentTarget.hash=nearest().querySelector('.event').dataset.event
 })
 if(!nodes.some(n=>{const r=n.getBoundingClientRect();return r.top<viewport.bottom&&r.bottom>viewport.top+42})){
   center(nearest())
 }
 bar.querySelector('a').focus({preventScroll:true})
}
export const tracingActions={
 nextPath:()=>move(1),prevPath:()=>move(-1),stopPath:()=>lockTrace('')
}
export function setupTrace(){
 const canvas=$('.canvas'),viewport=$('#viewport')
 canvas.insertAdjacentHTML('beforeend','<div class="trace-tip" hidden></div><div id="tracking" role="region" aria-label="Highlighted path" hidden></div>')
 const tip=$('.trace-tip')
 const leave=()=>{tip.hidden=true;highlight(locked)}
 viewport.addEventListener('pointermove',e=>{
   if(locked||e.pointerType==='touch'||e.buttons)return
   const key=e.target.closest('[data-track]')?.dataset.track
   if(!key){if(painted)leave();return}
   if(painted!==key){
     highlight(key)
     tip.innerHTML=dot(key)+label(key)+actor(key)
     tip.hidden=false
   }
   const box=canvas.getBoundingClientRect()
   tip.style.left=Math.max(5,Math.min(e.clientX-box.left+18,box.width-tip.offsetWidth-6))+'px'
   tip.style.top=Math.max(5,e.clientY-box.top-tip.offsetHeight-12)+'px'
 })
 viewport.addEventListener('pointerleave',leave)
 viewport.addEventListener('scroll',()=>{if(!locked&&painted)leave()},{passive:true})
 viewport.addEventListener('click',e=>{
   const key=e.target.closest('[data-track]')?.dataset.track
   if(key)lockTrace(locked===key?'':key)
 })
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&locked&&!$('dialog').open){e.stopImmediatePropagation();lockTrace('')}
 },true)
}
