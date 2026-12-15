import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {events,characters,byId,branches,universes} from './src/catalog.mjs'
import {leadFilms} from './src/heroes.mjs'

for(const e of events){
 if(e.paths.some(k=>!branches[k])||e.people.some(k=>!characters[k])||!universes[e.world]||!fs.existsSync('.'+e.artwork))throw Error('Broken reference '+e.id)
}
for(const [id,film] of Object.entries(leadFilms)){
 if(byId[film]?.format!=='Film'||!byId[film].people.includes(id))throw Error('Invalid hero film '+film)
}
fs.mkdirSync('.release',{recursive:true})
const out=fs.mkdtempSync('.release/nexus-')
execFileSync(process.execPath,['build.mjs'],{env:{...process.env,NEXUS_OUTPUT:path.resolve(out,'dist'),SITE_URL:'https://nexus.invalid'},stdio:'inherit'})
for(const file of ['server.mjs','PUBLISH.md'])fs.copyFileSync(file,path.join(out,file))
const pkg={name:'nexus-timeline',version:'1.0.0',private:true,type:'module',engines:{node:'>=24.2'},scripts:{start:'node server.mjs'}}
fs.writeFileSync(path.join(out,'package.json'),JSON.stringify(pkg,null,2)+'\n')
const files=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(x=>x.isFile())
const pages=files.filter(f=>f.name==='index.html')
if(pages.length!==events.length+Object.keys(characters).length+9)throw Error('Unexpected page count')
for(const f of pages){
 const text=fs.readFileSync(path.join(f.parentPath,f.name),'utf8')
 if(!text.includes('href="https://nexus.invalid/')||text.includes('127.0.0.1'))throw Error('Check publication metadata')
}
const zip=process.platform==='win32'
const archive=path.resolve(zip?'Nexus-publish.zip':'Nexus-publish.tar.gz')
execFileSync('tar', [zip?'-acf':'-czf',archive,'-C',out,'package.json','PUBLISH.md','server.mjs','dist'])
const list=execFileSync('tar',['-tf',archive],{encoding:'utf8'}).split('\n').filter(Boolean)
if(list.some(f=>/corrections\.ndjson|node_modules|\.env|audit\/|test-results/.test(f)))throw Error('Unexpected private files')
const hash=createHash('sha256').update(fs.readFileSync(archive)).digest('hex')
fs.writeFileSync('.release/latest.json',JSON.stringify({out,archive,hash,pages:pages.length,files:files.length},null,2))
console.log(archive,files.length+' files',hash)
