import {test,expect} from '@playwright/test'
import {events,characters,byId} from '../src/catalog.mjs'
import {heroInk,hasFilm,leadFilms} from '../src/heroes.mjs'
import {intervals,participants} from '../src/routes.mjs'
import {select} from '../src/graph.mjs'
import fs from 'node:fs/promises'
const action=(p,k)=>p.locator('[data-action="'+k+'"]').first().click()
test('catalog and crawlable pages',async({request})=>{
 for(const e of events){
   const page=await request.get('/event/'+e.id+'/')
   expect(page.ok()).toBeTruthy()
   expect(await page.text()).toContain(e.synopsis)
   expect((await request.head(e.artwork)).ok()).toBeTruthy()
   for(const id of e.people)expect(characters[id]).toBeDefined()
 }
})
test('timeline, filters, watch progress, navigation',async({page:p})=>{
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto('/')
 await expect(p.locator('.event').first()).toContainText('Captain America')
 await p.locator('.event').first().click()
 await expect(p.locator('dialog')).toBeVisible()
 await expect(p.locator('dialog .outcome').first()).not.toHaveAttribute('open','')
 await p.locator('dialog .watch').click()
 await p.keyboard.press('Escape')
 await p.reload()
 await expect(p.locator('.node .check').first()).toHaveAttribute('aria-pressed','true')
 await action(p,'progress')
 await p.locator('[data-group="guide"]').click()
 await expect(p.locator('dialog')).toContainText('1 / 6')
 await action(p,'confirm');await action(p,'erase');await action(p,'close')
 await p.locator('[data-mode="release"]').click()
 await expect(p.locator('.event').first()).toContainText('Iron Man')
 await action(p,'filter')
 await p.selectOption('select[name="format"]','Special')
 await p.locator('#filters .btn').click()
 await expect(p.locator('.event')).toHaveCount(3)
 await p.locator('.event').first().click()
 await p.locator('[data-page]').click()
 await expect(p.locator('main h1')).toContainText('Werewolf')
 await p.locator('#back').click()
 await expect(p.locator('.event')).toHaveCount(3)
 await p.locator('[data-mode="stones"]').click()
 await p.locator('[data-stone="Soul"]').click()
 await action(p,'journey')
 await expect(p.locator('dialog')).toContainText('Vormir')
 await action(p,'close')
 await p.locator('[data-mode="multi"]').click()
 await expect(p.locator('.event').first()).toContainText('Earth-828')
 await p.locator('[data-mode="story"]').click()
 await action(p,'lore')
 await expect(p.locator('.event').first()).toContainText('Birth')
 await action(p,'safe')
 await p.locator('.event').first().click()
 await expect(p.locator('dialog .outcome').first()).toHaveAttribute('open','')
 expect(errors).toEqual([])
})
test('zoom, pan, keyboard, themes and search', async({page:p})=>{
 await p.goto('/')
 await action(p,'in')
 await expect(p.locator('#percent')).toHaveText('110%')
 await action(p,'fit')
 await action(p,'reset')
 await action(p,'expand')
 const vp=p.locator('#viewport')
 await p.mouse.move(160,470);await p.mouse.down();await p.mouse.move(160,250,{steps:10});await p.mouse.up()
 expect(await vp.evaluate(v=>v.scrollTop)).toBeGreaterThan(100)
 await p.keyboard.press('Escape')
 await p.keyboard.press('ArrowDown')
 await expect(p.locator('.event:focus')).toHaveCount(1)
 await p.keyboard.press('Enter')
 await action(p,'close')
 await action(p,'theme');await p.locator('[data-theme-choice="light"]').click()
 await expect(p.locator('html')).toHaveAttribute('data-theme','light')
 await p.keyboard.press('/')
 await p.fill('#search','Tesseract')
 await expect(p.locator('dialog')).toContainText('Captain Marvel')
 await p.fill('#search','nonsensezz')
 await expect(p.locator('dialog')).toContainText('No matches')
})
test('single shared hub per row and branch navigation',async({page:p})=>{
 await p.goto('/')
 for(const width of [1295,974,390]){
   await p.setViewportSize({width,height:732})
   await p.waitForTimeout(200)
   const layout=await p.evaluate(()=>{
     const nodes=[...document.querySelectorAll('.node')]
     const paths=[...document.querySelectorAll('.leader')].map(e=>e.getAttribute('d'))
     return {
       axes:new Set(paths.map(d=>d.split(' ')[0])).size,
       rows:new Set(paths.map(d=>d.split(' ')[1].split('H')[0])).size,
       count:nodes.length,
       collisions:nodes.some(n=>{
         const a=n.querySelector('.thread').getBoundingClientRect()
         return nodes.some(m=>{
           const b=m.getBoundingClientRect()
           return b.top<a.bottom&&b.bottom>a.top&&b.left<a.right&&b.right>a.left
         })
       })
     }
   })
   expect(layout.axes).toBe(1)
   expect(layout.rows).toBe(layout.count)
   expect(layout.collisions).toBe(false)
 }
 await p.locator('[data-links="first-avenger"]').click()
 await expect(p.locator('.route')).toHaveCount(2)
 await expect(p.locator('.route').last()).toContainText('Captain Marvel')
 await p.locator('.route a').first().click()
 await expect(p.locator('#context')).toContainText('Captain America')
})
test('only movie heroes receive paths and all cast members keep their profiles',async({page:p})=>{
 for(const [hero,id] of Object.entries(leadFilms)){
   expect(byId[id].format).toBe('Film')
   expect(byId[id].people).toContain(hero)
 }
 const story={view:'story'}
 expect(participants(byId.avengers,story).sort()).toEqual(['bruce','nat','steve','thor','tony'])
 expect(participants(byId.wasp,story)).toEqual(['scott','hope'])
 expect(participants(byId.guardians,story)).toEqual([])
 await p.goto('/#avengers')
 await expect(p.locator('[data-links="avengers"]')).toContainText('5 heroes')
 await p.locator('[data-event="avengers"]').click()
 await expect(p.locator('dialog [data-trace]')).toHaveCount(5)
 await expect(p.locator('dialog a[href="/characters/clint/"]')).toHaveCount(1)
 await p.goto('/?character=clint')
 await expect(p.locator('#context')).toContainText('Appearances only')
 await expect(p.locator('#graph [data-event="avengers"]')).toHaveCount(1)
 await expect(p.locator('.strand')).toHaveCount(0)
 await action(p,'legend')
 await expect(p.locator('dialog [data-trace]')).toHaveCount(0)
})
test('each movie hero keeps one unique color and a continuous route across every appearance',()=>{
 expect(new Set(Object.values(heroInk)).size).toEqual(Object.keys(characters).length)
 for(const id of Object.keys(characters))expect(heroInk[id]).toMatch(/^#[a-f0-9]{6}$/i)
 for(const view of ['story','release','multi','stones']){
   const state={view,collection:'All Marvel',lore:true}
   const rows=select(state).map(e=>({e,keys:participants(e,state)}))
   const lines=intervals(rows)
   if(view!=='stones')expect([...new Set(lines.map(l=>l.key))].sort()).toEqual(Object.keys(leadFilms).sort())
   for(const key of new Set(rows.flatMap(r=>r.keys))){
     const indexes=rows.map((row,i)=>row.keys.includes(key)?i:-1).filter(i=>i>=0)
     const edges=lines.filter(l=>l.key===key).sort((a,b)=>a.to-b.to)
     if(indexes.length===1)expect(edges[0]).toMatchObject({origin:true,to:indexes[0]})
     else expect(edges.map(l=>[l.from,l.to])).toEqual(indexes.slice(1).map((x,i)=>[indexes[i],x]))
   }
   for(let i=0;i<rows.length;i++){
     const lanes=lines.filter(l=>l.from<i&&l.to>=i).map(l=>l.lane)
     expect(new Set(lanes).size).toBe(lanes.length)
   }
 }
})
test('Avengers paths converge and split, hover and tap isolate the matching hero',async({page:p})=>{
 await p.setViewportSize({width:974,height:732})
 await p.goto('/#infinity-war')
 for(const id of ['avengers','ultron','civil-war','infinity-war','endgame']){
   const joined=await p.locator('.strand[data-to="'+id+'"],.strand[data-from="'+id+'"]').evaluateAll((lines,id)=>lines.map(line=>{
     const curve=document.querySelector(line.querySelector('use').getAttribute('href'))
     const pt=curve.getPointAtLength(line.dataset.to===id?curve.getTotalLength():0)
     return {id:line.dataset.track,location:[Math.round(pt.x),Math.round(pt.y)].join(',')}
   }),id)
   expect(new Set(joined.map(x=>x.location)).size).toBe(1)
   expect([...new Set(joined.map(x=>x.id))].sort()).toEqual(byId[id].people.filter(hasFilm).sort())
 }
 await expect(p.locator('.strand[data-track="clint"][data-to="infinity-war"]')).toHaveCount(0)
 const line=p.locator('.strand[data-track="tony"][data-from="infinity-war"][data-to="endgame"]')
 const pt=await line.evaluate(g=>{
   const path=document.querySelector(g.querySelector('use').getAttribute('href'))
   const p=path.getPointAtLength(path.getTotalLength()/2).matrixTransform(g.getScreenCTM())
   return [p.x,p.y]
 })
 await p.mouse.move(...pt)
 await expect(p.locator('.trace-tip')).toContainText('Iron Man')
 await p.mouse.click(...pt)
 await expect(p.locator('#tracking')).toContainText('Iron Man')
 await p.mouse.move(0,0)
 await expect(p.locator('.node.lit')).toHaveCount(select({view:'story',character:'tony'}).length)
 await action(p,'nextPath')
 await p.keyboard.press('Escape')
 await expect(p.locator('#tracking')).toBeHidden()
 await p.locator('[data-links="infinity-war"]').click()
 await p.locator('dialog [data-trace="steve"]').click()
 await expect(p.locator('#tracking')).toContainText('Captain America')
 await expect(p.locator('.node.lit [data-event="endgame"]')).toHaveCount(1)
 await expect(p.locator('.node.lit [data-event="wasp"]')).toHaveCount(0)
 await p.locator('#tracking a').click()
 await expect(p.locator('.node:not([data-roster="steve"])')).toHaveCount(0)
 await expect(p.locator('.event').first()).toContainText('The First Avenger')
})
test('movie collections and old watch IDs',async({page:p})=>{
 await p.goto('/')
 await p.evaluate(()=>localStorage.setItem('nexus.watched','["iron-man","avengers"]'))
 await p.goto('/movies/')
 await expect(p.locator('[data-movie]')).toHaveCount(79)
 await expect(p.locator('.check[aria-pressed=true]')).toHaveCount(2)
 await p.locator('[data-library="MCU"]').click()
 await expect(p.locator('[data-movie]:visible')).toHaveCount(38)
 await p.locator('[data-library="Other Marvel"]').click()
 await expect(p.locator('[data-movie]:visible')).toHaveCount(41)
 await p.fill('#film-search','Venom')
 await p.locator('#film-timeline').click()
 await expect(p.locator('#graph')).toContainText('Venom: The Last Dance')
 await expect(p.locator('#graph')).not.toContainText('Iron Man')
})
test('character explorer, guides, quiz and correction form',async({page:p})=>{
 await p.goto('/characters/')
 await p.fill('#people','steve')
 await p.locator('[data-person="steve"]').click()
 await p.locator('[data-order="release"]').click()
 await p.locator('main .btn').click()
 await expect(p.locator('#context')).toContainText('Steve Rogers')
 await p.goto('/watch-guide/')
 await p.locator('.guide').first().locator('.check').first().click()
 await expect(p.locator('[data-guide="0"]')).toContainText('1 / 6')
 await p.goto('/quiz/')
 for(const n of [1,2,0,1,2]){
 await p.locator('[data-answer="'+n+'"]').click()
 await action(p,'next')
 }
 await expect(p.locator('#quiz')).toContainText('5 / 5')
})
test('save a correction to a private test inbox',async({page:p},info)=>{
 const {createSite}=await import('../server.mjs')
 const inbox=info.outputPath('inbox.ndjson')
 const server=createSite(inbox)
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/contact/')
   await p.fill('[name="topic"]','Test');await p.fill('textarea','Test correction')
   await p.locator('#contact button').click()
   await expect(p.locator('#response')).toContainText('saved')
   expect(JSON.parse(await fs.readFile(inbox,'utf8')).message).toEqual('Test correction')
 }finally{server.close()}
})
test('phone and tablet widths',async({browser})=>{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
 await p.goto('http://127.0.0.1:4180/')
 await p.locator('[data-mode="multi"]').tap()
 await p.locator('.event').first().tap()
 await expect(p.locator('dialog h1')).toContainText('First Steps')
 await action(p,'close')
 await p.locator('[data-mode="story"]').tap()
 await p.locator('[data-links="first-avenger"]').tap()
 await p.locator('[data-trace="steve"]').tap()
 await expect(p.locator('#tracking')).toContainText('Captain America')
 await p.locator('[data-action="stopPath"]').tap()
 await expect(p.locator('.lit')).toHaveCount(0)
 await p.locator('[data-action="legend"]').tap()
 await p.locator('[data-trace="tony"]').tap()
 await p.locator('#tracking a').tap()
 await expect(p.locator('#context')).toContainText('Tony Stark')
 await expect(p.locator('.strand:not([data-track="tony"])')).toHaveCount(0)
 await p.locator('[data-remove="character"]').tap()
 for(const width of [320,375,390,540,840,920,1024,1100,1201,1366]){
   await p.setViewportSize({width,height:780})
   await p.waitForTimeout(100)
   expect(await p.evaluate(()=>document.body.scrollWidth),String(width)).toBeLessThanOrEqual(width)
   const overflow=await p.locator('.copy').evaluateAll(els=>els.filter(el=>el.scrollHeight>el.closest('.event').clientHeight+2||el.scrollWidth>el.clientWidth+1).map(e=>e.textContent))
   expect(overflow,String(width)).toEqual([])
 }
 await p.close()
})
