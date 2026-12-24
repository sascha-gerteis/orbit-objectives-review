/**
 * ORBIT 10.2 — explorable, fictional architectural concepts.
 * Shares the Hospitality model kit: detailed geometry, instanced repeated
 * elements, local materials and complete records for the software renderer.
 * No live industry dashboard or operational records are represented here.
 */
import { ModelKit } from '../../owner/models/kit.js';

const PI = Math.PI;

function palette(K, T) {
  const add = (name, color, roughness = .78, metalness = 0) => {
    K.materials[name] = new T.MeshStandardMaterial({ color, roughness, metalness });
    K.materials[name].name = name;
  };
  add('sage', '#5d8274'); add('teal', '#2f665f'); add('ivory', '#eeeee5');
  add('oak', '#b8976c'); add('cedar', '#a47450'); add('linen', '#e4dfd0');
  add('orange', '#ce7444'); add('safety', '#e3bd5d'); add('navy', '#354e5a');
  add('skin', '#c99b7a'); add('skinLight', '#e2ba92'); add('hair', '#40372e');
  add('denim', '#607682'); add('shirt', '#799995'); add('apron', '#b7aa8c');
  add('produceGreen', '#568348'); add('produceRed', '#b85b45');
  add('produceGold', '#dfb85a'); add('producePurple', '#776078');
  add('packCream', '#dfd5ad'); add('packBlue', '#648f9f'); add('packRed', '#b46b5b');
  add('coral', '#b76f5a'); add('sky', '#92b9c0'); add('mint', '#a6c6b6');
  add('court', '#b5c0a4'); add('palePaving', '#d1d3c8'); add('sandstone', '#c8bb9e');
  add('steelBlue', '#66888b', .48, .36); add('steelWhite', '#d9ded8', .43, .24);
  add('solar', '#2f5667', .22, .45);
}

function site(K, width = 72, depth = 54) {
  K.zone('site');
  K.box('architectural display plinth', [0, -.45, 0], [width, .9, depth], 'ivory');
  K.box('stone edge reveal', [0, -.04, 0], [width + .03, .08, depth + .03], 'sandstone');
  K.box('paved ground', [0, .035, 0], [width - .5, .08, depth - .5], 'palePaving');
  for (let x = -width / 2 + 5; x < width / 2; x += 5)
    K.box('paving expansion joint', [x, .081, 0], [.025, .005, depth - .7], 'concrete');
  for (let z = -depth / 2 + 5; z < depth / 2; z += 5)
    K.box('paving expansion joint', [0, .082, z], [width - .7, .005, .025], 'concrete');
}

function road(K, z = 21.5, width = 71, depth = 7) {
  K.zone('site'); K.box('access road', [0, .12, z], [width, .06, depth], 'asphalt');
  for (const zz of [z - depth / 2, z + depth / 2])
    K.box('stone kerb', [0, .22, zz], [width, .25, .25], 'white');
  for (let x = -width / 2 + 4; x < width / 2 - 2; x += 7)
    K.box('road center marking', [x, .156, z], [3, .008, .11], 'roadmark');
}

function planterTree(K, x, z, height = 5, seed = 1, y = .1) {
  K.planter('tree planter', [x, y, z], [2.1, .45, 2.1]);
  K.tree([x, y + .45, z], height, seed);
}

function bench(K, x, z, yaw = 0, y = .12) {
  const p = local(x, y, z, yaw);
  for (let i = 0; i < 5; i++) K.box('bench seat slat', p(0, .53, -.24 + i * .12), [2.4, .1, .095], 'oak', [0, yaw, 0]);
  for (let i = 0; i < 3; i++) K.box('bench back slat', p(0, .81 + i * .15, -.31), [2.4, .11, .08], 'oak', [0, yaw, 0]);
  for (const a of [-.82, .82]) {
    K.box('bench steel frame', p(a, .29, 0), [.09, .5, .5], 'dark', [0, yaw, 0]);
    K.box('bench back support', p(a, .84, -.34), [.08, .73, .08], 'dark', [0, yaw, 0]);
  }
}

function local(x, y, z, yaw = 0) {
  return (a, b, c) => [x + a * Math.cos(yaw) + c * Math.sin(yaw), y + b, z - a * Math.sin(yaw) + c * Math.cos(yaw)];
}

function person(K, x, z, yaw = 0, outfit = 'shirt', y = .15, chef = false) {
  const p = local(x, y, z, yaw);
  K.cylinder('person torso', p(0, 1.03, 0), .22, .18, .56, outfit, 8);
  K.sphere('person head', p(0, 1.5, 0), [.17, .21, .17], 'skin');
  K.sphere('person hair', p(0, 1.61, -.025), [.175, .13, .17], 'hair');
  for (const a of [-.105, .105]) {
    K.cylinder('person trouser leg', p(a, .43, 0), .075, .065, .64, 'navy', 7);
    K.box('person shoe', p(a, .09, .06), [.17, .12, .3], 'dark', [0, yaw, 0]);
    K.cylinder('person arm', p(a * 2.6, 1, .02), .06, .055, .53, outfit, 7, [0, 0, a > 0 ? -.12 : .12]);
    K.sphere('person hand', p(a * 2.9, .72, .025), [.065, .085, .065], 'skin');
  }
  if (chef) {
    K.cylinder('chef toque', p(0, 1.83, 0), .2, .16, .25, 'white', 10);
    K.box('chef apron', p(0, .9, .18), [.31, .65, .035], 'white', [0, yaw, 0]);
  }
}

function chair(K, x, z, yaw = 0, y = .15, seat = 'oak') {
  const p = local(x, y, z, yaw);
  K.box('chair upholstered seat', p(0, .45, 0), [.65, .12, .65], seat, [0, yaw, 0]);
  K.box('chair curved back', p(0, .82, -.29), [.66, .6, .085], seat, [0, yaw, -.03]);
  for (const a of [-.24, .24]) for (const b of [-.23, .23])
    K.box('chair leg', p(a, .22, b), [.055, .44, .055], 'bronze', [0, yaw, 0]);
}

function dining(K, x, z, y = .15, round = false, chairs = 4) {
  if (round) {
    K.cylinder('dining tabletop', [x, y + .9, z], 1.05, 1.05, .09, 'oak', 24);
    K.cylinder('dining pedestal', [x, y + .45, z], .08, .15, .9, 'bronze', 10);
    K.cylinder('dining pedestal foot', [x, y + .04, z], .45, .45, .08, 'bronze', 12);
  } else {
    K.box('dining tabletop', [x, y + .9, z], [1.8, .1, 1.55], 'oak');
    for (const a of [-.65, .65]) for (const b of [-.5, .5])
      K.box('table leg', [x + a, y + .43, z + b], [.08, .86, .08], 'bronze');
  }
  for (let i = 0; i < chairs; i++) {
    const angle = i * PI * 2 / chairs;
    chair(K, x + Math.sin(angle) * 1.45, z + Math.cos(angle) * 1.45, angle, y, 'sage');
    K.cylinder('table place setting', [x + Math.sin(angle) * .61, y + .97, z + Math.cos(angle) * .61], .22, .22, .025, 'white', 18);
    K.cylinder('water glass', [x + Math.sin(angle + .4) * .78, y + 1.08, z + Math.cos(angle + .4) * .78], .065, .055, .2, 'glassLight', 10);
  }
  K.cylinder('table vase', [x, y + 1.08, z], .08, .095, .23, 'terracotta', 10);
  K.sphere('table plant', [x, y + 1.25, z], [.15, .18, .15], 'foliage');
}

function diningBooth(K, x, z, y = .15) {
  // Four-person perimeter banquette, with two loose chairs facing the bench.
  K.box('banquette timber plinth', [x - 1.4, y + .25, z], [1.3, .5, 3.8], 'wood');
  K.box('banquette upholstered seat', [x - 1.35, y + .56, z], [1.23, .18, 3.74], 'sage');
  K.box('banquette upholstered back', [x - 1.95, y + 1.04, z], [.22, 1.1, 3.83], 'sage');
  for (const zz of [-1.94, 1.94]) K.box('banquette timber end', [x - 1.42, y + .62, z + zz], [1.38, 1.05, .12], 'oak');
  for (const zz of [-.9, 0, .9]) K.box('banquette cushion seam', [x - 1.35, y + .657, z + zz], [1.18, .012, .025], 'teal');
  K.box('booth dining tabletop', [x, y + .94, z], [1.7, .1, 2.85], 'oak');
  for (const zz of [-.87, .87]) {
    K.cylinder('booth table pedestal', [x, y + .47, z + zz], .07, .12, .94, 'bronze', 10);
    K.cylinder('booth pedestal foot', [x, y + .04, z + zz], .35, .35, .07, 'bronze', 14);
    chair(K, x + 1.65, z + zz, -PI / 2, y, 'sage');
    for (const xx of [-.5, .5]) {
      K.cylinder('booth place setting', [x + xx, y + 1.015, z + zz], .22, .22, .025, 'white', 18);
      K.cylinder('booth water glass', [x + xx, y + 1.13, z + zz + .32], .065, .055, .2, 'glassLight', 10);
    }
  }
  K.cylinder('booth vase', [x, y + 1.12, z], .08, .1, .24, 'terracotta', 10);
  K.sphere('booth tabletop foliage', [x, y + 1.31, z], [.17, .21, .17], 'foliage');
}

function desk(K, x, z, yaw = 0, y = .2) {
  const p = local(x, y, z, yaw);
  K.box('workstation desktop', p(0, .83, 0), [2.6, .12, 1.15], 'oak', [0, yaw, 0]);
  for (const a of [-1, 1]) K.box('desk support', p(a, .43, 0), [.15, .8, .95], 'white', [0, yaw, 0]);
  K.box('workstation screen', p(.4, 1.25, -.26), [.72, .5, .045], 'dark', [0, yaw, 0]);
  K.box('screen face', p(.4, 1.25, -.228), [.64, .42, .02], 'glassLight', [0, yaw, 0]);
  K.box('screen stand', p(.4, .98, -.25), [.08, .23, .08], 'metal', [0, yaw, 0]);
  K.box('keyboard', p(.3, .91, .2), [.65, .04, .22], 'steelWhite', [0, yaw, 0]);
  K.box('desk document tray', p(-.8, .94, -.05), [.5, .08, .55], 'linen', [0, yaw, 0]);
  chair(K, ...[p(0, 0, .95)[0], p(0, 0, .95)[2]], yaw, y, 'navy');
}

