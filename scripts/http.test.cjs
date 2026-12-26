const test = require("node:test");
const assert = require("node:assert/strict");
test("Express deployment entry serves health and protects private routes",async t=>{
 const app=require("../apps/server/dist/app").default;
 const server=app.listen(0,"127.0.0.1");
 t.after(()=>server.close());
 await require("node:events").once(server,"listening");
 const base="http://127.0.0.1:"+server.address().port;
 assert.equal((await (await fetch(base+"/health")).json()).service,"petepet-server");
 for(const path of ["/api/pets","/api/me","/api/mira"]){
   const res=await fetch(base+path,{method:path.endsWith("mira")?"POST":"GET"});
   assert.ok([401,503].includes(res.status));
 }
});
