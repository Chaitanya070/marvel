import {characters,stones} from './catalog.mjs'
import {heroInk,heroName,hasFilm} from './heroes.mjs'
import {journeys} from './extras.mjs'

export const ink=key=>heroInk[key]||stones[key]
export const label=key=>stones[key]?key+' Stone':heroName(key,characters)
export const participants=(event,state)=>{
  if(state.view==='stones')return Object.keys(stones).filter(k=>journeys[k][event.id]&&(!state.stone||state.stone===k))
  return event.people.filter(id=>hasFilm(id)&&(!state.character||id===state.character))
}

// Each interval belongs to exactly one character between two appearances.
// Short arcs sit close to the center. Longer arcs pass other events on the
// outside. Intervals may reuse a lane only when they meet or don't overlap.
export function intervals(rows){
  const seen=new Map(),routes=[]
  rows.forEach((row,to)=>{
    for(const key of row.keys){
      if(seen.has(key))routes.push({key,from:seen.get(key),to})
      seen.set(key,to)
    }
  })
  // A character with a single visible appearance gets a short origin line.
  for(const [key,to] of seen)if(!routes.some(r=>r.key===key))routes.push({key,from:to-.37,to,origin:true})
  routes.sort((a,b)=>(a.to-a.from)-(b.to-b.from)||a.from-b.from)
  const assigned=[]
  for(const r of routes){
    const overlaps=assigned.filter(p=>p.from<r.to&&p.to>r.from)
    const choices=[-1,1].map(sign=>{
      let lane=sign
      while(overlaps.some(p=>p.lane===lane))lane+=sign
      const crosses=overlaps.filter(p=>Math.sign(p.lane)===sign&&(
        p.from<r.from&&p.to<r.to||p.from>r.from&&p.to>r.to
      )).length
      const prior=assigned.find(p=>p.key===r.key&&(p.to===r.from||p.from===r.to))
      const sideChange=prior&&Math.sign(prior.lane)!==sign
      return {lane,cost:Math.abs(lane)+crosses*1.35+(sideChange ? .85 : 0)}
    })
    r.lane=choices.sort((a,b)=>a.cost-b.cost)[0].lane
    assigned.push(r)
  }
  return routes
}

export function drawRoutes(rows,{axis,gap,step,small}){
  const routes=intervals(rows)
  const room=gap-(small?5:13)
  const maxLane=Math.max(1,...routes.map(r=>Math.abs(r.lane)))
  const inner=small?10:20
  const pitch=Math.min(small?8:16,(room-inner)/Math.max(1,maxLane-1))
  const weight=Math.max(1.1,Math.min(small?2:2.85,pitch*.51))
  // Draw the longest intervals first, with a narrow knockout under each
  // following curve. Intersections without a shared hub never look joined.
  const curves=routes.reverse().map(({key,from,to,lane,origin})=>{
    const dest=rows[to],src=origin?dest:rows[from]
    const y=origin?dest.y-.37*step:src.y,b=dest.y
    const single=src.keys.length===1&&dest.keys.length===1&&to-from===1
    const offset=single?0:Math.sign(lane)*(inner+pitch*(Math.abs(lane)-1))
    const x=axis+offset
    const turn=step*(origin ? .36 : .44)
    const d=origin?`M${x} ${y}`:`M${axis} ${y}C${axis+offset*.43} ${y+turn*.33} ${x} ${y+turn*.34} ${x} ${y+turn}V${b-turn}`
    const curve=d+`C${x} ${b-turn*.34} ${axis+offset*.43} ${b-turn*.33} ${axis} ${b}`
    const dashed=src.alt||dest.alt||src.e.world!==dest.e.world
    const length=to-from
    const id=`line-${dest.e.id}-${key}`
    // Passing lines recede away from their endpoints. Tracing restores the
    // full color for the entire interval, even across long story gaps.
    const faded=length>2
    const fade=faded?`<linearGradient gradientUnits="userSpaceOnUse" id="fade-${id}" x1="0" x2="0" y1="${y}" y2="${b}" style="--ink:${ink(key)}">
      ${[[0,1],[.48/length,1],[1.35/length,.29],[1-1.35/length,.29],[1-.48/length,1],[1,1]].map(([offset,a])=>`<stop offset="${offset}" stop-opacity="${a}"/>`).join('')}
    </linearGradient>`:''
    const def=`<path id="${id}" d="${curve}"/>${fade}`
    const line=`<g class="strand" data-track="${key}" data-from="${origin?'':src.e.id}" data-to="${dest.e.id}" style="--ink:${ink(key)};--path:${faded?'url(#fade-'+id+')':'currentColor'}">
      <use href="#${id}" class="cut" stroke-width="${weight+Math.min(2.3,pitch*.42)}"/>
      <use href="#${id}" class="trace" stroke-width="${weight}" ${dashed?'stroke-dasharray="6 5"':''}/>
      ${origin?`<circle cx="${x}" cy="${y}" r="${weight}" fill="currentColor"/>`:''}
      <use href="#${id}" class="hit" stroke-width="${Math.max(6,Math.min(pitch,12))}"/>
    </g>`
    return {def,line}
  })
  return `<defs>${curves.map(c=>c.def).join('')}</defs>${curves.map(c=>c.line).join('')}`
}
