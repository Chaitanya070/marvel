import {setupTrace,resetTrace,tracingActions,lockTrace,roster,activeKeys} from './tracing.mjs'
import {participants,label,ink} from './routes.mjs'
import {hasFilm} from './heroes.mjs'
import {events,titles,byId,characters,appearances,chronological,unique,branches,universes,stones,sagas} from './catalog.mjs'
import {journeys,questions,guides} from './extras.mjs'
import {esc,icon,button,modes,links,detail,row,check,heading} from './ui.mjs'
import {read,save,watchHistory} from './preferences.mjs'
import {matches,personMatches,plot,select,threads} from './graph.mjs'

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const viewport=$('#viewport'), graph=$('#graph'), paper=$('#paper'), modal=$('dialog')
const historyStore=watchHistory(()=>{
 refresh()
 if(modal.open&&modal.getAttribute('aria-label')==='My progress')progress()
})
const {watched}=historyStore
const params=new URLSearchParams(location.search)
const filters={
 collection:['Collection',['MCU','Other Marvel','All Marvel']],
 format:['Format',['Film','Series','Special','Lore']],phase:['Phase',['1','2','3','4','5','6']],saga:['Saga',[...sagas,'Origins']],
 world:['Universe',Object.keys(universes)],character:['Character',Object.keys(characters).sort((a,b)=>characters[a][0].localeCompare(characters[b][0]))],branch:['Branch',Object.keys(branches)]
}
const display=(k,v)=>k==='character'?characters[v][0]:k==='branch'?branches[v][0]:k==='phase'?(v?'Phase '+v:'Outside phases'):v
const state={view:Object.hasOwn(modes,params.get('view'))?params.get('view'):'story',lore:params.get('lore')==='1',safe:read('safe',true)!==false,q:params.get('q')||'',stone:Object.hasOwn(stones,params.get('stone'))?params.get('stone'):''}
for(const [k,[,vals]] of Object.entries(filters)) state[k]=vals.includes(params.get(k))?params.get(k):''
function normalizeFilters(){
 if(state.view!=='stones')state.stone=''
 if(state.format==='Lore'||state.saga==='Origins')state.lore=true
}
normalizeFilters()
let zoom=1,canvasWidth=0,total=0,timer,activeEvent,mode='phase',quiz=0,score=0,answer=null
function toast(msg){
 $('#notice').textContent=msg
 clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',3700)
}
function applyTheme(value){
 document.documentElement.dataset.theme=value
 $('[data-action="theme"]').innerHTML=icon({light:'sun',dark:'moon',system:'monitor'}[value]||'moon',20)
}
applyTheme(read('theme','dark'))
function refresh(){
 for(const b of $$('[data-watch]')){
   const has=watched.has(b.dataset.watch)
   b.setAttribute('aria-pressed',has)
   b.title=has?'Mark unwatched':'Mark watched'
   b.setAttribute('aria-label',b.title+' · '+byId[b.dataset.watch].title)
   b.innerHTML=icon(has?'circle-check':'circle',b.classList.contains('check')?20:18)+(b.classList.contains('watch')?has?'Watched':'Mark watched':'')
 }
 $('.ring').style.setProperty('--p',watched.size/titles.length*100+'%')
 $('.progress').title=watched.size+' / '+titles.length+' watched'
 $$('[data-guide]').forEach(b=>{const ids=Object.keys(guides[b.dataset.guide][2]);b.textContent=ids.filter(id=>watched.has(id)).length+' / '+ids.length+' watched'})
}
function spoilers(){
 $$('.outcome').forEach(el=>{el.open=!state.safe})
}
function show(name,html,drawer=false){
 modal.className=drawer?'drawer':''
 modal.setAttribute('aria-label',name)
 modal.innerHTML=button('close','Close','x','tool close')+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector('input[type=search], .close')?.focus({preventScroll:true})
 refresh();spoilers()
}
let searchContext
function openEvent(id){
 if(modal.open&&$('#search')){
   searchContext={query:$('#search').value,top:modal.scrollTop,id}
 }else if(!modal.open||!modal.querySelector('[data-action="backResults"]'))searchContext=null
 activeEvent=id
 const e=byId[id]
 const stonesHere=Object.keys(journeys).filter(k=>journeys[k][id]&&(!state.stone||k===state.stone))
 const path=stonesHere.length?`<details class="outcome"><summary>Stone journey</summary>${stonesHere.map(k=>`<p><strong>${k} Stone</strong> · ${journeys[k][id]}</p>`).join('')}</details>`:''
 const visible=viewport&&graph.querySelector('[data-event="'+id+'"]')
 const url=new URL(visible?location.href:'/',location.origin)
 if(!visible){
   url.searchParams.set('world',e.world)
   if(!e.release)url.searchParams.set('lore','1')
 }
 url.hash=id
 const href='/event/'+id+'/?from='+encodeURIComponent(url.search+url.hash)
 show(e.title,detail(e,true).replace('<div class="facts">',(viewport&&graph.querySelector('[data-event="'+id+'"]')?characterPaths(e):'')+path+'<div class="facts">'),true)
 $('[data-page]').href=href
 if(searchContext)modal.querySelector('.inside').insertAdjacentHTML('afterbegin','<button class="back" data-action="backResults">← Back to results</button>')
}
function characterPaths(e){
 const keys=participants(e,state)
 if(!keys.length)return ''
 return `<h2 class="key-title">${state.view==='stones'?'Infinity Stones':'Hero paths'} · ${keys.length}</h2><small>Pick a name to highlight its line on the timeline.</small>${roster(keys)}`
}
function connections(id){
 const e=byId[id]
 const groups=threads(e,state)
 if(state.character)groups.unshift({name:characters[state.character][0],key:'character',color:ink(state.character)})
 const links=groups.map(({key,name,color})=>{
   const stone=Object.hasOwn(stones,key)
   const group=events.filter(x=>(state.lore||x.release)&&(stone?journeys[key][x.id]:key==='character'?x.people.includes(state.character):x.paths.includes(key)))
   const at=group.indexOf(e)
   const link=stone?'view=stones&stone='+key:key==='character'?'character='+state.character:'branch='+key
   const neighbor=(x,direction)=>x?`<button data-event="${x.id}"><small>${direction} · ${x.when}</small>${x.title}</button>`:''
   return `<section class="route" style="--c:${color}"><a href="/?${link}&lore=${+state.lore}#${id}">${icon('git-branch',16)} ${name} <small>Follow ↗</small></a>
   ${neighbor(group[at-1],'Previous')}${neighbor(group[at+1],'Next')}${group.length===1?'<small>Only appearance in this collection.</small>':''}</section>`
 }).join('')
 show('Story connections',`<h2>${e.title}</h2>${characterPaths(e)}<h3 class="key-title">Story branches</h3><p>Previous and next stories on each branch.</p>${links}<button class="tool" data-event="${id}">Event details</button>`)
}
const fitLevel=()=>Math.min(1,viewport.clientHeight/Math.max(1,total))
const minZoom=()=>Math.min(.35,fitLevel())
function setZoom(amount,keep=true){
 const y=(viewport.scrollTop+viewport.clientHeight/2)/zoom
 const x=(viewport.scrollLeft+viewport.clientWidth/2-Math.max(0,(viewport.clientWidth-canvasWidth*zoom)/2))/zoom
 zoom=Math.max(minZoom(),Math.min(2,amount))
 $('[data-action="out"]').disabled=zoom<=minZoom()
 $('[data-action="in"]').disabled=zoom>=2
 paper.style.width=canvasWidth*zoom+'px'
 paper.style.height=total*zoom+'px'
 graph.style.transform='scale('+zoom+')'
 $('#percent').textContent=Math.round(zoom*100)+'%'
 viewport.scrollTop=keep?y*zoom-viewport.clientHeight/2:0
 viewport.scrollLeft=keep?x*zoom-viewport.clientWidth/2:(canvasWidth*zoom-viewport.clientWidth)/2
}
function sync(){
 const url=new URLSearchParams()
 for(const [k,v] of Object.entries(state))if(k!=='safe'&&v&&v!=='story')url.set(k,v===true?'1':v)
 history.replaceState(null,'','/'+(url.size?'?'+url:''))
}
function redraw(reset=true){
 const oldRows=$$('#graph .node')
 const center=(viewport.scrollTop+viewport.clientHeight/2)/zoom
 const nearest=reset?null:oldRows.reduce((a,row)=>{
   const delta=row.offsetTop+row.offsetHeight/2-center
   return !a||Math.abs(delta)<Math.abs(a.delta)?{id:row.querySelector('.event').dataset.event,delta}:a
 },null)
 const prevZoom=zoom
 const items=select(state),keys=[...Object.keys(filters),'q'].filter(k=>state[k])
 $$('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===state.view))
 for(const k of ['lore','safe'])$('[data-action="'+k+'"]').setAttribute('aria-checked',state[k])
 $('#count').textContent=keys.length||''
 let context=keys.map(k=>`<button data-remove="${k}">${esc(display(k,state[k]))} ${icon('x',13)}</button>`).join('')
 if(state.view==='stones')context+=['',...Object.keys(stones)].map(k=>`<button data-stone="${k}" aria-pressed="${state.stone===k}">${k?`<i class="spot" style="--c:${stones[k]}"></i>${k}`:'All Stones'}</button>`).join('')+'<button data-action="journey">Holders & transfers ↗</button>'
 if(state.view==='multi')context+='<button data-action="worlds">Explore universes ↗</button>'
 if(keys.length)context+=`<small>${items.length} events</small>`
 if(state.character&&!hasFilm(state.character)&&state.view!=='stones')context+='<small>Appearances only · no hero line</small>'
 $('#context').innerHTML=context
 canvasWidth=viewport.clientWidth
 const result=plot(items,state,canvasWidth)
 total=items.length?result.total:viewport.clientHeight
 $('#startup')?.remove()
 paper.hidden=!items.length
 $('#emptyResults').hidden=!!items.length
 graph.style.width=canvasWidth+'px';graph.style.height=total+'px'
 graph.innerHTML=items.length?result.html:''
 resetTrace(!reset)
 setZoom(reset?1:zoom,!reset)
 if(nearest&&items.length){
   const row=graph.querySelector('[data-event="'+nearest.id+'"]')?.closest('.node')
   if(row)viewport.scrollTop=(row.offsetTop+row.offsetHeight/2)*zoom-viewport.clientHeight/2-nearest.delta*prevZoom
 }
 refresh()
}
function update(reset=true){normalizeFilters();sync();redraw(reset)}
function clear(){
 for(const k of [...Object.keys(filters),'q','stone'])state[k]=''
}
function options(k){
 const [label,values]=filters[k]
 return `<label>${label}<select name="${k}"><option value="">${k==='collection'?'Default for view':'All'}</option>${values.map(v=>`<option value="${v}" ${state[k]===v?'selected':''}>${display(k,v)}</option>`).join('')}</select></label>`
}
function filter(){
 show('Timeline filters',`<h2>Filters</h2><form id="filters"><label>Search<input name="q" type="search" placeholder="Title, team, artifact…" value="${esc(state.q)}"></label><div class="selects">${Object.keys(filters).map(options).join('')}</div><div class="inline"><button class="btn">Apply filters</button><button type="button" class="tool" data-action="clear">Clear filters</button></div></form>`)
}
function saveListing(){
 const url=new URL(location.href)
 const q=($('#film-search')||$('#people')).value
 const collection=$('[data-library][aria-pressed=true]')?.dataset.library
 if(q)url.searchParams.set('q',q)
 else url.searchParams.delete('q')
 if(collection&&collection!=='All Marvel')url.searchParams.set('collection',collection)
 else url.searchParams.delete('collection')
 history.replaceState(null,'',url)
}
function filterPeople(){
 const q=$('#people').value
 for(const a of $$('[data-person]'))a.hidden=!personMatches(characters[a.dataset.person],q)
 $('#noPeople').hidden=!!$('[data-person]:not([hidden])')
}
function restoreListing(){
 const url=new URLSearchParams(location.search)
 if($('#film-search')){
   const tabs=$$('[data-library]')
   const tab=tabs.find(el=>el.dataset.library===url.get('collection'))||tabs[0]
   for(const button of tabs)button.setAttribute('aria-pressed',button===tab)
   $('#film-search').value=url.get('q')||''
   filterMovies()
 }
 if($('#people')){
   $('#people').value=url.get('q')||''
   filterPeople()
 }
}
if($('#people')||$('#film-search')){
 restoreListing()
 window.addEventListener('pageshow',restoreListing)
 window.addEventListener('popstate',restoreListing)
}
function filterMovies(){
 const collection=$('[data-library][aria-pressed=true]').dataset.library
 const q=$('#film-search').value.trim()
 const movies=select({view:'release',format:'Film',collection,q})
 const ids=new Set(movies.map(e=>e.id))
 $$('[data-movie]').forEach(el=>el.hidden=!ids.has(el.dataset.movie))
 $('#film-results').textContent=ids.size?ids.size+' results':'No movies found. Try another collection or search term.'
 $('#film-timeline').href='/?'+new URLSearchParams({view:'release',format:'Film',collection,q})
}
function results(q){
 const items=events.filter(e=>matches(e,q)), people=Object.entries(characters).filter(([,data])=>q.trim()&&personMatches(data,q))
 $('#results').innerHTML=`<div class="chips">${people.map(([id,[name]])=>`<a href="/characters/${id}/">${name}</a>`).join('')}</div>${items.length?`<a class="tool" href="/?q=${encodeURIComponent(q)}&lore=1">Explore ${items.length} events on timeline ${icon('arrow-right',15)}</a>`+items.map(e=>row(e,'',true)).join(''):people.length?'':'<p>No matches. Try “Steve Rogers”, “Avengers” or “Space Stone”.</p>'}`
 refresh()
}
function progress(){
 const groups=mode==='guide'?guides.map(([n,,items])=>[n,Object.keys(items).map(id=>byId[id])]):mode==='character'?Object.keys(characters).map(k=>[characters[k][0],appearances(k)]):unique(titles.map(e=>e[mode])).sort().map(v=>[display(mode,v),titles.filter(e=>e[mode]===v)])
 show('My progress',`<h2>My progress</h2><p>${watched.size} of ${titles.length} watched · ${historyStore.persistent?'Saved in this browser on this device.':'Session only. Storage is unavailable. Changes will be lost when you leave.'}</p>
 <div class="chips">${['phase','saga','character','guide'].map(k=>`<button data-group="${k}" aria-pressed="${mode===k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>
 ${groups.map(([name,arr])=>{const n=arr.filter(e=>watched.has(e.id)).length;return `<p>${name} · ${n} / ${arr.length}<progress aria-label="${name}" value="${n}" max="${arr.length}"></progress></p>`}).join('')}
 <button class="tool" data-action="confirm">Reset progress</button>`)
}
function journey(){
 const keys=Object.keys(journeys).filter(k=>!state.stone||k===state.stone)
 show('Stone journeys',`<h2>Holders & transfers</h2><p>Full journeys include lore and stories outside your filters. Open a title to reveal its transfers.</p>${keys.map(k=>`<h3>${k} Stone</h3>`+events.filter(e=>journeys[k][e.id]).map(e=>`<details class="outcome"><summary>${e.title}${graph.querySelector('[data-event="'+e.id+'"]')?'':' · Outside current view'}</summary><p>${journeys[k][e.id]}</p><button class="tool" data-event="${e.id}">Event details</button></details>`).join('')).join('')}`)
}
function quizPage(){
 const item=questions[quiz], host=$('#quiz')
 if(!item){host.innerHTML=`<h2>${score} / ${questions.length}</h2><p>${score===questions.length?'Perfect run! You know your way around the multiverse.':'Nice run! Follow the branches to discover more stories.'}</p><button class="btn" data-action="again">Play again</button>`;return}
 const [question,options,correct,note]=item
 host.innerHTML=`<small>QUESTION ${quiz+1} / ${questions.length}</small><h2>${question}</h2>${options.map((o,i)=>`<button class="tool" data-answer="${i}" ${answer===null?'':'disabled'}>${answer!==null&&i===correct?'✓ ':answer===i?'✗ ':''}${o}</button>`).join('')}${answer===null?'':`<p role="status"><strong>${answer===correct?'Correct!':'Answer · '+options[correct]}</strong><br>${note}</p><button class="btn" data-action="next">${quiz===questions.length-1?'See results':'Next question'}</button>`}`
}
function expand(){
 const full=document.body.classList.toggle('full')
 const b=$('[data-action="expand"]')
 b.title=full?'Exit expanded view':'Expand timeline';b.setAttribute('aria-label',b.title)
 b.innerHTML=icon(full?'minimize':'maximize')
 redraw(false)
}
const actions={
 ...tracingActions,
 close:()=>modal.close(),menu:()=>show('Navigation',`<h2>Explore</h2><nav>${links()}</nav>`),
 theme:()=>show('Theme',`<h2>Theme</h2><div class="inline">${['dark','light','system'].map((k,i)=>`<button class="tool" data-theme-choice="${k}" aria-pressed="${document.documentElement.dataset.theme===k}">${icon(['moon','sun','monitor'][i])}${['Dark','Light','System'][i]}</button>`).join('')}</div>`),
 search:()=>{show('Search',`<h2>Search universe</h2><input type="search" id="search" placeholder="Title, character, team, Stone or universe" aria-label="Search universe"><div id="results" aria-live="polite">Loading…</div>`);$('#search').focus();results('')},
 backResults:()=>{
   const {query,top,id}=searchContext
   actions.search()
   $('#search').value=query
   results(query)
   modal.scrollTop=top
   $('#results [data-event="'+id+'"]')?.focus({preventScroll:true})
   searchContext=null
 },
 progress,filter,journey,expand,
 confirm:()=>show('Reset progress',`<h2>Reset progress?</h2><p>All watched marks will be removed from this browser.</p><div class="inline"><button class="btn" data-action="erase">Reset progress</button><button class="tool" data-action="progress">Cancel</button></div>`),
 erase:()=>{historyStore.update();progress()},
 worlds:()=>show('Universes','<h2>Universes</h2>'+Object.entries(universes).map(([k,v])=>`<h3>${k}</h3><p>${v}</p><a class="tool" href="/?world=${encodeURIComponent(k)}">See events</a>`).join('')),
 safe:()=>{state.safe=!state.safe;save('safe',state.safe);redraw(false);toast(state.safe?'Spoiler-safe on. Outcomes, transfers and connections are hidden until revealed.':'Spoiler-safe off. Event details now show outcomes.')},
 lore:()=>{
   state.lore=!state.lore
   if(!state.lore){
     if(state.format==='Lore')state.format=''
     if(state.saga==='Origins')state.saga=''
   }
   update()
 },
 clear:()=>{modal.close();clear();update()},
 in:()=>setZoom(zoom+.1),out:()=>setZoom(zoom-.1),zoom100:()=>setZoom(1),fit:()=>setZoom(fitLevel(),false),reset:()=>setZoom(1,false),
 help:()=>show('Keyboard shortcuts',`<h2>Keyboard shortcuts</h2>${[['↑ ↓','Previous or next event'],['Enter','Open focused event'],['W','Mark focused title watched'],['/','Search'],['+ −','Zoom'],['F','Fit to screen'],['0','Reset view'],['?','Keyboard shortcuts'],['Esc','Close or exit expanded view']].map(([key,n])=>`<p><kbd>${key}</kbd> ${n}</p>`).join('')}<p>Drag to pan, scroll to explore or pinch with two fingers to zoom.</p>`),
 legend:()=>{
   const keys=activeKeys().sort((a,b)=>label(a).localeCompare(label(b)))
   const stonesView=state.view==='stones'
   const guide=stonesView?'Each color follows one Infinity Stone.':'Only heroes who lead their own movie get a colored line. Named co-leads like Wasp count. A hollow circle marks a story with no active hero line.'
   show('Legend',`<h2>Timeline legend</h2><p>${guide} Follow the lines down the timeline. A multicolor circle shows where paths meet. Lines that pass by continue to another title.</p><p>Dashed lines mark appearances across worlds or outside ordinary time. Use the ring on a card to mark it watched.</p>
   <h3 class="key-title">${stonesView?'Stone':'Hero'} paths · ${keys.length}</h3>
   ${keys.length?'<small>Pick a name to highlight its path. Use the arrows to jump between appearances.</small>'+roster(keys):'<small>No paths in this selection.</small>'}
   <h3 class="key-title">Story branches</h3>
   <p>Select a branch to see its timeline.</p>
   <div class="chips">${Object.entries(branches).map(([k,[n]])=>`<button data-branch="${k}">${n}</button>`).join('')}</div><p><a href="/movies/">Browse all movies</a></p>`)
 },
 next:()=>{quiz++;answer=null;quizPage();$('#quiz button').focus()},again:()=>{quiz=score=0;answer=null;quizPage();$('#quiz button').focus()}
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button,[data-event]')
 if(!el)return
 const d=el.dataset
 if(d.action)actions[d.action]()
 if(d.links)connections(d.links)
 if(d.trace){modal.close();lockTrace(d.trace)}
 if(d.library){
   $$('[data-library]').forEach(button=>button.setAttribute('aria-pressed',button===el))
   filterMovies();saveListing()
 }
 if(d.watch){
   const id=d.watch
   historyStore.update(id).then(saved=>toast(saved?byId[id].title+(watched.has(id)?' marked watched':' marked unwatched'):'Storage unavailable. Changes last for this session only.'))
 }
 if(d.event){ev.preventDefault();openEvent(d.event)}
 if(d.themeChoice){applyTheme(d.themeChoice);save('theme',d.themeChoice);modal.close()}
 if(d.group){mode=d.group;progress()}
 if(d.mode&&state.view!==d.mode){
   state.view=d.mode
   if(!select(state).length){
     clear()
     toast('No matches in this view. Filters cleared to show its stories.')
   }
   update()
 }
 if(d.remove){state[d.remove]='';update()}
 if(d.branch){modal.close();clear();state.view='story';state.branch=d.branch;update()}
 if('stone' in d){state.stone=d.stone;update();$('[data-stone="'+d.stone+'"]').focus()}
 if(d.order){
   $$('[data-order]').forEach(b=>b.setAttribute('aria-pressed',b===el))
   const arr=appearances($('#appearances').dataset.id)
   if(d.order==='release')arr.sort(chronological)
   $('#appearances').innerHTML=arr.map(e=>row(e)).join('');refresh()
 }
 if('answer' in d&&answer===null){answer=Number(d.answer);if(answer===questions[quiz][2])score++;quizPage();$('#quiz .btn').focus()}
})
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
document.addEventListener('input',e=>{
 if(e.target.id==='film-search'){filterMovies();saveListing()}
 if(e.target.id==='search'){try{results(e.target.value)}catch{$('#results').textContent='Search failed. Try a different term.'}}
 if(e.target.id==='people'){filterPeople();saveListing()}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(e.target))
 if(e.target.id==='filters'){
   Object.assign(state,data)
   modal.close();update()
 }else if(e.target.id==='contact'){
   const b=e.target.querySelector('button');b.disabled=true
   try{const res=await fetch('/api/corrections',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
     if(res.status===429){$('#response').textContent='Please wait a minute before sending another suggestion.';return}
     if(res.status===400){$('#response').textContent='Enter a topic and a suggestion before submitting.';return}
     if(res.status!==201)throw Error()
     e.target.reset();$('#response').textContent='Thank you. Your suggestion was saved for review.'
   }catch{$('#response').textContent='Could not save your suggestion. Please try again.'}
   finally{b.disabled=false}
 }
})
document.addEventListener('keydown',e=>{
 if(modal.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return
 if(e.key==='/'){e.preventDefault();actions.search();return}
 if(!viewport)return
 const key={'?':'help','+':'in','=':'in','-':'out','0':'reset',f:'fit'}[e.key]
 if(key){e.preventDefault();actions[key]()}
 if(e.key==='Escape'&&document.body.classList.contains('full'))expand()
 if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault()
   const arr=$$('.event'),index=arr.indexOf(document.activeElement)
   const next=index<0?arr.find(b=>b.getBoundingClientRect().bottom>viewport.getBoundingClientRect().top):arr[index+(e.key==='ArrowDown'?1:-1)]
   next?.focus({preventScroll:true});next?.scrollIntoView({block:'center',inline:'nearest'})
 }
 if(e.key==='w')e.target.closest('.node')?.querySelector('.check')?.click()
})
function pan(){
 const points=new Map()
 let origin,distance,moved=false
 const dist=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 viewport.addEventListener('pointerdown',e=>{
   if(e.button!==0||paper.hidden)return
   points.set(e.pointerId,e)
   if(points.size===1){moved=false;origin={x:e.x+viewport.scrollLeft,y:e.y+viewport.scrollTop,x0:e.x,y0:e.y}}
   if(points.size===2)distance=dist()/zoom
 })
 viewport.addEventListener('pointermove',e=>{
   if(!points.has(e.pointerId))return
   points.set(e.pointerId,e)
   if(points.size===2){moved=true;setZoom(dist()/distance);return}
   if(!origin||(!moved&&Math.hypot(e.x-origin.x0,e.y-origin.y0)<6))return
   moved=true;viewport.setPointerCapture(e.pointerId);viewport.scrollTo(origin.x-e.x,origin.y-e.y)
 })
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{points.delete(e.pointerId);origin=null})
 viewport.addEventListener('click',e=>{if(moved&&e.detail){e.stopPropagation();e.preventDefault()}},true)
}
if(viewport){
 setupTrace();redraw();pan()
 const id=location.hash.slice(1)
 if(Object.hasOwn(byId,id)){
   if(!graph.querySelector('[data-event="'+id+'"]')){
     clear()
     Object.assign(state,{view:'story',world:byId[id].world,lore:!byId[id].release})
     redraw()
     history.replaceState(null,'','/?world='+encodeURIComponent(state.world)+(state.lore?'&lore=1':'')+'#'+id)
   }
   graph.querySelector('[data-event="'+id+'"]')?.scrollIntoView({block:'center'})
 }
 new ResizeObserver(()=>{if(viewport.clientWidth!==canvasWidth)redraw(false)}).observe(viewport)
}
if($('#quiz'))quizPage()
if($('#back')){
 const from=params.get('from')
 if(from&&/^[?#]/.test(from))$('#back').href='/'+from
}
const releaseZone=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',day:'2-digit',month:'2-digit',year:'numeric'})
function calendar(){
 const date=Object.fromEntries(releaseZone.formatToParts(new Date()).map(p=>[p.type,p.value]))
 const today=Date.UTC(+date.year,+date.month-1,+date.day)
 $$('[data-countdown]').forEach(el=>{
 const days=Math.ceil((Date.parse(el.dataset.countdown+'T00:00:00Z')-today)/86400000)
 el.textContent=!el.dataset.countdown?'Date pending':days>0?days+' day'+(days===1?'':'s')+' to go':days===0?'Release day':'Release date passed'
 })
}
calendar();if($('[data-countdown]'))setInterval(calendar,60000)
refresh();spoilers()
document.documentElement.dataset.ready='true'
