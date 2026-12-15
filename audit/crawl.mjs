import fs from 'node:fs'
import {chromium} from 'playwright'
import {events,characters,byId,appearances,chronological,branches,universes,stones} from '../src/catalog.mjs'
import {select} from '../src/graph.mjs'
import {guides} from '../src/extras.mjs'
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4180'
const out=process.env.QA_DIR||'audit'
fs.mkdirSync(out,{recursive:true})
const paths=[...fs.readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
const files=fs.readdirSync('dist',{recursive:true}).filter(k=>k.endsWith('index.html')).map(k=>'/'+k.replaceAll('\\','/').slice(0,-10))
const browser=await chromium.launch({channel:'chrome'}),pages=[],external=new Set(),assets=new Set(),failures=[]
const tasks=paths.flatMap(path=>[1366,360].map(width=>({path,width})))
async function worker(){
 const page=await browser.newPage({baseURL:base,reducedMotion:'reduce'})
 let current
 page.on('pageerror',e=>current.errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)current.errors.push(r.status()+' '+r.url())})
 page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))current.errors.push(r.url())})
 while(tasks.length){
  const {path,width}=tasks.shift(),id=path.split('/')[2]
  current={path,width,errors:[],checks:[],problems:[]}
  const check=(v,k)=>current[v?'checks':'problems'].push(k)
  try{
   await page.setViewportSize({width,height:width===360?800:768})
   const res=await page.goto(path,{waitUntil:'load'})
   check(res.status()===200,'HTTP 200')
   const data=await page.evaluate(async()=>{
    const all=q=>[...document.querySelectorAll(q)],one=q=>document.querySelector(q)
    await document.fonts.ready
    const imgs=all('img')
    await Promise.allSettled(imgs.map(i=>{i.loading='eager';return i.decode()}))
    const ids=all('[id]').map(i=>i.id)
    const main=one('main')
    const json=JSON.parse(one('script[type="application/ld+json"]').textContent)
    return {title:document.title,desc:one('meta[name="description"]').content,canonical:one('link[rel=canonical]').href,
     og:one('meta[property="og:url"]').content,ogImage:one('meta[property="og:image"]').content,json:json.url,kind:json['@type'],
     h:all('h1').map(x=>x.textContent.trim()),ids,duplicate:ids.filter((v,i)=>ids.indexOf(v)!==i),
     imgs:imgs.length,bad:imgs.filter(i=>!i.naturalWidth||i.dataset.failed||!i.hasAttribute('alt')).map(i=>i.src),
     overflow:document.documentElement.scrollWidth-innerWidth,links:all('a').map(a=>a.href),
     nameless:all('button,a,input,textarea').filter(b=>!b.textContent.trim()&&!b.ariaLabel&&!b.title&&!b.labels?.length).map(b=>b.outerHTML.slice(0,160)),
     story:all('#appearances a').map(a=>a.pathname.split('/')[2]),cards:all('.node').length,
     closed:!one('details.outcome[open]'),facts:all('.facts div').length,watch:main.querySelector('.watch')?.dataset.watch,
     visible:main.innerText.trim().length,skip:!!one('a.skip[href="#main"]'),badHeading:!!one('main h3')&&!one('main h2')}
   })
   Object.assign(current,data)
   check(data.canonical===base+path&&data.og===data.canonical&&data.json===data.canonical,'canonical and schema URLs')
   check(data.h.length===1&&data.title&&data.desc&&data.visible,'heading and metadata')
   check(!data.overflow,'viewport bounds')
   check(!data.duplicate.length,'unique DOM IDs')
   check(!data.nameless.length&&data.skip,'control name smoke test')
   check(!data.bad.length,'image decode')
   check(data.closed,'spoilers closed initially')
   assets.add(data.ogImage)
   data.links.forEach(x=>{if(!x.startsWith(base+'/'))external.add(x)})
   if(path.startsWith('/event/')){
    const e=byId[id]
    check(data.h[0]===e.title&&data.desc===e.synopsis&&data.facts===6,'event identity and facts')
    check(e.people.every(k=>data.links.includes(base+'/characters/'+k+'/')),'character links')
    check(data.watch===(e.release?id:undefined),'watch eligibility')
    await page.evaluate(()=>{for(const d of document.querySelectorAll('.outcome'))d.querySelector('summary').click()})
    check(await page.locator('.outcome:not([open])').count()===0,'spoiler reveal')
    if(e.release)check(await page.evaluate(()=>{let b=document.querySelector('.watch'),a=b.ariaPressed;b.click();let c=b.ariaPressed;b.click();return a!==c&&a===b.ariaPressed}),'watch round trip')
   }else if(path.startsWith('/characters/')&&id){
    const group=appearances(id)
    check(data.h[0]===characters[id][0]&&group.length&&data.story.join()===group.map(i=>i.id).join(),'profile and story list')
    const sorted=await page.evaluate(()=>{document.querySelector('[data-order="release"]').click();let ids=[...document.querySelectorAll('#appearances a')].map(a=>a.pathname.split('/')[2]);document.querySelector('[data-order="story"]').click();return ids})
    check(sorted.join()===group.sort(chronological).map(e=>e.id).join(),'release reorder')
    check(data.links.includes(base+'/?character='+id)&&select({view:'story',character:id}).length===group.length,'profile timeline count')
   }
   if(path==='/')check(data.cards===select({view:'story'}).length,'timeline count')
   if(width===1366){
    await page.addScriptTag({path:'audit/tooling/node_modules/axe-core/axe.min.js'})
    current.axe=await page.evaluate(async()=> (await axe.run({resultTypes:['violations']})).violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length,selector:v.nodes[0].target,example:v.nodes[0].failureSummary})))
   }
  }catch(e){current.errors.push(String(e).slice(0,350))}
  pages.push(current)
  if(pages.length%40===0){console.log(pages.length);fs.writeFileSync(out+'/pages.json',JSON.stringify(pages))}
 }
 await page.close()
}
await Promise.all([worker(),worker(),worker()])
const index=new Map(pages.filter(p=>p.width===1366).map(p=>[p.path,p]))
for(const p of pages){
 p.broken=[]
 for(const link of p.links||[]){
  const url=new URL(link)
  if(url.origin!==base)continue
  const dest=index.get(url.pathname)
  if(!dest){if(!url.pathname.endsWith('.txt'))p.broken.push(link);else assets.add(link);continue}
  if(url.pathname==='/'&&url.search){
   const s={view:'story',...Object.fromEntries(url.searchParams)}
   s.lore=s.lore==='1'
   const list=select(s)
   if(!list.length||url.hash&&!list.some(x=>x.id===url.hash.slice(1)))p.broken.push(link)
  }else if(url.hash&&!dest.ids?.includes(url.hash.slice(1)))p.broken.push(link)
 }
 if(p.broken.length)p.problems.push('internal destinations')
 if(p.errors.length)p.problems.push('runtime or load')
}

const req=await browser.newContext()
for(const url of assets)if(!(await req.request.head(url)).ok())failures.push(url)
await browser.close()
pages.sort((a,b)=>a.path.localeCompare(b.path)||b.width-a.width)
fs.writeFileSync(out+'/pages.json',JSON.stringify(pages,null,1))
fs.writeFileSync(out+'/summary.json',JSON.stringify({paths:paths.length,files:files.length,missing:files.filter(x=>!paths.includes(x)),extra:paths.filter(x=>!files.includes(x)),assets:assets.size,failures,external:[...external]},null,2))
console.log('Finished',pages.length,'failed rows',pages.filter(p=>p.problems.length).length)
