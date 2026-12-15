import {participants,drawRoutes,ink,label} from './routes.mjs'
import {branches,stones,events,chronological,artifactName,characters} from './catalog.mjs'
import {journeys} from './extras.mjs'
import {icon,fmt,pic,check} from './ui.mjs'
export const norm=s=>s.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu,'').replace(/[^\p{Letter}\p{Number}]/gu,'')
function includesTerms(haystack,q){
 if(!q.trim())return true
 const terms=q.trim().split(/\s+/).map(norm).filter(Boolean)
 return terms.length>0&&terms.every(word=>haystack.includes(word))
}
export const personMatches=([name,alias,,team],q)=>includesTerms(norm([name,alias,team].join(' ')),q)
export const matches=(e,q)=>includesTerms(norm(e.keywords+' '+e.artifacts.map(artifactName).join(' ')),q)
export function select(s){
  const items=events.filter(e=>{
    if (!e.release&&!s.lore) return false
    if (s.collection==='MCU'&&e.related || s.collection==='Other Marvel'&&!e.related) return false
    const specific=s.world||s.character||s.branch||s.q||s.saga||s.collection||s.phase
    if(e.related&&!specific&&s.view!=='multi')return false
    if(s.view==='story'&&!specific&&!s.format&&['Earth-828','Earth-10005'].includes(e.world))return false
    if(s.view==='multi'&&!e.bridge&&!e.related)return false
    if(s.view==='stones'&&!Object.keys(journeys).some(k=>(!s.stone||k===s.stone)&&journeys[k][e.id]))return false
    return ['phase','format','world','saga'].every(k=>!s[k]||s[k]===String(e[k]))&&
      (!s.branch||e.paths.includes(s.branch))&&(!s.character||e.people.includes(s.character))&&matches(e,s.q||'')
  })
  return s.view==='release'?items.sort(chronological):items
}

export function threads(e,s){
  if(s.view==='stones')return Object.keys(journeys).filter(k=>journeys[k][e.id]&&(!s.stone||s.stone===k)).map(k=>({key:k,name:k+' Stone',color:stones[k]}))
  return (s.branch?[s.branch]:e.paths).map(key=>({key,name:branches[key][0],color:branches[key][1]}))
}


const assemblies=new Set(['avengers','ultron','civil-war','infinity-war','endgame'])
export function plot(items,s,width){
 const small=width<840
 const gap=small?Math.min(93,Math.round(width*.145)):Math.min(186,Math.max(84,Math.round((width-704)*.46)))
 const axis=small?gap+5:Math.round(width/2)
 const card=small?width-axis-gap-12:Math.min(398,axis-gap-(width>1100?85:63))
 const height=small?126:132,step=small?174:132
 const base=small?82:137,last=base+(items.length-1)*step
 const total=last+height/2+(small?106:75)
 const rows=items.map((e,i)=>({
   e,y:base+i*step,keys:participants(e,s),alt:e.world!=='Earth-616',right:small||i%2===1
 }))
 let leaders='',cards=''
 const routes=drawRoutes(rows,{axis,gap,step,small})
 rows.forEach(({e,y,keys,alt,right},i)=>{
   const edge=axis+(right?gap:-gap),left=right?edge:edge-card
   const team=keys.length>=5||assemblies.has(e.id)&&keys.length>1
   const primary=keys[0]
   const color=team?'#d6dff5':ink(primary)||'#92a4be'
   const release=s.view==='release'&&e.release
   const where=release?e.release.slice(0,4):e.when
   const meta=release?e.when:e.release?.slice(0,4)
   const name=!primary?'Story links':team?keys.length+(s.view==='stones'?' Stones':' heroes'):label(primary)
   const more=!team&&keys.length>1?`<b>+${keys.length-1}</b>`:''
   const ring=keys.length>1?`--ring:conic-gradient(${keys.map((key,j)=>`${ink(key)} ${100*j/keys.length}% ${100*(j+1)/keys.length}%`).join(',')});`:''
   const badge=team?icon('users',14):icon('git-branch',14)
   const dots=team?`<span class="swatches">${keys.slice(0,6).map(key=>`<i style="background:${ink(key)}"></i>`).join('')}</span>`:''
   const d=`M${axis} ${y}H${edge}`
   leaders+=`<path class="cut" d="${d}" stroke-width="5"/><path class="leader" d="${d}" stroke="${color}" stroke-width="1.7" stroke-dasharray="${alt?'6 5':'none'}"/><circle cx="${edge}" cy="${y}" r="3" fill="${color}"/>`
   const pill=small?'left:0;top:100%':right?'right:calc(100% + '+(2*gap-2)+'px)':'left:calc(100% + '+(2*gap-2)+'px)'
   cards+=`<div class="node ${alt?'alternate':''} ${team?'team':''}" data-roster="${keys.join(' ')}" style="left:${left}px;top:${y-height/2}px;width:${card}px;height:${height}px;--c:${color};${ring}">
    <button class="event" data-event="${e.id}" aria-label="${where}, ${e.title}, ${name}, ${e.world}">
      <span class="illustration">${pic(e.artwork,i<5)}</span><span class="copy"><span class="year">${where}${alt?' · '+e.world:''}</span>
      <strong class="${e.title.length>32?'long':''}">${e.title}</strong>
      <span class="meta">${icon(fmt[e.format],14)}${e.format}${meta?' <b>•</b> '+meta:''}${e.phase?' <b>•</b> Phase '+e.phase:''}</span></span>
      <span class="pin ${keys.length>1?'merge':''}" style="left:${axis-left-1}px"></span>
    </button>${check(e)}
    <button class="thread" data-links="${e.id}" style="${pill}" aria-label="Connections for ${e.title} · ${name}" title="Explore paths and connections">${badge}${name}${dots}${more}${icon('chevron-down',13)}</button>
   </div>`
 })
 const modeName={story:'Story order',release:'Release order',stones:s.stone?s.stone+' Stone':'Infinity Stones',multi:'Multiverse'}[s.view]
 const heading=s.character?label(s.character):s.view==='story'&&!s.q&&!s.branch&&!s.world&&!s.lore&&items[0]?.saga==='Infinity Saga'?'The Infinity Saga':modeName
 return {total,html:`<div class="saga">${heading}</div><svg class="tracks" aria-hidden="true" width="${width}" height="${total}" fill="none" stroke-linecap="round" stroke-linejoin="round">${routes}<g pointer-events="none">${leaders}</g></svg>${cards}<a href="/about/" class="end">About Nexus · Independent fan project</a>`}
}
