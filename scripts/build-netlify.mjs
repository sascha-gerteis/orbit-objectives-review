// Builds one deployable folder per Netlify project in .netlify-bundles/<view>.
//   node scripts/build-netlify.mjs <view> | all
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildParkDemo,assertPublic,scrubPublic,DEMO_ROOT} from './build-park-demo.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const views={
 website:{site:'48951d61-948b-4ba9-9f51-085955c8f32f',host:'https://orbit-tech.netlify.app',entry:'/'},
 hospitalityOwner:{site:'3752527c-852e-404a-adff-b1c2a9215c9c',host:'https://orbit-hospitality.netlify.app',entry:'/owner/'},
 hospitalityEmployee:{site:'45df490b-dc56-47b5-ab18-06e466c28322',host:'https://orbit-hospitality-team.netlify.app',entry:'/team/'},
 aquaverseOwner:{site:'9dbae853-5ba9-499c-bcb5-3f913f721f85',host:'https://orbit-aquaverse-demo.netlify.app',entry:'/aquaverse/management.html'},
 aquaverseEmployee:{site:'b04fcc67-3c74-4a1f-a144-5236d4c4e9a5',host:'https://orbit-aquaverse-team.netlify.app',entry:'/aquaverse/team.html'}
};
const prefix='/orbit-objectives-review';
const marketing=['themepark','industries','hospitality','demos','guides','platform','start'];
// What every dashboard loads, whichever business it belongs to.
const runtime=['assets/strategy22','assets/connected-nav13.js','assets/connected-nav13.css','assets/deployment13.js','assets/release13.css','shared12','shared13','shared14','orbit-links.js','orbit-package.js','orbit-ai-config.js'];
const never=/(?:^|\/)(?:\.git|\.github|\.netlify|node_modules|tests?|server|backend|\.env[^/]*|test-[^/]*|[^/]*\.(?:pem|key|pfx|py|bat|command)|README[^/]*|RELEASE_\d+_CHANGES\.md)(?:\/|$)/i;
const clientMedia=/(?:^|\/)(?:aquaverse[^/]*|park-(?:owner|team|finance)[^/]*|release1[234]-park-[^/]*|attractions(?:-step\d)?\.jpg|objective-automation\.webp)$/i;
const media=/\.(?:jpe?g|png|webp|gif|mp4|webm|vtt)$/i;
const textual=/\.(?:m?js|css|html|json|vtt|svg|txt|md)$/i;
const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);

