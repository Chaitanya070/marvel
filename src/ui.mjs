import {heroInk,hasFilm} from './heroes.mjs'
import {events,titles,byId,branches,characters,art,nameOf,appearances,artifactName,unique,sources,stones,universes} from './catalog.mjs'
import {guides,faq} from './extras.mjs'
import {upcoming} from './catalog.mjs'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const icon=(name,size=18)=>`<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24"><use href="/icons.svg#${name}"/></svg>`
export const button=(action,label,symbol,cls='tool')=>`<button class="${cls}" data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`
export const pic=(src,eager=false)=>`<img alt="" draggable="false" src="${src}" loading="${eager?'eager':'lazy'}" decoding="async">`
export const date=d=>d?new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):'No standalone release'
export const page=e=>'/event/'+e.id+'/'
export const fmt={Film:'film',Series:'tv',Special:'sparkles',Lore:'book-open'}
export const modes={story:['Story Order','git-branch'],release:['Release Order','calendar-days'],stones:['Infinity Stones','gem'],multi:['Multiverse','orbit']}
export const nav=[['','Timeline'],['movies','Movies'],['watch-guide','Watch Guide'],['characters','Characters'],['quiz','Quiz'],['about','About']]
export const links=active=>nav.map(([path,name])=>`<a href="/${path?path+'/':''}" ${active===path?'aria-current="page"':''}>${name}</a>`).join('')
export const header=active=>`<a class="skip" href="#main">Skip to content</a><header><div class="wrap nav">
<a class="brand" href="/" aria-label="Nexus home"><img src="/assets/mark.svg" alt="">NEXUS</a>
<nav aria-label="Main">${links(active)}</nav>
<div class="actions"><button data-action="search" class="search" aria-label="Search">${icon('search')}<span>Search universe...</span><kbd>/</kbd></button>
${button('theme','Choose theme','moon','plain')}<i class="divider"></i>
<button data-action="progress" class="plain progress" aria-label="My progress"><i class="ring"></i><span>My Progress</span></button>
${button('menu','Menu','menu','plain mobile')}</div></div></header>`
export const disclaimer='Nexus is an independent fan project. It is not affiliated with Marvel, Marvel Studios, Disney, or their subsidiaries.'
export const footer=`<footer class="wrap"><div><a href="/about/">About</a><a href="/sources/">Sources & corrections</a><a href="/faq/">FAQ</a><a href="/contact/">Contact</a><a href="/watch-guide/#upcoming">Upcoming</a></div><small>${disclaimer}</small></footer>`
export const toggle=(action,label,ico='')=>`<button class="switcher" data-action="${action}" role="switch" aria-checked="false">${ico?icon(ico,16):''}${label}<i></i></button>`
export const recovery=label=>`<div class="recovery" role="status"><strong>${label} needs JavaScript.</strong><p>Enable JavaScript or reload to try again.</p><a class="tool" href="/movies/">Browse movies</a> <a class="tool" href="/watch-guide/">Watch Guide</a></div>`
export const timeline=()=>`<section class="hero"><div class="wrap">
<h1>MCU Timeline</h1><p>Explore the stories and connections of the Marvel Cinematic Universe.</p>
<div class="toolbar"><div class="tabs" aria-label="Timeline view">${Object.entries(modes).map(([key,[label,sym]])=>`<button data-mode="${key}" aria-pressed="${key==='story'}">${icon(sym,17)}${label}</button>`).join('')}</div>
<div class="tools">${toggle('lore','Extended lore')}${toggle('safe','Spoiler-safe','shield-check')}<i class="divider"></i><button class="tool" data-action="filter">${icon('sliders-horizontal',16)}Filters<span id="count"></span></button></div></div>
<div id="context"></div></div></section>
<section class="canvas" aria-label="Interactive timeline">
<div id="viewport" tabindex="0" aria-label="Timeline. Use arrow keys to navigate events."><div id="paper"><div id="graph"></div></div><div id="startup"><p class="loading">Loading timeline…</p><noscript>${recovery('The timeline')}</noscript></div><div id="emptyResults" hidden><h2>No events found</h2><p>Try a wider search or another view.</p><button class="btn" data-action="clear">Clear filters</button></div></div>
<div class="float left"><button class="tool" data-action="legend">${icon('layers',16)}Legend${icon('chevron-down',14)}</button></div>
<div class="float right">${button('help','Keyboard shortcuts','keyboard') }${button('expand','Expand timeline','maximize')}</div>
<div class="zoom">${button('in','Zoom in','plus')}<button data-action="zoom100" id="percent" title="Actual size">100%</button>${button('out','Zoom out','minus')}${button('fit','Fit timeline to screen','scan')}${button('reset','Reset view','rotate-ccw')}</div>
<div class="hint">${icon('hand',14)} Drag to pan <b>·</b> Scroll to explore</div></section>`
export const check=(e,full=false)=>e.release?`<button class="${full?'btn watch':'check'}" data-watch="${e.id}" aria-pressed="false" aria-label="Mark ${e.title} watched" title="Mark watched">${icon('circle-check',full?18:20)}${full?'Mark watched':''}</button>`:''
export const row=(e,note='',drawer=false)=>`<article class="row"><a href="${page(e)}" ${drawer?'data-event="'+e.id+'"':''}>${pic(e.artwork)}<span>${e.title}<small>${note||e.when+' · '+e.format+(e.release?' · '+e.release.slice(0,4):'')}</small></span></a>${check(e)}</article>`
const heroDot=id=>hasFilm(id)?`<i class="spot" style="--c:${heroInk[id]}"></i>`:''
export const info=(e,drawer=false)=>{
 const general=[sources.films,sources.shows,sources.adaptations].includes(e.source)
 const related=events.filter(x=>x!==e&&x.release&&x.paths.some(t=>e.paths.includes(t)))
 const before=related.filter(x=>events.indexOf(x)<events.indexOf(e)).slice(-2)
 const after=related.filter(x=>events.indexOf(x)>events.indexOf(e)).slice(0,2)
 const facts={'Story date':e.when,Release:date(e.release),Phase:e.phase||'Outside phases',Saga:e.saga,Universe:e.world,Format:e.format}
 return `<div class="facts">${Object.entries(facts).map(([k,v])=>`<div><small>${k}</small>${v}</div>`).join('')}</div>
 <small>${e.note}</small><p>${e.synopsis}</p>
 <details class="outcome"><summary>Story spoilers</summary><p>${e.spoiler}</p></details>
 ${e.people.length?`<h2>Key characters</h2><div class="chips">${e.people.map(id=>`<a href="/characters/${id}/">${heroDot(id)}${nameOf(id)}</a>`).join('')}</div>`:''}
 ${e.teams.length?`<h2>Teams & groups</h2><p>${e.teams.join(' · ')}</p>`:''}
 <h2>Story branches</h2><div class="chips">${e.paths.map(k=>`<a href="/?branch=${k}&lore=${+!e.release}">${icon("git-branch",14)}${branches[k][0]}</a>`).join('')}</div>
 ${e.bridge?`<details class="outcome"><summary>Universe connection</summary><p>${e.bridge}</p></details>`:''}
 ${e.artifacts.length?`<h2>Artifacts</h2><div class="chips">${e.artifacts.map(a=>`<a href="/?${stones[a]?'view=stones&stone='+a:'q='+encodeURIComponent(a)}${e.release?'':'&lore=1'}#${e.id}">${artifactName(a)}</a>`).join('')}</div>`:''}
 ${[[before,'Earlier connections'],[after,'Later connections']].map(([group,name])=>group.length?`<h2>${name}</h2>${group.map(x=>row(x,'',drawer)).join('')}`:'').join('')}
 <p><small>${e.credit} · <a href="${e.source}">${general?'General title index':e.id==='initiative'?'Story reference':'Title source'}</a> · <a href="/sources/">Placement notes</a><br>Reviewed ${date(e.reviewed)}</small></p>`
}
export const detail=(e,drawer=false)=>`<article class="detail"><div class="cover">${pic(e.artwork,true)}</div><div class="inside"><small class="eyebrow">${e.format} &nbsp; / &nbsp; ${e.world}</small><h1>${e.title}</h1><div class="inline">${check(e,true)}${drawer?`<a class="tool" data-page href="${page(e)}">Full page ${icon('arrow-up-right',16)}</a>`:''}</div>${info(e,drawer)}</div></article>`
export const heading=(title,intro)=>`<h1>${title}</h1><p class="lead">${intro}</p>`
export function movies(){
 const films=titles.filter(e=>e.format==='Film').sort((a,b)=>a.release.localeCompare(b.release))
 const other=films.filter(e=>e.related).length
 return heading('Marvel Movies',`${films.length-other} MCU films and ${other} other Marvel adaptations in US release order. The other films have their own continuities.`)+
 `<div class="inline"><div class="tabs" aria-label="Movie collection">${[['All Marvel',films.length],['MCU',films.length-other],['Other Marvel',other]].map(([name,count],i)=>`<button data-library="${name}" aria-pressed="${!i}">${name} (${count})</button>`).join('')}</div>
 <a id="film-timeline" class="tool" href="/?view=release&format=Film&collection=All+Marvel">${icon('git-branch')} View on timeline</a></div>
 <input type="search" id="film-search" placeholder="Search titles, characters or universes" aria-label="Search movies">
 <p id="film-results" role="status"></p>
 ${films.map(e=>`<div data-movie="${e.id}">${row(e,date(e.release)+' · '+(e.related?e.world:'MCU · Phase '+e.phase))}</div>`).join('')}`
}
export const character=id=>{
 const [name,alias,img,team]=characters[id], group=appearances(id)
 return `<a class="back" href="/characters/">← Characters</a><div class="portrait">${pic(art(img),true)}<div>${heading(name,heroDot(id)+" "+alias+' · '+team)}<small>${unique(group.map(e=>e.world)).join(' · ')}</small></div></div>
 <a class="btn" href="/?character=${id}">${hasFilm(id)?icon('git-branch')+' Follow on timeline':'View appearances on timeline'}</a>
 <h2>Appearances</h2><div class="tabs"><button data-order="story" aria-pressed="true">Story Order</button><button data-order="release" aria-pressed="false">Release Order</button></div>
 <div id="appearances" data-id="${id}">${group.map(e=>row(e)).join('')}</div>`
}
export const directory=()=>heading('Characters','Choose a character to see their appearances. A colored dot marks a hero with their own movie.')+`<input type="search" id="people" aria-label="Search characters" placeholder="Search by name, alias or team"><div class="grid">${Object.entries(characters).map(([id,[name,alias,img,team]])=>`<a data-person="${id}" href="/characters/${id}/">${pic(art(img))}<strong>${heroDot(id)} ${name}</strong><small>${alias}</small></a>`).join('')}</div><p id="noPeople" role="status" hidden>No matches. Try a name or team.</p>`
export const guide=()=>heading('Watch Guide','Release order follows premieres and preserves the original reveals. Story order follows the events in each world, including prequels.')+
 `<div class="inline"><a class="tool" href="/?view=release">Release Order ↗</a><a class="tool" href="/">Story Order ↗</a><a class="tool" href="#upcoming">Upcoming ↓</a></div>`+
 guides.map(([name,desc,items],i)=>`<details class="guide" ${i?'':'open'}><summary>${name}<small>${desc}</small><span data-guide="${i}"></span></summary>${Object.entries(items).map(([id,note])=>row(byId[id],note)).join('')}</details>`).join('')+
 `<h2 id="upcoming">Release calendar</h2>${upcoming.map(x=>`<div class="box"><h3>${x.name}</h3><b data-countdown="${x.date||''}"></b><p>${x.date?date(x.date)+' · US theaters · Eastern time':'Date unconfirmed'}</p><small><a href="${x.source}">Disney Movies</a> · Updated ${date(x.reviewed)}</small></div>`).join('')}`
