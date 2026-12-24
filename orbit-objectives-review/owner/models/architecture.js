/** ORBIT's three fictional, purpose-built architectural digital twins. */
import * as THREE from './vendor/three.module.min.js';
import { ModelKit, seeded } from './kit.js';

const PI = Math.PI;
const glassFor = n => n % 17 === 0 ? 'warmGlass' : n % 5 === 0 ? 'glassLight' : n % 7 === 0 ? 'glassDark' : 'glass';

function site(K, width, depth, z=0) {
  K.zone('site');
  K.box('foundation edge',[0,-.3,z],[width,.65,depth],'concrete');
  K.box('site paving',[0,.055,z],[width-.22,.12,depth-.22],'paving');
  // Construction joints add scale without an illustrative outline.
  for(let x=-width/2+5;x<width/2;x+=5) K.box('paving joint',[x,.12,z],[.022,.006,depth-.5],'stone');
  for(let zz=-depth/2+z+5;zz<depth/2+z;zz+=5) K.box('paving joint',[0,.121,zz],[width-.5,.006,.022],'stone');
}

function parapet(K,name,x,z,w,d,y,height=.72,mat='limestone') {
  K.box(name+' front',[x,y+height/2,z+d/2],[w+.2,height,.22],mat);
  K.box(name+' rear',[x,y+height/2,z-d/2],[w+.2,height,.22],mat);
  for(const side of [-1,1]) K.box(name+' side',[x+side*w/2,y+height/2,z],[.22,height,d],mat);
  K.box(name+' coping front',[x,y+height+.04,z+d/2],[w+.36,.09,.36],'white');
  K.box(name+' coping rear',[x,y+height+.04,z-d/2],[w+.36,.09,.36],'white');
}

function screenPlant(K,name,x,z,w,d,y) {
  K.zone('engineering');
  K.box(name+' plant bed',[x,y+.12,z],[w,.24,d],'roof');
  for(let i=0;i<3;i++) {
    K.box(name+' air handling unit',[x-w*.27+i*w*.27,y+.72,z],[w*.2,1.2,d*.51],'metal');
    K.cylinder(name+' fan',[x-w*.27+i*w*.27,y+1.34,z],.63,.63,.12,'dark',24);
    K.cylinder(name+' fan centre',[x-w*.27+i*w*.27,y+1.41,z],.13,.13,.08,'metal',12);
    for(let a=0;a<5;a++) K.box(name+' fan blade',[x-w*.27+i*w*.27,y+1.411,z],[1.01,.03,.12],'metal',[0,a*PI/5,0]);
  }
  for(const side of [-1,1]) {
    for(let xx=-w/2;xx<=w/2;xx+=.38) K.box(name+' louver',[x+xx,y+1,z+side*d/2],[.11,2,.3],'bronze',[0,.25,0]);
    K.box(name+' louver rail',[x,y+1.9,z+side*d/2],[w,.11,.13],'metal');
  }
  for(const side of [-1,1]) for(let zz=-d/2;zz<=d/2;zz+=.38) K.box(name+' side louver',[x+side*w/2,y+1,z+zz],[.28,2,.11],'bronze');
}

function pergola(K,name,x,z,w,d,y,mat='wood') {
  for(const xx of [-w/2,w/2]) for(const zz of [-d/2,d/2]) K.box(name+' column',[x+xx,y+1.5,z+zz],[.18,3,.18],mat);
  for(const zz of [-d/2,d/2]) K.box(name+' beam',[x,y+3,z+zz],[w+.3,.25,.18],mat);
  for(let xx=-w/2;xx<=w/2;xx+=.45) K.box(name+' roof louver',[x+xx,y+3.12,z],[.13,.18,d+.35],mat);
}

function cafeTable(K,name,x,z,y=0,r=.62) {
  K.cylinder(name+' pedestal',[x,y+.42,z],.06,.1,.84,'bronze',10);
  K.cylinder(name+' top',[x,y+.85,z],r,r,.07,'limestone',28);
  for(let i=0;i<3;i++) {
    const a=i*PI*2/3, cx=x+Math.sin(a)*(r+.38),cz=z+Math.cos(a)*(r+.38);
    K.box(name+' chair seat',[cx,y+.43,cz],[.49,.1,.49],'wood',[0,a,0]);
    K.box(name+' chair back',[cx+Math.sin(a)*.21,y+.75,cz+Math.cos(a)*.21],[.49,.56,.06],'wood',[0,a,0]);
    for(const sx of [-.17,.17]) K.box(name+' chair leg',[cx+sx,y+.22,cz],[.035,.44,.36],'bronze',[0,a,0]);
  }
}

