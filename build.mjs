import fs from 'node:fs'
import {events,characters,reviewed} from './src/catalog.mjs'
import {header,footer,recovery,timeline,movies,guide,directory,character,detail,about,sourcePage,faqPage,contact,esc,heading} from './src/ui.mjs'
const vercelHost=process.env.VERCEL_PROJECT_PRODUCTION_URL||process.env.VERCEL_URL
const onVercel=process.env.VERCEL==='1'||!!vercelHost
const defaultOrigin=onVercel?'https://'+(vercelHost||'marvel-two-blond.vercel.app'):'http://127.0.0.1:'+(process.env.PORT||4180)
const originUrl=new URL(process.env.SITE_URL||defaultOrigin)
if(!['http:','https:'].includes(originUrl.protocol)||originUrl.pathname!=='/'||originUrl.search||originUrl.hash||originUrl.username||originUrl.password)throw Error('SITE_URL must be the root origin, for example https://your-domain.example')
export const origin=originUrl.origin
const out=process.env.NEXUS_OUTPUT||'dist'
fs.mkdirSync(out,{recursive:true})
fs.mkdirSync(out+'/assets',{recursive:true})
for(const name of fs.readdirSync('assets'))if(/^(?:\d+\.webp|space\.webp|mark\.svg)$/.test(name))fs.copyFileSync('assets/'+name,out+'/assets/'+name)
for(const name of ['app.mjs','boot.mjs','catalog.mjs','extras.mjs','graph.mjs','heroes.mjs','library.mjs','preferences.mjs','routes.mjs','styles.css','tracing.mjs','ui.mjs'])fs.copyFileSync('src/'+name,out+'/'+name)
const copy=(src,target)=>fs.copyFileSync('node_modules/'+src,out+'/'+target)
copy('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','inter.woff2')
copy('@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2','barlow.woff2')
for(const [key,dir] of Object.entries({inter:'@fontsource-variable/inter',barlow:'@fontsource/barlow-condensed',lucide:'lucide-static'}))copy(dir+'/LICENSE',key+'.txt')
const icons='git-branch calendar-days gem orbit search moon sun monitor menu shield-check sliders-horizontal layers chevron-down keyboard maximize minimize plus minus scan rotate-ccw hand film tv sparkles book-open circle-check circle arrow-up-right mail arrow-right x check'.split(' ')
icons.push('arrow-up','arrow-down','users','route')
const sprite=icons.map(id=>{
 const svg=fs.readFileSync('node_modules/lucide-static/icons/'+id+'.svg','utf8')
 return `<symbol id="${id}" viewBox="0 0 24 24">${svg.split(/<svg[^>]*>/)[1].split('</svg>')[0]}</symbol>`
}).join('')
fs.writeFileSync(out+'/icons.svg','<svg xmlns="http://www.w3.org/2000/svg">'+sprite+'</svg>')
const urls=[]
const pageNames=new Set(),descriptions=new Set()
function make(path,title,desc,body,meta={},image='/assets/space.webp'){
 const folder=out+'/'+path
 fs.mkdirSync(folder,{recursive:true})
 const url=origin+'/'+path
 if(urls.includes(url)||pageNames.has(title)||descriptions.has(desc))throw Error('Duplicate metadata for '+url)
 urls.push(url)
 pageNames.add(title)
 descriptions.add(desc)
 const active=path.startsWith('event/')?'':path.split('/')[0]
 const pageTitle=esc(title)+' · Nexus'
 const ld={'@context':'https://schema.org','@type':'WebPage',name:title,description:desc,url,image:origin+image,...meta}
 fs.writeFileSync(folder+'/index.html',`<!doctype html>
<html lang="en" data-theme="dark"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${pageTitle}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta name="theme-color" content="#090a0f"><meta name="twitter:card" content="summary_large_image">
<meta property="og:title" content="${pageTitle}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${origin+image}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/boot.mjs"></script><noscript><style>.loading{display:none}.home .zoom,.home .float,.toolbar,.actions,.check,.watch,#contact button{display:none}#viewport{top:0}</style></noscript>
<link rel="icon" href="/assets/mark.svg"><link rel="preload" href="/inter.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/styles.css"><script type="module" src="/app.mjs"></script></head>
<body class="${path?'page':'home'}">${header(active)}<main id="main"><div id="startupError" hidden role="alert"><strong>Interactive features could not load.</strong> <a href="${url}">Retry</a> · <a href="/movies/">Movies</a> · <a href="/watch-guide/">Watch Guide</a></div>${body}</main>${path?footer:''}<dialog></dialog><div id="notice" role="status"></div></body></html>`)
}
make('','MCU Timeline','An interactive guide to Marvel stories, characters, Infinity Stones and alternate universes.',timeline(),{'@type':'WebSite'})
make('watch-guide/','Watch Guide','Start watching the MCU with curated viewing paths and a release calendar.',guide())
make('movies/','Marvel Movies','Explore MCU movies and other Marvel adaptations by release date and continuity.',movies())
make('characters/','Characters','Explore character appearances by date or release order.',directory())
make('quiz/','Fan Quiz','Test your knowledge of Marvel characters, artifacts and universes.',heading('Fan Quiz','Five questions about the MCU. No major spoilers.')+`<section id="quiz" class="box" aria-live="polite"><noscript>${recovery('The quiz')}</noscript></section>`)
const privateInbox=!onVercel||(process.env.NEXUS_PRIVATE_INBOX==='1'&&!!(process.env.BLOB_STORE_ID||process.env.BLOB_READ_WRITE_TOKEN))
for(const [path,title,fn] of [['about','About Nexus',about],['sources','Sources & corrections',sourcePage],['faq','FAQ',faqPage],['contact','Contact',()=>contact(privateInbox)]])make(path+'/',title,title+' for the independent Nexus timeline project.',fn())
for(const e of events)make('event/'+e.id+'/',e.title,e.synopsis,`<a href="/?world=${encodeURIComponent(e.world)}&lore=${+!e.release}#${e.id}" class="back" id="back">← Timeline</a>`+detail(e),{'@type':e.format==='Film'?'Movie':e.format==='Series'?'TVSeries':'CreativeWork',...(e.release?{datePublished:e.release}:{})},e.artwork)
for(const [id,[name,alias,img]] of Object.entries(characters))make('characters/'+id+'/',name+' · Character',name+' ('+alias+') appearances, teams and timeline connections.',character(id),{},'/assets/'+img+'.webp')
fs.writeFileSync(out+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url=>`<url><loc>${url}</loc><lastmod>${reviewed}</lastmod></url>`).join('')}</urlset>`)
fs.writeFileSync(out+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
console.log('Generated '+urls.length+' pages.')