function glassWall(K, name, x, z, w, h, y = .2, yaw = 0, glass = 'glassLight') {
  const p = local(x, y, z, yaw), bays = Math.max(1, Math.round(w / 2.7)), bay = w / bays;
  for (let i = 0; i < bays; i++) {
    const xx = -w / 2 + (i + .5) * bay;
    K.box(name + ' glazing', p(xx, h / 2, 0), [bay - .11, h - .18, .08], glass, [0, yaw, 0]);
    K.box(name + ' mullion', p(xx - bay / 2, h / 2, .075), [.075, h, .13], 'dark', [0, yaw, 0]);
  }
  for (const yy of [.08, h - .08]) K.box(name + ' horizontal frame', p(0, yy, .07), [w, .13, .14], 'dark', [0, yaw, 0]);
  K.box(name + ' end mullion', p(w / 2, h / 2, .075), [.075, h, .13], 'dark', [0, yaw, 0]);
}

function pergola(K, x, z, w, d, y = .2, h = 3.8) {
  for (const xx of [-w / 2, w / 2]) for (const zz of [-d / 2, d / 2])
    K.box('pergola column', [x + xx, y + h / 2, z + zz], [.17, h, .17], 'wood');
  for (const zz of [-d / 2, d / 2]) K.box('pergola beam', [x, y + h, z + zz], [w + .4, .26, .17], 'wood');
  for (let xx = -w / 2; xx <= w / 2; xx += .6)
    K.box('pergola roof louver', [x + xx, y + h + .13, z], [.12, .19, d + .5], 'wood');
}

function parapet(K, x, z, w, d, y, h = .65) {
  for (const zz of [-d / 2, d / 2]) K.box('roof parapet', [x, y + h / 2, z + zz], [w + .2, h, .22], 'white');
  for (const xx of [-w / 2, w / 2]) K.box('roof parapet', [x + xx, y + h / 2, z], [.22, h, d], 'white');
}

function solar(K, x, z, y, count = 4) {
  for (let i = 0; i < count; i++) {
    const xx = x + i * 2.6;
    K.box('solar mounting frame', [xx, y + .45, z], [2.4, .09, 3.4], 'metal', [-.22, 0, 0]);
    K.box('photovoltaic panel', [xx, y + .51, z], [2.25, .035, 3.25], 'solar', [-.22, 0, 0]);
    for (const dx of [-.75, 0, .75]) K.box('solar cell grid', [xx + dx, y + .54, z], [.018, .015, 3.24], 'metal', [-.22, 0, 0]);
  }
}

function hvac(K, x, z, y, w = 3.8) {
  K.box('air handling equipment', [x, y + .7, z], [w, 1.4, 2.2], 'steelWhite');
  for (const dx of [-w * .25, w * .25]) {
    K.cylinder('extractor fan housing', [x + dx, y + 1.45, z], .65, .65, .12, 'dark', 18);
    K.cylinder('fan hub', [x + dx, y + 1.54, z], .14, .14, .08, 'metal', 10);
    for (let i = 0; i < 4; i++) K.box('extractor blade', [x + dx, y + 1.54, z], [1.1, .04, .15], 'metal', [0, i * PI / 4, 0]);
  }
  for (let zz = -1; zz <= 1; zz += .28) K.box('equipment louver', [x + w / 2 + .02, y + .72, z + zz], [.04, 1.05, .08], 'dark');
}

function deliveryVan(K, x, z, yaw = 0, y = .18, utility = false) {
  const p = local(x, y, z, yaw);
  K.box('delivery truck chassis', p(0, .7, 0), [2.7, .55, 6.7], 'dark', [0, yaw, 0]);
  K.box('delivery truck body', p(0, 1.9, -1.15), [2.8, 2.5, 4.7], utility ? 'sage' : 'ivory', [0, yaw, 0]);
  K.box('delivery truck cab', p(0, 1.55, 2.25), [2.65, 2.05, 2.2], utility ? 'sage' : 'steelWhite', [0, yaw, 0]);
  K.box('truck windscreen', p(0, 2.1, 3.37), [2.3, .77, .06], 'glassDark', [0, yaw, 0]);
  for (const xx of [-1.35, 1.35]) {
    K.box('truck side window', p(xx, 2.08, 2.1), [.05, .8, 1.4], 'glassDark', [0, yaw, 0]);
    for (const zz of [-2.2, 2.1]) K.cylinder('truck wheel', p(xx, .5, zz), .48, .48, .23, 'tire', 16, [0, yaw, PI / 2]);
  }
  for (const xx of [-.84, .84]) K.box('truck headlights', p(xx, 1.2, 3.39), [.5, .25, .04], 'light', [0, yaw, 0]);
  K.box('truck rear roll door', p(0, 1.8, -3.53), [2.4, 2.13, .04], 'metal', [0, yaw, 0]);
  for (let yy = .9; yy < 2.8; yy += .19) K.box('truck door slat', p(0, yy, -3.56), [2.3, .025, .02], 'dark', [0, yaw, 0]);
}

function pallet(K, x, z, y = .18, cartons = true) {
  for (let j = 0; j < 5; j++) K.box('timber pallet deck', [x - .8 + j * .4, y + .13, z], [.32, .12, 1.6], 'oak');
  for (const zz of [-.65, 0, .65]) K.box('timber pallet bearer', [x, y + .04, z + zz], [1.9, .14, .16], 'wood');
  if (cartons) for (const xx of [-.47, .47]) for (const zz of [-.4, .4]) {
    K.box('stock carton', [x + xx, y + .75, z + zz], [.85, 1.1, .7], 'packCream');
    K.box('carton packing tape', [x + xx, y + 1.31, z + zz], [.11, .015, .71], 'white');
  }
}

function hotspot(id, title, point, description, team, action, camera = null) { return { id, title, point, description, team, action, ...(camera ? { camera } : {}) }; }