function rectangularGuestFloors(K,{x=0,z=0,width=40,depth=19,base=4.2,floors=4,floorH=3.1,wall='limestone',balconies=false,fins=false,balconyDepth=1.55}) {
  const bay = width/10;
  K.zone('rooms');
  K.box('structural and corridor core',[x,base+floors*floorH/2,z],[width-.7,floors*floorH,depth-.5],'dark');
  for(let f=0;f<floors;f++) {
    const bottom=base+f*floorH;
    K.box('level '+(f+1)+' floor slab',[x,bottom+.1,z],[width+.24,.22,depth+.26],wall);
    for(const side of [1,-1]) {
      const zz=z+side*(depth/2+.025);
      K.box('level '+(f+1)+' spandrel',[x,bottom+floorH-.29,zz],[width+.12,.58,.38],wall);
      for(let b=0;b<10;b++) {
        const xx=x-width/2+(b+.5)*bay, room=(f+1)*100+(side===1?b+1:b+11), m=glassFor(room);
        K.box('room-'+room,[xx,bottom+1.62,zz+side*.025],[bay-.32,floorH-.75,.14],m);
        K.box('room-'+room+'-mullion',[xx,bottom+1.62,zz+side*.13],[.065,floorH-.72,.11],'bronze');
        K.box('room-'+room+'-sill',[xx,bottom+.42,zz+side*.17],[bay-.22,.105,.3],wall);
        for(const offset of [-1,1]) K.box('room-'+room+'-jamb',[xx+offset*(bay/2-.09),bottom+floorH/2,zz+side*.12],[.15,floorH,.38],wall);
        // A narrow recessed roller blind introduces plausible variation into the glazing.
        if(room%4===1) K.box('room-'+room+'-blind',[xx-bay*.22,bottom+2.33,zz+side*.112],[bay*.36,.49,.018],'cream');
        if(fins) K.box('room-'+room+'-sun-fin',[xx-bay/2+.14,bottom+floorH/2,zz+side*.38],[.11,floorH-.12,.72],'bronze');
        if(balconies) {
          const bz=zz+side*balconyDepth/2;
          K.box('room-'+room+'-balcony',[xx,bottom+.21,bz],[bay-.08,.18,balconyDepth],wall);
          K.box('room-'+room+'-balcony-deck',[xx,bottom+.31,bz],[bay-.25,.04,balconyDepth-.12],'wood');
          K.box('room-'+room+'-balustrade',[xx,bottom+.91,zz+side*(balconyDepth-.08)],[bay-.14,1.04,.045],'glassRail');
          K.box('room-'+room+'-handrail',[xx,bottom+1.44,zz+side*(balconyDepth-.08)],[bay-.09,.045,.07],'bronze');
          K.box('room-'+room+'-privacy',[xx-bay/2+.07,bottom+1.19,bz],[.12,1.75,balconyDepth-.1],wall);
          if((b+f)%3===0) {
            K.cylinder('balcony side table',[xx+.55,bottom+.63,bz],.24,.24,.07,'stone',14);
            K.cylinder('balcony table stem',[xx+.55,bottom+.47,bz],.025,.035,.3,'bronze',8);
            K.box('balcony chair',[xx-.35,bottom+.58,bz],[.45,.48,.45],'wood');
          }
        }
      }
    }
  }
  // Solid end walls have deep reveals, a shadow joint, and articulated stone panels.
  for(const side of [-1,1]) {
    K.box('end wall',[x+side*width/2,base+floors*floorH/2,z],[.42,floors*floorH,depth],wall);
    K.box('end wall vertical reveal',[x+side*(width/2+.22),base+floors*floorH/2,z-2.4],[.022,floors*floorH,1.15],'glassDark');
    for(let f=0;f<floors;f++) K.box('end wall stone course',[x+side*(width/2+.23),base+f*floorH+.16,z],[.025,.08,depth-.1],'stone');
  }
  K.box('roof slab',[x,base+floors*floorH+.13,z],[width+.45,.26,depth+.5],wall);
  K.box('roof membrane',[x,base+floors*floorH+.275,z],[width-.3,.045,depth-.3],'roof');
}