export function build(name){
 const view=views[name];
 if(!view)throw new Error('Choose '+Object.keys(views).join(', ')+' or all');
 const out=path.join(root,'.netlify-bundles',name),dest=path.join(out,prefix.slice(1));
 const park=name.startsWith('aquaverse'),website=name==='website';
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(dest,{recursive:true});
 const copy=(item,keep=()=>true)=>{
  const src=path.join(root,item);if(!fs.existsSync(src))throw new Error('Missing source: '+item);
  fs.cpSync(src,path.join(dest,item),{recursive:true,filter:f=>{const rel=path.relative(root,f).split(path.sep).join('/');return !never.test(rel)&&(park||rel.includes("/previews/live/")||!clientMedia.test(rel))&&keep(rel);}});
 };

 if(website){
  copy('index.html');for(const m of marketing)copy(m);
  copy('assets',rel=>!/(?:strategy22|connected-nav13|public-park-demo|hosting13|guides12|tours1[23]|release12\.js|release14)/.test(rel));
  copy('website',rel=>!/(?:website\/index\.html|platform\.(?:js|css)|website\/site\.(?:js|css))$/.test(rel));
  for(const n of ['review-site/assets','review-site/website','orbit-links.js','orbit-package.js'])copy(n);
  // The industry and hotel models on the marketing pages share these files with the hotel dashboard.
  for(const n of ['architecture.js','kit.js','vendor/three.module.min.js','vendor/OrbitControls.js','vendor/RoomEnvironment.js','vendor/LICENSE.three.txt'])copy('owner/models/'+n);
 }else if(park){
  runtime.forEach(n=>copy(n));copy('aquaverse');
  for(const n of ['owner','team'])for(const e of ['jpg','mp4','vtt'])copy(`videos/release13-park-${n}.${e}`);
  fs.writeFileSync(path.join(dest,'aquaverse/index.html'),forward(prefix+view.entry));
 }else{
  runtime.forEach(n=>copy(n));copy('owner');copy('team');copy('assets/media/release');
  for(const n of ['owner','team'])for(const e of ['jpg','mp4','vtt'])copy(`videos/release13-hotel-${n}.${e}`);
 }

 if(!park){
  for(const f of files(dest))if(textual.test(f)){const a=fs.readFileSync(f,'utf8'),b=scrubPublic(a);if(a!==b)fs.writeFileSync(f,b);}
  if(website){
   // Pictures and films that no page uses any more are left out of the public site.
   const all=files(dest),text=all.filter(f=>/\.(?:m?js|css|html|json)$/i.test(f)&&!/media-(?:manifest|qa)\.json$/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
   for(const f of all)if(media.test(f)&&!f.includes('/previews/live/')&&!text.includes(path.basename(f)))fs.rmSync(f);
   buildParkDemo(root,dest);
  }
  assertPublic(out);
 }

 const entry=path.join(dest,view.entry.slice(1)+(view.entry.endsWith('/')?'index.html':''));
 if(!fs.existsSync(entry))throw new Error('Entry is missing: '+entry);
 fs.writeFileSync(path.join(out,'_redirects'),redirects(name,view).join('\n')+'\n');
 fs.writeFileSync(path.join(out,'_headers'),'/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n'+(website?`${prefix}/${DEMO_ROOT}/*\n  X-Robots-Tag: noindex\n`:'  X-Robots-Tag: noindex\n'));
 fs.writeFileSync(path.join(out,'index.html'),forward(prefix+view.entry));
 fs.writeFileSync(path.join(out,'404.html'),notFound(prefix+view.entry));
 const bytes=files(out).reduce((n,f)=>n+fs.statSync(f).size,0);
 return {view:name,siteId:view.site,publishDirectory:path.relative(root,out),entry:prefix+view.entry,files:files(out).length,megabytes:+(bytes/1e6).toFixed(1)};
}

function redirects(name,view){
 const web=views.website.host,rules=['/ '+prefix+view.entry+' 302'];
 const pages=[...marketing,'watch'];
 if(name==='website'){
  const demo=prefix+'/'+DEMO_ROOT+'/sunhaven';
  rules.push('/sunhaven '+demo+'/management.html 302','/sunhaven/team '+demo+'/team.html 302');
  for(const p of [prefix+'/watch','/watch'])rules.push(p+' '+prefix+'/platform/#film 302',p+'/* '+prefix+'/platform/#film 302');
  for(const p of [prefix,''])rules.push(`${p}/owner/* ${views.hospitalityOwner.host}${prefix}/owner/:splat 302`,`${p}/team/* ${views.hospitalityEmployee.host}${prefix}/team/:splat 302`);
  for(const r of marketing)rules.push('/'+r+' '+prefix+'/'+r+'/ 302','/'+r+'/* '+prefix+'/'+r+'/:splat 302');
 }else if(name.startsWith('aquaverse')){
  rules.push(prefix+' '+prefix+view.entry+' 302',prefix+'/ '+prefix+view.entry+' 302','/aquaverse/* '+prefix+'/aquaverse/:splat 302');
 }else{
  // The website lives on its own project. Management and employee stay together here so a
  // task moved in one view is visible in the other.
  rules.push(prefix+' '+web+prefix+'/ 302',prefix+'/ '+web+prefix+'/ 302');
  for(const r of [...pages,DEMO_ROOT])rules.push(`${prefix}/${r}/* ${web}${prefix}/${r}/:splat 302`);
  rules.push('/owner/* '+prefix+'/owner/:splat 302','/team/* '+prefix+'/team/:splat 302');
 }
 return rules;
}
function forward(to){return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ORBIT</title><meta http-equiv="refresh" content="0;url=${to}"><a href="${to}">Open ORBIT</a></html>`;}
function notFound(to){return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · ORBIT</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f7f0;color:#103c34;font:17px/1.6 system-ui,sans-serif}main{padding:30px;max-width:440px}h1{font-size:34px;line-height:1.15;margin:0 0 10px}a{display:inline-block;margin-top:14px;background:#103c34;color:#fff;padding:13px 20px;border-radius:10px;text-decoration:none;font-weight:600}</style><main><h1>This page has moved.</h1><p>The link you followed is no longer in use.</p><a href="${to}">Go to the start</a></main></html>`;}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const wanted=process.argv[2]||process.env.ORBIT_VIEW||'website';
 for(const n of wanted==='all'?Object.keys(views):[wanted])console.log(JSON.stringify(build(n)));
}
