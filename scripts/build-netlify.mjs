import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const views={
 website:{site:'48951d61-948b-4ba9-9f51-085955c8f32f',entry:'/'},
 hospitalityOwner:{site:'3752527c-852e-404a-adff-b1c2a9215c9c',entry:'/owner/'},
 hospitalityEmployee:{site:'45df490b-dc56-47b5-ab18-06e466c28322',entry:'/team/'},
 aquaverseOwner:{site:'9dbae853-5ba9-499c-bcb5-3f913f721f85',entry:'/aquaverse/management.html'},
 aquaverseEmployee:{site:'b04fcc67-3c74-4a1f-a144-5236d4c4e9a5',entry:'/aquaverse/team.html'}
};
const name=process.argv[2]||process.env.ORBIT_VIEW||'website',view=views[name];
if(!view)throw new Error('Choose '+Object.keys(views).join(', '));
const out=path.join(root,'.netlify-bundles',name);
const prefix='/orbit-objectives-review',dest=path.join(out,prefix.slice(1));
const dedicated=name.startsWith('aquaverse'),publicSite=name==='website';
const common=['assets','review-site','website','videos','shared13','shared14','orbit-links.js','orbit-package.js','orbit-ai-config.js'];
const marketing=['index.html','themepark','industries','hospitality','demos','guides','watch','platform','product','start'];
const entries=publicSite?[...common,...marketing,'owner/models','owner/media','shared12/videos']:dedicated?[...common,'aquaverse']:[...common,'owner','team',...marketing];
const forbidden=/(?:^|\/)(?:\.git|\.github|\.netlify|node_modules|tests|server|backend|\.env[^/]*)(?:\/|$)/i;
function allowed(src){
 const rel=path.relative(root,src).split(path.sep).join('/');
 if(forbidden.test(rel)||/\.(?:pem|key|pfx)$/i.test(rel))return false;
 if(publicSite&&(/^(?:review-site\/index\.html|assets\/strategy22(?:\/|$))/.test(rel)))return false;
 if(!dedicated&&(/(?:^|\/)aquaverse(?:\/|$)/i.test(rel)||/(?:^|\/)(?:park-(?:owner|team|finance)|release(?:12|13)-park-|aquaverse-(?:owner|employee)|objective-automation\.webp)/i.test(rel)))return false;
 return true;
}
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(dest,{recursive:true});
for(const item of [...new Set(entries)]){
 const src=path.join(root,item);if(fs.existsSync(src))fs.cpSync(src,path.join(dest,item),{recursive:true,filter:allowed,dereference:false});
}
const required=path.join(dest,view.entry.replace(/^\//,'')+(view.entry.endsWith('/')?'index.html':''));
if(!fs.existsSync(required))throw new Error('Entry is missing: '+required);
const host='https://orbit-tech.netlify.app',hotel='https://orbit-hospitality.netlify.app',team='https://orbit-hospitality-team.netlify.app';
const redirects=['/ '+prefix+view.entry+' 302'];
if(publicSite){
 redirects.push(prefix+'/owner/* '+hotel+prefix+'/owner/:splat 302',prefix+'/team/* '+team+prefix+'/team/:splat 302','/owner/* '+hotel+prefix+'/owner/:splat 302','/team/* '+team+prefix+'/team/:splat 302');
 for(const route of ['themepark','industries','hospitality','demos','guides','watch','platform','product','start'])redirects.push('/'+route+' '+prefix+'/'+route+'/ 302','/'+route+'/* '+prefix+'/'+route+'/:splat 302');
}else if(dedicated){
 redirects.push('/aquaverse/* '+prefix+'/aquaverse/:splat 302');
}else{
 redirects.push('/owner/* '+prefix+'/owner/:splat 302','/team/* '+prefix+'/team/:splat 302');
 // Hotel navigation stays on the same origin when switching roles; website is separate.
}
fs.writeFileSync(path.join(out,'_redirects'),redirects.join('\n')+'\n');
fs.writeFileSync(path.join(out,'_headers'),'/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n'+(publicSite?'':'  X-Robots-Tag: noindex\n'));
fs.writeFileSync(path.join(out,'index.html'),'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ORBIT</title><meta http-equiv="refresh" content="0;url='+prefix+view.entry+'"><a href="'+prefix+view.entry+'">Open ORBIT</a>');
// Avoid publishing a project if the public entry routes contain client links.
if(publicSite){
 for(const file of ['index.html','themepark/index.html','demos/index.html','industries/index.html']){
  const body=fs.readFileSync(path.join(dest,file),'utf8');
  if(/Aquaverse|\/aquaverse\//i.test(body))throw new Error('Client branding in public page: '+file);
 }
 if(fs.existsSync(path.join(dest,'aquaverse')))throw new Error('Client dashboard in public bundle');
}
console.log(JSON.stringify({view:name,siteId:view.site,publishDirectory:out,entry:prefix+view.entry},null,2));
