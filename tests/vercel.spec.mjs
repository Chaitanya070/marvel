import {test,expect} from '@playwright/test'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import corrections from '../api/corrections.mjs'

test('Vercel build produces the complete static site with public metadata',async({},info)=>{
  const output=info.outputPath('site')
  const env={...process.env,VERCEL:'1',VERCEL_PROJECT_PRODUCTION_URL:'marvel.example.org',VERCEL_URL:'preview.example.org',SITE_URL:'',NEXUS_OUTPUT:output,NEXUS_PRIVATE_INBOX:''}
  execFileSync(process.execPath,['build.mjs'],{env})
  const read=file=>readFileSync(path.join(output,file),'utf8')
  const sitemap=read('sitemap.xml')
  expect(sitemap.match(/<loc>https:\/\/marvel\.example\.org\//g)).toHaveLength(190)
  expect(read('index.html')).not.toContain('127.0.0.1')
  expect(read('event/avengers/index.html')).toContain('https://marvel.example.org/event/avengers/')
  expect(read('contact/index.html')).toContain('/marvel/issues/new')
  expect(read('app.mjs')).toContain('setupTrace')
  execFileSync(process.execPath,['build.mjs'],{env:{...env,NEXUS_PRIVATE_INBOX:'1',BLOB_STORE_ID:'store_test_only'}})
  expect(read('contact/index.html')).toContain('action="/api/corrections"')
  expect(read('contact/index.html')).not.toContain('store_test_only')
})

test('Vercel corrections endpoint validates requests before any storage call',async()=>{
  const send=body=>corrections.fetch(new Request('https://marvel.example.org/api/corrections',{method:'POST',headers:{'Content-Type':'application/json'},body}))
  const previous=process.env.NEXUS_PRIVATE_INBOX
  const store=process.env.BLOB_STORE_ID
  try{
    process.env.NEXUS_PRIVATE_INBOX=''
    expect((await send('{}')).status).toBe(503)
    process.env.NEXUS_PRIVATE_INBOX='1'
    process.env.BLOB_STORE_ID='store_test_only'
    expect((await send('bad JSON')).status).toBe(400)
    expect((await send('{"topic":"  ","message":"test"}')).status).toBe(400)
  }finally{
    if(previous===undefined)delete process.env.NEXUS_PRIVATE_INBOX
    else process.env.NEXUS_PRIVATE_INBOX=previous
    if(store===undefined)delete process.env.BLOB_STORE_ID
    else process.env.BLOB_STORE_ID=store
  }
})
