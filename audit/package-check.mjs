import {chromium} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
fs.mkdirSync('audit/retest',{recursive:true})
const {archive,hash}=JSON.parse(fs.readFileSync('.release/latest.json'))
assert.equal(createHash('sha256').update(fs.readFileSync(archive)).digest('hex'),hash)
const folder=path.resolve(fs.mkdtempSync('.release/verify-'))
execFileSync('tar',['-xf',archive,'-C',folder])
const inbox=path.join(folder,'test-inbox.ndjson')
const origin='https://nexus-staging.example.org'
const env={...process.env,HOST:'127.0.0.1',PORT:'0',SITE_URL:origin,CORRECTIONS_FILE:inbox}
const child=spawn(process.execPath,['server.mjs'],{cwd:folder,env,stdio:['ignore','pipe','inherit'],windowsHide:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const port=await Promise.race([once(child.stdout,'data').then(([buf])=>Number(buf.toString().trim().split(':').pop())),once(child,'exit').then(()=>{throw Error('Failed to start')})])
 const baseURL='http://127.0.0.1:'+port
 const request=async(route)=>{const res=await fetch(baseURL+route);assert.equal(res.status,200);return res.text()}
 assert.equal(await request('/healthz'),'OK')
 const map=await request('/sitemap.xml')
 assert.ok((await request('/robots.txt')).includes(origin+'/sitemap.xml'))
 const paths=[...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>{const url=new URL(m[1]);assert.equal(url.origin,origin);return url.pathname})
 assert.equal(new Set(paths).size,190)
 assert.equal((await fetch(baseURL+'/missing-page/')).status,404)
 const form=await fetch(baseURL+'/api/corrections',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({topic:'Packaging test',message:'Local QA'})})
 assert.equal(form.status,201)
 assert.equal(JSON.parse(fs.readFileSync(inbox)).message,'Local QA')
 const page=await browser.newPage({baseURL,reducedMotion:'reduce',viewport:{width:1366,height:768}})
 const errors=[],rows=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
 const axe=fs.readFileSync('audit/tooling/node_modules/axe-core/axe.min.js','utf8')
 await page.addInitScript({content:axe})
 for(const url of paths){
   await page.goto(url)
   const report=await page.evaluate(async()=>{
      await document.fonts.ready
      const flags=(await axe.run({resultTypes:['violations']})).violations.map(v=>[v.id,v.nodes[0].target])
      return {ready:document.documentElement.dataset.ready,title:document.title,canonical:document.querySelector('link[rel=canonical]').href,flags,placeholder:document.documentElement.outerHTML.includes('nexus.invalid')}
   })
   assert.equal(report.ready,'true',JSON.stringify(errors))
   assert.equal(report.canonical,origin+url)
   assert.equal(report.placeholder,false)
   rows.push({url,...report})
   if(rows.length===1||rows.length%40===0)console.log('Verified',rows.length,rows.at(-1).flags)
   if(rows.length===1){
     await page.screenshot({path:'audit/retest/desktop.png'})
     await page.click('[data-action=legend]');await page.click('[data-trace=tony]')
     assert.ok((await page.innerText('#tracking')).includes('Iron Man'))
   }
 }
 for(const [width,height,url,key] of [[667,375,'/?view=stones&stone=Space','landscape'],[320,568,'/?q=nomatch123','empty'],[390,844,'/?view=story#infinity-war','phone']]){
    await page.setViewportSize({width,height})
    await page.goto(url)
    await page.screenshot({path:'audit/retest/'+key+'.png'})
 }
 fs.writeFileSync('audit/retest/production.json',JSON.stringify({hash,rows,errors},null,2))
 console.log('Failed',rows.filter(r=>r.flags.length).slice(0,3),errors.slice(0,3))
 assert.equal(rows.filter(r=>r.flags.length).length,0)
 assert.equal(errors.length,0)
}finally{child.kill();await browser.close()}