function buildCity() {
  const K=new ModelKit('city'); site(K,72,58,2);
  K.zone('site');
  K.box('Harbour Street',[0,.13,25],[71.9,.08,10.4],'asphalt');
  for(let x=-31;x<=32;x+=7) K.box('centre line',[x,.18,25],[3.3,.008,.1],'roadmark');
  for(const z of [19.7,30]) K.box('kerb',[0,.24,z],[71.8,.28,.24],'white');
  for(let x=19;x<29;x+=.8) K.box('crossing',[x,.181,24.8],[.4,.009,8.8],'roadmark');
  for(let i=0;i<5;i++) {
    const x=-28+i*13.1; K.planter('street planter',[x,.2,17.3],[3.1,.55,2.4]); K.tree([x,.84,17.3],5.7,i*32+3);
    K.bollard('street bollard',[x+2.3,.18,19]);
  }
  for(const x of [-31,30]) K.lightPole('street light',[x,.2,19],6.5);
  K.car('arrival vehicle',[-8,.22,23],PI/2,'carDark'); K.car('parked vehicle',[26,.22,28.1],PI/2,'carWhite');
  K.zone('lobby');
  K.box('podium floor',[-2,.35,-4],[44,.42,22],'stone');
  K.box('ground floor structure',[-2,2.25,-5.25],[40,4.2,18.5],'dark');
  for(let b=0;b<10;b++) {
    const x=-21.1+(b+.5)*3.82;
    K.box('lobby and cafe interior',[x,2.27,4.16],[3.54,3.7,.08],b%3?'warmInterior':'wood');
    K.box('lobby and cafe glazing',[x,2.27,4.59],[3.54,3.7,.1],'lobbyGlass');
    K.box('interior ceiling light',[x,3.75,4.23],[2.7,.07,.08],'light');
    if(b>5)K.box('cafe banquette',[x,.85,4.32],[2.8,.7,.45],'wood');
    K.box('podium terracotta pier',[x-1.85,2.3,4.85],[.3,4.1,.7],'terracotta');
    K.box('storefront mullion',[x,2.32,4.7],[.06,3.8,.08],'bronze');
  }
  for(const z of [-14.65,4.65]) K.box('ground floor cornice',[-2,4.23,z],[40.6,.4,.65],'terracotta');
  rectangularGuestFloors(K,{x:-2,z:-5,width:40,depth:19,base:4.4,floors:4,floorH:3.15,wall:'terracotta'});
  // Continuous pale horizontal reveals and warm terracotta fins articulate the urban façade.
  K.zone('rooms');
  for(let f=0;f<4;f++) for(const z of [-14.85,4.85]) K.box('ceramic band',[-2,4.4+f*3.15+2.83,z],[40.55,.13,.1],'cream');
  K.zone('lobby');
  K.box('lift and stair volume',[20,9.2,-5],[4.6,18.2,21.2],'basalt');
  K.box('stair curtain wall',[22.34,9.2,-3.9],[.12,16.9,13.6],'glassDark');
  for(let z=-10.5;z<=2.5;z+=1.35) K.box('stair vertical mullion',[22.45,9.2,z],[.13,17,.08],'metal');
  for(let y=1;y<18;y+=3.15) K.box('stair horizontal mullion',[22.46,y,-3.9],[.14,.1,13.65],'metal');
  for(let f=0;f<5;f++) {
    K.box('stair landing window',[20,2.55+f*3.15,5.66],[2.35,1.1,.12],'glassDark');
    K.box('stair landing reveal',[20,1.93+f*3.15,5.71],[2.65,.12,.28],'concrete');
  }
  K.text('Harbour monogram','HC',[20,16.35,5.8],[2.9,1.4],'#d7c4a1');
  K.box('entrance platform',[-9,.42,8],[15.3,.42,7],'limestone');
  for(let i=0;i<3;i++) K.box('entrance step',[-9,.13+i*.11,11.9-i*.38],[15.3,.2,.5],'limestone');
  K.box('entrance canopy',[-9,4.55,8.65],[16,.35,8.1],'dark');
  K.box('canopy brass fascia',[-9,4.6,12.74],[16,.2,.05],'brass');
  K.box('entrance sign fascia',[-9,4.1,12.69],[16,1.05,.18],'dark');
  for(const x of [-16,-2]) K.box('entrance column',[x,2.4,11.2],[.17,4.35,.17],'bronze');
  for(let x=-15.8;x<=-2;x+=1.1) K.box('canopy soffit batten',[x,4.32,8.8],[.09,.12,7.5],'wood');
  K.box('entrance doors',[-9,2.1,4.83],[3.8,3.8,.18],'glassLight');
  K.box('door stile',[-9,2.1,4.96],[.06,3.8,.06],'bronze');
  for(const x of [-9.35,-8.65]) K.box('door pull',[x,1.9,5.01],[.035,.65,.07],'brass');
  K.text('Harbour City sign','HARBOUR CITY',[-9,4.1,12.8],[14.1,.94],'#e5dcc9',null);
  K.text('lobby identifier','HOTEL · RECEPTION',[-9,3.5,4.98],[5.2,.42],'#e5dcc9');
  K.zone('restaurant');
  K.box('cafe awning',[10,3.88,6.24],[14.4,.16,3.5],'fabric',[.05,0,0]);
  K.text('cafe sign','HARBOUR KITCHEN',[10,3.2,4.82],[9.7,.5],'#e8decb');
  for(let i=0;i<4;i++) cafeTable(K,'cafe table '+i,4+i*3.5,8.4,.2,.55);
  K.hedge('cafe boundary',[10,.17,11.1],[14,.85,.8]);
  K.zone('engineering');
  K.box('roof terrace pavers',[-11,17.33,-4],[18,.12,14],'paving');
  parapet(K,'roof parapet',-2,-5,40.5,19.5,17.25,.65,'terracotta');
  K.box('roof hotel name frieze',[-8,18.1,4.94],[20.5,1.45,.22],'terracotta');
  K.text('roof Harbour City lettering','HARBOUR CITY',[-8,18.11,5.07],[18.3,1.18],'#e6decf');
  screenPlant(K,'screened rooftop equipment',9,-10.2,12,5,17.3);
  K.zone('backoffice'); pergola(K,'roof staff terrace',-12,-6,11,6,17.4,'wood');
  for(let i=0;i<3;i++) cafeTable(K,'roof table '+i,-16+i*4,-5.5,17.45,.55);
  K.planter('roof terrace planter',[-13,17.4,2.2],[14,.5,.8]);
  K.zone('engineering');
  for(let x=-1;x<17;x+=3.1) {
    K.box('solar frame',[x,18.05,.1],[2.65,.1,3.5],'metal',[-.18,0,0]);
    K.box('photovoltaic panel',[x,18.12,.1],[2.5,.035,3.34],'glassDark',[-.18,0,0]);
    for(let j=-1;j<=1;j++) K.box('solar cell grid',[x+j*.79,18.15,.1],[.018,.025,3.34],'metal',[-.18,0,0]);
  }
  K.zone('kitchen');
  K.box('service annex',[-26,2.1,-9],[7,4,16],'brick');
  K.box('service roof',[-26,4.15,-9],[7.5,.24,16.5],'roof');
  K.box('goods door',[-29.57,1.8,-8],[.08,3.25,3.3],'metal');
  for(let y=.4;y<3.5;y+=.19) K.box('goods door louver',[-29.64,y,-8],[.03,.04,3.2],'dark');
  K.zone('site');
  for(let z=-16;z<9;z+=5) {
    K.box('parking stall',[29,.15,z],[5.5,.01,.07],'roadmark');
    K.bollard('parking bollard',[25.8,.15,z+2.3]);
  }
  K.car('guest parked vehicle',[29,.22,-12],PI/2,'carWhite');
  K.car('guest parked vehicle 2',[29,.22,-2],PI/2,'carDark');
  for(const x of [-31,29]) {K.tree([x,.15,-22],7,Math.abs(x)*7);K.planter('rear planter',[x,.14,-22],[3.6,.42,3.6]);}
  K.hedge('rear garden strip',[-4,.16,-22.4],[43,.65,2]);
  return {K,meta:{id:'city',name:'Harbour City',roomCount:80,stars:3,floors:4,description:'A compact urban hotel with a terracotta façade, street café, four guest floors and a working roof terrace.',center:[0,6.8,0],camera:{azimuth:.61,polar:1.03,distance:135},views:{arrival:{azimuth:.25,polar:1.2,distance:113,target:[-2,7,1]},garden:{azimuth:2.65,polar:.94,distance:130,target:[-2,7,-3]},roof:{azimuth:.51,polar:.34,distance:132,target:[0,4,0]}},hotspots:[
    {id:'lobby',title:'Arrival & reception',description:'Covered arrival, reception and the compact ground-floor guest lobby.',position:[-9,5.4,10.9],metric:'24-hour front desk'},
    {id:'rooms',title:'Guest floors',description:'Four floors with 20 guest rooms on each level. Every room bay is modeled individually.',position:[-7,12.4,5.4],metric:'80 rooms · 4 floors'},
    {id:'restaurant',title:'Harbour Kitchen',description:'Street-facing café and breakfast room with a planted outdoor terrace.',position:[11,4.5,8.5],metric:'Breakfast & café'},
    {id:'engineering',title:'Plant & energy',description:'Screened air handling plant and a photovoltaic array on the main roof.',position:[9,20,-9],metric:'Rooftop systems'},
    {id:'kitchen',title:'Service entrance',description:'Goods reception and kitchen service access from the western courtyard.',position:[-28,4.7,-8],metric:'Goods & kitchen'},
  ]}};
}

