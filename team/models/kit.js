/**
 * ORBIT architectural model kit.
 * All objects are real geometry. Repeated details are GPU instanced by material
 * and zone; each instance retains its architectural element / room identifier.
 * No image services or remote textures are used.
 */
import * as THREE from './vendor/three.module.min.js';

export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => { a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function surfaceTexture(seed, contrast = 16) {
  const rand = seeded(seed), n = 128, data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const v = 232 + Math.round((rand() - .5) * contrast);
    data.set([v, v, v, 255], i * 4);
  }
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;
  t.needsUpdate = true; return t;
}

export function createMaterials() {
  const noise = surfaceTexture(115, 10), lightNoise = surfaceTexture(228, 5);
  const m = (color, roughness = .75, metalness = 0, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more });
  const mats = {
    limestone: m('#d4caba', .86, 0, { map: lightNoise }),
    stone: m('#a9a89e', .87, 0, { map: noise }),
    concrete: m('#b8b9b2', .94, 0, { map: noise }),
    white: m('#e8e6dc', .81), cream: m('#d9d6c8', .85),
    dark: m('#252f31', .74), basalt: m('#505759', .85, 0, { map: noise }),
    asphalt: m('#555e5d', 1, 0, { map: noise }), paving: m('#b9b7ab', .96, 0, { map: lightNoise }),
    brass: m('#b9a47a', .35, .65), bronze: m('#796a51', .43, .55),
    glass: m('#4f717c', .16, .43, { envMapIntensity: 1.45 }),
    glassLight: m('#758f97', .16, .36, { envMapIntensity: 1.5 }),
    glassDark: m('#284b59', .23, .34, { envMapIntensity: 1.2 }),
    glassRail: m('#91b9bd', .18, .15, { transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide }),
    warmGlass: m('#a59172', .25, .24, { emissive: '#45321c', emissiveIntensity: .13 }),
    lobbyGlass: m('#839c9d', .14, .2, { transparent: true, opacity: .43, depthWrite: false, envMapIntensity:1.25 }),
    warmInterior: m('#c1a77e', .8, 0, { emissive:'#bba16f', emissiveIntensity:.18 }),
    wood: m('#8f7657', .87, 0, { map: noise }), water: m('#2e9299', .11, .24, { envMapIntensity: 1.55 }),
    waterLight: m('#94d3cf', .33, .05, { transparent: true, opacity: .55, depthWrite: false }),
    sand: m('#d1c4a5', 1, 0, { map: noise }), grass: m('#828b60', 1),
    foliage: m('#445847', 1), foliageLight: m('#657652', 1), foliageDeep: m('#354a3f', 1),
    trunk: m('#7c7161', 1), roof: m('#7b817d', 1, 0, { map: noise }),
    metal: m('#727b7b', .48, .6), chrome: m('#c0c6c2', .27, .73),
    light: m('#fff2cc', .43, .1, { emissive: '#f2dba5', emissiveIntensity: .65 }),
    terracotta: m('#a46e56', .91, 0, { map: noise }), brick: m('#9a7d66', .94, 0, { map: noise }),
    roadmark: m('#d3d1bf', 1), red: m('#833e36', .65), carWhite: m('#e3e3dc', .31, .38),
    carDark: m('#32414b', .3, .42), tire: m('#2b302f', .96), fabric: m('#d8cfb9', 1),
  };
  Object.entries(mats).forEach(([name, material]) => material.name = name);
  return mats;
}

