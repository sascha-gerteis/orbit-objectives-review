// ORBIT Hospitality — actual product captures, not generated UI.
// Run from the repository root: npm install --no-save playwright && npx playwright install chromium
// node scripts/record-hospitality-films.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, stat, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
const root=process.cwd(),prefix='/orbit-objectives-review/';
const output=resolve(root,'hospitality-films');
const capture=resolve(root,'.film-work');
await mkdir(output,{recursive:true});await mkdir(capture,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.bin':'application/octet-stream','.mp4':'video/mp4','.woff2':'font/woff2','.vtt':'text/vtt'};
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/film-stage'){
   res.writeHead(200,{'Content-Type':'text/html'});
   return res.end(stage);
  }
  let p=decodeURIComponent(url.pathname).replace(/^\/orbit-objectives-review\/?/,'').replace(/^\/+/,'');
  let f=resolve(root,p||'index.html');if(f!==root&&!f.startsWith(root+sep))throw Error('path');
  if((await stat(f)).isDirectory())f=resolve(f,'index.html');
  const body=await readFile(f);res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(body);
 }catch{res.writeHead(404);res.end('Not found');}
});
const stage=\`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#173d34;background:#f2f4ec}body{display:grid;grid-template-rows:88px 1fr 96px}header{padding:24px 60px;display:flex;align-items:center;justify-content:space-between;background:#f7f8f2}header strong{font-size:27px;letter-spacing:.17em}header span{font-size:17px;color:#657b6e;letter-spacing:.05em}main{display:flex;align-items:center;justify-content:center;position:relative;padding:14px 50px 22px;overflow:hidden}.screen{width:1820px;height:874px;position:relative;box-shadow:0 16px 38px #183b3422;border:1px solid #c6d7ca;background:white;border-radius:15px;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}footer{background:#0b302b;color:#fff;padding:16px 62px;display:flex;align-items:center;justify-content:space-between;gap:36px}footer div:first-child{min-width:0}#cap{font-size:30px;font-weight:700;letter-spacing:-.02em;line-height:1.16}#note{font-size:18px;margin-top:7px;color:#cee1cb}#count{font-size:15px;text-align:right;white-space:nowrap;letter-spacing:.12em;color:#dbecc2}#cursor{position:absolute;border:3px solid #92ba63;border-radius:9px;box-shadow:0 0 0 5px #d8ed9c80;pointer-events:none;z-index:5;opacity:0;transition:opacity .2s}#cover{position:absolute;inset:0;z-index:10;background:#0b302b;color:#f6f8ef;display:grid;grid-template-columns:1fr 1.05fr;gap:40px;align-items:center;padding:90px 100px;transition:opacity .65s}#cover.hide{opacity:0;pointer-events:none}#cover small{display:block;color:#d8ed9c;font-weight:700;letter-spacing:.15em;font-size:20px}#cover h1{font-size:77px;line-height:1.05;margin:25px 0;letter-spacing:-.055em}#cover p{font-size:27px;line-height:1.5;color:#cfdfd3;max-width:690px}#cover img{width:100%;border-radius:18px;background:#ecefe6}#cover .brand{font-size:24px;letter-spacing:.2em;position:absolute;top:45px;left:100px;color:white}#cover .disclaimer{font-size:17px;color:#c4d6cc;position:absolute;bottom:35px;left:100px}
</style></head><body><header><strong>ORBIT <span>HOSPITALITY</span></strong><span id="chapter">PRODUCT FILM</span></header><main><div class="screen"><iframe id="product" src="about:blank"></iframe><div id="cursor"></div></div></main><footer><div><div id="cap"></div><div id="note"></div></div><div id="count"></div></footer><div id="cover"><div class="brand">ORBIT / HOSPITALITY</div><div><small id="cover-index"></small><h1 id="cover-title"></h1><p id="cover-sub"></p></div><img src="/orbit-objectives-review/website/assets/azure.jpg" alt="Architectural concept of the sample hotel"><div class="disclaimer">Product demonstration · fictional operating records</div></div></body></html>\`;
const owner=(hash)=>prefix+'owner/#'+hash;
const team=(staff,tab='today')=>prefix+'team/#/azure/staff?staff='+staff+'&tab='+tab;
const department=(dept,tab,scope='azure')=>owner('/'+scope+'/departments/'+dept+'?deptView=records&tab='+tab);
const films=[
{slug:'01-owner',title:'The whole hotel, in view.',sub:'From the property portfolio to the work that needs attention today.',scenes:[
 [owner('/group/home'),'See the business at a glance','Management sees the company objective, operating records and outstanding work.','The essentials'],
 [owner('/group/people?tab=organization'),'Find the person behind the decision','Explore reporting lines and the people responsible for each department.','Organization'],
 [owner('/group/work'),'Follow work through to review','Inspect assignments and status without asking for another update.','Tasks'],
 [owner('/group/reports'),'Return to the underlying records','Use the reporting view to review results and operating exceptions.','Reports']]},
{slug:'02-team',title:'A clear day for every employee.',sub:'Different roles, the same operating picture.',scenes:[
 [team('person-0158'),'Start with the next useful action','Each employee begins with the work and context for their own role.','Today'],
 [team('person-0158','operations'),'Open the sales workspace','Lead information, follow-ups, department records and available tools.','My Department'],
 [team('person-0069','operations'),'Housekeeping has a different workspace','The role sees its own rooms, readiness records and tools.','Housekeeping'],
 [team('person-0100','operations'),'Engineering sees the work it can act on','Maintenance records, assets, parts and follow-up responsibilities.','Engineering']]},
{slug:'03-rooms',title:'From arrival to room readiness.',sub:'Front office and housekeeping work with the same operating context.',scenes:[
 [department('rooms','reservations'),'Check the reservations','See arriving guests and upcoming bookings in the hotel scope.','Reservations'],
 [department('rooms','rooms'),'Inspect the room board','Check the room status and identify the next operational action.','Rooms'],
 [department('housekeeping','schedule'),'Coordinate the cleaning schedule','Connect the room readiness picture with assigned housekeeping work.','Schedule'],
 [team('person-0069','operations'),'Give housekeeping its own tools','Open the employee workspace for cleaning, inspection and linen records.','My Department']]},
{slug:'04-engineering',title:'A fault is not a lost message.',sub:'Track maintenance, parts and the responsibility for the next action.',scenes:[
 [department('engineering','workorders'),'See the work orders','Open the list of maintenance work and inspect its recorded status.','Work orders'],
 [department('engineering','preventive'),'Plan preventive maintenance','Review planned work instead of relying only on reactive repairs.','Preventive plan'],
 [department('engineering','equipment'),'Find the relevant asset','Equipment records give the engineering team a clearer starting point.','Assets'],
 [department('purchasing','purchases'),'Connect a parts requirement to purchasing','Inspect the purchase records and their status.','Purchases']]},
{slug:'05-commercial',title:'Every opportunity has a next step.',sub:'Sales, marketing and guest-facing work, visible in one place.',scenes:[
 [department('commercial','leads'),'Review the sales pipeline','See opportunities and next follow-up in the selected property.','Sales pipeline'],
 [team('person-0158','operations'),'Work from the commercial workspace','The employee opens the tools relevant to their role.','Sales workspace'],
 [department('commercial','campaigns'),'Inspect marketing activity','Review campaign records and their contribution to commercial goals.','Campaigns'],
 [department('guest','events'),'Keep event commitments visible','Inspect the event calendar before coordinating the next action.','Events']]},
{slug:'06-finance',title:'Understand the result and the plan.',sub:'Inspect actual records, planning assumptions and employee benefit controls.',scenes:[
 [owner('/azure/departments/finance?tab=forecast'),'Compare planning scenarios','Review the projection and its assumptions, separate from historical results.','Forecast'],
 [owner('/city/departments/finance?tab=foc'),'Track complimentary benefits','Employee, beneficiary, approval, issue and actual use are separate records.','Staff FOC'],
 [owner('/city/departments/finance?tab=service-charge'),'Review the service-charge pool','Inspect allocations and recorded payment history under the sample policy.','Service charge'],
 [owner('/group/people?tab=leave'),'See leave and staffing context','Review approved absences and the responsible shift cover.','Leave & coverage']]},
{slug:'07-operations',title:'The departments behind every stay.',sub:'See how guest services, food, stock and security are organized.',scenes:[
 [department('guest','requests'),'Record guest requests','Follow recorded guest requirements and the next responsible action.','Requests'],
 [department('food','menu'),'Inspect menu performance','Open food and beverage records for the selected hotel.','Menu'],
 [department('purchasing','inventory'),'Review inventory and movement','Keep the stock picture and replenishment follow-up visible.','Inventory'],
 [department('security','incidents'),'Follow incidents and response','Inspect recorded incidents, responsibility and review status.','Incidents']]}
];
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function record(film,i){
 const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,recordVideo:{dir:capture,size:{width:1920,height:1080}},locale:'en-US',reducedMotion:'reduce'});
 const page=await ctx.newPage();
 const video=page.video();
 let errors=[];
 page.on('pageerror',e=>errors.push(String(e.message)));
 await page.goto(origin+'/film-stage',{waitUntil:'load'});
 await page.evaluate(({f,i})=>{document.querySelector('#cover-index').textContent='PRODUCT FILM '+String(i+1).padStart(2,'0');document.querySelector('#cover-title').textContent=f.title;document.querySelector('#cover-sub').textContent=f.sub;document.querySelector('#chapter').textContent='FILM '+String(i+1).padStart(2,'0')+' / ORBIT HOSPITALITY';},{f:film,i});
 await wait(2200);
 const evidence=[];
 for(let j=0;j<film.scenes.length;j++){
  const [route,cap,note,needle]=film.scenes[j];
  await page.evaluate(({route,cap,note,j,n})=>{
   document.querySelector('#cap').textContent=cap;
   document.querySelector('#note').textContent=note;
   document.querySelector('#count').textContent=String(j+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
   document.querySelector('#product').src=route;
   document.querySelector('#cursor').style.opacity=0;
  },{route,cap,note,j,n:film.scenes.length});
  const frame=page.frameLocator('#product');
  await frame.locator('body').waitFor({state:'visible',timeout:20000});
  await wait(1700);
  let body=await frame.locator('body').innerText({timeout:12000});
  for(let tries=0;tries<6&&body.trim().length<140;tries++){await wait(700);body=await frame.locator('body').innerText();}
  if(body.trim().length<140||/Not found|Cannot GET|Failed to load application/i.test(body.slice(0,350)))throw Error(film.slug+' route failed '+route+' '+body.slice(0,150));
  evidence.push({route,visible:body.trim().slice(0,260),requestedSection:needle});
  await page.evaluate(()=>document.querySelector('#cover').classList.add('hide'));
  // Highlight an actual visible heading or tab when a matching text element is present.
  const targets=frame.getByText(needle,{exact:false});
  try{
   let n=await targets.count();
   for(let k=0;k<Math.min(n,8);k++){
    const target=targets.nth(k);
    if(!await target.isVisible())continue;
    const b=await target.boundingBox();if(!b||b.width<25||b.height<12||b.width>1000)continue;
    const outer=await page.locator('.screen').boundingBox();
    if(b.y>=outer.y&&b.y+b.height<=outer.y+outer.height){
     await page.evaluate(({x,y,w,h})=>{const c=document.querySelector('#cursor');Object.assign(c.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',opacity:'1'});},{x:b.x-outer.x-5,y:b.y-outer.y-5,w:b.width+10,h:b.height+10});break;
    }
   }
  }catch{}
  await wait(4700);
  await page.evaluate(()=>document.querySelector('#cursor').style.opacity=0);
  // Show the real additional content below the fold; no synthetic interface frames.
  try{await frame.locator('body').evaluate(body=>{
   const containers=[...body.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+150&&e.clientHeight>300&&getComputedStyle(e).overflowY.match(/auto|scroll/));
   const target=containers.sort((a,b)=>b.clientHeight-a.clientHeight)[0]||document.scrollingElement;
   if(target)target.scrollTo({top:Math.min(400,target.scrollHeight-target.clientHeight),behavior:'smooth'});
  });}catch{}
  await wait(3000);
 }
 await page.evaluate(()=>{document.querySelector('#cap').textContent='Explore the working demonstration';document.querySelector('#note').textContent='orbit-tech.netlify.app  /  Hospitality';document.querySelector('#count').textContent='ORBIT';});
 await wait(1800);
 await ctx.close();
 const raw=await video.path();
 const out=resolve(output,film.slug+'.mp4');
 const ff=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',raw,'-vf','fps=24,scale=1920:1080','-c:v','libx264','-crf','21','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:'inherit'});
 if(ff.status!==0)throw Error('ffmpeg failed '+film.slug);
 const probe=spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height:format=duration,size','-of','json',out],{encoding:'utf8'});
 const info=JSON.parse(probe.stdout);
 if(info.streams?.[0]?.width!==1920||+info.format.duration<20||+info.format.size<50000)throw Error('Invalid recording '+film.slug);
 return {file:film.slug+'.mp4',title:film.title,sub:film.sub,duration:Math.round(+info.format.duration),size:+info.format.size,evidence,jsErrors:errors.slice(0,12)};
}
const results=[];
try{
 for(let i=0;i<films.length;i+=2)results.push(...await Promise.all(films.slice(i,i+2).map((f,k)=>record(f,i+k))));
 await writeFile(resolve(output,'manifest.json'),JSON.stringify(results,null,2));
 console.log(JSON.stringify(results.map(({file,duration,size,jsErrors})=>({file,duration,size,jsErrors})),null,2));
}finally{await browser.close();server.close();}