function arcBand(K,name,cx,cz,inner,outer,a0,a1,y,height,material,segments=64) {
  const positions=[],indices=[];
  for(let i=0;i<=segments;i++) {
    const a=a0+(a1-a0)*i/segments;
    for(const yy of [y,y+height]) for(const r of [inner,outer]) positions.push(cx+Math.sin(a)*r,yy,cz+Math.cos(a)*r);
    if(i<segments){const k=i*4,j=k+4;indices.push(k,j,k+1,k+1,j,j+1,k+2,k+3,j+2,k+3,j+3,j+2,k,k+2,j,k+2,j+2,j,k+1,j+1,k+3,k+3,j+1,j+3);}
  }
  indices.push(0,1,2,1,3,2);const q=segments*4;indices.push(q,q+2,q+1,q+1,q+2,q+3);
  const uv=[];for(let i=0;i<positions.length;i+=3)uv.push(positions[i]/12,positions[i+2]/12);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  return K.mesh(name,g,K.materials[material]);
}

function arcRail(K,name,cx,cz,r,a0,a1,y,mat='bronze') {
  const points=[];for(let i=0;i<=48;i++){const a=a0+(a1-a0)*i/48;points.push([cx+Math.sin(a)*r,y,cz+Math.cos(a)*r]);}
  K.tube(name,points,.027,mat);
}