function frondGeometry() {
  const p = [], idx = [], uv = [];
  const axis=t=>[t*4.9,Math.sin(t*Math.PI*.78)*1.2-t*t*1.7,0];
  const addQuad=(a,b,c,d)=>{const o=p.length/3;p.push(...a,...b,...c,...d);uv.push(0,0,1,0,1,1,0,1);idx.push(o,o+1,o+2,o,o+2,o+3);};
  // Individual tapering leaflets, rather than a solid fan, give the crown its
  // characteristic fine silhouette at both the building and close-up scales.
  for(let i=0;i<28;i++){
    const t=i/28,a=axis(t),b=axis((i+1)/28);
    addQuad([a[0],a[1]+.025,-.018],[b[0],b[1]+.025,-.014],[b[0],b[1]+.025,.014],[a[0],a[1]+.025,.018]);
    if(i===0)continue;
    const width=Math.sin(Math.PI*Math.pow(t,.67))*.78;
    for(const s of [-1,1])addQuad([a[0]-.045,a[1],s*.015],[a[0]+.045,a[1],s*.015],[a[0]-.16,a[1]-.15,s*width],[a[0]-.25,a[1]-.19,s*(width+.015)]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export class ModelKit {
  constructor(id) {
    this.id = id; this.root = new THREE.Group(); this.root.name = 'ORBIT • ' + id;
    this.materials = createMaterials(); this.batches = new Map(); this.geometries = new Map();
    this.records = []; this.uniqueMeshes = []; this.zoneName = 'site'; this.serial = 0;
    this.counts = { elements: 0, triangles: 0, windows: 0, rooms: 0, vegetation: 0 };
    this.roomIds = new Set(); this.tmp = new THREE.Object3D(); this.built = false;
    this.geometries.set('box', new THREE.BoxGeometry(1, 1, 1));
    this.geometries.set('sphere', new THREE.SphereGeometry(1, 12, 9));
    this.geometries.set('foliageCluster', new THREE.IcosahedronGeometry(1, 0));
    this.geometries.set('leaf', frondGeometry());
    this.materials.foliage.side = this.materials.foliageLight.side = this.materials.foliageDeep.side = THREE.DoubleSide;
  }
  zone(name) { this.zoneName = name; return this; }
  geom(key, make) { if (!this.geometries.has(key)) this.geometries.set(key, make()); return this.geometries.get(key); }
  instance(name, geometryKey, position, scale, material, rotation = [0, 0, 0]) {
    const key = [geometryKey, material, this.zoneName].join('|');
    if (!this.batches.has(key)) this.batches.set(key, { geometry: this.geometries.get(geometryKey), material: this.materials[material] || this.materials.stone, zone: this.zoneName, items: [] });
    this.tmp.position.fromArray(position); this.tmp.scale.fromArray(scale); this.tmp.rotation.set(...rotation); this.tmp.updateMatrix();
    const room = /^room-(\d+)(?:-|$)/.exec(name);
    const item = { name, matrix: this.tmp.matrix.clone(), roomId: room ? room[1] : null, zone: this.zoneName };
    this.batches.get(key).items.push(item); this.records.push({ ...item, geometry: this.geometries.get(geometryKey), material: this.materials[material] || this.materials.stone });
    this.counts.elements++;
    if (room && name === 'room-' + room[1]) { this.roomIds.add(room[1]); this.counts.windows++; }
    return item;
  }
  box(name, pos, size, mat, rot = [0, 0, 0]) { return this.instance(name, 'box', pos, size, mat, rot); }
  cylinder(name, pos, rt, rb, height, mat, segments = 20, rot = [0, 0, 0]) {
    const key = `cyl-${rt / rb}-${segments}`;
    this.geom(key, () => new THREE.CylinderGeometry(rt / rb, 1, 1, segments));
    return this.instance(name, key, pos, [rb, height, rb], mat, rot);
  }
  sphere(name, pos, size, mat) { return this.instance(name, 'sphere', pos, size, mat); }
  ring(name, pos, inner, outer, mat, rot = [-Math.PI / 2, 0, 0]) {
    const key = `ring-${inner}-${outer}`; this.geom(key, () => new THREE.RingGeometry(inner, outer, 64));
    return this.instance(name, key, pos, [1, 1, 1], mat, rot);
  }
  torus(name, pos, radius, tube, mat, rot = [Math.PI / 2, 0, 0]) {
    const key = `torus-${radius}-${tube}`; this.geom(key, () => new THREE.TorusGeometry(radius, tube, 5, 24));
    return this.instance(name, key, pos, [1, 1, 1], mat, rot);
  }
  tube(name, points, radius, mat) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const geometry = new THREE.TubeGeometry(curve, Math.max(5, points.length * 4), radius, 6, false);
    return this.mesh(name, geometry, this.materials[mat]);
  }
  mesh(name, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
    const mesh = new THREE.Mesh(geometry, material); mesh.name = name; mesh.position.fromArray(position); mesh.rotation.set(...rotation);
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.zone = this.zoneName;
    mesh.updateMatrix(); this.root.add(mesh); this.uniqueMeshes.push(mesh);
    this.records.push({ name, geometry, material, matrix: mesh.matrix.clone(), zone: this.zoneName }); this.counts.elements++;
    return mesh;
  }
  text(name, text, pos, size, color = '#e8dfc9', background = null, rot = [0, 0, 0]) {
    const c = document.createElement('canvas'); c.width = 2048; c.height = Math.max(32, Math.round(2048 * size[1] / size[0]));
    const x = c.getContext('2d'); if (background) { x.fillStyle = background; x.fillRect(0, 0, c.width, c.height); }
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `500 ${Math.round(c.height * .51)}px Arial, sans-serif`;
    const spaced = text.split('').join(' '); const width = x.measureText(spaced).width; if (width > c.width * .9) x.font = `500 ${Math.round(c.height * .51 * c.width * .9 / width)}px Arial, sans-serif`;
    x.fillText(spaced, c.width / 2, c.height / 2 + 2);
    const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped:false }); mat.name = name + '-type';
    return this.mesh(name, new THREE.PlaneGeometry(size[0], size[1]), mat, pos, rot);
  }
  hedge(name, pos, size) {
    this.box(name + '-bed', [pos[0], pos[1] + .12, pos[2]], [size[0] + .16, .24, size[2] + .16], 'stone');
    this.box(name, [pos[0], pos[1] + size[1] / 2 + .22, pos[2]], size, 'foliage');
    const count = Math.ceil(Math.max(size[0], size[2]) / .65), horizontal = size[0] > size[2];
    for (let i = 0; i <= count; i++) {
      const offset = (i / count - .5) * (horizontal ? size[0] : size[2]);
      this.sphere(name + '-foliage', [pos[0] + (horizontal ? offset : 0), pos[1] + size[1] + .13, pos[2] + (horizontal ? 0 : offset)], [.44, .23, .44], i % 3 ? 'foliage' : 'foliageLight');
    }
  }
  planter(name, pos, size) {
    this.box(name, [pos[0], pos[1] + size[1] / 2, pos[2]], size, 'stone');
    this.box(name + '-soil', [pos[0], pos[1] + size[1] + .02, pos[2]], [size[0] - .18, .07, size[2] - .18], 'trunk');
    const r = seeded(name.length * 13 + pos[0] * 100);
    for (let i = 0; i < Math.ceil(size[0] * size[2] * 1.8); i++) this.sphere(name + '-plant', [pos[0] + (r() - .5) * (size[0] - .3), pos[1] + size[1] + .25 + r() * .2, pos[2] + (r() - .5) * (size[2] - .3)], [.26 + r() * .2, .35 + r() * .25, .3 + r() * .17], i % 3 ? 'foliage' : 'foliageLight');
  }
  tree(pos, height = 7, seed = 1) {
    const rand = seeded(seed), n = 'tree-' + this.serial++, r = height / 7;
    this.cylinder(n + '-trunk', [pos[0], pos[1] + height * .32, pos[2]], .12 * r, .2 * r, height * .64, 'trunk', 9);
    for (let b = 0; b < 4; b++) {
      const a = b * Math.PI * .5 + rand() * .4, len = height * (.15 + rand() * .06);
      this.tube(n + '-branch', [[pos[0], pos[1] + height * .42, pos[2]], [pos[0] + Math.cos(a) * len * .4, pos[1] + height * .61, pos[2] + Math.sin(a) * len * .4], [pos[0] + Math.cos(a) * len, pos[1] + height * .72, pos[2] + Math.sin(a) * len]], .07 * r, 'trunk');
    }
    for (let i = 0; i < 215; i++) {
      const a=rand()*Math.PI*2, inclination=Math.acos(2*rand()-1),radius=Math.pow(rand(),.4),s=height*(.027+rand()*.026);
      const xx=Math.sin(inclination)*Math.cos(a)*radius*height*.235, yy=Math.cos(inclination)*radius*height*.21, zz=Math.sin(inclination)*Math.sin(a)*radius*height*.225;
      this.instance(n+'-leaf-cluster','foliageCluster',[pos[0]+xx,pos[1]+height*.76+yy,pos[2]+zz],[s*(.8+rand()*.4),s*(.8+rand()*.5),s*(.8+rand()*.5)],i%4===0?'foliageLight':i%3===0?'foliageDeep':'foliage',[rand()*3,rand()*3,rand()*3]);
    }
    this.counts.vegetation++;
  }
  palm(pos, height = 10, seed = 1) {
    const rand = seeded(seed), n = 'palm-' + this.serial++, lean = (rand() - .5) * .85, scale = height / 10;
    this.tube(n + '-trunk', [pos, [pos[0] + lean * .25, pos[1] + height * .45, pos[2]], [pos[0] + lean, pos[1] + height, pos[2] + lean * .3]], .17 * scale, 'trunk');
    const crown = [pos[0] + lean, pos[1] + height, pos[2] + lean * .3];
    this.sphere(n + '-heart', crown, [.28 * scale, .48 * scale, .28 * scale], 'foliageDeep');
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * Math.PI * 2 + seed * .31;
      this.instance(n + '-frond', 'leaf', crown, [scale * (.76 + rand() * .22), scale, scale], i % 3 ? 'foliage' : 'foliageLight', [0, a, .15 + rand() * .32]);
    }
    for (let i = 1; i < 13; i++) this.torus(n + '-bark-ring', [pos[0] + lean * i / 13, pos[1] + height * i / 13, pos[2] + lean * .3 * i / 13], .172 * scale, .013 * scale, 'wood');
    this.counts.vegetation++;
  }
  lounger(name, pos, yaw = 0, scale = 1) {
    const transform = (p) => [pos[0] + (p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw)) * scale, pos[1] + p[1] * scale, pos[2] + (-p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)) * scale];
    this.box(name + '-frame', transform([0,.36,0]), [.76 * scale,.12 * scale,2.03 * scale], 'wood', [0,yaw,0]);
    this.box(name + '-cushion', transform([0,.46,.33]), [.68 * scale,.13 * scale,1.3 * scale], 'fabric', [0,yaw,0]);
    this.box(name + '-back', transform([0,.69,-.62]), [.68 * scale,.12 * scale,.8 * scale], 'fabric', [-.61,yaw,0]);
    for (const x of [-.26,.26]) for (const z of [-.7,.7]) this.box(name + '-leg', transform([x,.19,z]), [.06 * scale,.36 * scale,.06 * scale], 'bronze', [0,yaw,0]);
    this.box(name + '-towel', transform([0,.55,.58]), [.72 * scale,.026 * scale,.36 * scale], 'white', [0,yaw,0]);
  }
  parasol(name, pos, radius = 2.2, yaw = 0) {
    this.cylinder(name + '-base', [pos[0],pos[1]+.08,pos[2]], .38,.4,.16,'stone',16);
    this.cylinder(name + '-stem', [pos[0],pos[1]+1.42,pos[2]], .035,.045,2.84,'wood',10);
    this.cylinder(name + '-canopy', [pos[0],pos[1]+2.65,pos[2]], .07,radius,.58,'fabric',12,[0,yaw,0]);
    this.cylinder(name + '-valance', [pos[0],pos[1]+2.33,pos[2]], radius,radius,.11,'cream',12,[0,yaw,0]);
  }
  car(name, pos, yaw = 0, color = 'carWhite') {
    const p = (x,y,z) => [pos[0]+x*Math.cos(yaw)+z*Math.sin(yaw),pos[1]+y,pos[2]-x*Math.sin(yaw)+z*Math.cos(yaw)];
    this.box(name+'-body',p(0,.6,0),[1.8,.57,4.3],color,[0,yaw,0]);
    this.box(name+'-cab',p(0,1.09,-.08),[1.55,.59,2.35],'glassDark',[0,yaw,0]);
    this.box(name+'-roof',p(0,1.42,-.08),[1.54,.09,1.7],color,[0,yaw,0]);
    this.box(name+'-hood',p(0,.95,1.45),[1.73,.14,1.34],color,[0,yaw,0]);
    for (const x of [-.9,.9]) for (const z of [-1.28,1.28]) this.cylinder(name+'-wheel',p(x,.4,z),.34,.34,.15,'tire',18,[0,yaw,Math.PI/2]);
    for (const x of [-.59,.59]) this.box(name+'-lamp',p(x,.71,2.17),[.38,.16,.035],'light',[0,yaw,0]);
    this.box(name+'-grille',p(0,.56,2.19),[.65,.15,.025],'dark',[0,yaw,0]);
  }
  bollard(name, pos) {
    this.cylinder(name, [pos[0],pos[1]+.5,pos[2]], .1,.1,1,'metal',12);
    this.cylinder(name+'-light', [pos[0],pos[1]+.83,pos[2]], .102,.102,.1,'light',12);
  }
  lightPole(name, pos, height=6) {
    this.cylinder(name+'-post',[pos[0],pos[1]+height/2,pos[2]],.06,.1,height,'dark',10);
    this.box(name+'-head',[pos[0]+.45,pos[1]+height,pos[2]],[1.2,.12,.36],'dark');
    this.box(name+'-lamp',[pos[0]+.45,pos[1]+height-.07,pos[2]],[.9,.03,.26],'light');
  }
  pool(name, center, width, length, depth=.8) {
    const [x,y,z]=center;
    this.box(name+'-basin',[x,y-depth/2,z],[width,depth,length],'water');
    this.box(name+'-water',[x,y+.015,z],[width-.35,.04,length-.35],'water');
    for (const s of [-1,1]) {
      this.box(name+'-coping',[x+s*width/2,y+.08,z],[.4,.2,length+.4],'white');
      this.box(name+'-coping',[x,y+.08,z+s*length/2],[width+.4,.2,.4],'white');
    }
    // Real geometry caustic lines keep the pool legible without a remote texture.
    for (let i=0;i<width*1.6;i++) this.box(name+'-caustic',[x-width/2+.4+i*.61,y+.041,z],[.025,.003,length-.8],'waterLight',[0,.02*Math.sin(i),0]);
    for (let i=0;i<length;i++) this.box(name+'-caustic',[x,y+.044,z-length/2+.4+i*.94],[width-.8,.003,.018],'waterLight',[0,.025*Math.cos(i),0]);
    for(const sx of [-.42,.42]) this.tube(name+'-ladder',[[x+width/2-.8,y-.5,z+length/2-1.4+sx],[x+width/2-.8,y+.75,z+length/2-1.4+sx],[x+width/2-.3,y+.92,z+length/2-1.4+sx],[x+width/2+.1,y+.1,z+length/2-1.4+sx]],.035,'chrome');
    for(let i=0;i<4;i++) this.box(name+'-ladder-rung',[x+width/2-.8,y-.45+i*.25,z+length/2-1.4],[.06,.04,.9],'chrome');
  }
  finish() {
    if (this.built) return this.root; this.built = true;
    for (const [key,b] of this.batches) {
      const mesh = new THREE.InstancedMesh(b.geometry,b.material,b.items.length);
      mesh.name = this.id+' / '+b.zone+' / '+key.split('|')[1]; mesh.userData.zone=b.zone; mesh.userData.instances=b.items;
      b.items.forEach((it,i)=>mesh.setMatrixAt(i,it.matrix));
      mesh.castShadow=!b.material.transparent; mesh.receiveShadow=true; mesh.instanceMatrix.needsUpdate=true;
      this.root.add(mesh);
      this.counts.triangles += (b.geometry.index ? b.geometry.index.count : b.geometry.attributes.position.count)/3*b.items.length;
    }
    for(const m of this.uniqueMeshes) this.counts.triangles += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count)/3;
    this.counts.rooms=this.roomIds.size; this.root.updateMatrixWorld(true); return this.root;
  }
  dispose() {
    const geoms = new Set(), mats = new Set(); this.root.traverse(o=>{ if(o.geometry)geoms.add(o.geometry); if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m)); });
    for(const g of geoms)g.dispose(); for(const m of mats){if(m.map)m.map.dispose();m.dispose();}
  }
}
