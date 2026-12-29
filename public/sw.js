// Cache only an anonymous shell and fingerprinted assets. Waiting workers activate after existing clients close.
const version="synaris-public-v2-"+new URL(self.location.href).searchParams.get("build"), media="synaris-media-v1";
self.addEventListener("install",event=>event.waitUntil((async()=>{
const cache=await caches.open(version)
const response=await fetch("/device",{credentials:"omit",cache:"reload"})
if(!response.ok||response.redirected)throw Error("Shell unavailable")
const html=await response.clone().text()
const urls=[...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css|woff2))"/g)].map(m=>m[1]))]
if(!urls.length)throw Error("Missing shell assets")
await cache.addAll(["/offline.html","/mark.svg","/icon-192.png","/manifest.webmanifest",...urls])
await cache.put("/device",response)
})()))
self.addEventListener("activate",event=>event.waitUntil((async()=>{
for(const k of await caches.keys())if(k.startsWith("synaris-public-")&&k!==version)await caches.delete(k)
await self.clients.claim()
})()))
let writes=Promise.resolve()
self.addEventListener("fetch",event=>{
const r=event.request,url=new URL(r.url)
if(r.method!=="GET"||url.origin!==self.location.origin)return
if(r.mode==="navigate"){
event.respondWith(fetch(r).catch(async()=>{
const c=await caches.open(version)
return await c.match("/device")||await c.match("/offline.html")||Response.error()
}));return
}
const demo=/^\/movement\/[\w-]+\/[\w-]+\.(svg|webp|png|jpg|gif|webm|mp4)$/.test(url.pathname)
if(!demo&&!url.pathname.startsWith("/_next/static/")&&!["/mark.svg","/icon-192.png","/manifest.webmanifest"].includes(url.pathname))return
event.respondWith((async()=>{
const c=await caches.open(demo?media:version)
const hit=await c.match(r)
if(hit)return hit
const res=await fetch(r)
if(!demo||!res.ok||res.status!==200||res.redirected||url.search)return res
const copy=res.clone()
writes=writes.then(async()=>{
if((await copy.clone().arrayBuffer()).byteLength>1048576)return
const keys=await c.keys()
while(keys.length>=12)await c.delete(keys.shift())
await c.put(r,copy)
}).catch(()=>{})
await writes
return res
})())
})