function buildAzure() {
  const K=new ModelKit('azure');site(K,91,85,10);
  K.zone('site');
  K.box('coastal sand',[0,.15,47.5],[90.8,.22,9.7],'sand');
  K.box('shoreline water',[0,.06,54.7],[90.8,.07,5.4],'water');
  for(let i=0;i<8;i++) K.box('shallow wave',[Math.sin(i)*4,.105,52.3+i*.61],[78+i%2*9,.01,.08+i*.01],'waterLight',[0,.003*Math.sin(i),0]);
  K.box('beach boardwalk',[0,.32,41.1],[82,.3,3.1],'wood');
  for(let x=-40;x<40;x+=.37)K.box('boardwalk seam',[x,.48,41.1],[.018,.009,3],'dark');
  K.box('arrival lane',[35,.19,4],[9,.1,48],'asphalt');
  for(let z=-17;z<24;z+=6)K.box('arrival lane marking',[35,.25,z],[.09,.01,2.6],'roadmark');
  K.car('resort arrival',[35,.25,15],0,'carWhite');
  K.car('resort shuttle',[35,.25,-8],0,'carDark');
  const cz=-34,inner=30.5,outer=46.8,a0=-.67,a1=.67,base=4.5,fh=3.17,floors=9;
  K.zone('lobby');
  arcBand(K,'curved ground-floor podium',0,cz,inner-.3,outer+.6,a0-.015,a1+.015,.3,4.05,'limestone');
  for(let b=0;b<22;b++){
    const a=a0+(a1-a0)*(b+.5)/22, r=outer+.65;
    K.box('lobby warm interior',[Math.sin(a)*(r-.13),2.35,cz+Math.cos(a)*(r-.13)],[2.63,3.6,.07],'warmInterior',[0,a,0]);
    K.box('lobby glazing',[Math.sin(a)*r,2.35,cz+Math.cos(a)*r],[2.63,3.6,.1],'lobbyGlass',[0,a,0]);
    K.box('lobby mullion',[Math.sin(a)*r,2.35,cz+Math.cos(a)*r],[.075,3.7,.16],'bronze',[0,a,0]);
  }
  K.zone('rooms');
  for(let f=0;f<floors;f++){
    const y=base+f*fh;
    arcBand(K,'level '+(f+1)+' curved floor',0,cz,inner-1.8,outer+2.2,a0-.015,a1+.015,y,.24,'white');
    arcBand(K,'level '+(f+1)+' inner corridor',0,cz,inner+.4,outer-.4,a0,a1,y+.24,fh-.24,'dark');
    for(const side of [1,-1]){
      const r=side===1?outer:inner,br=side===1?outer+2.02:inner-1.59;
      arcBand(K,'level '+(f+1)+' curved balustrade',0,cz,br-.035,br+.035,a0,a1,y+.4,1.02,'glassRail');
      arcRail(K,'level '+(f+1)+' handrail',0,cz,br,a0,a1,y+1.44);
      for(let b=0;b<10;b++){
        const a=a0+(a1-a0)*(b+.5)/10,bay=(a1-a0)*r/10,xx=Math.sin(a)*r,zz=cz+Math.cos(a)*r,room=(f+1)*100+(side===1?b+1:b+11);
        const rr=side===1?a:a+PI;
        K.box('room-'+room,[xx,y+1.66,zz],[bay-.25,fh-.58,.14],glassFor(room),[0,rr,0]);
        K.box('room-'+room+'-mullion',[xx+Math.sin(a)*.1,y+1.66,zz+Math.cos(a)*.1],[.065,fh-.54,.13],'bronze',[0,a,0]);
        const edge=a0+(a1-a0)*b/10;
        K.box('room-'+room+'-wall',[Math.sin(edge)*(r+side*.92),y+1.45,cz+Math.cos(edge)*(r+side*.92)],[.14,2.62,1.94],'white',[0,edge,0]);
        K.box('room-'+room+'-lintel',[xx,y+fh-.13,zz],[bay+.04,.25,.35],'white',[0,a,0]);
        if((b+f)%2===0){
          const cr=r+side*1.07;
          K.box('balcony armchair',[Math.sin(a-.016)*cr,y+.55,cz+Math.cos(a-.016)*cr],[.54,.5,.54],'wood',[0,a,0]);
          K.cylinder('balcony table',[Math.sin(a+.018)*cr,y+.59,cz+Math.cos(a+.018)*cr],.23,.23,.07,'limestone',14);
          K.cylinder('balcony table stem',[Math.sin(a+.018)*cr,y+.44,cz+Math.cos(a+.018)*cr],.03,.035,.3,'bronze',8);
        }
      }
    }
    for(const a of [a0,a1]){
      const r=(inner+outer)/2;
      K.box('swept end wall',[Math.sin(a)*r,y+fh/2,cz+Math.cos(a)*r],[.23,fh,outer-inner+3.7],'white',[0,a,0]);
      K.box('end-wall inset glass',[Math.sin(a)*(r+1),y+1.66,cz+Math.cos(a)*(r+1)],[.25,2.34,8.5],'glassDark',[0,a,0]);
    }
  }
  const roof=base+floors*fh;
  K.zone('restaurant');
  arcBand(K,'roof terrace slab',0,cz,inner-1.7,outer+2.2,a0-.02,a1+.02,roof,.32,'white');
  arcBand(K,'roof terrace paving',0,cz,inner-1.3,outer+1.8,a0,a1,roof+.33,.06,'paving');
  arcBand(K,'roof front parapet',0,cz,outer+1.8,outer+2,a0,a1,roof+.32,.76,'white');
  arcBand(K,'roof rear parapet',0,cz,inner-1.7,inner-1.5,a0,a1,roof+.32,.76,'white');
  pergola(K,'rooftop sundowner terrace',10,5.5,12,5.8,roof+.4,'white');
  for(let i=0;i<3;i++)cafeTable(K,'rooftop dining '+i,5.9+i*4.2,5.7,roof+.43,.65);
  K.planter('rooftop planting',[9,roof+.4,9.3],[15,.55,.95]);
  screenPlant(K,'roof service plant',-8,-.2,13,4,roof+.35);
  K.zone('lobby');
  K.box('arrival platform',[6,.48,16.8],[20,.48,8.9],'limestone');
  K.box('arrival canopy',[6,4.35,16.4],[20,.34,9.5],'white');
  K.box('arrival fascia',[6,4.48,21.2],[20,.14,.15],'brass');
  K.box('arrival sign fascia',[6,4.17,21.13],[20,.61,.18],'bronze');
  for(const x of [-2.8,14.8])K.cylinder('arrival slender column',[x,2.3,19.7],.16,.16,4.4,'bronze',18);
  for(let x=-3.7;x<16;x+=.55)K.box('arrival soffit timber',[x,4.12,16.3],[.13,.1,9.1],'wood');
  K.text('Azure Bay arrival sign','AZURE BAY',[6,4.17,21.25],[12,.58],'#e8dfc9');
  K.text('resort name on roof','AZURE BAY',[0,roof+1.13,13.96],[15,1.1],'#847557');
  K.zone('pool');
  K.box('pool terrace',[0,.31,29.7],[52,.42,20.8],'limestone');
  K.pool('main resort pool',[-1,.59,29.8],26,11.5,.8);
  K.pool('shallow family pool',[-20.4,.57,29.8],7.4,9.5,.65);
  for(let i=0;i<8;i++) {
    K.lounger('pool chaise '+i,[-12.5+i*3.3,.57,20.9],0,.92);
    K.lounger('ocean chaise '+i,[-12.5+i*3.3,.57,38.4],PI,.92);
    if(i%2===0){K.parasol('pool umbrella '+i,[-11+i*3.3,.56,23],1.6);K.parasol('ocean umbrella '+i,[-11+i*3.3,.56,36.3],1.6);}
  }
  for(let z=24;z<37;z+=4.5){K.lounger('east pool lounger',[17,.57,z],-PI/2);K.lounger('east pool lounger pair',[20,.57,z],-PI/2);K.parasol('east pool parasol',[22,.57,z],1.6);}
  K.zone('restaurant');
  K.box('restaurant pavilion',[-31,2.1,14.3],[17,4,13.5],'dark');
  K.box('restaurant flat roof',[-31,4.23,14.3],[18,.34,14.5],'white');
  for(let i=0;i<6;i++){K.box('restaurant glass',[-38.4+i*2.96,2.2,21.1],[2.7,3.8,.12],'glassLight');K.box('restaurant timber column',[-39.8+i*2.96,2.2,21.28],[.16,4,.3],'wood');}
  K.text('restaurant name','THE COASTAL TABLE',[-31,3.48,21.38],[11.7,.6],'#eee1c7');
  pergola(K,'restaurant terrace',-32,25.9,15,7.7,.3,'wood');
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)cafeTable(K,'coastal restaurant table',-36.5+i*4.3,23.7+j*4.3,.33,.65);
  K.zone('events');
  K.box('events pavilion',[31,3.03,-18.2],[20,5.7,19],'limestone');
  K.box('events clerestory',[31,5.28,-8.62],[17,1.35,.12],'glassLight');
  K.box('events pavilion roof',[31,6.05,-18.2],[20.8,.35,19.7],'white');
  for(let x=22;x<41;x+=1.2)K.box('events brise soleil',[x,3.09,-8.35],[.13,5.6,.8],'wood');
  K.planter('events roof garden',[31,6.26,-17.9],[15,.35,11]);
  K.zone('kitchen');K.box('restaurant service annex',[-33,2.1,2.8],[12,4,9.6],'stone');K.box('kitchen rooftop equipment',[-34,4.4,1.3],[4.6,.7,3.1],'metal');
  K.zone('site');
  for(const [x,z,h] of [[-38,37,10],[-29,38,10.8],[-21,40,9.6],[-11,43,10.7],[2,43,11],[14,43,10],[26,40,11],[37,35,10.4],[40,24,10],[39,4,11],[-39,4,10],[-34,-13,9.2],[-22,-21,9.5],[22,-21,10],[28,18,11],[-25,16,9]])K.palm([x,.25,z],h,Math.abs(x*19+z*7));
  for(const x of [-42,42])K.hedge('resort boundary',[x,.14,7],[1.6,.7,59]);
  for(let z=-23;z<32;z+=8)K.bollard('garden light',[28,.22,z]);
  for(const x of [-37,37])K.planter('arrival garden',[x,.15,-3],[3.2,.45,11]);
  return {K,meta:{id:'azure',name:'Azure Bay',roomCount:180,stars:4,floors:9,description:'A crescent-shaped coastal resort with nine floors of private balconies, a beach promenade and landscaped pool terraces.',center:[0,12,9],camera:{azimuth:.6,polar:1.02,distance:184},views:{arrival:{azimuth:.31,polar:1.17,distance:162,target:[0,14,8]},garden:{azimuth:-.6,polar:.96,distance:180,target:[0,12,12]},roof:{azimuth:.12,polar:.3,distance:187,target:[0,5,10]}},hotspots:[
    {id:'lobby',title:'Resort arrival',description:'A timber-lined porte cochère leads into the sweeping ocean-facing lobby.',position:[7,5.1,18],metric:'Arrival & reception'},
    {id:'rooms',title:'Ocean balcony rooms',description:'Nine guest floors, 20 rooms per level, with individual balconies on both elevations.',position:[6,22,13],metric:'180 rooms · 9 floors'},
    {id:'pool',title:'Pool & beach club',description:'Main and family pools, shaded loungers and a palm-lined beach promenade.',position:[-1,1.8,30],metric:'Two landscaped pools'},
    {id:'restaurant',title:'The Coastal Table',description:'An all-day restaurant pavilion and shaded dining terrace at the edge of the pool garden.',position:[-31,5.1,23],metric:'Restaurant & terrace'},
    {id:'events',title:'Events pavilion',description:'A dedicated gathering space with a planted roof and separate arrival lane.',position:[31,7.1,-15],metric:'Meetings & celebrations'},
    {id:'engineering',title:'Roof services',description:'Screened mechanical plant behind the rooftop sundowner terrace.',position:[-8,36,-.2],metric:'Plant & maintenance'},
  ]}};
}

