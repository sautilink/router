import assert from "node:assert/strict";
import { chromium } from "playwright";
const base="https://router.sautilink.com";
const names=["airtel","vodacom","yas","ttcl","halotel","zuku","liquid","safaricom","mtn","orange"];
let ready=false;
for(let n=0;n<12;n++){
 try{
  const r=await fetch(base+"/?verify="+Date.now(),{cache:"no-store",signal:AbortSignal.timeout(10000)});
  const html=await r.text();
  if(r.ok&&html.includes("featured-networks-title")&&html.includes("app.js?v=20261201-5")){ready=true;break;}
 }catch(e){console.log("Probe",e.message);}
 if(n<11)await new Promise(r=>setTimeout(r,5000));
}
assert.ok(ready,"Updated production HTML not available");
const catalog=await fetch(base+"/assets/router-catalog.json?v=20261201-5",{cache:"no-store",signal:AbortSignal.timeout(10000)});
assert.ok(catalog.ok);
const data=await catalog.json();
assert.ok(data.providers.filter(p=>p.logo).length>=52);
for(const name of names){
 const r=await fetch(base+"/assets/providers/"+name+"-202612.png",{signal:AbortSignal.timeout(10000)});
 assert.ok(r.ok,name);
 assert.match(r.headers.get("content-type")||"",/image\/png/i,name);
 const bytes=new Uint8Array(await r.arrayBuffer());
 assert.equal(Buffer.from(bytes.subarray(0,8)).toString("hex"),"89504e470d0a1a0a",name);
}
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,serviceWorkers:"block"});
  await page.goto(base+"/?verify="+Date.now(),{waitUntil:"domcontentloaded"});
  await page.locator(".featured-provider img").first().scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>[...document.querySelectorAll(".featured-provider img")].length===10&&[...document.querySelectorAll(".featured-provider img")].every(img=>img.complete&&img.naturalWidth>0&&img.getBoundingClientRect().width>0),{},{timeout:20000});
  await page.locator("#country-select").waitFor();
  await page.waitForFunction(()=>!document.querySelector("#country-select").disabled);
  await page.locator('[data-featured-provider="Airtel Tanzania"]').click();
  await page.waitForFunction(()=>document.querySelector("#recommendation-title img.provider-logo")?.naturalWidth>0);
  console.log("Production browser PASS",viewport.width,"10 featured logos and selected provider logo loaded");
  await page.close();
 }
}finally{await browser.close();}