function restaurant(K) {
  site(K, 72, 54); road(K, 22.5, 71, 6);
  K.zone('floor');
  K.box('restaurant travertine podium', [0, .28, -3], [49, .42, 33], 'sandstone');
  K.box('dining oak floor', [-10, .52, -2], [27, .1, 29], 'oak');
  for (let x = -23; x < 3; x += 1.1) K.box('oak floor board', [x, .58, -2], [.025, .01, 29], 'wood');
  K.box('rear brick wall', [0, 3.65, -18.5], [49, 6.8, .5], 'terracotta');
  K.box('west masonry wall', [-24.3, 2.9, -4], [.45, 5.3, 29], 'terracotta');
  glassWall(K, 'restaurant west windows', -24.56, -5, 21, 3.2, 1.7, -PI / 2);
  K.box('restaurant rear roof', [0, 7.2, -15], [50.4, .36, 8.4], 'white');
  K.box('roof copper flashing', [0, 7.4, -10.85], [50.5, .09, .2], 'bronze');
  for (const x of [-24, -8, 8, 24]) {
    K.box('cutaway roof frame column', [x, 3.6, 10.8], [.25, 6.4, .25], 'bronze');
    K.box('timber roof frame', [x, 6.85, -2], [.24, .35, 26], 'wood');
  }
  K.box('open roof perimeter beam', [0, 6.86, 10.8], [48.5, .4, .24], 'wood');
  for (let x = -22; x < 2; x += 2) K.box('back wall timber screen', [x, 3.4, -17.9], [.15, 5.3, .22], 'oak');
  // A credible dining layout: 16 four-person tables, four booths and generous
  // central aisles. The original sparse nine-table layout left this room bare.
  for (const x of [-14.5, -9.2, -3.9, 1.4]) for (const z of [-6, -.5, 5, 10.5])
    dining(K, x, z, .59, x === -9.2 || x === 1.4);
  for (const z of [-6, -.5, 5, 10.5]) diningBooth(K, -21, z, .59);
  for (const z of [-3.25, 2.25, 7.75]) K.planter('banquette green divider', [-22.7, .59, z], [1.8, .6, .65]);
  for (const z of [-5.5, 5.5]) {
    K.box('dining ceiling cross beam', [0, 6.82, z], [48.3, .2, .16], 'wood');
    for (const x of [-18, -10.5, -3]) {
      K.cylinder('pendant suspension', [x, 5.95, z], .018, .018, 1.6, 'bronze', 6);
      K.cylinder('woven pendant shade', [x, 5.02, z], .26, .7, .56, 'oak', 14);
      K.cylinder('pendant warm diffuser', [x, 4.73, z], .62, .62, .035, 'light', 14);
    }
  }
  K.hedge('dining separation planter', [4, .56, 2], [.9, .75, 15]);
  K.box('welcome desk', [-8, 1.3, 13], [3.5, 1.45, 1.5], 'teal');
  K.box('welcome counter stone', [-8, 2.06, 13], [3.7, .1, 1.65], 'ivory');
  K.box('table plan tablet', [-8, 2.25, 13], [.6, .35, .08], 'dark', [-.45, 0, 0]);
  person(K, -8, 11.4, PI, 'ivory', .59);
  person(K, -15.8, 8.4, -.6, 'shirt', .59);
  K.zone('bar');
  K.box('bar counter', [-9, 1.55, -12.6], [21.8, 1.9, 1.8], 'teal');
  K.box('bar top', [-9, 2.57, -12.6], [22.2, .14, 2.1], 'sandstone');
  for (let x = -18; x <= 0; x += 3) {
    K.cylinder('bar stool seat', [x, 1.5, -10.4], .4, .4, .14, 'oak', 16);
    K.cylinder('bar stool leg', [x, 1.02, -10.4], .055, .1, .95, 'bronze', 10);
    K.torus('stool foot ring', [x, .92, -10.4], .3, .027, 'bronze');
  }
  for (const y of [2.5, 4.1]) {
    K.box('bottle display shelf', [-9, y, -17.6], [22, .13, .6], 'oak');
    for (let x = -19; x < 1; x += .85) {
      K.cylinder('bottle body', [x, y + .32, -17.6], .11, .12, .5, x % 2 ? 'glassDark' : 'glassLight', 8);
      K.cylinder('bottle neck', [x, y + .63, -17.6], .045, .065, .2, 'glassDark', 7);
    }
  }
  K.zone('kitchen');
  K.box('kitchen floor', [15, .55, -4], [18, .12, 26], 'white');
  for (let z = -16; z < 9; z += 1.2) K.box('kitchen tile joint', [15, .62, z], [17.8, .007, .025], 'stone');
  K.box('kitchen low partition', [5.5, 1.25, -4], [.3, 1.4, 26], 'white');
  K.box('cooking line', [16, 1.2, -14.2], [13, 1.3, 2.4], 'steelWhite');
  K.box('cooking line steel top', [16, 1.88, -14.2], [13.2, .1, 2.5], 'chrome');
  for (let x = 11; x <= 20; x += 3) {
    K.box('range black hob', [x, 1.95, -14.2], [2.2, .07, 1.75], 'dark');
    for (const dx of [-.55, .55]) for (const dz of [-.43, .43]) K.torus('hob burner', [x + dx, 2.01, -14.2 + dz], .22, .035, 'metal');
    K.box('oven face', [x, 1.15, -12.96], [2, .95, .05], 'metal');
    K.box('oven window', [x, 1.15, -12.92], [1.6, .55, .035], 'glassDark');
  }
  K.box('extractor hood', [16, 4.55, -14.2], [13.4, .8, 2.8], 'steelWhite');
  K.box('extractor chimney', [16, 5.8, -14.2], [2.3, 1.8, 1.6], 'metal');
  for (const z of [-6, 2]) {
    K.box('kitchen preparation bench', [16, 1.4, z], [10.8, .16, 2.7], 'chrome');
    K.box('prep lower shelf', [16, .85, z], [10.4, .1, 2.3], 'metal');
    for (const x of [11, 21]) for (const zz of [-1, 1]) K.box('prep workbench leg', [x, .95, z + zz], [.12, 1.2, .12], 'metal');
    K.box('prep cutting board', [15, 1.51, z], [1.3, .09, .9], 'oak');
    K.cylinder('prep stainless bowl', [18, 1.7, z], .47, .31, .35, 'chrome', 16);
  }
  for (const z of [-8, -3]) {
    K.box('upright commercial fridge', [22.6, 2.2, z], [2, 3.2, 3.4], 'steelWhite');
    K.box('fridge door seal', [21.58, 2.2, z], [.04, 3, 3.05], 'dark');
    for (const zz of [-.78, .78]) K.box('fridge brushed door', [21.55, 2.2, z + zz], [.04, 2.9, 1.48], 'metal');
  }
  K.box('dishwash sink', [9.3, 1.3, 6.8], [4, 1.4, 1.8], 'metal');
  K.box('sink inset', [9.3, 2.03, 6.8], [3.2, .05, 1.4], 'dark');
  K.tube('sink tap', [[10, 2, 6.1], [10, 2.8, 6.1], [10, 2.9, 6.7], [10, 2.6, 6.9]], .055, 'chrome');
  person(K, 13, -10, .3, 'ivory', .64, true); person(K, 18, -2, PI, 'ivory', .64, true);
  K.zone('stock');
  K.box('delivery and dry store floor', [29, .22, -8], [7.5, .22, 22], 'concrete');
  for (const z of [-15, -9, -3]) pallet(K, 29, z, .34);
  deliveryVan(K, 29, 10.5, 0, .2);
  K.zone('review');
  K.box('office glazed corner floor', [-29, .24, -13], [7.2, .28, 9.2], 'white');
  K.box('office back wall', [-29, 2.3, -17.5], [7.2, 4.1, .24], 'teal');
  K.box('office outer wall', [-32.5, 2.3, -13], [.24, 4.1, 9], 'teal');
  desk(K, -29, -14, 0, .4); person(K, -29, -11, PI, 'navy', .4);
  K.zone('terrace');
  K.box('front terrace deck', [-2, .25, 16], [42, .25, 6], 'oak');
  for (const x of [-19, -1, 17]) { dining(K, x, 16, .42, true); K.parasol('terrace umbrella', [x + 1.9, .42, 16.7], 1.8); }
  for (const x of [-30, 31]) { planterTree(K, x, 17, 5.8, x + 55); bench(K, x, 7, PI / 2); }
  for (const [x,z] of [[-29,1],[-29,-5],[29,-22],[-16,-22],[16,-22]]) planterTree(K, x, z, 5.6, Math.abs(x * 4 + z));
  K.car('restaurant guest car', [-22, .19, 22.5], PI / 2, 'carWhite');
  person(K, -12, 18.5, .8, 'coral'); person(K, -10.7, 18.8, -.4, 'navy');
  return [
    hotspot('floor', 'Dining & guest service', [-10, 2, 5], 'A furnished dining room and terrace connect the guest request to the shift team.', 'Floor team', 'Record the table, the request and who will follow up.'),
    hotspot('kitchen', 'Kitchen & service pass', [16, 2.4, -5], 'Preparation, cooking and the service pass share the same request.', 'Kitchen lead', 'Confirm the cause, assign the next action and update the floor.'),
    hotspot('stock', 'Stock & deliveries', [29, 1.8, -8], 'Dry storage and the loading area show where ingredients enter the operation.', 'Stores & purchasing', 'Check availability and attach the delivery or stock record.'),
    hotspot('review', 'Shift review', [-29, 2.2, -13], 'The shift lead reviews what happened and the action taken.', 'Restaurant manager', 'Check the outcome and carry any unfinished work into the next shift.', {direction:[-.8,1,.9]})
  ];
}

function retail(K) {
  site(K, 76, 56); road(K, 23, 75, 6.8);
  K.zone('floor');
  K.box('market floor podium', [-3, .3, -3], [53, .45, 35], 'white');
  K.box('terrazzo retail floor', [-3, .55, -3], [52.4, .09, 34.3], 'linen');
  K.box('market rear wall', [-3, 4.2, -20], [53, 7.4, .42], 'ivory');
  K.box('market side wall', [-29.4, 3.5, -3], [.4, 6, 34.3], 'teal');
  K.box('market green rear fascia', [-3, 6.5, -19.7], [52.3, 1.7, .1], 'teal');
  K.box('market rear roof strip', [-3, 8, -17.3], [54.2, .4, 6.6], 'white');
  K.box('front entrance canopy', [-3, 5.35, 15.4], [54, .35, 4.5], 'white');
  K.box('front canopy fascia', [-3, 5.1, 17.7], [54, .65, .18], 'teal');
  for (const x of [-28, -14, 0, 14, 23]) K.box('storefront column', [x, 2.9, 14.8], [.22, 4.7, .22], 'bronze');
  glassWall(K, 'left entrance glazing', -21, 14.4, 14, 3.5, .6, 0, 'lobbyGlass');
  glassWall(K, 'right entrance glazing', 13.5, 14.4, 18, 3.5, .6, 0, 'lobbyGlass');
  for (const x of [-10, -5]) {
    K.box('automatic door frame', [x, 2.6, 14.55], [.08, 4, .13], 'dark');
    K.box('door glazed leaf', [x + 1.2, 2.6, 14.45], [2.3, 3.8, .05], 'glassRail');
  }
  for (let x = -27; x < 24; x += 1.1) K.box('canopy soffit timber', [x, 5.11, 15.5], [.12, .11, 3.9], 'oak');
  const packets = ['packCream', 'packBlue', 'packRed', 'sage'];
  for (const x of [-20, -12, -4, 4]) {
    for (const z of [-9, 1]) {
      K.box('grocery gondola base', [x, .81, z], [2.3, .32, 7.6], 'white');
      K.box('grocery gondola center', [x, 2.15, z], [.12, 2.8, 7.4], 'steelWhite');
      for (const y of [1.1, 1.85, 2.6, 3.35]) {
        K.box('grocery shelf', [x, y, z], [2.3, .09, 7.6], 'white');
        for (const xx of [-.68, .68]) for (let j = 0; j < 9; j++) {
          const zz = z - 3.2 + j * .8;
          K.box('grocery package', [x + xx, y + .28, zz], [.72, .49, .58], packets[(j + Math.round(x) + 24) % 4]);
          K.box('package label', [x + Math.sign(xx) * 1.05, y + .29, zz], [.015, .18, .38], 'white');
        }
      }
      for (const zz of [-3.8, 3.8]) K.box('gondola oak end panel', [x, 2.2, z + zz], [2.4, 2.9, .12], 'oak');
    }
  }
  for (const z of [-9, -1]) {
    K.box('produce island', [13.8, 1.1, z], [8.4, 1, 4.4], 'wood');
    for (const dx of [-2.8, 0, 2.8]) for (const dz of [-1.1, 1.1]) {
      K.box('produce timber bin', [13.8 + dx, 1.66, z + dz], [2.6, .15, 1.95], 'oak');
      K.box('produce bin rim', [13.8 + dx, 1.91, z + dz + .85], [2.65, .45, .08], 'wood');
      for (let j = 0; j < 12; j++) K.sphere('fresh produce', [13.8 + dx + (j % 4 - 1.5) * .53, 1.99, z + dz + (Math.floor(j / 4) - 1) * .48], [.24, .23, .24], ['produceGreen', 'produceGold', 'produceRed'][Math.round(dx / 2.8) + 1]);
    }
  }
  for (let x = -24; x < 10; x += 4.5) {
    K.box('refrigerated cabinet', [x, 2.6, -17.6], [4.1, 4, 2.9], 'steelWhite');
    for (const dx of [-.95, .95]) {
      K.box('fridge display door', [x + dx, 2.65, -16.09], [1.8, 3.55, .08], 'glassLight');
      K.box('fridge display pull', [x + dx + .68, 2.65, -15.99], [.06, 1.05, .08], 'bronze');
    }
  }
  person(K, -15.7, 0, .5, 'shirt', .65); person(K, 9, 4, -.4, 'coral', .65); person(K, 18, -7, 1.4, 'navy', .65);
  K.zone('review');
  for (const x of [-22, -13, -4, 5]) {
    K.box('checkout counter', [x, 1.15, 10], [2.7, 1.05, 5.1], 'teal');
    K.box('checkout conveyor belt', [x, 1.73, 9.3], [1.8, .09, 2.9], 'dark');
    K.box('checkout bagging top', [x, 1.75, 11.7], [2.8, .12, 1.7], 'steelWhite');
    K.box('point of sale screen', [x + 1, 2.3, 11.3], [.75, .65, .09], 'dark', [0, -.35, 0]);
    K.box('receipt printer', [x + .8, 1.95, 11.9], [.45, .4, .43], 'dark');
    person(K, x + 2.3, 11, -PI / 2, 'sage', .65);
  }
  K.zone('stock');
  K.box('stockroom floor', [29.5, .35, -10], [10.6, .5, 20], 'concrete');
  K.box('stockroom rear wall', [29.5, 3.4, -20], [10.6, 6.5, .35], 'ivory');
  K.box('stockroom side wall', [34.7, 3.4, -10], [.35, 6.5, 20], 'ivory');
  for (const z of [-15.5, -8.5]) {
    for (const x of [25.8, 32.8]) K.box('stock rack upright', [x, 2.65, z], [.14, 4.6, .2], 'orange');
    for (const y of [.7, 2.4, 4.1]) {
      K.box('stock rack deck', [29.3, y, z], [7.1, .12, 2.8], 'steelBlue');
      for (const x of [26.9, 29.2, 31.5]) pallet(K, x, z, y + .1);
    }
  }
  K.zone('transfer');
  K.box('loading platform', [29.5, .55, 4.2], [10.7, .9, 7.6], 'concrete');
  K.box('loading roller door', [29.5, 2.7, .25], [6.2, 4.2, .18], 'metal');
  for (let y = .8; y < 4.7; y += .23) K.box('roller shutter detail', [29.5, y, .36], [6, .035, .03], 'dark');
  deliveryVan(K, 29.5, 12.2, PI, .2); pallet(K, 25.6, 5.3, 1.05);
  K.zone('site');
  for (const [x,z] of [[-34,13],[-34,-4],[-34,-19],[34,21],[-24,18],[17,18]]) planterTree(K, x, z, 5.6, Math.abs(x * 9 + z));
  K.car('market customer car', [-21, .2, 23], PI / 2, 'carDark');
  K.car('market customer car', [7, .2, 23], PI / 2, 'carWhite');
  bench(K, -2, 18); person(K, -8, 18, .5, 'shirt');
  return [
    hotspot('floor', 'Sales floor', [-7, 2.6, -2], 'A stocked supermarket floor makes shelf gaps and customer needs tangible.', 'Floor team', 'Record the item, shelf and quantity that needs attention.'),
    hotspot('stock', 'Stockroom', [29.4, 2.7, -11], 'Back-of-house racks hold the stock that may resolve a shelf gap.', 'Stock controller', 'Check counted stock and confirm the source location.', {direction:[-.8,1,.8]}),
    hotspot('transfer', 'Deliveries & transfers', [29.5, 2.4, 7], 'The loading bay is where an incoming transfer is received and checked.', 'Receiving team', 'Confirm the received quantity before the shelf is replenished.'),
    hotspot('review', 'Store review', [-6, 2.6, 10.5], 'Checkout and store supervision connect stock movement to the sales floor.', 'Store manager', 'Review the completed action and retain its stock movement record.', {direction:[.6,1.2,-.8]})
  ];
}

