// Keep a usable catalog and retry link if an interactive module fails.
;(()=>{
 try{
   const theme=JSON.parse(localStorage.getItem('nexus.theme'))
   if(['dark','light','system'].includes(theme))document.documentElement.dataset.theme=theme
 }catch{}
 function unavailable(){
   if(document.documentElement.dataset.ready)return
   const banner=document.getElementById('startupError')
   if(!banner)return
   banner.hidden=false
   const loading=document.querySelector('#startup .loading')
   if(loading)loading.textContent='Timeline unavailable. Browse movies or the watch guide above.'
   const quiz=document.getElementById('quiz')
   if(quiz)quiz.textContent='Quiz unavailable. Reload to try again.'
   document.getElementById('contact')?.querySelector('button')?.setAttribute('disabled','')
 }
 document.addEventListener('DOMContentLoaded',unavailable)
 window.addEventListener('error',e=>{
   const t=e.target
   if(t?.tagName==='SCRIPT')unavailable()
   if(t?.tagName!=='IMG')return
   if(!t.dataset.failed){
     t.dataset.failed='yes'
     t.src='/assets/13.webp'
   }else{
     t.hidden=true
     const cover=t.closest('.cover')
     if(cover)cover.hidden=true
   }
 },true)
})()
