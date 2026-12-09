/* Gunnar Viking (owner, 2026-12-07): an aerobatic monoplane of the Extra 300 kind, built in code (no model file: the published site is at its
   file cap). The films' racer by name, on the kind of plane his toy looks like (the film names no type); plain paint, as the rest of the
   cast here (the child paints him). A slim body with a long bubble canopy over two seats, one behind the other; a straight, tapering wing
   through its middle; a three-blade propeller; fixed spring legs with wheel pants, and a small tail wheel. Feet, x aft from the spinner's
   tip (X turns it around: nose toward +x), the ground at y = 0. lod: hvKit's. */
const EXA = {C: 8.5, col: 0xf1f1ec};
function buildExtra(T, lod){
  const C = EXA.C, X = x=>C - x, root = new T.Group(); root.name = 'extra'; const K = bkKit(T, X), H = hvKit(T, K, X, lod), n = H.n, D = H.D, L = H.L, nose = bkNose, PI = Math.PI, HY = 4.15;
  const skin = H.skin(EXA.col), dark = H.keep(H.M(0x1d2023, .6, .15)), metal = H.keep(H.M(0x9aa4ac, .35, .6)), chrome = H.M(0xd9dee2, .22, .8), tire = H.keep(H.M(0x1c1c1c, .85, 0)), cabin = H.keep(H.M(0x2a2e33, .85, 0));
  const seatM = H.keep(H.M(0x34373c, .8, 0)), bladeM = H.M(0x2a2c30, .5, .15), grnL = H.keep(H.M(0x22b14c, .35, .1, {emissive: 0x063a14})), redL = H.keep(H.M(0xd12a22, .35, .1, {emissive: 0x4a0806})), glassM = H.glass();
  const grp = nm=>{ const g = new T.Group(); g.name = nm; root.add(g); return g; }, put = H.put, loft = H.loft;
  const body = grp('body'), wing = grp('wing'), tail = grp('tail'), gear = grp('gear'), cab = grp('cab'), prop = grp('prop');
  // ---- the body: a blunt cowl behind the spinner, deepest at the wing, tapering to the tail
  const fT = K.curve([1.3, 3, 6, 8, 14, 18, 22.6], [5.0, 5.45, 5.6, 5.6, 5.45, 5.15, 4.85]), fB = K.curve([1.3, 3, 6, 10, 16, 22.6], [3.3, 2.75, 2.5, 2.5, 3.2, 4.35]);
  const fW = K.curve([1.3, 3, 6, 10, 15, 19, 22.6], [1.0, 1.42, 1.5, 1.45, 1.0, .5, .12]), fY = K.curve([1.3, 10, 22.6], [4.15, 4.1, 4.6]);
  const FS = x=>{ const f = nose(x - 1.3, .9, 2)*nose(22.72 - x, .5, 2), y = fY(x); return [y, Math.max(.01, fW(x)*f), Math.max(.01, (fT(x) - y)*f), Math.max(.01, (y - fB(x))*f), 2.3, 2.5]; };
  put(body, loft(FS, 1.3, 22.7, n(70, 10), 0, 2*PI, n(44, 10), {ease: 1}), skin);
  if(L < 2) put(body, loft(FS, 7.8, 14.2, n(12, 4), -.72, .72, n(12, 4), {grow: .02}), cabin);   // the cockpit's dark floor under the canopy
  if(D){ [[10.2, 5.2], [12.5, 5.25]].forEach(([x, y])=>{ put(body, H.at(new T.BoxGeometry(1.1, .7, 1.2), x, y, 0), seatM); put(body, H.at(new T.BoxGeometry(.3, 1.0, 1.1), x + .65, y + .5, 0), seatM); });
    put(body, H.at(new T.BoxGeometry(.4, .6, 1.3), 8.7, 5.75, 0), dark);
    [5.2, 15.5].forEach(x=>put(body, loft(FS, x, x + .05, 1, 0, 2*PI, 28, {grow: .012}), dark));   // panel seams
    [1, -1].forEach(s=>H.tube(body, dark, [4.6, 2.75, s*.8], [5.9, 2.5, s*.85], .1, .12, 8, null, true)); }   // exhausts
  // ---- the canopy: one long bubble
  const cT = K.curve([7.6, 9, 11, 13, 14.4], [5.6, 6.75, 7.05, 6.7, 5.55]), cW = K.curve([7.6, 9, 12, 14.4], [.85, 1.22, 1.22, .65]);
  const CS = x=>[5.5, cW(x), Math.max(.02, cT(x) - 5.5), .02, 2.3, 2];
  put(cab, loft(CS, 7.65, 14.35, n(24, 5), -PI/2, PI/2, n(24, 6), {ease: 1}), glassM, 'glass');
  if(L < 2){ put(cab, loft(CS, 9.0, 9.2, 2, -PI/2, PI/2, n(24, 6), {grow: .04}), skin, 'cabframe'); [1, -1].forEach(s=>put(cab, loft(CS, 7.7, 14.3, n(14, 3), s > 0 ? PI/2 - .13 : -PI/2, s > 0 ? PI/2 : -PI/2 + .13, 1, {grow: .05}), skin, 'cabframe')); }
  // ---- the wing: 26 ft across, straight and tapering, through the body's middle
  [1, -1].forEach(s=>{ const st = [[5.7, 3.4, 0, 6.6, .14], [5.7, 3.4, 1.3*s, 6.5, .14], [6.4, 3.45, 12.6*s, 3.1, .12], [6.8, 3.45, 13.0*s, 2.2, .08], [7.4, 3.45, 13.12*s, 1.0, .004]];
    put(wing, H.foil(st, [0, 1, 0], 1, 0, 1, n(20, 5), n(22, 4)), skin); put(wing, H.foil(st, [0, 1, 0], -1, 0, 1, n(20, 5), n(22, 4)), skin);
    if(D){ [1, -1].forEach(sd=>put(wing, H.foil(H.slice(st, .12, .93, 1.012), [0, 1, 0], sd, .68, .69, 1, 10), dark));   // the long ailerons' hinge line
      put(wing, H.at(new T.SphereGeometry(.15, 8, 6), 7.3, 3.45, 13.05*s), s > 0 ? grnL : redL); } });
  // ---- the tail
  { const fin = [[17.4, 5.0, 0, 5.5, .09], [19.3, 7.2, 0, 3.9, .09], [20.2, 8.45, 0, 2.7, .07], [20.9, 8.6, 0, 1.5, .004]];
    [1, -1].forEach(sd=>{ put(tail, H.foil(fin, [0, 0, 1], sd, 0, 1, n(14, 4), n(12, 3)), skin); if(D) put(tail, H.foil(H.slice(fin, .05, .9, 1.02), [0, 0, 1], sd, .5, .515, 1, 8), dark); });
    [1, -1].forEach(s=>{ const tp = [[18.3, 4.95, .2*s, 4.1, .09], [19.2, 4.95, 4.0*s, 2.7, .08], [19.8, 4.95, 4.25*s, 1.4, .004]]; [1, -1].forEach(sd=>put(tail, H.foil(tp, [0, 1, 0], sd, 0, 1, n(10, 4), n(10, 3)), skin)); }); }
  // ---- the gear: fixed spring legs with wheel pants, a small tail wheel
  [1, -1].forEach(s=>{ H.tube(gear, skin, [6.5, 2.9, 1.0*s], [6.0, .85, 3.25*s], .16, .12, n(10, 5));
    H.wheel(gear, .62, .38, 6.0, .62, 3.3*s, tire, metal); put(gear, H.lathe(x=>.5*nose(x - 4.9, 1.0, 2)*nose(7.7 - x, 1.7, 2), 4.9, 7.7, n(12, 4), .82, 3.3*s, n(14, 6)), skin); });
  H.tube(gear, metal, [21.5, 4.35, 0], [22.2, 3.45, 0], .08, .06, 6, 'gear-t'); H.wheel(gear, .24, .16, 22.3, 3.3, 0, tire, metal, 'gear-t');
  // ---- the propeller: three blades, a polished spinner
  { const px = .9, bs = [[px - .28, HY + .5, 0, .52, .2], [px - .38, HY + 1.3, 0, .78, .12], [px - .34, HY + 2.7, 0, .62, .08], [px - .28, HY + 3.2, 0, .32, .004]];
    put(prop, H.lathe(x=>.74*nose(x, 1.45, 2), 0, 1.45, n(10, 3), HY, 0, n(24, 6)), chrome, 'prop');
    for(let k = 0; k < 3; k++){ const R = g=>{ H.rotAbout(g, new T.Vector3(0, 1, 0), .5, [X(px), 0, 0]); return H.rotAbout(g, new T.Vector3(1, 0, 0), k*2*PI/3, [0, HY, 0]); };
      [1, -1].forEach(sd=>put(prop, R(H.foil(bs, [0, 0, 1], sd, 0, 1, n(7, 3), n(8, 3))), bladeM, 'prop')); } }
  K.done(); return root;
}
/* Sun Wing (owner, 2026-12-07): a small aerobatic biplane of the Bücker Jungmeister kind, built in code. The films' racer by name, on the kind
   of plane her toy looks like (the film names no type); plain paint, as the rest of the cast here. A round body behind a ring-cowled
   radial engine, one open seat with a small windscreen and a headrest, two wings swept back a little (the top one ahead of the lower),
   N-shaped struts between them, a round tail, fixed wheels and a tail skid, a two-blade wooden propeller. Feet, x aft from the
   propeller hub's tip, the ground at y = 0. lod: hvKit's. */
