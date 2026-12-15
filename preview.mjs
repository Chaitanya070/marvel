import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const page=await browser.newPage()
page.on("pageerror",err=>console.log(err))
page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
for(const [width,height] of [[1295,732],[974,732],[390,844],[1440,940],[1024,768],[1280,800]]){
await page.setViewportSize({width,height})
await page.goto('http://127.0.0.1:4180/')
await page.waitForTimeout(450)
console.log(width,await page.locator('.event').count(),await page.evaluate(()=>document.body.scrollWidth))
await page.screenshot({path:'preview-'+width+'.png'})
}
} finally{await browser.close()}
