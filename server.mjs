import http from 'node:http'
import fs from 'node:fs/promises'
import {existsSync} from 'node:fs'
import path from 'node:path'
import {gzip} from 'node:zlib'
import {promisify} from 'node:util'
import {createHash} from 'node:crypto'

const compress=promisify(gzip)
const root=path.resolve(import.meta.dirname,'dist')
const bundled=!existsSync(path.join(import.meta.dirname,'build.mjs'))
const production=bundled||process.env.NODE_ENV==='production'
const placeholder='https://nexus.invalid'
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain'}
function checkInbox(inbox){
 const file=path.resolve(inbox)
 if(file===root||file.startsWith(root+path.sep))throw Error('The corrections inbox must be outside dist.')
 return file
}
export function createSite(inbox='corrections.ndjson',{origin='',rootDir=root}={}){
 const inboxPath=checkInbox(inbox)
 const recent=new Map()
 const server=http.createServer(async(req,res)=>{
   const end=(n,text='')=>{res.statusCode=n;res.end(text)}
   res.setHeader('X-Content-Type-Options','nosniff')
   res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
   res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:")
   res.setHeader('Cache-Control','no-store')
   let pathname
   try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}
   catch{return end(400,'Invalid request')}
   try{
     if(req.method==='POST'&&pathname==='/api/corrections'){
       if(req.headers['content-type']?.split(';')[0]!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return end(403)
       if(origin&&req.headers.origin&&req.headers.origin!==origin)return end(403)
       let body=''
       req.setEncoding('utf8')
       for await(const c of req){body+=c;if(body.length>7000)return end(413)}
       let parsed
       try{parsed=JSON.parse(body)}catch{return end(400)}
       const {topic,message}=parsed||{}
       if(typeof topic!=='string'||!topic.trim()||topic.length>100||typeof message!=='string'||!message.trim()||message.length>1200)return end(400)
       const now=Date.now(),ip=req.socket.remoteAddress
       for(const [key,bucket] of recent)if(bucket.until<=now)recent.delete(key)
       const bucket=recent.get(ip)||{until:now+60000,count:0}
       if(bucket.count>=12){res.setHeader('Retry-After',Math.ceil((bucket.until-now)/1000));return end(429)}
       bucket.count++
       recent.set(ip,bucket)
       await fs.appendFile(inboxPath,JSON.stringify({time:new Date(),topic:topic.trim(),message:message.trim()})+'\n',{mode:0o600})
       return end(201)
     }
     if(!['HEAD','GET'].includes(req.method))return end(405)
     if(pathname==='/healthz')return end(200,'OK')
     const dir=path.resolve(rootDir,'.'+pathname)
     if(dir!==rootDir&&!dir.startsWith(rootDir+path.sep))return end(404)
     const file=path.extname(dir)&&dir!==rootDir?dir:path.join(dir,'index.html')
     const ext=path.extname(file)
     if(!types[ext])return end(404,'Page unavailable')
     let data=await fs.readFile(file)
     if(origin&&['.html','.xml','.txt'].includes(ext))data=Buffer.from(data.toString().replaceAll(placeholder,origin))
     const etag='W/"'+createHash('sha256').update(data).digest('base64url')+'"'
     res.setHeader('Cache-Control',['.webp','.woff2'].includes(ext)?'public, max-age=86400':'no-cache')
     res.setHeader('Content-Type',types[ext])
     res.setHeader('ETag',etag)
     res.setHeader('Vary','Accept-Encoding')
     if(req.headers['if-none-match']===etag)return end(304)
     if(data.length>1024&&!['.webp','.woff2'].includes(ext)&&req.headers['accept-encoding']?.split(',').some(s=>s.trim()==='gzip')){
       data=await compress(data)
       res.setHeader('Content-Encoding','gzip')
     }
     res.setHeader('Content-Length',data.length)
     end(200,data)
   }catch(err){
     if(err.code==='ENOENT'&&req.method!=='POST'){
       res.setHeader('Content-Type','text/html; charset=utf-8')
       return end(404,'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page unavailable · Nexus</title><link rel="stylesheet" href="/styles.css"><body class="page"><main><h1>Page unavailable</h1><p>We could not find that story.</p><a class="btn" href="/">Open the timeline</a> <a class="tool" href="/movies/">Browse movies</a></main></body></html>')
     }
     console.error('Request failed',err.code||err.name)
     end(500,'Request unavailable')
   }
 })
 return server
}
if(import.meta.main){
 let origin=''
 if(production){
   if(!process.env.SITE_URL)throw Error('Set SITE_URL to your public HTTPS origin before starting production.')
   const url=new URL(process.env.SITE_URL)
   if(url.protocol!=='https:'||url.href!==url.origin+'/'||url.hostname.endsWith('.invalid')||url.hostname==='localhost'||url.hostname==='127.0.0.1')throw Error('SITE_URL must be the public HTTPS origin without a path.')
   origin=url.origin
 }
 if(!bundled)await import('./build.mjs')
 const inbox=checkInbox(process.env.CORRECTIONS_FILE||'corrections.ndjson')
 await fs.mkdir(path.dirname(inbox),{recursive:true})
 if(production){
   const probe=await fs.open(inbox,'a',0o600)
   await probe.close()
   if(!process.env.CORRECTIONS_FILE)console.warn('Mount persistent storage and set CORRECTIONS_FILE to retain suggestions across deployments.')
 }
 const port=Number(process.env.PORT||4180),host=process.env.HOST||(production?'0.0.0.0':'127.0.0.1')
 const server=createSite(inbox,{origin})
 server.listen(port,host,()=>console.log('Nexus listening on '+host+':'+server.address().port))
}