export const about=()=>heading('About Nexus',disclaimer)+`<p>Follow a character, trace an Infinity Stone or work through the films with a friend. Nexus maps a selection of Marvel screen stories using illustrated symbols for each hero and world.</p><p>Start with Story Order for the main continuity. Multiverse collects crossovers and separate worlds. Heroes with their own films have colored lines. Select a line or pick a hero in the legend to follow their appearances. At a shared circle, open the character list to switch paths.</p><div class="inline"><a class="tool" href="/sources/">Sources & corrections</a><a class="tool" href="/faq/">FAQ</a><a class="tool" href="/contact/">Contact</a></div>`
export const sourcePage=()=>heading('Sources & corrections','Release dates refer to US premieres. Years in the story are estimates based on the main events in each title.')+`<h2>Story order</h2><p>We use the films and series themselves alongside the <a href="${sources.order}">Disney+ watch guide</a>. Branches are editorial groupings. Stories outside ordinary time follow the event that introduces them or their preceding season. Some simultaneous events appear in sequence for readability.</p><h2>Movie coverage</h2><p>The <a href="/movies/">movie library</a> includes MCU films through <a href="https://www.sonypictures.com/movies/spidermanbrandnewday">Spider-Man: Brand New Day</a> and a separate selection of Marvel Comics adaptations. We checked the <a href="${sources.mcu}">MCU film list</a> and the <a href="${sources.adaptations}">broader adaptations list</a> alongside <a href="${sources.sony}">Sony Pictures</a> and Disney. The collection excludes unreleased titles, TV movies and most direct-to-video releases.</p><p>Read down the timeline for viewing order. Colored lines trace heroes who lead their own film, including named co-leads. The Characters directory also lists supporting characters and team members. Lines meeting at a circle indicate a shared title, even when the characters appear in different scenes. Profiles and paths cover key appearances and may omit cameos. For crossover rosters, see the cast lists for <a href="https://en.wikipedia.org/wiki/The_Avengers_(2012_film)#Cast">The Avengers</a>, <a href="https://en.wikipedia.org/wiki/Avengers:_Infinity_War#Cast">Infinity War</a> and <a href="https://en.wikipedia.org/wiki/Avengers:_Endgame#Cast">Endgame</a>. A character profile can include versions of that character from different worlds. Placing two releases beside each other does not make them sequels. Within a broad decade, release year helps break ties.</p><h2>Catalog</h2><p><a href="${sources.films}">Marvel movies</a> · <a href="${sources.shows}">Marvel series</a> · <a href="${sources.people}">Marvel characters</a> · <a href="${upcoming[0].source}">Disney release calendar</a></p><h2>Artwork & credits</h2><p>The original symbolic illustrations and cosmic landscape were generated with OpenAI ImageGen. No film artwork is used. Icons by <a href="/lucide.txt">Lucide</a>. <a href="/inter.txt">Inter</a> and <a href="/barlow.txt">Barlow Condensed</a> are distributed under the SIL Open Font License. Thanks to <a href="https://sacredtimeline.in/">Sacred Timeline</a> for the branching timeline concept.</p><a class="btn" href="/contact/">Suggest a correction</a>`
export const faqPage=()=>heading('FAQ','Exploring the timeline')+faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')
export const contact=(privateInbox=true)=>heading('Contact','Send a correction or suggest a story. Include a source for any timeline changes.')+(privateInbox?
 `<noscript>${recovery('Sending a suggestion')}</noscript><form id="contact" method="post" action="/api/corrections" class="box"><label>Title or topic<input required name="topic" maxlength="100"></label><label>Suggestion and sources<textarea required name="message" rows="6" maxlength="1200"></textarea></label><button class="btn">${icon('mail')} Submit suggestion</button><p><small role="status" id="response">Your message is stored privately for review. Leave out personal information.</small></p></form>`:
 `<section class="box"><h2>Suggest a correction</h2><p>We track suggestions on GitHub. You’ll need a GitHub account to post. Issues are public, so leave out personal information.</p><a class="btn" href="https://github.com/Chaitanya070/marvel/issues/new">Open a public issue ${icon('arrow-up-right',16)}</a></section>`)