function buildGrand() {
  const K=new ModelKit('grand');site(K,108,91,0);
  K.zone('site');
  K.box('boulevard',[0,.15,39],[107.8,.08,12.5],'asphalt');
  for(let x=-50;x<52;x+=8)K.box('boulevard centre line',[x,.201,39],[3.9,.009,.1],'roadmark');
  K.box('boulevard kerb',[0,.25,32.7],[107.8,.25,.25],'white');
  K.box('hotel forecourt',[0,.22,25],[98,.18,15],'limestone');
  K.ring('arrival roundabout',[0,.325,26.5],6.9,12.1,'asphalt');
  K.ring('arrival outer kerb',[0,.345,26.5],12,12.3,'white');
  K.ring('fountain border',[0,.365,26.5],5.75,7.05,'limestone');
  K.cylinder('fountain plinth',[0,.43,26.5],5.8,5.8,.24,'stone',64);
  K.cylinder('reflecting fountain',[0,.565,26.5],5.4,5.4,.035,'water',64);
  K.ring('fountain inner rim',[0,.61,26.5],5.35,5.57,'white');
  K.cylinder('sculpture base',[0,.83,26.5],1.45,1.8,.6,'basalt',32);
  for(let j=0;j<3;j++){
    const points=[];for(let i=0;i<=24;i++){const a=i/24*PI*1.5+j*PI*2/3;points.push([Math.cos(a)*(1.3-i*.025),1.12+i*.16,26.5+Math.sin(a)*(1.3-i*.025)]);}
    K.tube('bronze fountain sculpture',points,.14,'brass');
  }
  K.car('chauffeured arrival',[-11.2,.36,26.4],-.12,'carDark');K.car('departing sedan',[12,.35,31],PI/2,'carWhite');
  K.car('boulevard vehicle',[32,.23,42],PI/2,'carDark');
  for(const x of [-44,-30,29,44]){K.planter('boulevard tree planter',[x,.2,30.1],[3.7,.55,3.7]);K.tree([x,.83,30.1],7.3,Math.abs(x)*11);K.lightPole('boulevard lamp',[x+3.2,.2,32],7.5);}
  K.zone('lobby');
  K.box('podium mass',[-4,4.05,-6],[74,7.8,40],'limestone');
  K.box('podium roof edge',[-4,8.05,-6],[75,.35,41],'white');
  K.box('double height lobby interior',[-9,3.8,13.9],[59,7.1,.25],'glassDark');
  for(let x=-37;x<23;x+=3.1){
    K.box('lobby warm interior wall',[x,3.92,14.055],[2.9,6.96,.07],'warmInterior');
    K.box('lobby curtain glazing',[x,3.92,14.15],[2.9,6.96,.1],'lobbyGlass');
    K.box('lobby light cove',[x,6.8,14.1],[2.6,.12,.07],'light');
    K.box('lobby bronze mullion',[x-1.5,3.92,14.3],[.08,7.1,.14],'bronze');
    K.box('lobby transom',[x,3.48,14.31],[3,.08,.15],'bronze');
  }
  for(let x=-35;x<=21;x+=8)K.box('podium limestone pier',[x,4.03,14.8],[.58,7.72,1.7],'limestone');
  K.box('podium bronze reveal',[-5,7.72,14.76],[73,.12,.25],'bronze');
  K.box('grand entrance portico',[-5,6.58,19.1],[29.5,.49,12.5],'limestone');
  K.box('grand portico shadow fascia',[-5,6.34,25.4],[29.5,.11,.1],'bronze');
  K.box('grand portico signage fascia',[-5,6.2,25.36],[29.5,1.15,.18],'limestone');
  K.box('portico roof coping',[-5,6.88,19.1],[29.8,.12,12.8],'white');
  for(const x of [-18.2,8.2]) for(const z of [15.3,23.5])K.cylinder('portico bronze column',[x,3.34,z],.24,.29,6.35,'bronze',24);
  for(let x=-19.4;x<9.6;x+=.5)K.box('portico timber soffit',[x,6.29,19.2],[.13,.11,11.6],'wood');
  K.text('Grand Meridian name','GRAND MERIDIAN',[-5,6.34,25.48],[20,.68],'#77654b');
  K.text('Grand Meridian entrance','HOTEL & RESIDENCES',[-5,5.84,25.48],[12,.3],'#8b7b5e');
  K.box('entrance revolving door',[-5,2.6,14.61],[4.7,4.9,.25],'glassLight');
  for(const x of [-7.4,-5,-2.6])K.box('door frame',[x,2.7,14.8],[.09,5.2,.15],'brass');
  for(const x of [-16,6]){K.planter('entrance planters',[x,.32,22],[2.1,1,2.1]);K.sphere('clipped entrance topiary',[x,2.1,22],[.82,.9,.82],'foliage');}
  rectangularGuestFloors(K,{x:-9,z:-7.5,width:40,depth:21,base:8.3,floors:14,floorH:3.45,wall:'limestone',balconies:true,fins:true,balconyDepth:1.55});
  K.zone('rooms');
  for(const x of [-29.3,11.3]){
    K.box('tower corner pier',[x,32.5,-7.5],[.58,48.5,22.5],'limestone');
    K.box('tower side bronze reveal',[x+(x<0?-.31:.31),32.5,-7.5],[.06,48.6,.42],'bronze');
    for(let f=0;f<28;f++)K.box('limestone horizontal panel joint',[x+(x<0?-.301:.301),8.3+f*1.725,-7.5],[.018,.028,22.45],'stone');
    for(let z=-17.1;z<3;z+=2.8)K.box('limestone vertical panel joint',[x+(x<0?-.302:.302),32.5,z],[.019,48.45,.023],'stone');
  }
  // Deep side slots expose the vertical circulation glazing and divide broad end walls.
  for(const x of [-29.66,11.66])for(const z of [-13.2,-2]){
    K.box('vertical circulation slot',[x,32.5,z],[.12,47.9,2.9],'glassDark');
    for(let f=0;f<14;f++)K.box('circulation transom',[x+(x>0?.07:-.07),9.8+f*3.45,z],[.06,.08,2.9],'bronze');
  }
  const roof=56.6;
  K.zone('restaurant');
  K.box('sky garden deck',[-9,56.98,-7.5],[42,.27,24],'paving');
  parapet(K,'tower rooftop parapet',-9,-7.5,42,24,57.1,.85);
  K.box('sky lounge glazed pavilion',[-9,59.2,-10.1],[28.6,4.1,12.1],'glassDark');
  K.box('sky lounge crown',[-9,61.4,-9],[34.7,.43,17.1],'limestone');
  for(let x=-22.5;x<6;x+=2.37){K.box('sky lounge mullion',[x,59.2,-3.98],[.1,4.1,.18],'bronze');K.box('crown bronze fin',[x,61.9,-9],[.12,1,17.2],'bronze');}
  K.text('rooftop hotel lettering','GRAND MERIDIAN',[-9,60.46,-3.86],[22,.65],'#e9ddbf');
  K.planter('sky terrace planting',[-9,57.16,3.4],[35,.65,.9]);
  K.planter('sky terrace west planting',[-27.7,57.16,-7],[.9,.65,16]);
  for(let i=0;i<4;i++)cafeTable(K,'sky lounge table',-21+i*7.6,.6,57.18,.66);
  screenPlant(K,'tower screened plant',-9,-14.5,19,4.1,61.65);
  K.zone('events');
  K.box('ballroom wing',[-41,4.1,-8],[17,7.9,40],'limestone');
  K.box('ballroom roof',[-41,8.23,-8],[17.6,.35,40.5],'white');
  for(let z=-26;z<11;z+=1.15)K.box('ballroom stone fin',[-49.7,4.1,z],[.49,7.8,.2],'limestone');
  K.box('ballroom curtain front',[-41,4.15,12.13],[14,6.8,.13],'glass');
  for(let x=-47.5;x<-34;x+=1.35)K.box('ballroom bronze front fin',[x,4.2,12.42],[.14,7.4,.56],'bronze');
  K.text('ballroom entrance','THE MERIDIAN BALLROOM',[-41,6.73,12.79],[13,.5],'#cfbd98');
  K.zone('restaurant');
  K.box('west roof garden',[-39.5,8.49,-7],[13.8,.15,35],'grass');
  pergola(K,'west garden pergola',-40,2.2,12,9.4,8.6);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)cafeTable(K,'roof garden dining',-43.2+i*6.2,-.6+j*5.7,8.62,.73);
  for(const z of [-22,-14,-6]){K.planter('roof garden planter',[-40,8.6,z],[7,.55,2]);K.tree([-40,9.15,z],5.5,Math.abs(z)*13);}
  K.zone('pool');
  K.box('east amenity podium',[31,4.04,-3],[32,7.8,55],'limestone');
  K.box('east amenity roof',[31,8.07,-3],[32.9,.34,55.7],'white');
  K.box('pool deck',[31,8.28,6],[31.7,.14,36.7],'paving');
  K.pool('sky garden lap pool',[28.2,8.48,6.3],12.5,24.2,.82);
  for(let i=0;i<6;i++){
    K.lounger('pool east daybed '+i,[38.1,8.4,-3.4+i*3.7],-PI/2,1.05);
    K.lounger('pool east companion '+i,[41.2,8.4,-3.4+i*3.7],-PI/2,1.05);
    if(i%2===0)K.parasol('pool terrace parasol '+i,[43.9,8.4,-2+i*3.7],1.9);
  }
  for(const z of [-7.5,20])K.planter('pool end planter',[28,8.4,z],[15,.55,1.3]);
  for(const x of [16.1,46.5]){
    K.box('pool terrace glass balustrade',[x,9,7.2],[.065,1.15,34.5],'glassRail');
    K.box('pool terrace handrail',[x,9.6,7.2],[.07,.06,34.5],'bronze');
  }
  K.box('pool terrace front balustrade',[31,9,24.2],[30.5,1.15,.065],'glassRail');
  K.box('pool terrace front cap',[31,9.6,24.2],[30.5,.06,.07],'bronze');
  K.zone('spa');
  K.box('wellness pavilion',[31,10.67,-21],[29.8,5.15,17.3],'limestone');
  K.box('wellness rooftop',[31,13.4,-21],[30.7,.32,18.2],'white');
  K.box('wellness glass façade',[31,10.76,-12.25],[27.8,4.9,.14],'glassLight');
  for(let x=17;x<45.5;x+=1.1)K.box('wellness vertical screen',[x,10.75,-11.9],[.14,5,.63],'wood');
  K.text('wellness name','MERIDIAN SPA',[31,12.47,-11.51],[15,.6],'#f0e5d0');
  K.planter('wellness roof planting',[31,13.58,-21],[25,.45,12.5]);
  K.zone('restaurant');
  K.box('terrace restaurant glass',[31,3.93,24.65],[29.2,7.15,.15],'glass');
  for(let x=17;x<=46;x+=2.6)K.box('restaurant bronze mullion',[x,4.03,24.85],[.09,7.6,.19],'bronze');
  K.text('terrace restaurant name','THE CONSERVATORY',[31,6.59,25.01],[19,.6],'#dfcfaa');
  K.zone('kitchen');
  K.box('back-of-house loading',[-41,2.55,-34.2],[16,4.8,12],'stone');
  for(const x of [-45,-37]){K.box('service loading door',[x,2.4,-40.26],[5.5,4.3,.1],'metal');for(let y=.5;y<4.6;y+=.26)K.box('service door louver',[x,y,-40.33],[5.4,.04,.035],'dark');}
  K.zone('backoffice');K.box('operations building',[21,3.25,-35.1],[25,6.2,13],'limestone');K.box('operations glazing',[21,3.6,-41.65],[20,3.9,.12],'glass');
  K.zone('engineering');screenPlant(K,'annex service systems',21,-35,17,7,6.5);
  K.zone('site');
  for(const [x,z,h] of [[-26,20,10],[16,25,10.6],[49,20,11],[49,7,10],[-51,19,9],[-51,-22,8.6],[45,-33,9.3],[-27,-34,9.8]])K.palm([x,.25,z],h,Math.abs(x*13+z*17));
  K.zone('pool');for(const [x,z] of [[18.7,-8.3],[44.1,-8.3],[19,21],[44,20.8]]){K.planter('pool palm planter',[x,8.42,z],[2.5,.65,2.5]);K.palm([x,9.07,z],7.3,Math.abs(x*31+z*9));}
  K.zone('site');
  K.hedge('west property garden',[-52,.15,-9],[1.4,.8,49]);
  K.hedge('east property garden',[51,.15,-9],[1.4,.8,49]);
  for(let x=-43;x<45;x+=6)K.bollard('arrival garden light',[x,.24,17]);
  return {K,meta:{id:'grand',name:'Grand Meridian',roomCount:280,stars:5,floors:14,description:'A limestone-and-bronze luxury tower above a full-service podium, with a landscaped sky pool, spa, ballroom and rooftop lounge.',center:[0,21,-1],camera:{azimuth:.65,polar:1.06,distance:222},views:{arrival:{azimuth:.31,polar:1.23,distance:197,target:[-2,24,-1]},garden:{azimuth:1.04,polar:.95,distance:213,target:[6,24,-4]},roof:{azimuth:.43,polar:.31,distance:238,target:[0,12,-1]}},hotspots:[
    {id:'lobby',title:'Grand arrival',description:'A bronze-columned porte cochère, reflecting fountain and double-height guest lobby.',position:[-5,7.6,22],metric:'Concierge & reception'},
    {id:'rooms',title:'Luxury guest tower',description:'Fourteen floors with 20 individually modeled guest-room bays per level.',position:[-11,34,5.3],metric:'280 rooms · 14 floors'},
    {id:'pool',title:'Sky garden pool',description:'An elevated lap pool with shaded daybeds, palms and garden terraces.',position:[28,10,6],metric:'Pool & garden terrace'},
    {id:'spa',title:'Meridian Spa',description:'A screened wellness pavilion adjoining the elevated leisure deck.',position:[31,14,-18],metric:'Spa & wellness'},
    {id:'events',title:'Meridian Ballroom',description:'A dedicated events wing beneath a planted dining and garden roof.',position:[-41,8.6,10],metric:'Ballroom & meetings'},
    {id:'restaurant',title:'Dining & sky lounge',description:'The Conservatory restaurant, roof garden dining and a high-level lounge.',position:[-9,62.6,-3],metric:'Three dining settings'},
    {id:'engineering',title:'Building systems',description:'A louvered plant enclosure, air handling units and service annex.',position:[-8,64.7,-14],metric:'Plant & maintenance'},
  ]}};
}

export const PROPERTY_IDS=['city','azure','grand'];
export function normalizeProperty(id) {
  const s=String(id||'azure').toLowerCase().replace(/[^a-z0-9]/g,'');
  if(['city','harbour','harbor','harbourcity','harborcity','3','3star'].includes(s))return 'city';
  if(['grand','meridian','grandmeridian','5','5star'].includes(s))return 'grand';
  return 'azure';
}
export function buildProperty(id) {
  const normalized=normalizeProperty(id), result=normalized==='city'?buildCity():normalized==='grand'?buildGrand():buildAzure();
  result.K.finish();result.meta.geometry={...result.K.counts};return result;
}