function manufacturing(K, T) {
  site(K, 78, 58); road(K, 24, 77, 6);
  K.zone('production');
  K.box('factory floor', [0, .3, -4], [57, .4, 37], 'concrete');
  K.box('factory epoxy floor', [0, .54, -4], [56.5, .08, 36.5], 'court');
  K.box('factory back wall', [0, 4.6, -22], [57, 8.3, .4], 'ivory');
  K.box('factory east wall', [28.3, 4.6, -4], [.4, 8.3, 36], 'ivory');
  K.box('factory west parapet', [-28.3, 1.15, -4], [.4, 1.2, 36], 'ivory');
  K.box('factory front fascia beam', [0, 8.8, 14.2], [57.5, .5, .4], 'steelBlue');
  for (const x of [-28, -14, 0, 14, 28]) {
    K.box('factory structural column', [x, 4.6, 14], [.35, 8.3, .35], 'steelBlue');
    K.box('factory rear column', [x, 4.6, -21.6], [.35, 8.3, .35], 'steelBlue');
    K.box('cutaway factory roof rafter', [x, 8.7, -3.7], [.22, .45, 35.6], 'steelBlue');
  }
  for (let x = -25; x < 28; x += 10.6) {
    K.box('sawtooth sloping roof', [x + 2, 9.5, -16.7], [10.6, .22, 10.4], 'steelWhite', [0, 0, -.16]);
    K.box('sawtooth clerestory', [x + 7.22, 10.3, -16.7], [.1, 1.65, 10.2], 'glassLight');
    for (const z of [-21.6, -16.7, -11.8]) K.box('clerestory mullion', [x + 7.3, 10.3, z], [.12, 1.7, .09], 'dark');
  }
  for (const x of [-23, 22]) K.box('pedestrian safety route', [x, .59, -3], [.22, .015, 31], 'safety');
  for (const z of [-10, 10]) K.box('factory cross route', [0, .59, z], [46, .015, .22], 'safety');
  for (const x of [-15, -4, 7]) {
    K.box('enclosed production machine', [x, 2.7, -5], [7.7, 4.2, 6.6], 'steelWhite');
    K.box('machine glass inspection door', [x, 3.1, -1.65], [5.9, 2.8, .1], 'glassDark');
    for (const dx of [-1.5, 1.5]) K.box('machine door frame', [x + dx, 3.1, -1.53], [.09, 2.9, .1], 'metal');
    K.box('machine orange base', [x, .9, -5], [7.8, .55, 6.7], 'orange');
    K.box('machine control pedestal', [x + 3, 2.4, -.9], [1.2, 2.8, 1.15], 'steelBlue');
    K.box('machine screen', [x + 3, 3.5, -.28], [.9, .75, .05], 'glassDark');
    for (const dx of [2.7, 3, 3.3]) K.cylinder('control button', [x + dx, 2.8, -.23], .09, .09, .06, dx === 3 ? 'produceRed' : 'sage', 10, [PI / 2, 0, 0]);
    K.cylinder('machine stack light pole', [x + 3.15, 5.3, -5], .06, .06, 1, 'metal', 8);
    for (const [y, mat] of [[5.55, 'produceRed'], [5.75, 'safety'], [5.95, 'sage']]) K.cylinder('stack light lens', [x + 3.15, y, -5], .14, .14, .18, mat, 12);
  }
  K.box('assembly conveyor frame', [-4, 1.65, 6], [34, .6, 2.8], 'steelBlue');
  for (let x = -20; x < 13; x += .72) K.cylinder('conveyor roller', [x, 2.01, 6], .16, .16, 2.55, 'chrome', 10, [PI / 2, 0, 0]);
  for (const x of [-18, -7, 4, 12]) for (const z of [5, 7]) K.box('conveyor leg', [x, 1, z], [.16, 1.6, .16], 'steelBlue');
  for (const x of [-13, 0, 9]) K.box('workpiece on conveyor', [x, 2.4, 6], [2.7, .6, 1.6], 'packCream');
  for (const x of [-11, 6]) {
    K.cylinder('robot pedestal', [x, 1, 10], 1.1, 1.3, .9, 'dark', 20);
    K.cylinder('robot swivel base', [x, 1.7, 10], .75, .9, .55, 'orange', 18);
    K.tube('robot lower arm', [[x, 1.8, 10], [x + .8, 3.6, 9.3]], .34, 'orange');
    K.sphere('robot elbow', [x + .8, 3.6, 9.3], [.48, .48, .48], 'dark');
    K.tube('robot upper arm', [[x + .8, 3.6, 9.3], [x + 1.7, 4, 6.5]], .25, 'orange');
    K.sphere('robot wrist', [x + 1.7, 4, 6.5], [.31, .31, .31], 'dark');
    K.cylinder('robot gripper', [x + 1.7, 3.5, 6.5], .15, .23, .7, 'metal', 10);
  }
  K.zone('quality');
  K.box('quality room floor', [-32.5, .35, -8], [7.3, .45, 24], 'white');
  K.box('quality room west wall', [-36, 2.8, -8], [.3, 4.7, 24], 'white');
  K.box('quality room rear wall', [-32.5, 2.8, -19.8], [7.3, 4.7, .3], 'white');
  desk(K, -32.5, -11, PI / 2, .6);
  K.box('quality inspection table', [-32.5, 1.5, -2.5], [4.2, .16, 2.6], 'steelWhite');
  for (const x of [-34.1, -30.9]) K.box('inspection bench leg', [x, 1.05, -2.5], [.2, .9, 2], 'metal');
  K.cylinder('inspection tool base', [-32, 1.7, -2.5], .4, .45, .2, 'dark', 14);
  K.tube('optical inspection arm', [[-32, 1.8, -2.5], [-32, 2.8, -2.8], [-32, 3, -2.2]], .12, 'steelWhite');
  K.cylinder('inspection objective', [-32, 2.7, -2.2], .13, .18, .5, 'dark', 12);
  person(K, -34.8, -2, PI / 2, 'ivory', .6);
  K.zone('maintenance');
  for (const z of [-16, -7, 2]) {
    K.box('maintenance cabinet', [24.9, 2.1, z], [3.5, 3, 3.4], 'steelBlue');
    K.box('cabinet door', [23.1, 2.1, z], [.06, 2.8, 3.1], 'glassDark');
    K.box('cabinet handle', [23.03, 2.1, z + .9], [.08, .55, .08], 'chrome');
  }
  K.cylinder('compressed air tank', [18.5, 2.9, -17], 1.4, 1.4, 4.8, 'steelWhite', 24);
  K.sphere('compressed air vessel head', [18.5, 5.25, -17], [1.4, .7, 1.4], 'steelWhite');
  K.tube('air service pipe', [[18.5, 5.5, -17], [18.5, 7.4, -17], [24, 7.4, -17], [24, 6.5, 4]], .12, 'steelBlue');
  hvac(K, 32.4, -17, .35, 5); hvac(K, 32.4, -9, .35, 5);
  K.zone('review');
  K.box('operations office podium', [-19.5, .3, 18.1], [14, .4, 5.6], 'ivory');
  K.box('operations office back wall', [-19.5, 2.3, 15.4], [14, 4, .2], 'teal');
  desk(K, -22.6, 18, 0, .55); desk(K, -16.2, 18, 0, .55);
  person(K, -13.5, 18.1, -.4, 'navy', .55);
  K.zone('transfer');
  deliveryVan(K, 31.6, 12.8, PI, .2); pallet(K, 23, 16.4, .2); pallet(K, 26, 16.4, .2);
  for (const x of [19.5, 23.5, 27.5]) K.bollard('loading safety bollard', [x, .2, 18.5]);
  K.zone('site');
  for (const [x,z] of [[-34,19],[-34,25],[12,19],[36,21],[-37,-24],[34,-25]]) planterTree(K, x, z, 5.2, Math.abs(x * 11 + z));
  K.car('staff car', [-9, .19, 24], PI / 2, 'carDark');
  person(K, 14.5, 12.5, -1, 'safety', .6);
  return [
    hotspot('quality', 'Quality inspection', [-32.5, 2.5, -4], 'The inspection bench is where a quality exception is recorded with its evidence.', 'Quality team', 'Identify the batch and keep the inspection notes with the case.', {direction:[-.7,1,.9]}),
    hotspot('production', 'Production floor', [-4, 4, 0], 'Enclosed machinery, handling equipment and assembly share a visible operational plan.', 'Production lead', 'Coordinate the response and confirm which work can proceed.'),
    hotspot('maintenance', 'Maintenance & utilities', [24, 3, -8], 'Maintenance cabinets and service equipment connect the issue to the engineering team.', 'Maintenance team', 'Record the diagnosis, work completed and required checks.', {direction:[-.8,1,1]}),
    hotspot('review', 'Operations review', [-19.5, 2.4, 18], 'The shift office brings production, quality and maintenance updates together.', 'Qualified supervisor', 'Review the evidence before confirming the next operational step.')
  ];
}

