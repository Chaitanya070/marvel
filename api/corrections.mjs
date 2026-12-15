import {randomUUID} from 'node:crypto'
import {put} from '@vercel/blob'

// This function is separate from the static site. Private storage is opt-in.
const recent=new Map()
export default {
  async fetch(request){
    const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
    if(request.method!=='POST')return reply(405)
    if(process.env.NEXUS_PRIVATE_INBOX!=='1'||!(process.env.BLOB_STORE_ID||process.env.BLOB_READ_WRITE_TOKEN))return reply(503)
    const headers=request.headers
    if(headers.get('content-type')?.split(';')[0]!=='application/json'||headers.get('sec-fetch-site')==='cross-site')return reply(403)
    const origin=headers.get('origin')
    if(origin&&origin!==new URL(request.url).origin)return reply(403)
    if(Number(headers.get('content-length'))>14000)return reply(413)
    let data
    try{data=await request.json()}catch{return reply(400)}
    const {topic,message}=data||{}
    if(typeof topic!=='string'||!topic.trim()||topic.length>100||typeof message!=='string'||!message.trim()||message.length>1200)return reply(400)
    const now=Date.now(),ip=headers.get('x-vercel-forwarded-for')||'unknown'
    for(const [key,bucket] of recent)if(bucket.until<=now)recent.delete(key)
    const bucket=recent.get(ip)||{until:now+60000,count:0}
    if(bucket.count>=12)return reply(429)
    bucket.count++
    recent.set(ip,bucket)
    const record={time:new Date(now),topic:topic.trim(),message:message.trim()}
    try{
      await put('corrections/'+now+'-'+randomUUID()+'.json',JSON.stringify(record),{access:'private',contentType:'application/json'})
      return reply(201)
    }catch{
      console.error('Could not save a correction. Check the private Blob store connection.')
      return reply(503)
    }
  }
}
