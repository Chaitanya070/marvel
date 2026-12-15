import {moreStories,otherMovies,otherWorlds,newCharacters} from './library.mjs'
import {moreHeroes,teamAppearances} from './heroes.mjs'
export const reviewed = '2026-12-15'
export const sources = {
  order:'https://www.disneyplus.com/explore/articles/marvel-movies-in-order',
  adaptations:'https://en.wikipedia.org/wiki/List_of_films_based_on_Marvel_Comics_publications',
  mcu:'https://en.wikipedia.org/wiki/List_of_Marvel_Cinematic_Universe_films',
  sony:'https://www.sonypictures.com/movies',
  films:'https://www.marvel.com/movies',
  shows:'https://www.marvel.com/tv-shows',
  people:'https://www.marvel.com/characters'
}
export const upcoming = [
  {name:'Avengers: Doomsday', date:'2026-12-18', source:'https://movies.disney.com/avengers-doomsday', reviewed}
]
export const universes = {
  ...otherWorlds,
  'Earth-616':'Primary MCU continuity. Some of these stories also visit other worlds.',
  'TVA':'Outside ordinary time. The TVA tracks branches created by choices and time travel.',
  'Branches':'Alternate histories that diverge from familiar MCU events.',
  'Earth-10005':'A separate mutant continuity. The TVA connects Wade’s world to the wider multiverse.',
  'Earth-828':'The Fantastic Four live on a separate, retro-futuristic Earth. Its 1960s run parallel to the main timeline.'
}
export const branches = {
  raimi:['Raimi’s Spider-Man','#ff5363'],
  webb:['The Amazing Spider-Man','#559eff'],
  ffOriginal:['Fantastic Four (2005)','#45dcec'],
  ffReboot:['Fantastic Four (2015)','#45dcec'],
  vintageHulk:['Hulk (2003)','#52d689'],
  frank04:['Punisher (2004)','#a4b6ca'],
  zone:['Punisher: War Zone','#a4b6ca'],
  redSuit:['Daredevil films','#ff5363'],
  spider:['Spider-Man','#ff5363'],
  pym:['Ant-Man & Wasp','#ff7958'],
  venom:['Sony’s Spider-Man Universe','#b697fa'],
  blade:['Blade','#ff5363'],
  rider:['Ghost Rider','#ff934a'],
  punisher:['Punisher','#a4b6ca'],
  knights:['Daredevil & Elektra','#ff5363'],
  miles:['Spider-Verse','#ff5363'],
  baymax:['Big Hero 6','#45dcec'],
  howard:['Howard the Duck','#ffba41'],
  eternals:['Eternals','#ffba41'],
  hollywood:['Wonder Man','#ffc062'],
  cap:['Captain America','#559eff',-2],
  cosmic:['Cosmic origins & Stones','#ffba41',2],
  stark:['Iron Man & Avengers','#ff4958',0],
  hulk:['Hulk','#52d689',3],
  thor:['Asgard & Thor','#45dcec',-3],
  guardians:['Guardians of the Galaxy','#ffba41',2],
  panther:['Wakanda','#bf91ff',-4],
  loki:['Loki & TVA','#52d689',3],
  multi:['Multiverse','#bf91ff',-1],
  x:['X-Men & mutants','#ffba41',4],
  four:['Fantastic Four','#45dcec',-4],
  street:['Street heroes','#559eff',1],
  mystic:['Mystic arts','#bf91ff',-1]
}
export const stones = {Space:'#4e9aff',Mind:'#ffda40',Reality:'#ff4855',Power:'#b68aff',Time:'#51da82',Soul:'#ffa454'}
export const characters = {
  ...moreHeroes,
  ...newCharacters,
  steve:['Steve Rogers','Captain America',1,'Avengers'],
  carol:['Carol Danvers','Captain Marvel',2,'Starforce'],
  tony:['Tony Stark','Iron Man',3,'Avengers'],
  bruce:['Bruce Banner','Hulk',4,'Avengers'],
  thor:['Thor','God of Thunder',5,'Avengers'],
  nat:['Natasha Romanoff','Black Widow',6,'Avengers'],
  nick:['Nick Fury','Director Fury',7,'S.H.I.E.L.D.'],
  peter:['Peter Quill','Star-Lord',8,'Guardians of the Galaxy'],
  scott:['Scott Lang','Ant-Man',9,'Avengers'],
  spidey:['Peter Parker','Spider-Man',10,'Avengers'],
  king:['T’Challa','Black Panther',11,'Wakanda'],
  strange:['Stephen Strange','Doctor Strange',12,'Masters of the Mystic Arts'],
  bucky:['Bucky Barnes','Winter Soldier',1,'Thunderbolts'],
  peggy:['Peggy Carter','Agent Carter',14,'S.H.I.E.L.D.'],
  loki:['Loki','God of Mischief',15,'TVA'],
  wanda:['Wanda Maximoff','Scarlet Witch',16,'Avengers'],
  vision:['Vision','The synthezoid',13,'Avengers'],
  wade:['Wade Wilson','Deadpool',17,'X-Force'],
  logan:['Logan','Wolverine',17,'X-Men'],
  reed:['Reed Richards','Mister Fantastic',18,'Fantastic Four'],
  sue:['Sue Storm','Invisible Woman',18,'Fantastic Four'],
  thanos:['Thanos','Mad Titan',19,'Black Order'],
  shang:['Shang-Chi','Master of Kung Fu',20,'Ta Lo'],
  jack:['Jack Russell','Werewolf by Night',21,'Monster hunters'],
  marc:['Marc Spector','Moon Knight',22,'Ennead'],
  clint:['Clint Barton','Hawkeye',7,'Avengers'],
  sam:['Sam Wilson','Falcon / Captain America',1,'Avengers'],
  shuri:['Shuri','Princess of Wakanda',11,'Wakanda'],
  rocket:['Rocket','Rocket Raccoon',8,'Guardians of the Galaxy'],
  hope:['Hope van Dyne','Wasp',9,'Pym family'],
  kamala:['Kamala Khan','Ms. Marvel',2,'The Marvels'],
  yelena:['Yelena Belova','Black Widow',6,'Thunderbolts']
}
export const list = s => s ? s.split(',') : []
export const unique = arr => [...new Set(arr)]
export const sagas = ['Related stories','Infinity Saga','Multiverse Saga']
export const art = id => '/assets/'+id+'.webp'
export const allStones = Object.keys(stones).join(',')
export const events = []
// Insert entries in narrative order. Leave year-level placements approximate.
function add(id,title,when,release,phase,threads,artId,cast,teams,items,synopsis,spoiler,format='Film',world='Earth-616',bridge=''){
  const paths=list(threads), people=list(cast), artifacts=list(items)
  const saga = phase ? sagas[phase<=3?1:2] : format==='Lore'?'Origins':sagas[0]
  const source = format==='Series'||format==='Special'?sources.shows:sources.films
  events.push({id,slug:id,title,when,release,phase,saga,paths,people,teams:list(teams),artifacts,synopsis,spoiler,format,world,bridge,
    artwork:art(artId),credit:'Nexus original AI artwork',fallback:art(13),source,reviewed,
    note:world==='Earth-616'?'Approximate placement by main story. Flashbacks and credits may fall elsewhere.':'Parallel story. Placement relative to Earth-616 is approximate.',
    keywords:[title,when,release,format,saga,world,teams,items,bridge,...paths.map(p=>branches[p][0]),...people.flatMap(p=>characters[p].slice(0,2))].join(' ').toLowerCase()})
}
add('origins','Birth of the Infinity Stones','Big Bang',null,0,'cosmic',13,'','',''+allStones,'Six singularities take shape as the universe begins. Each governs a different aspect of existence.','The Collector explains their origin on Knowhere.','Lore')
add('aether','The Dark Elves fall','Ancient past',null,0,'thor,cosmic',24,'','Asgard','Reality,Aether','Asgard faces the Dark Elves during an ancient alignment of the realms.','Bor hides the Aether where Malekith cannot reach it.','Lore')
add('first-avenger','Captain America: The First Avenger','1943–1945','2011-07-22',1,'cap,cosmic',1,'steve,peggy,bucky','Howling Commandos,HYDRA','Space,Tesseract,Vibranium shield','Steve Rogers volunteers for an experiment that takes him from the streets of Brooklyn to the front lines of World War II.','Steve goes into the ice. Howard Stark recovers the Tesseract from the ocean.')
add('first-steps','The Fantastic Four: First Steps','1960s','2025-07-25',6,'four,multi',18,'reed,sue','Fantastic Four','','Four explorers defend their retro-futuristic Earth against a visitor from beyond the stars.','The family sends Galactus through a portal.','Film','Earth-828','A parallel Earth with its own history and technology.')
add('captain-marvel','Captain Marvel','1995','2019-03-08',3,'cosmic',2,'carol,nick','Starforce,S.H.I.E.L.D.','Space,Tesseract','A Kree warrior crash-lands in Los Angeles and follows clues to a past she can barely remember.','Carol learns the source of her powers. Goose returns the Tesseract to Fury’s office.')
add('initiative','The Avengers Initiative','1995',null,0,'stark,cosmic',14,'nick,carol','S.H.I.E.L.D.','Pager','Nick Fury considers how Earth might respond to a threat from space.','Carol’s old callsign gives Fury a name for his initiative.','Lore')
add('iron-man','Iron Man','2008','2008-05-02',1,'stark',3,'tony,nick','Stark Industries','Arc reactor','After a kidnapping, engineer Tony Stark turns a life-saving invention into a suit of armor.','Tony goes public with his identity and meets Nick Fury.')
add('iron-man-2','Iron Man 2','2010','2010-05-07',1,'stark',25,'tony,nat,nick','Stark Industries,S.H.I.E.L.D.','Arc reactor','With the world watching, Tony faces a rival inventor and a dangerous flaw in his power source.','A message from Howard helps Tony synthesize a new element.')
add('hulk','The Incredible Hulk','2010','2008-06-13',1,'hulk,stark',4,'bruce,tony','U.S. Army','Gamma serum','Bruce Banner searches for a cure while staying one step ahead of a military pursuit.','Bruce unleashes the Hulk to stop the Abomination in Harlem.')
add('thor','Thor','2010','2011-05-06',1,'thor',5,'thor,loki,clint','Asgard,S.H.I.E.L.D.','Mjolnir','A reckless prince lands in New Mexico without the power that once defined him.','Thor proves worthy and breaks the Bifrost to save Jotunheim.')
add('avengers','The Avengers','2012','2012-05-04',1,'stark,cap,hulk,thor,cosmic',7,'steve,tony,thor,bruce,nat,clint,nick,loki','Avengers,S.H.I.E.L.D.','Space,Mind,Tesseract,Scepter','A stolen cube forces Nick Fury to assemble a team of heroes who have never fought together.','Thor takes Loki and the Tesseract back to Asgard. The scepter stays on Earth.')
add('iron-man-3','Iron Man 3','2012','2013-05-03',2,'stark',26,'tony','Stark Industries','Extremis','Tony tries to rebuild his life after New York as a string of explosions threatens those close to him.','Tony destroys his suits and has the shrapnel removed.')
add('dark-world','Thor: The Dark World','2013','2013-11-08',2,'thor,cosmic',48,'thor,loki','Asgard','Reality,Aether','Jane Foster discovers an ancient force just as the boundaries between realms start to weaken.','Asgard entrusts the Aether to the Collector.')
add('winter-soldier','Captain America: The Winter Soldier','2014','2014-04-04',2,'cap',27,'steve,nat,bucky,sam,nick','S.H.I.E.L.D.,HYDRA','Vibranium shield','A conspiracy in Washington sends Steve and Natasha on the run from an assassin with a familiar face.','Bucky rescues Steve as S.H.I.E.L.D. collapses.')
add('guardians','Guardians of the Galaxy','2014','2014-08-01',2,'guardians,cosmic',8,'peter,rocket,thanos','Guardians of the Galaxy,Nova Corps','Power,Orb','Peter Quill steals a mysterious orb and finds himself sharing a prison cell with his pursuers.','The Guardians entrust the Orb to the Nova Corps on Xandar.')
add('guardians-2','Guardians of the Galaxy Vol. 2','2014','2017-05-05',3,'guardians',28,'peter,rocket','Guardians of the Galaxy','','An unexpected visitor offers Peter answers about his family and a strange new home.','Yondu gives his life to protect Peter.')
add('ultron','Avengers: Age of Ultron','2015','2015-05-01',2,'stark,cap,thor,hulk',29,'tony,steve,thor,bruce,wanda,vision,clint,nat','Avengers,HYDRA','Mind,Scepter','Tony and Bruce experiment with a peacekeeping program that develops its own idea of peace.','The Stone inside the scepter becomes part of Vision.')
add('ant-man','Ant-Man','2015','2015-07-17',2,'street',9,'scott,hope,sam','Pym Technologies','Pym particles','A master thief gets a second chance with a suit that lets him slip through the smallest gaps.','Scott returns from the Quantum Realm.')
add('civil-war','Captain America: Civil War','2016','2016-05-06',3,'cap,stark,panther,street',30,'steve,tony,bucky,nat,sam,king,spidey,wanda,vision,scott,clint','Avengers','Mind,Vibranium shield','A proposal to regulate superheroes tests the friendship between Steve Rogers and Tony Stark.','The team splits and Bucky takes refuge in Wakanda.')
add('black-widow','Black Widow','2016','2021-07-09',4,'cap',6,'nat,yelena','Red Room','Red Dust','Natasha reunites with the family she left behind to confront a program from her past.','Yelena helps free the Widows.')
add('black-panther','Black Panther','2016','2018-02-16',3,'panther',11,'king,shuri','Wakanda,Dora Milaje','Vibranium','T’Challa returns to Wakanda for his coronation as an outsider challenges his claim.','Wakanda opens an outreach center in Oakland.')
add('homecoming','Spider-Man: Homecoming','2016','2017-07-07',3,'street,stark',10,'spidey,tony','Stark Industries','Stark suit','Peter balances high school with a neighborhood investigation into salvaged alien technology.','Peter chooses to remain a neighborhood hero.')
add('strange','Doctor Strange','2016–2017','2016-11-04',3,'mystic',12,'strange','Masters of the Mystic Arts','Time,Eye of Agamotto','A surgeon travels to Kathmandu seeking a cure and discovers a different way to use his hands.','Strange traps Dormammu in a time loop and returns the Eye to Kamar-Taj.','Film','Earth-616','The mystic arts open a path to other dimensions.')
add('ragnarok','Thor: Ragnarok','2017','2017-11-03',3,'thor,hulk',24,'thor,loki,bruce,strange','Revengers,Asgard','Space,Tesseract,Mjolnir','Stranded on Sakaar, Thor races to get home before an ancient prophecy comes true.','Loki removes the Tesseract from the vault before Asgard falls.')
add('wasp','Ant-Man and the Wasp','2018','2018-07-06',3,'street',31,'scott,hope','Pym Technologies','Pym particles','Hope needs Scott’s help to recover a missing member of the Pym family.','Scott becomes stranded in the Quantum Realm.')
add('infinity-war','Avengers: Infinity War','2018','2018-04-27',3,'stark,cap,panther,guardians,thor,mystic,cosmic,hulk',19,'thanos,tony,steve,thor,loki,bruce,wanda,vision,spidey,strange,peter,rocket,king,shuri,nat,sam,bucky','Avengers,Guardians of the Galaxy,Black Order',allStones+',Infinity Gauntlet','Thanos pursues six Stones across the galaxy. Earth’s heroes must fight on several fronts.','Thanos completes the Gauntlet and erases half of all life.')
add('endgame','Avengers: Endgame','2018–2023','2019-04-26',3,'stark,cap,thor,guardians,hulk,street,cosmic,multi',32,'steve,tony,thor,bruce,nat,clint,scott,carol,rocket,spidey,king,sam,wanda,bucky,strange,peter,loki,thanos','Avengers,Guardians of the Galaxy',allStones+',Nano Gauntlet','Scattered allies regroup for one last attempt to undo the damage left by Thanos.','Bruce restores the missing. Tony defeats Thanos and Steve returns the borrowed Stones.','Film','Earth-616','Trips to earlier years create branching histories.')
add('loki','Loki · Season 1','Outside time','2021-06-09',4,'loki,multi',15,'loki','TVA','Tesseract,TemPad','An unexpected detour lands Loki in the custody of the Time Variance Authority.','Sylvie kills He Who Remains and the timeline branches.','Series','TVA','Follows a version of Loki who escapes the 2012 time heist.')
add('what-if','What If…? · Season 1','Parallel eras','2021-08-11',4,'multi,cap',23,'peggy,thor,strange','Guardians of the Multiverse',allStones,'The Watcher explores how one different choice can change an entire world.','The Watcher recruits heroes from multiple worlds against Ultron.','Series','Branches','Each episode starts from a different turning point.')
add('wanda','WandaVision','2023','2021-01-15',4,'mystic,stark',16,'wanda,vision','S.W.O.R.D.','Darkhold','Wanda and Vision settle into a suburban life that keeps changing decades.','Wanda releases Westview and takes the Darkhold.','Series')
add('falcon','The Falcon and the Winter Soldier','2024','2021-03-19',4,'cap',35,'sam,bucky','Avengers','Vibranium shield','Sam and Bucky grapple with what it means to carry Steve’s shield.','Sam accepts the role of Captain America.','Series')
add('shang-chi','Shang-Chi and the Legend of the Ten Rings','2024','2021-09-03',4,'mystic',20,'shang,bruce,carol','Ten Rings','Ten Rings','A valet in San Francisco finds his family history catching up with him.','Shang-Chi inherits the rings from his father.')
add('far-from-home','Spider-Man: Far From Home','2024','2019-07-02',3,'street',44,'spidey,nick','S.H.I.E.L.D.','EDITH','Peter’s class trip to Europe is interrupted by elemental creatures.','Mysterio exposes Peter’s identity.')
add('no-way-home','Spider-Man: No Way Home','2024','2021-12-17',4,'street,multi,mystic',36,'spidey,strange','Masters of the Mystic Arts','Macchina di Kadavus','Peter asks Doctor Strange for help restoring his private life.','Peter meets two alternate versions of himself.','Film','Earth-616','A spell pulls visitors from other Spider-Man realities into New York.')
add('madness','Doctor Strange in the Multiverse of Madness','2024','2022-05-06',4,'multi,mystic',34,'strange,wanda,reed','Illuminati','Darkhold,Book of Vishanti','A teenager who can travel between worlds asks Strange for protection.','Wanda destroys the Darkhold across realities.','Film','Earth-616','The journey visits Earth-838 and its Illuminati.')
add('hawkeye','Hawkeye','2024','2021-11-24',4,'street,cap',37,'clint,yelena','Tracksuit Mafia','Ronin suit','An ambitious young archer complicates Clint’s plans for Christmas.','Clint burns the Ronin suit.','Series')
add('deadpool','Deadpool & Wolverine','2024','2024-07-26',5,'x,loki,multi',17,'wade,logan','X-Men,TVA','TemPad','Wade Wilson needs a reluctant Wolverine to help save his world.','The pair stop the Time Ripper together.','Film','Earth-10005','Wade crosses realities looking for a Wolverine variant.')
add('moon-knight','Moon Knight','2025','2022-03-30',4,'mystic',22,'marc','Ennead','Scarab','A museum employee investigates missing time and an ancient Egyptian mystery.','Marc and Steven learn to navigate their shared life.','Series')
add('wakanda-forever','Black Panther: Wakanda Forever','2025','2022-11-11',4,'panther',39,'shuri','Wakanda,Talokan','Vibranium','Wakanda faces pressure from the surface and a new power beneath the ocean.','Shuri takes the mantle of Black Panther.')
add('ms-marvel','Ms. Marvel','2025','2022-06-08',4,'cosmic',38,'kamala,carol','Clandestines','Quantum Band','A teenager in Jersey City discovers that a family heirloom can turn light into solid shapes.','Kamala unexpectedly trades places with Carol.','Series')
add('love-thunder','Thor: Love and Thunder','2025','2022-07-08',4,'thor,guardians',46,'thor,peter,rocket','Asgard,Guardians of the Galaxy','Mjolnir,Stormbreaker','A threat to the gods interrupts Thor’s search for inner peace.','Thor becomes a guardian to Gorr’s daughter.')
add('werewolf','Werewolf by Night','Est. 2025','2022-10-07',4,'mystic',21,'jack','Monster hunters','Bloodstone','Hunters gather at a remote manor to compete for a powerful relic.','Jack is there to rescue the hunted creature.','Special')
add('holiday','The Guardians of the Galaxy Holiday Special','2025','2022-11-25',4,'guardians',43,'peter,rocket','Guardians of the Galaxy','','The Guardians look for a Christmas gift that could cheer up Peter.','Mantis tells Peter they are siblings.','Special')
add('quantumania','Ant-Man and the Wasp: Quantumania','2026','2023-02-17',5,'street,multi',45,'scott,hope','Pym family','Pym particles','An experimental device pulls Scott’s family into the Quantum Realm.','Kang is pulled into the multiversal engine.','Film','Earth-616','A traveler from another timeline is trapped in the Quantum Realm.')
add('guardians-3','Guardians of the Galaxy Vol. 3','2026','2023-05-05',5,'guardians',42,'peter,rocket','Guardians of the Galaxy','','Rocket’s past sends his friends racing across the galaxy.','Rocket becomes captain of a new team.')
add('marvels','The Marvels','2026','2023-11-10',5,'cosmic,multi',40,'carol,kamala,nick','The Marvels','Quantum Bands','Three heroes switch places whenever they use their powers.','Monica wakes up in another universe.','Film','Earth-616','Damaged jump points tear a hole between realities.')
add('loki-2','Loki · Season 2','Outside time','2023-10-05',5,'loki,multi',33,'loki','TVA','Temporal Loom','Loki races through the history of the TVA to protect its branches.','Loki holds the branches together himself.','Series','TVA','Picks up after the first season outside linear time.')
add('brave-new-world','Captain America: Brave New World','Est. 2027','2025-02-14',5,'cap,hulk',47,'sam,bucky','U.S. Air Force','Vibranium shield,Adamantium','Sam Wilson investigates an international incident that reaches the White House.','Sam talks Ross down during their confrontation.')
add('thunderbolts','Thunderbolts*','Est. 2027','2025-05-02',5,'cap,stark',41,'yelena,bucky','Thunderbolts','','A group of operatives discover their assignments are part of a trap.','Valentina introduces the team as the New Avengers.')
// Place each new MCU entry before a named story. Keep IDs stable for saved watches.
for(const [before,args,source] of moreStories){
  add(...args)
  const entry=events.pop()
  if(source)entry.source=source
  const index=before?events.findIndex(e=>e.id===before):events.length
  if(index<0)throw Error('Missing story anchor '+before)
  events.splice(index,0,entry)
}
const sourceByTitle={
  'infinity-war':'https://movies.disney.com/avengers-infinity-war',
  endgame:'https://movies.disney.com/avengers-endgame',
  avengers:'https://en.wikipedia.org/wiki/The_Avengers_(2012_film)',
  'iron-man':'https://en.wikipedia.org/wiki/Iron_Man_(2008_film)',
  'captain-marvel':'https://en.wikipedia.org/wiki/Captain_Marvel_(film)',
  initiative:'https://en.wikipedia.org/wiki/Captain_Marvel_(film)#Plot'
}
for(const e of events)if(sourceByTitle[e.id])e.source=sourceByTitle[e.id]
const filmBranches={
  'Raimi trilogy':'raimi','Amazing Spider-Man':'webb','Spider-Verse':'miles',
  'Fantastic Four':'ffOriginal','F4 reboot':'ffReboot','Hulk (2003)':'vintageHulk',
  'Punisher (2004)':'frank04','War Zone':'zone','Daredevil films':'redSuit'
}
const groupsByFilm={
 'x-first':'X-Men,Hellfire Club','x-future':'X-Men','origins-logan':'Team X',
 apocalypse:'X-Men,Four Horsemen',phoenix:'X-Men','x-men':'X-Men,Brotherhood of Mutants',
 x2:'X-Men','last-stand':'X-Men,Brotherhood of Mutants','new-mutants':'New Mutants',
 'ff-2005':'Fantastic Four',surfer:'Fantastic Four','ff-2015':'Fantastic Four',
 'big-hero-6':'Big Hero 6','blade-2':'Bloodpack',trinity:'Nightstalkers',
 'deadpool-2':'X-Force,X-Men',across:'Spider Society',elektra:'The Hand'
}
for(const [id,title,release,world,when,path,image,people,synopsis,spoiler,source,teams=groupsByFilm[id]] of otherMovies){
  add(id,title,when,release,0,filmBranches[world]||path,image,people,teams,'',synopsis,spoiler,'Film',world)
  const entry=events.at(-1)
  entry.related=true
  entry.source=source||sources.adaptations
  entry.note=universes[world]+' Dates are approximate within this continuity.'
}
// Order parallel worlds by their main era without implying a shared history.
const rank=e=>/^\d{4}s$/.test(e.when)&&e.related
  ?Math.min(Number(e.when.slice(0,4))+9,Number(e.release.slice(0,4)))
  :Number(e.when.match(/\d{4}/)?.[0]||e.release?.slice(0,4)||0)