function residentialWing(K, x, z, w, d, floors, floorH = 3.1, color = 'ivory') {
  const base = .4, bays = Math.max(3, Math.round(w / 3.7)), bw = w / bays;
  K.box('residential core', [x, base + floors * floorH / 2, z], [w - .45, floors * floorH, d - .3], 'glassDark');
  for (let f = 0; f < floors; f++) {
    const y = base + f * floorH;
    K.box('residential floor slab', [x, y + .1, z], [w + .35, .23, d + .4], color);
    for (const side of [-1, 1]) {
      const zz = z + side * (d / 2 + .1);
      K.box('residential fascia', [x, y + floorH - .28, zz], [w + .4, .56, .4], color);
      for (let b = 0; b < bays; b++) {
        const xx = x - w / 2 + (b + .5) * bw;
        K.box('apartment glazing', [xx, y + 1.45, zz], [bw - .3, 2.35, .1], (b + f) % 5 === 0 ? 'warmGlass' : 'glassLight');
        K.box('apartment pier', [xx - bw / 2, y + 1.5, zz + side * .07], [.2, 3, .35], color);
        K.box('balcony floor', [xx, y + .24, zz + side * .65], [bw - .16, .14, 1.35], color);
        K.box('balcony rail', [xx, y + 1, zz + side * 1.28], [bw - .2, 1.03, .045], 'glassRail');
        K.box('balcony handrail', [xx, y + 1.53, zz + side * 1.28], [bw - .16, .06, .06], 'bronze');
        K.box('balcony privacy panel', [xx - bw / 2 + .08, y + .97, zz + side * .63], [.12, 1.55, 1.3], color);
        if ((b + f) % 3 === 0) {
          K.cylinder('balcony side table', [xx + .65, y + .78, zz + side * .65], .27, .27, .06, 'wood', 12);
          K.cylinder('balcony table leg', [xx + .65, y + .5, zz + side * .65], .035, .04, .5, 'bronze', 8);
          K.box('balcony chair', [xx - .55, y + .65, zz + side * .65], [.5, .6, .5], 'oak');
        }
      }
    }
    for (const side of [-1, 1]) {
      K.box('residential end wall', [x + side * w / 2, y + floorH / 2, z], [.35, floorH, d], color);
      K.box('stair landing window', [x + side * (w / 2 + .2), y + 1.8, z], [.06, 1.45, d * .54], 'glass');
    }
  }
  const roof = base + floors * floorH;
  K.box('residential roof slab', [x, roof + .13, z], [w + .65, .26, d + .65], color);
  K.box('roof membrane', [x, roof + .29, z], [w - .3, .05, d - .3], 'roof');
  parapet(K, x, z, w + .35, d + .35, roof + .3);
  return roof + .3;
}

function realEstate(K) {
  site(K, 76, 60); road(K, 25, 75, 7);
  K.zone('property');
  const roofA = residentialWing(K, -20, -6, 17, 24, 8, 3.05, 'ivory');
  const roofB = residentialWing(K, 11, -18, 35, 11, 5, 3.05, 'terracotta');
  const roofC = residentialWing(K, 27, 0, 11, 20, 4, 3.05, 'ivory');
  solar(K, -25, -9, roofA, 4); hvac(K, -20, 1, roofA);
  solar(K, 1, -18, roofB, 5); hvac(K, 20, -18, roofB);
  K.planter('residential roof garden', [27, roofC, 1], [7.5, .5, 9]);
  K.zone('courtyard');
  K.box('courtyard timber deck', [4, .4, 3], [28, .5, 28], 'oak');
  for (let x = -9; x <= 17; x += .8) K.box('deck plank joint', [x, .66, 3], [.025, .009, 27.8], 'wood');
  K.pool('residents courtyard pool', [1, .75, 2], 11, 19, .45);
  for (let z = -5.5; z <= 10.5; z += 4) {
    K.lounger('pool terrace lounger', [11, .67, z], -PI / 2, 1.05);
    if (z < 10) K.parasol('pool deck shade', [15, .67, z + 1], 1.6);
  }
  for (const [x,z] of [[-7,-8],[-7,12],[17,-8],[17,12]]) {
    K.planter('courtyard palm planter', [x, .65, z], [2, .5, 2]); K.palm([x, 1.15, z], 7.7, Math.abs(x * 11 + z));
  }
  pergola(K, 3, 17.5, 16, 4.5, .3, 3.5); for (const x of [-2, 6]) dining(K, x, 17.5, .3, true);
  K.zone('service');
  K.box('concierge pavilion slab', [-22, .35, 15.2], [18, .5, 9.6], 'white');
  K.box('concierge back wall', [-22, 2.6, 10.6], [18, 4, .3], 'teal');
  K.box('concierge east screen', [-13.2, 2.6, 15.2], [.25, 4, 9.2], 'oak');
  K.box('concierge desk', [-24, 1.35, 15], [7.3, 1.5, 1.8], 'oak');
  K.box('concierge counter top', [-24, 2.15, 15], [7.6, .12, 1.95], 'white');
  K.box('concierge screen', [-25, 2.5, 14.8], [.8, .6, .08], 'dark');
  glassWall(K, 'concierge west glazing', -31.1, 15, 7.8, 3.8, .6, -PI / 2, 'lobbyGlass');
  K.box('concierge canopy', [-22, 4.85, 19.5], [19, .3, 2.8], 'white');
  for (const x of [-30, -14]) K.box('concierge front post', [x, 2.7, 20], [.15, 4.3, .15], 'bronze');
  person(K, -24, 13.4, PI, 'sage', .65); person(K, -26, 17, .4, 'navy', .65);
  K.zone('review');
  desk(K, -17.4, 13.6, PI / 2, .65); chair(K, -17.4, 17.3, PI, .65, 'coral');
  K.zone('work');
  K.box('property service annex', [29.5, 2.3, -18.6], [9.5, 4.2, 8], 'stone');
  K.box('property service roof', [29.5, 4.55, -18.6], [10, .28, 8.5], 'white');
  hvac(K, 29.2, -18.6, 4.72, 4.8);
  K.box('service workshop door', [29.5, 2.1, -14.48], [5.7, 3.5, .1], 'steelBlue');
  K.box('service door window', [29.5, 2.65, -14.4], [4.5, .8, .06], 'glassDark');
  K.box('service tool trolley', [34.5, 1, -11], [1.5, 1.4, .85], 'orange');
  person(K, 33.3, -11.5, -.3, 'denim');
  K.zone('site');
  for (const [x,z] of [[-34,-22],[-34,-5],[-34,10],[34,16],[20,19],[-7,-25],[12,-26]]) planterTree(K, x, z, 5.8, Math.abs(x * 12 + z));
  for (const x of [-10, 4, 18]) K.bollard('arrival walkway light', [x, .2, 21]);
  K.car('resident arrival car', [-17, .2, 25], PI / 2, 'carWhite');
  K.car('resident car', [11, .2, 25], PI / 2, 'carDark');
  person(K, -5, 19.5, .7, 'coral'); person(K, -3.5, 19.5, -.4, 'shirt');
  return [
    hotspot('property', 'Homes & shared spaces', [-19, 14, -3], 'A residential community brings buildings, residents and shared amenities into one view.', 'Property coordinator', 'Link the reported issue to the correct building and location.'),
    hotspot('service', 'Resident service', [-24, 2.6, 15], 'The concierge desk is the first point for a resident request.', 'Resident service team', 'Capture the request, access details and preferred contact.', {direction:[-.3,1.4,.8]}),
    hotspot('work', 'Maintenance & plant', [29.5, 5.3, -18], 'The service annex gives maintenance a clear physical location and equipment context.', 'Maintenance technician', 'Record findings, the repair and any work that needs approval.'),
    hotspot('review', 'Property management', [-17.4, 2.4, 14], 'Management checks the work and confirms the resident has an outcome.', 'Property manager', 'Review completion evidence and close the request with the resident.', {direction:[-.2,1,.9]})
  ];
}