const JUN = {C: 7, col: 0xece6d6};
function buildJung(T, lod){
  const C = JUN.C, X = x=>C - x, root = new T.Group(); root.name = 'jung'; const K = bkKit(T, X), H = hvKit(T, K, X, lod), n = H.n, D = H.D, L = H.L, nose = bkNose, PI = Math.PI, HY = 4.3;
  const skin = H.skin(JUN.col), dark = H.keep(H.M(0x1d2023, .6, .15)), metal = H.keep(H.M(0x9aa4ac, .35, .6)), tire = H.keep(H.M(0x1c1c1c, .85, 0)), cabin = H.keep(H.M(0x2a2e33, .85, 0));
  const seatM = H.keep(H.M(0x5a4433, .8, 0)), wood = H.M(0x8a5a2b, .55, .05), cylM = H.keep(H.M(0x54585c, .5, .5)), strutM = H.keep(H.M(0x30343a, .5, .3)), glassM = H.glass();
  const grp = nm=>{ const g = new T.Group(); g.name = nm; root.add(g); return g; }, put = H.put, loft = H.loft;
  const body = grp('body'), eng = grp('engine'), lower = grp('lower'), upper = grp('upper'), tail = grp('tail'), gear = grp('gear'), cab = grp('cab'), prop = grp('prop');
  // ---- the body: round behind the engine, the open seat, a headrest, tapering to the tail
  const fT = K.curve([2.9, 5, 8, 10.6, 12.5, 16, 19.6], [5.6, 5.72, 5.72, 5.75, 5.5, 5.1, 4.9]), fB = K.curve([2.9, 6, 10, 15, 19.6], [2.95, 2.8, 2.9, 3.6, 4.4]);
  const fW = K.curve([2.9, 6, 10, 15, 19.6], [1.4, 1.4, 1.3, .8, .1]), fY = K.curve([2.9, 10, 19.6], [4.3, 4.3, 4.65]);
  const FS = x=>{ const f = nose(19.75 - x, .5, 2), y = fY(x); return [y, Math.max(.01, fW(x)*f), Math.max(.01, (fT(x) - y)*f), Math.max(.01, (y - fB(x))*f), 2.2, 2.4]; };
  put(body, loft(FS, 2.9, 19.72, n(60, 10), 0, 2*PI, n(40, 10), {ease: 1}), skin); put(body, K.disc(2.9, 4.3, 0, 0, 1.4, 1, n(24, 8)), skin);
  if(L < 2) put(body, loft(FS, 8.7, 10.9, n(6, 3), -.62, .62, n(10, 4), {grow: .02}), cabin);   // the open seat's dark well
  { const hr = x=>{ const f = nose(x - 10.7, .5, 2)*nose(14.2 - x, 3.2, 1.6); return [fT(x) - .1, .5*f + .01, .55*f + .01, .1, 2, 2]; }; put(body, loft(hr, 10.7, 14.2, n(10, 3), -PI/2, PI/2, n(12, 4)), skin); }   // the headrest's fairing
  if(D){ put(body, H.at(new T.BoxGeometry(.3, .5, .9), 10.72, 5.8, 0), seatM); put(body, H.at(new T.BoxGeometry(.3, .5, 1.1), 8.75, 5.75, 0), dark);
    [1, -1].forEach(s=>H.tube(body, dark, [3.1, 3.3, s*1.1], [5.6, 2.95, s*1.25], .09, .11, 8, null, true)); }   // exhausts
  // ---- the engine: a radial in a ring cowl
  { const cR = K.curve([.9, 1.3, 2.2, 3.25], [1.36, 1.56, 1.62, 1.5]);
    put(eng, H.lathe(cR, .9, 3.25, n(10, 3), HY, 0, n(34, 10)), skin); put(eng, H.lathe(x=>1.28, .9, 2.0, n(2, 1), HY, 0, n(30, 8), true), dark); put(eng, K.disc(2.0, HY, 0, 0, 1.3, 1, n(24, 8)), dark);
    put(eng, H.lathe(x=>.5, .7, 2.0, n(2, 1), HY, 0, n(16, 6)), cylM);   // the crankcase
    if(D) for(let k = 0; k < 7; k++){ const g2 = new T.CylinderGeometry(.2, .22, .78, 10); g2.translate(0, .86, 0); H.rotAbout(g2, new T.Vector3(1, 0, 0), k*2*PI/7, [0, 0, 0]); g2.translate(X(1.5), HY, 0); put(eng, g2, cylM); } }   // seven cylinders
  // ---- the wings: the lower one through the body's foot, the top one ahead of it on struts, both swept back a little
  [1, -1].forEach(s=>{ const lo = [[5.3, 3.05, 0, 3.9, .12], [5.3, 3.05, 1.2*s, 3.9, .12], [6.9, 3.45, 10.2*s, 3.7, .11], [7.2, 3.47, 10.55*s, 2.6, .07], [7.9, 3.48, 10.7*s, 1.2, .004]];
    const up = [[3.7, 7.05, 0, 3.9, .12], [5.5, 7.2, 10.3*s, 3.7, .11], [5.8, 7.21, 10.68*s, 2.6, .07], [6.5, 7.22, 10.83*s, 1.2, .004]];
    [1, -1].forEach(sd=>{ put(lower, H.foil(lo, [0, 1, 0], sd, 0, 1, n(14, 4), n(18, 4)), skin); put(upper, H.foil(up, [0, 1, 0], sd, 0, 1, n(14, 4), n(18, 4)), skin);
      if(D){ put(lower, H.foil(H.slice(lo, .3, .92, 1.012), [0, 1, 0], sd, .7, .71, 1, 8), dark); put(upper, H.foil(H.slice(up, .25, .92, 1.012), [0, 1, 0], sd, .7, .71, 1, 8), dark); } });
    const z = 7.0*s; H.tube(upper, strutM, [6.9, 3.55, z], [5.6, 7.05, z], .09, .09, 6); H.tube(upper, strutM, [9.2, 3.55, z], [7.9, 7.05, z], .09, .09, 6); H.tube(upper, strutM, [9.2, 3.55, z], [5.6, 7.05, z], .07, .07, 6);   // the N strut
    H.tube(upper, strutM, [5.0, 5.55, .95*s], [4.6, 6.95, 1.25*s], .07, .07, 6); H.tube(upper, strutM, [7.3, 5.6, .95*s], [6.9, 6.95, 1.25*s], .07, .07, 6);   // the struts over the body
    if(D){ H.tube(upper, metal, [6.2, 3.3, 1.3*s], [6.0, 7.0, z], .025, .025, 4); H.tube(upper, metal, [5.4, 6.95, 1.25*s], [7.6, 3.55, z], .025, .025, 4); } });   // the wires
  // ---- the tail: round, as the old biplanes'
  { const fin = [[15.6, 4.9, 0, 4.2, .08], [16.6, 6.5, 0, 3.4, .08], [17.5, 7.25, 0, 2.3, .06], [18.3, 7.4, 0, 1.1, .004]];
    [1, -1].forEach(sd=>{ put(tail, H.foil(fin, [0, 0, 1], sd, 0, 1, n(12, 4), n(12, 3)), skin); if(D) put(tail, H.foil(H.slice(fin, .05, .9, 1.02), [0, 0, 1], sd, .45, .465, 1, 8), dark); });
    [1, -1].forEach(s=>{ const tp = [[15.4, 4.85, .15*s, 4.2, .08], [16.3, 4.85, 3.6*s, 2.9, .07], [16.9, 4.85, 3.95*s, 1.5, .004]]; [1, -1].forEach(sd=>put(tail, H.foil(tp, [0, 1, 0], sd, 0, 1, n(10, 4), n(10, 3)), skin)); }); }
  // ---- the gear: fixed wheels on V legs, a skid with a little wheel under the tail
  [1, -1].forEach(s=>{ H.tube(gear, strutM, [4.3, 3.0, 1.1*s], [4.2, .9, 2.85*s], .1, .09, 7); H.tube(gear, strutM, [6.1, 3.0, 1.1*s], [4.2, .9, 2.85*s], .09, .08, 7); H.wheel(gear, .85, .4, 4.2, .85, 3.05*s, tire, metal); });
  H.tube(gear, metal, [4.2, .9, -2.85], [4.2, .9, 2.85], .06, .06, 6);
  H.tube(gear, metal, [18.8, 4.3, 0], [19.45, 3.5, 0], .07, .05, 6, 'gear-t'); H.wheel(gear, .2, .14, 19.55, 3.3, 0, tire, metal, 'gear-t');
  // ---- the open seat's windscreen
  { const WS = x=>[5.7, .78*nose(x - 7.7, .9, 2), .85*nose(x - 7.7, .9, 1.6), .02, 2.2, 2]; put(cab, loft(WS, 7.72, 8.75, n(8, 3), -PI/2, PI/2, n(16, 5)), glassM, 'glass'); }
  // ---- the propeller: two wooden blades
  { const px = .55, bs = [[px - .25, HY + .35, 0, .5, .22], [px - .36, HY + 1.3, 0, .82, .13], [px - .33, HY + 2.6, 0, .7, .08], [px - .26, HY + 3.2, 0, .34, .004]];
    put(prop, H.lathe(x=>.36*nose(x, .8, 2), 0, .85, n(6, 3), HY, 0, n(16, 6)), metal, 'prop');
    for(let k = 0; k < 2; k++){ const R = g=>{ H.rotAbout(g, new T.Vector3(0, 1, 0), .5, [X(px), 0, 0]); return H.rotAbout(g, new T.Vector3(1, 0, 0), k*PI, [0, HY, 0]); };
      [1, -1].forEach(sd=>put(prop, R(H.foil(bs, [0, 0, 1], sd, 0, 1, n(7, 3), n(8, 3))), wood, 'prop')); } }
  K.done(); return root;
}