for(const movie of events.filter(e=>e.related)){
  events.splice(events.indexOf(movie),1)
  const next=events.findIndex(e=>(e.related?rank(e):Number(e.when.match(/\d{4}/)?.[0]))>rank(movie))
  events.splice(next<0?events.length:next,0,movie)
}
const featured={
  ...teamAppearances,
  jean:[...(teamAppearances.jean||[]),'brand-new-day'],
  groot:['guardians','guardians-2','infinity-war','endgame','love-thunder','holiday','guardians-3'],
  agatha:['wanda'],maya:['hawkeye'],riri:['wakanda-forever'],matt:['no-way-home'],
  blade:['deadpool'],elektra:['deadpool'],charles:['madness']
}
for(const e of events){
  for(const [person,ids] of Object.entries(featured)){
    if(ids.includes(e.id)&&!e.people.includes(person)){
      e.people.push(person)
      e.keywords+=' '+characters[person].slice(0,2).join(' ')
    }
  }
  if(!e.related){
    if(e.id==='no-way-home')e.paths.push('raimi','webb')
    if(e.id==='deadpool')e.paths.push('blade','redSuit')
    if(e.people.includes('spidey')&&!e.paths.includes('spider'))e.paths[e.title.startsWith('Spider-Man')?'unshift':'push']('spider')
    if(e.people.includes('scott'))e.paths[e.title.startsWith('Ant-Man')?'unshift':'push']('pym')
    if(e.paths.includes('street')&&['spider','pym'].includes(e.paths[0]))e.paths=e.paths.filter(p=>p!=='street')
  }
  e.keywords+=' '+e.paths.map(p=>branches[p][0]).join(' ')+' '+(e.related?'Other Marvel':'MCU')
}
export const byId=Object.fromEntries(events.map(e=>[e.id,e]))
export const titles=events.filter(e=>e.release)
export const chronological=(a,b)=>(a.release||'').localeCompare(b.release||'')
export const nameOf=id=>characters[id][0]
export const artifactName=a=>stones[a]?a+' Stone':a
export const appearances=id=>titles.filter(e=>e.people.includes(id))