function government(K) {
  site(K, 76, 58); road(K, 23, 75, 8);
  K.zone('department');
  K.box('civic building podium', [0, .48, -10], [48, .75, 25], 'sandstone');
  K.box('civic office structural core', [0, 6.3, -14.5], [44, 11, 14], 'glassDark');
  for (let f = 0; f < 3; f++) {
    const y = 1 + f * 3.6;
    K.box('civic floor slab', [0, y, -14.5], [45, .27, 15], 'white');
    for (const z of [-21.8, -7.1]) {
      for (let x = -20; x <= 20; x += 4) {
        K.box('office bay window', [x, y + 1.8, z], [3.6, 2.65, .1], (x + f) % 3 ? 'glassLight' : 'warmGlass');
        K.box('office facade pier', [x - 1.95, y + 1.75, z], [.3, 3.5, .55], 'sandstone');
      }
      K.box('civic floor spandrel', [0, y + 3.3, z], [44.8, .6, .6], 'white');
    }
  }
  for (const x of [-22.2, 22.2]) {
    K.box('civic side wall', [x, 6.4, -14.5], [.4, 10.9, 14.8], 'sandstone');
    for (let f = 0; f < 3; f++) for (const z of [-18, -11]) K.box('civic end window', [x + Math.sign(x) * .23, 2.8 + f * 3.6, z], [.05, 2.2, 4.5], 'glassLight');
  }
  K.box('civic roof slab', [0, 12.1, -14.5], [46, .35, 16], 'white');
  parapet(K, 0, -14.5, 45.5, 15.5, 12.28);
  solar(K, -17, -15, 12.4, 6); hvac(K, 15, -15, 12.4, 5);
  K.zone('intake');
  K.box('public service hall floor', [0, .91, 0], [45, .12, 13], 'linen');
  K.box('front low stone wall', [0, 1.35, 6.5], [45, .75, .3], 'sandstone');
  K.box('public hall left wall', [-22.4, 2.8, 0], [.3, 3.6, 13], 'sandstone');
  K.box('public hall right wall', [22.4, 2.8, 0], [.3, 3.6, 13], 'sandstone');
  for (const x of [-20, -10, 10, 20]) {
    K.cylinder('civic portico column', [x, 3.2, 8.5], .32, .4, 5, 'white', 16);
    K.cylinder('column plinth', [x, .85, 8.5], .54, .54, .3, 'sandstone', 16);
  }
  K.box('civic portico entablature', [0, 5.85, 8.5], [47, .6, 3.1], 'white');
  K.box('bronze portico trim', [0, 5.55, 10.1], [47, .08, .06], 'bronze');
  for (let i = 0; i < 4; i++) K.box('public entrance stair', [0, .2 + i * .19, 12 - i * .8], [25, .25, 1.1], 'sandstone');
  K.box('accessible side ramp', [18.5, .51, 11.9], [8.4, .16, 5.6], 'sandstone', [-.11, 0, 0]);
  for (const x of [14.4, 22.6]) K.tube('access ramp handrail', [[x, 1.1, 14.5], [x, 1.75, 9.2]], .05, 'bronze');
  for (const x of [-15, -5, 5, 15]) {
    K.box('public service counter', [x, 1.6, -3.8], [7, 1.3, 1.9], 'teal');
    K.box('service counter top', [x, 2.31, -3.8], [7.2, .12, 2.05], 'white');
    K.box('service counter screen', [x - 1, 2.67, -4], [.8, .6, .08], 'dark');
    K.box('service counter document tray', [x + 1.5, 2.45, -3.7], [.65, .12, .6], 'oak');
    person(K, x, -5.5, 0, 'sage', .99);
    chair(K, x, -1.8, PI, .99, 'navy');
  }
  for (const x of [-17, -13, -9, 9, 13, 17]) for (const z of [2, 4]) chair(K, x, z, PI, .99, 'sage');
  for (const x of [-2.3, 2.3]) {
    K.box('self service kiosk body', [x, 1.85, 1], [.9, 1.7, .7], 'white');
    K.box('self service screen', [x, 2.55, 1.29], [.7, .7, .06], 'glassDark', [-.18, 0, 0]);
  }
  person(K, 3, 5.5, -.3, 'coral', .99); person(K, -7, 0, .6, 'navy', .99);
  K.zone('review');
  K.box('meeting terrace slab', [-29, .45, -12], [9, .55, 16], 'white');
  K.box('meeting terrace back', [-29, 2.65, -20], [9, 3.9, .3], 'teal');
  K.box('meeting room outer wall', [-33.4, 2.65, -12], [.3, 3.9, 16], 'white');
  desk(K, -29, -15.5, 0, .75); dining(K, -29, -8.5, .75, true);
  K.zone('field');
  K.box('street repair area', [27, .185, 22], [8, .07, 7], 'concrete');
  for (const [x,z] of [[23,19],[31,19],[23,25],[31,25]]) {
    K.box('cone base', [x, .26, z], [.65, .12, .65], 'dark');
    K.cylinder('traffic cone', [x, .72, z], .06, .28, .86, 'orange', 10);
    K.cylinder('cone reflective stripe', [x, .75, z], .14, .18, .2, 'white', 10);
  }
  K.lightPole('reported streetlight', [28, .2, 18.7], 7);
  deliveryVan(K, 18, 23, PI / 2, .2, true); person(K, 28, 21, .4, 'safety');
  K.zone('site');
  K.box('civic garden lawn', [-25, .12, 11.5], [16, .12, 11], 'grass');
  K.box('civic garden lawn', [28, .12, 2.5], [12, .12, 23], 'grass');
  K.cylinder('plaza fountain basin', [-25, .48, 10.5], 3.4, 3.5, .65, 'white', 40);
  K.cylinder('plaza fountain water', [-25, .83, 10.5], 3.1, 3.1, .06, 'water', 40);
  K.cylinder('fountain center sculpture', [-25, 1.6, 10.5], .45, .6, 1.5, 'bronze', 16);
  for (const [x,z] of [[-34,15],[-34,2],[31,11],[31,-4],[31,-19],[-14,16],[13,16]]) planterTree(K, x, z, 5.8, Math.abs(x * 7 + z));
  bench(K, -25, 16); bench(K, 27, 9, PI / 2); bench(K, 27, -2, PI / 2);
  for (const x of [-12, 0, 12]) K.lightPole('plaza light', [x, .2, 17.1], 5);
  K.car('public arrival vehicle', [-18, .19, 23], PI / 2, 'carWhite');
  return [
    hotspot('intake', 'Citizen service', [0, 3, 0], 'An accessible public service hall receives a resident request and records its location.', 'Service desk', 'Capture the issue, location and contact preference in one case.'),
    hotspot('department', 'Department coordination', [1, 8, -14], 'The civic offices represent the department responsible for the request.', 'Responsible department', 'Assign a named owner and confirm the next useful update.'),
    hotspot('field', 'Public works', [27, 3, 21], 'A streetlight work zone connects the case to the team in the field.', 'Field team', 'Record the inspection, work completed and supporting evidence.'),
    hotspot('review', 'Service review', [-29, 2.7, -12], 'A service supervisor checks the outcome before updating the resident.', 'Service supervisor', 'Confirm completion and retain the case history for review.', {direction:[-.8,1,.9]})
  ];
}

