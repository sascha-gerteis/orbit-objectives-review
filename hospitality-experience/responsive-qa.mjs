// Local browser smoke test, using the actual published GitHub assets.
import {chromium} from "playwright";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {createReadStream,statSync} from "node:fs";
import path from "node:path";
const prefix="/orbit-objectives-review/",types={".html":"text/html",".js":"text/javascript",".jpg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml",".mp4":"video/mp4",".vtt":"text/vtt"};
const server=createServer((req,res)=>{try{const url=new URL(req.url,"http://localhost");let p=decodeURIComponent(url.pathname).replace(prefix,"");if(!p||p.endsWith("/"))p+="index.html";let f=path.resolve(p);if(!f.startsWith(process.cwd()+path.sep))throw Error("bad path");let s=statSync(f);res.writeHead(200,{"Content-Type":types[path.extname(f)]||"application/octet-stream","Content-Length":s.size});createReadStream(f).pipe(res)}catch(e){res.writeHead(404);res.end("Not found")}});
await new Promise(r=>server.listen(4173,"127.0.0.1",r));
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
try{
 for(const width of [320,390,600,768,1024,1440,1920]){
  const page=await browser.newPage({viewport:{width,height:width<768?844:960},deviceScaleFactor:1});
  const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto("http://127.0.0.1:4173"+prefix+"hospitality-experience/",{waitUntil:"domcontentloaded"});
  await page.locator(".motion-film").first().scrollIntoViewIfNeeded();
  assert.equal(await page.locator(".motion-film").count(),7);
  assert.equal(await page.locator(".promo-card video").count(),3);
  assert.equal(await page.locator(".cap").count(),22);
  const dimensions=await page.evaluate(()=>{const bounds=el=>el.getBoundingClientRect();const els=[...document.querySelectorAll(".hero-visual,.promo-card,.role,.motion-film,.motion-controls,.nav-links,.closing-grid")];return {vw:innerWidth,sw:document.documentElement.scrollWidth,bad:els.filter(el=>bounds(el).left<-.5||bounds(el).right>innerWidth+.5).map(el=>el.className),ratio:bounds(document.querySelector(".promo-card.teaser video")).width/bounds(document.querySelector(".promo-card.teaser video")).height}});
  assert.ok(dimensions.sw<=width+1,JSON.stringify(dimensions));assert.deepEqual(dimensions.bad,[]);assert.ok(Math.abs(dimensions.ratio-9/16)<.025,"teaser aspect ratio");
  const first=page.locator(".motion-film").first();
  await first.locator(".motion-play").click();await first.locator(".motion-poster").waitFor({state:"hidden",timeout:10000});await page.waitForTimeout(650);
  assert.equal(await first.locator(".motion-toggle").getAttribute("aria-label"),"Pause film");
  const canvas=await first.locator("canvas").evaluate(el=>({w:el.width,h:el.height,box:el.getBoundingClientRect().width/el.getBoundingClientRect().height}));
  const expected=width<=600?5/6:16/9;assert.ok(Math.abs(canvas.w/canvas.h-expected)<.001);assert.ok(Math.abs(canvas.box-expected)<.025);
  await first.locator(".motion-toggle").click();await first.locator("input").fill("10");await page.waitForTimeout(100);assert.ok((await first.locator(".motion-time").textContent()).startsWith("0:10"));
  assert.deepEqual(errors,[]);
  console.log("PASS",width,JSON.stringify(dimensions),JSON.stringify(canvas));
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r))}
