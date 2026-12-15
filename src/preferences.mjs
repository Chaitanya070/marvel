import {byId} from './catalog.mjs'

export function read(key,fallback){
 try{return JSON.parse(localStorage.getItem('nexus.'+key)??'null')??fallback}
 catch{return fallback}
}
export function save(key,value){
 try{localStorage.setItem('nexus.'+key,JSON.stringify(value));return true}
 catch{return false}
}
function loadWatched(){
 const ids=read('watched',[])
 return new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string'&&Object.hasOwn(byId,id)&&byId[id].release):[])
}

export function watchHistory(onChange){
 let persistent=true
 try{void localStorage.length}catch{persistent=false}
 let saved=loadWatched()
 const pending=[]
 const watched=new Set(saved)
 const apply=(set,{id,checked})=>{
   if(!id)set.clear()
   else if(checked)set.add(id)
   else set.delete(id)
 }
 function render(){
   watched.clear()
   for(const k of saved)watched.add(k)
   for(const change of pending)apply(watched,change)
   onChange()
 }
 function sync(){
   if(persistent){saved=loadWatched();render()}
 }
 window.addEventListener('storage',e=>{if(e.key==='nexus.watched'||e.key===null)sync()})
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
 function commit(){
   if(persistent)saved=loadWatched()
   apply(saved,pending.shift())
   if(persistent)persistent=save('watched',[...saved])
   render()
   return persistent
 }
 function update(id){
   const change={id,checked:!watched.has(id)}
   pending.push(change)
   apply(watched,change)
   onChange()
   // Serialize simultaneous writes from different tabs on secure origins.
   if(persistent&&navigator.locks){
     return navigator.locks.request('nexus.watched',commit).catch(error=>{
       if(!pending.includes(change))throw error
       return commit()
     })
   }
   return Promise.resolve(commit())
 }
 return {watched,update,get persistent(){return persistent}}
}