// Sunhaven's water park, kart track and garden golf, beside the original attractions plaza.
function sunhavenDistricts(K, T) {
  // Natural daylight colours: planted grass, warm paving and clear water.
  for(const [m,c] of [['grass','#7d9a5c'],['palePaving','#bdb8a4'],['sandstone','#b09c76'],['ivory','#d6d1bf'],['sand','#d2b984'],['water','#3f9fae'],['court','#8fb35f'],['coral','#c65a40'],['safety','#dfa92f'],['sky','#4f9dbd'],['mint','#69b39b'],['teal','#1f5f56'],['asphalt','#4d5354']])if(K.materials[m])K.materials[m].color.set(c);
  const lerpCurve=(pts,n,closed=false)=>new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed,'catmullrom',.5).getPoints(n);
  const flume=(name,pts,mat,r=.95)=>{
    // Open half-pipe slide, with a visible inner water run and steel supports.
    const line=lerpCurve(pts,70),pos=[],ix=[],seg=9;
    line.forEach((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],t=b.clone().sub(a).normalize(),n=new T.Vector3(-t.z,0,t.x).normalize();
      for(let j=0;j<=seg;j++){const q=PI+j*PI/seg,c=Math.cos(q)*r,h=Math.sin(q)*r;pos.push(p.x+n.x*c,p.y+h+r,p.z+n.z*c);}
      if(i<line.length-1)for(let j=0;j<seg;j++){const k=i*(seg+1)+j;ix.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1);}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
    K.materials[mat].side=T.DoubleSide;K.mesh(name,g,K.materials[mat]);
    for(let i=8;i<line.length-4;i+=10){const p=line[i];if(p.y>1.4)K.cylinder(name+' support',[p.x,p.y/2,p.z],.15,.2,p.y,'steelWhite',10);}
  };
  const ribbon=(name,pts,w,y,mat,edge,closed=true,n=90)=>{
    const line=lerpCurve(pts.map(([x,z])=>[x,y,z]),n,closed);
    for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),cx=(a.x+b.x)/2,cz=(a.z+b.z)/2;
      if(edge)K.box(name+' edge',[cx,y-.05,cz],[w+.7,.12,len+.35],edge,[0,yaw,0]);
      K.box(name,[cx,y+.03+(i%2)*.002,cz],[w,.07,len+.3],mat,[0,yaw,0]);}
  };
  const palms=(list)=>list.forEach(([x,z,h],i)=>K.palm([x,.2,z],h||8,i+3));

  K.zone('lagoon');
  K.box('water park lawn',[-66,.11,0],[50,.13,78],'grass');
  K.box('water park promenade',[-41.5,.23,0],[5,.18,76],'palePaving');
  K.box('lagoon sand beach',[-66,.24,21],[38,.12,26],'sand');
  K.pool('lagoon wave pool',[-66,.5,17],28,17,.35);
  for(let i=0;i<4;i++){const pts=[];for(let j=0;j<=14;j++)pts.push([-79+j*1.86,.5+.05*(j%2),11.5+i*3.4+Math.sin(j*.75+i*1.7)*.55]);K.tube('wave crest',pts,.26-i*.03,i>2?'white':'waterLight');}
  K.box('wave generator house',[-66,2.2,7],[30,3.8,3],'teal');
  K.box('wave generator roof',[-66,4.25,7],[31.5,.3,4.2],'white');
  for(let i=0;i<7;i++){K.box('wave chamber opening',[-78+i*4,1.6,8.54],[2.6,2,.1],'dark');}
  for(let i=0;i<9;i++){K.parasol('beach parasol',[-82+i*4,.3,29.5],1.5);K.lounger('beach lounger',[-83+i*4,.3,30],0,.8);K.lounger('beach lounger',[-81.2+i*4,.3,30],0,.8);}
  for(const [x,z] of [[-51,12],[-51,21],[-81,12],[-81,21]]){K.box('lifeguard tower platform',[x,1.9,z],[1.5,.15,1.5],'white');for(const a of[-.6,.6])for(const b of[-.6,.6])K.cylinder('lifeguard tower leg',[x+a,1,z+b],.06,.06,1.9,'coral',8);K.box('lifeguard tower roof',[x,3.7,z],[1.9,.1,1.9],'coral');K.cylinder('lifeguard tower post',[x-.7,2.8,z],.05,.05,1.8,'white',8);person(K,x,z,0,'coral',2);}
  [[-70,17],[-62,19],[-58,16],[-73,20],[-66,22]].forEach(([x,z],i)=>K.torus('inflatable swim ring',[x,.72,z],.62,.2,['coral','safety','sky','mint','white'][i]));

  K.zone('slides');
  K.box('slide plaza',[-66,.24,-22],[36,.12,30],'palePaving');
  const tx=-72,tz=-31;
  for(const h of [5,9,13]){K.box('slide tower deck',[tx,h,tz],[8.5,.35,6.5],'oak');for(const zz of [-3.2,3.2])K.box('slide tower guard rail',[tx,h+1,tz+zz],[8.5,.08,.08],'white');for(const xx of [-4.2,4.2])K.box('slide tower guard rail',[tx+xx,h+1,tz],[.08,.08,6.5],'white');}
  for(const x of [-4,4])for(const z of [-3,3])K.cylinder('slide tower column',[tx+x,8.3,tz+z],.24,.3,16.4,'teal',12);
  K.box('slide tower roof',[tx,16.7,tz],[10,.35,8],'coral');K.box('slide tower roof cap',[tx,17.2,tz],[7,.7,5],'coral');
  for(let i=0;i<26;i++)K.box('slide tower stair',[tx-5.4-(i%2)*.02,.4+i*.49,tz-3+((i%13)<7?(i%13):13-(i%13))],[2.2,.12,.6],'white');
  flume('canyon run slide',[[tx+4,13,tz+1],[tx+10,12,tz+1],[tx+14,10.4,tz+5],[tx+10,8.8,tz+9],[tx+5,7.4,tz+7],[tx+5,5.9,tz+12],[tx+11,4.2,tz+14],[tx+14,2.4,tz+17],[tx+14,.9,tz+21]],'coral');
  flume('twist runner slide',[[tx+1,13,tz+3],[tx+1,11.6,tz+8],[tx-4,10,tz+11],[tx-8,8.4,tz+8],[tx-6,6.8,tz+5],[tx-1,5.2,tz+9],[tx-2,3.2,tz+15],[tx-1,1,tz+21]],'safety');
  flume('trailblazer slide',[[tx-2,9,tz+3],[tx-6,7.8,tz+6],[tx-10,6,tz+11],[tx-7,4.2,tz+15],[tx-8,2.2,tz+18],[tx-8,.9,tz+21]],'sky');
  for(let i=0;i<4;i++)flume('breeze racer lane '+i,[[tx+13+i*2.1,9.5,tz-2],[tx+13+i*2.1,7,tz+4],[tx+13+i*2.1,5.6,tz+8],[tx+13+i*2.1,2,tz+15],[tx+13+i*2.1,.9,tz+21]],['mint','coral','safety','sky'][i],.85);
  K.box('racer start deck',[tx+16.2,9.4,tz-4],[9.5,.35,4],'oak');for(const x of [-4,4])for(const z of [-1.7,1.7])K.cylinder('racer deck column',[tx+16.2+x,4.7,tz-4+z],.2,.25,9.4,'teal',10);K.box('racer deck roof',[tx+16.2,12.6,tz-4],[10.5,.3,5],'teal');for(const x of [-4,4])K.cylinder('racer roof post',[tx+16.2+x,11,tz-4],.1,.1,3.1,'white',8);
  K.pool('slide splash pool',[-66,.5,-6.6],33,6,.3);

  K.zone('river');
  ribbon('lazy river',[[-88,-34],[-89,0],[-88,34],[-66,36.5],[-45.6,34],[-45.6,0],[-45.6,-34],[-66,-37]],2.9,.36,'water','sandstone');
  [[-88.6,-12],[-88.4,14],[-66,36.6],[-45.7,18],[-45.7,-16]].forEach(([x,z],i)=>K.torus('river ring',[x,.55,z],.7,.23,['safety','coral','white','mint','sky'][i]));
  for(const [x,z] of [[-45.6,0],[-45.6,26]]){K.box('river footbridge',[x,1.35,z],[6.2,.25,3.4],'oak');for(const s of[-1.6,1.6])K.box('footbridge rail',[x,2.3,z+s],[6.2,.1,.1],'white');for(const s of[-1,1])K.box('footbridge ramp',[x+s*3.8,.8,z],[2,.2,3.4],'oak',[0,0,-s*.5]);}
  palms([[-92,-30],[-92,-16,9],[-92,-2],[-92,12,9],[-92,27],[-84,34],[-74,33,9],[-58,33],[-49,31,9],[-49,-24],[-49,-10,7],[-84,-6,7],[-85,2,9],[-49,5,8],[-85,-24,9]]);

  K.zone('speedway');
  K.box('speedway infield',[66,.11,-20],[50,.13,38],'grass');
  ribbon('kart circuit',[[46,-34],[66,-36],[86,-32],[86,-20],[74,-19],[72,-10],[84,-6],[74,-3],[54,-5],[47,-14],[58,-21],[60,-27],[47,-26]],3.4,.26,'asphalt','coral',true,120);
  [[52,-34.6,1.5],[70,-35.6,1.6],[86,-24,3.1],[63,-3.6,-1.6],[50,-9.5,-2.4]].forEach(([x,z,yaw],i)=>{const m=['red','safety','sky','coral','white'][i];K.box('kart body',[x,.68,z],[1.1,.35,2],m,[0,yaw,0]);K.box('kart seat',[x,1,z],[.6,.55,.5],'dark',[0,yaw,0]);for(const a of[-.65,.65])for(const b of[-.65,.65])K.cylinder('kart wheel',[x+a*Math.cos(yaw)+b*Math.sin(yaw),.52,z-a*Math.sin(yaw)+b*Math.cos(yaw)],.24,.24,.2,'tire',12,[0,yaw,PI/2]);person(K,x,z,yaw,'navy',.5);});
  K.box('speedway pit building',[66,2.1,-14],[9,3.8,5],'ivory');K.box('speedway pit roof',[66,4.2,-14],[10.5,.3,6.5],'coral');glassWall(K,'pit glazing',66,-11.45,8,2.7,.4,0,'glassLight');
  K.box('start gantry',[60,4.4,-36.2],[.5,.8,6],'white');for(const z of[-39,-33.4])K.cylinder('start gantry post',[60,2.2,z],.12,.12,4.4,'steelBlue',10);

  K.zone('golf');
  K.box('garden golf lawn',[66,.12,19],[50,.14,36],'grass');
  [[50,10,7,3],[62,8,4,6],[76,9,8,3.4],[85,17,3.4,7],[74,20,6,4],[60,20,7,3.4],[50,24,3.6,7],[63,31,8,3.2],[80,31,7,3.4]].forEach(([x,z,w,d],i)=>{K.box('golf green edge',[x,.27,z],[w+.5,.2,d+.5],'white');K.box('golf green',[x,.33,z],[w,.16,d],'court');K.cylinder('golf hole cup',[x+w*.32,.42,z+d*.22],.13,.13,.02,'dark',12);K.cylinder('golf flag pole',[x+w*.32,1.25,z+d*.22],.03,.03,1.7,'white',6);K.box('golf flag',[x+w*.32+.32,1.9,z+d*.22],[.6,.36,.03],['coral','safety','sky'][i%3]);});
  K.cylinder('golf windmill tower',[62,2.6,12.8],.9,1.5,4.8,'white',10);K.cylinder('golf windmill cap',[62,5.4,12.8],.05,1.15,1.1,'coral',10);for(let i=0;i<4;i++)K.box('golf windmill sail',[62,4.4,14.1],[.4,4.8,.07],'oak',[0,0,i*PI/4+.3]);
  for(const [x,z,h] of [[46,17,5],[56,14,6],[70,14,5],[80,24,6],[56,27,5],[70,26,6],[88,10,5.5],[88,28,6]])K.tree([x,.2,z],h,Math.abs(x*3+z));
  ribbon('golf garden path',[[43,8],[55,16],[68,15],[80,14],[80,26],[68,28],[55,27],[43,30]],1.6,.22,'sandstone',null,false,60);

  K.zone('festival');
  const cx=22,cz=-34;
  K.cylinder('carousel platform',[cx,.5,cz],5.2,5.4,.6,'ivory',32);K.cylinder('carousel centre',[cx,2.8,cz],1.1,1.1,4.4,'teal',20);K.cylinder('carousel canopy',[cx,5.9,cz],.4,5.9,2,'coral',24);K.cylinder('carousel canopy band',[cx,4.8,cz],5.9,5.9,.35,'white',32);K.sphere('carousel finial',[cx,7.1,cz],[.4,.5,.4],'safety');
  for(let i=0;i<12;i++){const a=i*PI/6,r=i%2?3.9:2.6,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=1.9+.25*(i%3);K.cylinder('carousel pole',[x,2.8,z],.05,.05,4,'brass',8);K.box('carousel horse body',[x,y,z],[.42,.5,1.15],i%3?'white':'mint',[0,-a,0]);K.box('carousel horse neck',[x-Math.sin(a)*-.55,y+.45,z+Math.cos(a)*.55],[.28,.7,.32],i%3?'white':'mint',[.35,-a,0]);}
  K.box('festival food hall',[-16,2.3,-35],[20,4.1,6.5],'cedar');K.box('food hall roof',[-16,4.6,-35],[22,.35,8.5],'oak');glassWall(K,'food hall glazing',-16,-31.7,18,3,.4,0,'warmGlass');
  for(let i=0;i<6;i++)K.parasol('food terrace parasol',[-25+i*3.6,.3,-29],1.3);
  K.cylinder('drop tower mast',[8,11.5,-34],.7,.9,22.6,'steelWhite',16);K.torus('drop tower gondola',[8,14.5,-34],1.9,.45,'coral');K.cylinder('drop tower crown',[8,23.2,-34],1.7,1.2,.8,'teal',20);K.cylinder('drop tower base',[8,.6,-34],3.4,3.6,.8,'ivory',28);
  for(let i=0;i<10;i++){const x=-34+i*7.6;if(Math.abs(x)>6)planterTree(K,x,36,5,i+5);}
}

