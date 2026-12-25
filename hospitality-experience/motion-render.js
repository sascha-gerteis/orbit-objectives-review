// ORBIT Hospitality • deterministic motion design. UI imagery is unaltered demo capture.
export const W=1600,H=900;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>{x=clamp(x);return 1-Math.pow(1-x,3)};
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
function round(c,x,y,w,h,r=16){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function box(c,x,y,w,h,r,color,stroke){round(c,x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
function txt(c,s,x,y,size,weight="500",color="#fff",align="left"){c.fillStyle=color;c.font=weight+" "+size+"px Arial, sans-serif";c.textAlign=align;c.textBaseline="middle";c.fillText(s,x,y)}
function wrap(c,str,x,y,w,size,weight,color,lineH=size*1.13){c.font=weight+" "+size+"px Arial, sans-serif";let a=[],s="";for(let word of str.split(" ")){let n=s?s+" "+word:word;if(c.measureText(n).width>w&&s){a.push(s);s=word}else s=n}if(s)a.push(s);a.forEach((v,i)=>txt(c,v,x,y+i*lineH,size,weight,color));return a.length*lineH}
function cover(c,img,x,y,w,h,zoom=1,px=.5,py=.5){if(!img)return;let z=Math.max(w/img.width,h/img.height)*zoom,iw=img.width*z,ih=img.height*z;c.drawImage(img,x+(w-iw)*px,y+(h-ih)*py,iw,ih)}
function contain(c,img,x,y,w,h){if(!img)return;let z=Math.min(w/img.width,h/img.height);c.drawImage(img,x+(w-img.width*z)/2,y+(h-img.height*z)/2,img.width*z,img.height*z)}
function orbit(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=col;c.lineWidth=1.65;c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(0,0,22,8,-.65,0,Math.PI*2);c.stroke();c.restore()}
function panel(c,img,x,y,w,h,zoom=1){c.save();c.shadowColor="#0007";c.shadowBlur=48;c.shadowOffsetY=18;box(c,x,y,w,h,20,"#f1f4ee");c.shadowColor="transparent";round(c,x+10,y+10,w-20,h-20,12);c.clip();c.fillStyle="#e9ede7";c.fillRect(x+10,y+10,w-20,h-20);if(img){let iw=(w-20)*zoom,ih=(h-20)*zoom;contain(c,img,x+10-(iw-w+20)/2,y+10-(ih-h+20)/2,iw,ih)}c.restore()}
function grid(c,t){c.save();c.globalAlpha=.055;c.strokeStyle="#d8f1d9";c.lineWidth=1;for(let i=-1;i<25;i++){let x=i*84+(t*7)%84;c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=84){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.restore()}
function arrow(c,x,y,w,p,color){c.strokeStyle="#49655b";c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke();c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*p,y);c.stroke();if(p>.94){c.beginPath();c.moveTo(x+w-8,y-7);c.lineTo(x+w,y);c.lineTo(x+w-8,y+7);c.stroke()}}
function labels(c,shot,film,t,y=744){const accent=film.theme;const left=82,w=440,gap=55;for(let i=0;i<3;i++){let p=ease((t-.55-i*.48)/.7),x=left+i*(w+gap);c.save();c.globalAlpha=p;c.translate(0,(1-p)*22);box(c,x,y,w,70,10,"#193c31","#4a6458");box(c,x+15,y+16,38,38,19,accent);txt(c,String(i+1).padStart(2,"0"),x+34,y+35,17,"700","#153127","center");txt(c,shot[3+i],x+68,y+35,22,"600","#eef6eb");c.restore();if(i<2)arrow(c,x+w+8,y+35,gap-16,ease((t-.95-i*.48)/.5),accent)}}
function header(c,film,n){orbit(c,96,61,1.0,film.theme);txt(c,"O R B I T",133,61,21,"700","#fff");txt(c,"HOSPITALITY  /  "+film.tag,1506,61,16,"600","#a6bcb0","right");c.strokeStyle="#496459";c.lineWidth=1;c.beginPath();c.moveTo(82,102);c.lineTo(1518,102);c.stroke();txt(c,String(n+1).padStart(2,"0")+" / 03",1514,855,17,"600","#b7c8bc","right");txt(c,"DEMONSTRATION • SAMPLE HOTEL RECORDS",82,855,14,"600","#a0b8a8")}
function background(c,film,imgs,t,shotN){let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,"#0c211d");g.addColorStop(.58,"#17382e");g.addColorStop(1,"#0d211b");c.fillStyle=g;c.fillRect(0,0,W,H);grid(c,t);let rg=c.createRadialGradient(1160,380,0,1160,380,840);rg.addColorStop(0,"#73947d42");rg.addColorStop(1,"#17382e00");c.fillStyle=rg;c.fillRect(0,0,W,H);if(shotN===0&&imgs[film.photo]){c.save();c.globalAlpha=.19;cover(c,imgs[film.photo],0,0,W,H,1.04+t*.006,.55,.48);c.restore();let o=c.createLinearGradient(0,0,1200,0);o.addColorStop(0,"#10271ff5");o.addColorStop(.7,"#10271f6b");o.addColorStop(1,"#10271f11");c.fillStyle=o;c.fillRect(0,0,W,H)}}
function stage(c,film,imgs,i,t){let shot=film.shots[i],p=ease(t/1.25),q=ease((t-.15)/1.0),im=imgs[shot[2]],accent=film.theme; background(c,film,imgs,t,i);header(c,film,i);
 if(i===0){let x=80,y=182;c.save();c.globalAlpha=q;c.translate(-35*(1-q),0);txt(c,"01  /  THE PICTURE",x,y,17,"700",accent);let hh=wrap(c,shot[0],x,y+74,515,58,"600","#f5f8ef",63);wrap(c,shot[1],x,y+85+hh,492,29,"400","#c3d4c8",37);c.restore();let iw=934,ih=571;panel(c,im,594,140+(1-p)*18,iw,ih,1);}
 else if(i===1){let x=82,y=146;c.save();c.globalAlpha=q;c.translate(0,(1-q)*20);txt(c,"02  /  THE DETAIL",x,y,17,"700",accent);txt(c,shot[0],x,y+65,50,"600","#f4f8ee");txt(c,shot[1],x,y+113,26,"400","#c4d5c9");c.restore();let iw=1040,ih=459;panel(c,im,82,286+(1-p)*12,iw,ih,1);c.save();c.globalAlpha=ease((t-.65)/.8);box(c,1150,286,368,459,16,"#16342b","#557165");for(let j=0;j<3;j++){let a=ease((t-1.0-j*.53)/.7);c.save();c.globalAlpha=a;let yy=339+j*126;c.translate(16*(1-a),0);txt(c,"0"+(j+1),1182,yy,18,"700",accent);wrap(c,shot[j+3],1182,yy+42,310,30,"600","#f0f6ec",34);if(j<2){c.strokeStyle="#537064";c.beginPath();c.moveTo(1182,yy+83);c.lineTo(1486,yy+83);c.stroke()}c.restore()}c.restore();return;}
 else {let x=80,y=181;c.save();c.globalAlpha=q;c.translate(0,(1-q)*22);txt(c,"03  /  THE NEXT ACTION",x,y,17,"700",accent);let hh=wrap(c,shot[0],x,y+77,505,55,"600","#f5f8ef",60);wrap(c,shot[1],x,y+85+hh,498,28,"400","#c3d4c8",35);c.restore();panel(c,im,600,140+(1-p)*18,918,571,1);}
 labels(c,shot,film,t);
}
export function draw(c,film,imgs,seconds){let time=clamp(seconds,0,20.999),i=Math.min(2,Math.floor(time/7)),t=time-i*7;stage(c,film,imgs,i,t);if(t<.25&&i>0){c.fillStyle="rgba(13,32,26,"+(.8*(1-t/.25))+")";c.fillRect(0,0,W,H)}if(seconds>=20.65){let a=clamp((seconds-20.65)/.35);c.fillStyle="rgba(13,32,26,"+a*.76+")";c.fillRect(0,0,W,H)}c.fillStyle="#365348";c.fillRect(82,820,1436,3);c.fillStyle=film.theme;c.fillRect(82,820,1436*clamp(seconds/21),3)}

/* A separate portrait composition, not a scaled-down landscape movie. */
export const PW=900,PH=1080;
export function drawPortrait(c,film,imgs,seconds){
 const time=clamp(seconds,0,20.999),n=Math.min(2,Math.floor(time/7)),t=time-n*7,shot=film.shots[n],accent=film.theme;
 let g=c.createLinearGradient(0,0,PW,PH);g.addColorStop(0,"#102923");g.addColorStop(1,"#142f26");c.fillStyle=g;c.fillRect(0,0,PW,PH);
 if(imgs[film.photo]){c.save();c.globalAlpha=.12;cover(c,imgs[film.photo],0,0,PW,PH,1.04+t*.003);c.restore()}
 orbit(c,63,54,1.05,accent);txt(c,"O R B I T",102,54,23,"700","#fff");txt(c,String(n+1).padStart(2,"0")+" / 03",844,54,23,"600",accent,"right");
 c.strokeStyle="#496459";c.beginPath();c.moveTo(48,92);c.lineTo(852,92);c.stroke();
 let p=ease(t/.8),q=ease((t-.12)/.75);c.save();c.globalAlpha=q;c.translate(0,14*(1-q));
 txt(c,film.tag,49,124,23,"700",accent);
 let hh=wrap(c,shot[0],49,180,802,53,"600","#f5f8ef",57);
 wrap(c,shot[1],49,187+hh,802,29,"400","#d0dfd4",34);c.restore();
 c.save();c.globalAlpha=Math.max(.15,p);panel(c,imgs[shot[2]],48,329+22*(1-p),804,437,1);c.restore();
 for(let j=0;j<3;j++){let a=ease((t-.4-j*.46)/.6),y=790+j*67;c.save();c.globalAlpha=a;c.translate(0,10*(1-a));box(c,48,y,804,57,10,"#1c3e32","#4a6458");box(c,63,y+10,37,37,18,accent);txt(c,String(j+1).padStart(2,"0"),81.5,y+29,17,"700","#153127","center");txt(c,shot[j+3],117,y+29,30,"600","#eef6eb");c.restore()}
 c.fillStyle="#365348";c.fillRect(48,1001,804,4);c.fillStyle=accent;c.fillRect(48,1001,804*clamp(seconds/21),4);txt(c,"DEMO • SAMPLE HOTEL RECORDS",49,1041,19,"600","#a0b8a8");
}
