import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 page.on('pageerror',err=>console.log(err))
 page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text())})
 for(const [width,height] of [[974,732],[390,844],[1295,732]]){
    await page.setViewportSize({width,height})
    await page.goto('http://127.0.0.1:4180/')
    await page.waitForSelector('.strand',{state:'attached',timeout:3500})
    await page.evaluate(()=>document.fonts.ready)
    const snap=async name=>{await page.waitForTimeout(220);await page.screenshot({path:'preview-'+width+'-'+name+'.png'})}
    await snap('opening')
    for(const id of ['avengers','civil-war','infinity-war']){
      await page.locator('.node [data-event="'+id+'"]').evaluate((e,id)=>{
        const box=document.querySelector('#viewport')
        box.scrollTop=e.parentElement.offsetTop+e.offsetHeight/2-box.clientHeight/2+(id==='infinity-war'?60:0)
      },id)
      await snap(id)
    }
    await page.locator('[data-links="infinity-war"]').click()
    await snap('connections')
    if(await page.locator('dialog [data-trace="steve"]').count()){
      await page.locator('dialog [data-trace="steve"]').click()
      await snap('trace')
    }
 }
}finally{await browser.close()}