function attractions(K, T) {
  site(K, 188, 82);
  sunhavenDistricts(K, T);
  K.box('park landscaping ground', [0, .11, -1], [76.5, .13, 61], 'grass');
  K.box('central promenade', [0, .22, 2], [12, .18, 54], 'palePaving');
  K.box('cross park promenade', [0, .23, 7], [68, .18, 8], 'palePaving');
  K.box('arrival plaza', [0, .22, 24], [49, .18, 11], 'sandstone');
  K.zone('wheel');
  const wx = -19, wz = -12, wy = 14, r = 10.6;
  K.cylinder('observation wheel platform', [wx, .4, wz], 13, 13, .5, 'white', 48);
  for (const z of [-1.2, 1.2]) {
    K.torus('observation wheel rim', [wx, wy, wz + z], r, .23, 'ivory', [0, 0, 0]);
    K.torus('wheel inner rim', [wx, wy, wz + z], r - .65, .12, 'steelBlue', [0, 0, 0]);
    for (let i = 0; i < 18; i++) {
      const a = i * PI * 2 / 18;
      K.tube('wheel spoke', [[wx, wy, wz + z], [wx + Math.cos(a) * r, wy + Math.sin(a) * r, wz + z]], .075, 'steelWhite');
    }
  }
  for (const x of [-6.5, 6.5]) for (const z of [-3.5, 3.5])
    K.tube('wheel A frame leg', [[wx + x, .7, wz + z], [wx, wy, wz + Math.sign(z) * 1.65]], .38, 'teal');
  K.cylinder('wheel axle', [wx, wy, wz], .65, .65, 5, 'steelBlue', 20, [PI / 2, 0, 0]);
  for (let i = 0; i < 18; i++) {
    const a = i * PI * 2 / 18, x = wx + Math.cos(a) * r, y = wy + Math.sin(a) * r;
    K.box('observation gondola floor', [x, y - 1.12, wz], [1.85, .16, 2.6], 'teal');
    K.box('observation gondola glazing', [x, y - .35, wz], [1.7, 1.35, 2.4], i % 2 ? 'glassLight' : 'glass');
    K.box('observation gondola roof', [x, y + .39, wz], [2.05, .2, 2.7], i % 3 ? 'ivory' : 'coral');
    for (const xx of [-.81, .81]) K.box('gondola corner mullion', [x + xx, y - .33, wz + 1.21], [.07, 1.45, .07], 'white');
  }
  K.box('wheel boarding pavilion', [-20, 2.2, 2.5], [14, 3.6, 5], 'teal');
  K.box('wheel boarding canopy', [-20, 4.15, 2.5], [15.5, .3, 6.1], 'white');
  glassWall(K, 'wheel station glazing', -20, 2.5 + 2.6, 12, 2.7, .65, 0, 'glassLight');
  K.zone('coaster');
  const points = [[9,4,-20],[14,10,-24],[24,14,-21],[31,9,-12],[31,5,-2],[25,3,3],[17,5,0],[10,8,-6],[7,4,-14],[9,4,-20]];
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), true, 'catmullrom', .4);
  const left=[], right=[];
  for(let i=0;i<=110;i++) {
    const t=i/110,p=curve.getPoint(t),tangent=curve.getTangent(t),normal=new T.Vector3(-tangent.z,0,tangent.x).normalize();
    left.push([p.x+normal.x*.55,p.y,p.z+normal.z*.55]);right.push([p.x-normal.x*.55,p.y,p.z-normal.z*.55]);
    if(i<110)K.box('roller coaster cross tie',[p.x,p.y-.09,p.z],[1.5,.12,.13],'teal',[0,Math.atan2(normal.x,normal.z)+PI/2,0]);
  }
  K.tube('roller coaster rail left',left,.13,'coral');K.tube('roller coaster rail right',right,.13,'coral');
  for(let i=0;i<12;i++){
    const p=curve.getPoint(i/12);
    K.cylinder('coaster support',[p.x,p.y/2,p.z],.17,.21,p.y,'steelWhite',10);
    K.box('coaster support footing',[p.x,.3,p.z],[1.2,.4,1.2],'concrete');
  }
  for(let i=0;i<4;i++){
    const t=.63+i*.018,p=curve.getPoint(t),tangent=curve.getTangent(t),yaw=Math.atan2(tangent.x,tangent.z);
    K.box('coaster train car',[p.x,p.y+.55,p.z],[1.8,.8,1.8],'safety',[0,yaw,0]);
    K.box('coaster seat back',[p.x,p.y+1.05,p.z],[1.6,.75,.3],'teal',[0,yaw,0]);
  }
  K.zone('water');
  K.box('water play deck', [-23, .3, 16], [23, .3, 14], 'palePaving');
  K.pool('family splash pool', [-23, .55, 16], 16, 10, .25);
  K.cylinder('splash play tower', [-25, 2.8, 14], .2, .25, 4.6, 'steelBlue', 12);
  K.cylinder('water play cone canopy', [-25, 5.1, 14], .1, 2.5, 1.4, 'coral', 12);
  K.tube('water slide outer run',[[-25,4.5,14],[-22,4.2,13],[-20,3.3,14],[-20,2.1,17],[-22,1.1,18]],.8,'sky');
  for (const z of [12,19]) K.parasol('splash area parasol',[-34,.3,z],1.6);
  K.zone('guest');
  for (const x of [-15,15]) {
    K.box('entrance pavilion',[x,2.35,27],[7,4.2,6.5],'teal');
    K.box('entrance pavilion glazing',[x,2.45,30.32],[5.8,2.8,.08],'glassLight');
    K.box('entrance pavilion roof',[x,4.65,27],[8,.3,7.3],'white');
  }
  K.box('entrance gateway beam',[0,5.6,27],[37,.7,1.1],'white');
  for(const x of [-18.5,18.5])K.box('gateway support',[x,3,27],[.5,5.4,.5],'white');
  for(const x of [-8,-4,0,4,8]){
    K.box('entry gate pedestal',[x,1.2,27],[.8,1.8,1.5],'steelWhite');
    K.box('entry scanning pad',[x,2.15,27],[.58,.12,.58],'glassDark',[-.15,0,0]);
    K.cylinder('entry gate arm',[x+1.05,1.2,27],.055,.055,1.45,'metal',8,[0,0,PI/2]);
  }
  person(K,-3,23,.6,'coral');person(K,2,25,-.5,'navy');person(K,4,23,-.2,'shirt');
  K.zone('operations');
  K.box('park operations pavilion',[-5,1.9,-20],[10,3.4,8],'teal');
  K.box('operations pavilion roof',[-5,3.8,-20],[10.8,.3,8.8],'white');
  glassWall(K,'operations glazing',-5,-15.9,8,2.8,.5,0,'glassLight');
  K.box('operations entry canopy',[-5,3,-14.9],[5,.18,2.3],'wood');
  for(const x of [-8,-2])K.bollard('operations path light',[x,.2,-14]);
  K.zone('maintenance');
  K.box('maintenance workshop',[32,2.1,-24],[10,3.9,9],'stone');
  K.box('workshop roof',[32,4.2,-24],[10.5,.3,9.5],'white');
  K.box('workshop roller door',[32,2,-19.4],[6.8,3.5,.08],'steelBlue');
  for(let y=.5;y<3.7;y+=.25)K.box('workshop shutter slat',[32,y,-19.33],[6.6,.035,.03],'dark');
  hvac(K,32,-24,4.4,4.8);pallet(K,35,-16,.2,false);
  K.zone('review');
  K.box('staff review pavilion podium',[24,.25,16.8],[17,.4,10.5],'ivory');
  K.box('staff pavilion rear wall',[24,2.1,11.7],[17,3.9,.3],'teal');
  K.box('staff pavilion west side',[15.6,2.1,16.8],[.25,3.9,10.3],'ivory');
  K.box('staff pavilion floor cutaway',[24,.4,16.8],[16.7,.18,10.2],'oak');
  // Leave the front half and roof open so the staff work area is inspectable.
  K.box('review pavilion rear roof strip',[24,4.2,13.1],[18,.25,3.2],'white');
  desk(K,20,15,0,.5);desk(K,27,15,0,.5);dining(K,24,19,.5,true);
  K.zone('site');
  for(const [x,z,h] of [[-34,-24,6],[-34,-7,6],[-8,-28,5.5],[3,-26,5.8],[35,7,6],[-7,8,6.5],[7,7,6],[-8,18,5],[9,17,5.8]])planterTree(K,x,z,h,Math.abs(x*13+z));
  for(const z of [-9,1,12]){bench(K,-7,z,PI/2,.28);K.lightPole('promenade light',[7,.28,z],4.8);}
  for(const [x,z] of [[-13,7],[8,-4],[5,12],[18,6]])person(K,x,z,.4,'shirt',.32);
  return [
    hotspot('guest', 'Arrival & guest care', [0,3.2,27], 'The entrance and guest service pavilions provide the first point of help.', 'Guest services', 'Record the location and the guest need, then contact the right team.'),
    hotspot('operations', 'Park operations', [-5,3.2,-20], 'The operations pavilion coordinates the response across guest areas and attractions.', 'Duty operations team', 'Assign the response and keep affected teams informed.'),
    hotspot('maintenance', 'Maintenance workshop', [32,3.8,-24], 'A dedicated service area supports inspections and repair work.', 'Maintenance team', 'Record the diagnosis, work and the checks required before release.'),
    hotspot('review', 'Duty manager review', [24,3,16], 'The staff work area brings the response and its evidence into view.', 'Duty manager', 'Confirm the outcome and capture any follow-up work for the next shift.')
    ,hotspot('lagoon', 'Lagoon Splash Pool', [-66,2,17], 'The wave pool, sand beach and lifeguard posts are checked before guests arrive.', 'Lifeguards & water safety', 'Complete the opening inspection and confirm post coverage.', {direction:[-.2,.62,1],distance:62}),
    hotspot('slides', 'Canyon slide complex', [-66,7,-24], 'Two slide towers feed eight runs into one supervised splash pool.', 'Park operations', 'Record the ride check, queue reading and any hold.', {direction:[.25,.5,1],distance:62}),
    hotspot('speedway', 'Speedway Karts', [66,1.5,-19], 'The kart circuit has its own pit building, fleet and safety briefing.', 'Attractions team', 'Log fleet status and hand open faults to maintenance.', {direction:[.5,.75,1],distance:66}),
    hotspot('golf', 'Garden Golf', [66,1.5,20], 'Nine holes set in a quiet garden beside the arrival plaza.', 'Park services', 'Check greens, paths and lighting before opening.', {direction:[.35,.72,1],distance:58})
  ];
}

const BUILDERS = { restaurant, retail, manufacturing, 'real-estate': realEstate, government, attractions };

export const INDUSTRY_MODEL_IDS = Object.freeze(Object.keys(BUILDERS));

export function buildIndustryModel(THREE, slug) {
  const id = Object.hasOwn(BUILDERS, slug) ? slug : 'restaurant';
  const kit = new ModelKit('industry-' + id);
  palette(kit, THREE);
  const hotspots = BUILDERS[id](kit, THREE);
  const group = kit.finish();
  group.name = 'ORBIT architectural concept · ' + id;
  group.userData.conceptOnly = true;
  group.userData.industry = id;
  group.userData.geometry = { ...kit.counts };
  const tall = id === 'real-estate' || id === 'attractions';
  return {
    group, kit, records: kit.records, hotspots,
    camera: { position: id === 'attractions' ? [-62, 84, 126] : tall ? [78, 66, 91] : [74, 67, 87], target: [0, tall ? 8 : 2.8, 0] },
    dispose: () => kit.dispose()
  };
}
