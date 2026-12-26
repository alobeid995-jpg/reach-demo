// The studio: a paper backdrop, a moving softbox and three products, all modelled here.
import * as THREE from './three.module.min.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const small = matchMedia('(max-width: 760px)').matches;

function lathe(points, seg = 96) {
  const curve = new THREE.SplineCurve(points.map(p => new THREE.Vector2(p[0], p[1])));
  return new THREE.LatheGeometry(curve.getPoints(points.length * 9).map(p => (p.x = Math.max(0, p.x), p)), seg);
}
function sharpLathe(points, seg = 96) {
  return new THREE.LatheGeometry(points.map(p => new THREE.Vector2(p[0], p[1])), seg);
}
// A tube whose thickness changes along its path
function taper(pts, radius, flat = 1, n = 48, m = 20) {
  const c = new THREE.CatmullRomCurve3(pts), fr = c.computeFrenetFrames(n), pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const p = c.getPoint(i / n), r = radius(i / n);
    for (let j = 0; j <= m; j++) {
      const a = j / m * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r;
      const q = p.clone().addScaledVector(fr.normals[i], u).addScaledVector(fr.binormals[i], v);
      q.z = p.z + (q.z - p.z) * flat;
      pos.push(q.x, q.y, q.z);
      if (i < n && j < m) { const k = i * (m + 1) + j; idx.push(k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function softBox(w, h, d, r) {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r, k = Math.min(r * .6, .12);
  s.moveTo(-x, -y - r + k); s.lineTo(x, -y - r + k); s.quadraticCurveTo(x + r - k, -y - r + k, x + r - k, -y);
  s.lineTo(x + r - k, y); s.quadraticCurveTo(x + r - k, y + r - k, x, y + r - k); s.lineTo(-x, y + r - k);
  s.quadraticCurveTo(-x - r + k, y + r - k, -x - r + k, y); s.lineTo(-x - r + k, -y); s.quadraticCurveTo(-x - r + k, -y - r + k, -x, -y - r + k);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * k, bevelThickness: k, bevelSize: k, bevelSegments: 8, curveSegments: 14 });
  g.translate(0, 0, -(d - 2 * k) / 2); return g;
}

export function createStudio(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#171516');

  // Reflections: strip lights in a dark room, turned with the softbox
  const env = new THREE.Scene(); env.background = new THREE.Color(.10, .095, .09);
  const panel = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k * .98, k * .94), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(5, 7, 5, 4, 5, 7); panel(1.4, 9, -7, 2, 2, 5); panel(8, 2.4, 0, 8, -1, 3); panel(2, 6, 1, 1, -8, 1.2); panel(14, 14, 0, -7, 0, .22);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(env, .02).texture; scene.environmentIntensity = .62;

  const std = (color, roughness = .8, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...o });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // Backdrop: one sheet of paper off a roll
  const paper = std('#c82128', .94, { side: 2, envMapIntensity: .35 });
  const plinthMat = std('#c82128', .8, { envMapIntensity: .4 });
  let sheet; const edge = (z, top, wide = 1) => { sheet.mesh.scale.x = wide; const n = sheet.count; if (sheet.getZ(0) !== z || sheet.getY(n - 1) !== top) { sheet.setZ(0, z); sheet.setZ(1, z); sheet.setY(n - 1, top); sheet.setY(n - 2, top); roll.position.y = top + .15; sheet.needsUpdate = true; } };
  const W = 20, prof = [];
  prof.push([7.4, .012]); prof.push([-1.6, .012]);
  for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; prof.push([-1.6 - Math.sin(a) * 2.4, .012 + (1 - Math.cos(a)) * 2.4]); }
  prof.push([-4, 8.2]);
  { const p = [], ix = []; prof.forEach(([z, y], i) => { p.push(-W / 2, y, z, W / 2, y, z); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = add(scene, g, paper); m.castShadow = false; sheet = g.attributes.position; sheet.mesh = m; }
  const black = std('#1b1a1b', .85, { envMapIntensity: .5 }), steel = std('#8d8b8a', .35, { metalness: .9 }), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.5, 2.35) });
  const roll = add(scene, new THREE.CylinderGeometry(.24, .24, W, 32), paper, 0, 8.35, -4.1); roll.rotation.z = Math.PI / 2;
  const cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 20);
  const rod = (a, b, r, mat) => { const m = add(scene, cyl(r, a.distanceTo(b)), mat); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V(0, 1), b.clone().sub(a).normalize()); return m; };
  const stand = (x, z, h) => { rod(V(x, .1, z), V(x, h, z), .055, steel); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; rod(V(x, .8, z), V(x + Math.cos(a) * .85, 0, z + Math.sin(a) * .85), .035, black); } };
  stand(-W / 2 - .35, -4.1, 8.4); stand(W / 2 + .35, -4.1, 8.4);
  const floor = add(scene, new THREE.PlaneGeometry(70, 60), std('#2b2829', .62)); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const wall = add(scene, new THREE.PlaneGeometry(70, 26), std('#252223', .95), 0, 13, -10); wall.castShadow = false;

  // Working softbox, plus a fixed strip light and a camera on a tripod
  const box = new THREE.Group(); scene.add(box);
  add(box, softBox(2.7, 2.7, .3, .2), black, 0, 0, -.2); const face = add(box, new THREE.PlaneGeometry(2.4, 2.4), glow, 0, 0, .02); face.castShadow = false;
  box.children[0].castShadow = false;
  const pole = add(scene, cyl(.05, 1), steel); pole.castShadow = false;
  const strip = new THREE.Group(); strip.position.set(-11, 3.7, 2.4); strip.lookAt(0, 1.2, 0); scene.add(strip);
  add(strip, softBox(1.1, 4, .3, .15), black, 0, 0, -.2); add(strip, new THREE.PlaneGeometry(.85, 3.7), glow, 0, 0, .02).castShadow = false; stand(-11.15, 2.35, 3.7);
  const rig = new THREE.Group(); scene.add(rig); const cam3 = new THREE.Group(); cam3.position.set(-2.6, 2.1, 9.8); cam3.lookAt(-5.2, 2.5, 19.6); rig.add(cam3);
  add(cam3, softBox(1, .72, .5, .1), black); add(cam3, softBox(.42, .22, .4, .06), black, 0, .42, 0);
  const lens = add(cam3, cyl(.29, .75), black, 0, 0, -.55); lens.rotation.x = Math.PI / 2;
  const scr = add(cam3, new THREE.PlaneGeometry(.72, .46), new THREE.MeshBasicMaterial({ color: '#c82128' }), 0, 0, .262);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; rig.add(rod(V(-2.6, 1.75, 9.8), V(-2.6 + Math.cos(a) * .95, 0, 9.8 + Math.sin(a) * .95), .045, black)); }

  // Key light is several small ones spread over the softbox, for a real soft edge
  const N = small ? 3 : 4, keys = [];
  for (let i = 0; i < N; i++) { const s = new THREE.SpotLight('#fff3e6', 330 / N, 40, .62, .7, 2); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.radius = 5; s.shadow.bias = -.0006; s.shadow.normalBias = .045; s.shadow.camera.near = 2; s.shadow.camera.far = 26; s.target.position.set(0, .9, 0); scene.add(s, s.target); keys.push(s); }
  const fill = new THREE.DirectionalLight('#ffe9dc', .3); fill.position.set(-6, 4, 6); scene.add(fill, new THREE.HemisphereLight('#ffffff', '#5b2a2a', .3));
  const wash = new THREE.SpotLight('#fff', 150, 30, .95, 1, 2); wash.position.set(0, 9, 5); wash.target.position.set(0, 2.5, -4); scene.add(wash, wash.target);

  // ---- Products ----
  const sets = {};
  const plinths = (g, list) => list.forEach(([r, h, x, z]) => { const s = .05; add(g, sharpLathe([[0, h], [r - s, h], [r - s * .3, h - s * .3], [r, h - s], [r, 0]]), plinthMat, x, 0, z); });

  { // Coffee: a dallah, finjan cups and dates
    const g = sets.coffee = new THREE.Group();
    const brass = std('#efb560', .2, { metalness: 1, envMapIntensity: 1.7 }), dark = std('#c98f3c', .28, { metalness: 1, envMapIntensity: 1.5 });
    plinths(g, [[1.45, .34, 0, 0], [.62, .8, 1.75, -.75], [.8, .16, -1.75, .55]]);
    const d = new THREE.Group(); d.position.y = .34; d.rotation.y = .22; g.add(d);
    add(d, lathe([[0, 0], [.55, 0], [.62, .05], [.5, .17], [.66, .36], [.79, .62], [.73, .9], [.5, 1.14], [.33, 1.36], [.31, 1.5], [.4, 1.7], [.47, 1.78]]), brass);
    add(d, lathe([[.5, 1.78], [.52, 1.82], [.44, 1.9], [.33, 2.02], [.2, 2.2], [.09, 2.32], [.06, 2.37], [.12, 2.45], [.07, 2.54], [.03, 2.66], [0, 2.78]]), brass);
    for (const [r, y, t] of [[.5, 1.8, .03], [.32, 1.43, .028], [.505, 1.13, .02], [.735, .9, .018], [.775, .52, .018], [.52, .17, .025]]) { const m = add(d, new THREE.TorusGeometry(r, t, 12, 90), dark, 0, y); m.rotation.x = Math.PI / 2; }
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832; add(d, new THREE.SphereGeometry(.026, 12, 10), dark, Math.cos(a) * .782, .71, Math.sin(a) * .782); }
    add(d, taper([V(.5, .72), V(.86, .98), V(1.04, 1.36), V(1.2, 1.68), V(1.52, 1.8)], t => .27 * (1 - t) ** .8 + .022, .62), brass);
    add(d, taper([V(-.38, 1.68), V(-.78, 1.86), V(-1.1, 1.62), V(-1.08, 1.08), V(-.72, .66)], t => .05 + .045 * Math.sin(t * Math.PI)), brass);
    const china = std('#fbf6ee', .22, { clearcoat: 1, clearcoatRoughness: .1, side: 2 }), red = std('#b0161d', .3, { clearcoat: 1 }), coffee = std('#8a4a12', .12, { clearcoat: 1 });
    const cup = (x, y, z) => { const c = new THREE.Group(); c.position.set(x, y, z); g.add(c); add(c, lathe([[0, 0], [.15, 0], [.17, .05], [.24, .2], [.31, .42], [.29, .42], [.21, .2], [.12, .07], [0, .06]], 64), china); const b = add(c, new THREE.TorusGeometry(.273, .012, 10, 64), red, 0, .31); b.rotation.x = Math.PI / 2; const f = add(c, new THREE.CircleGeometry(.245, 48), coffee, 0, .24); f.rotation.x = -Math.PI / 2; };
    cup(1.75, .8, -.75); cup(.95, .34, .72); cup(-1.02, .012, 1.72);
    add(g, lathe([[0, .02], [.3, .02], [.34, .05], [.6, .13], [.62, .15], [.58, .15], [.3, .07], [0, .06]], 72), china, -1.75, .16, .55);
    const date = [std('#4a1d0c', .28, { clearcoat: .8 }), std('#5e2810', .32, { clearcoat: .8 })];
    [[-.2, 0, .1], [.12, 0, .22], [.2, 0, -.12], [-.1, 0, -.22], [-.02, .17, .03], [-.34, .03, -.12], [.03, .16, -.16]].forEach(([x, y, z], i) => { const m = add(g, new THREE.SphereGeometry(.12, 28, 18), date[i % 2], -1.75 + x, .33 + y, .55 + z); m.scale.set(1.55, .82, .9); m.rotation.y = i * 1.3; });
  }
  let labelTex, drawLabel;
  { // Skincare: serum, jar and carton
    const g = sets.care = new THREE.Group();
    plinths(g, [[1.35, .3, 0, 0], [.72, .95, 1.5, -.7], [.62, .16, -1.65, .75]]);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; labelTex = new THREE.CanvasTexture(c); labelTex.colorSpace = THREE.SRGBColorSpace; labelTex.anisotropy = 8;
    drawLabel = (a, b, ar) => { const x = c.getContext('2d'); x.fillStyle = '#fffaf6'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#8f1b2a'; x.textAlign = 'center'; x.font = `700 ${ar ? 120 : 108}px ${ar ? 'Almarai' : '"Instrument Sans"'}, sans-serif`; x.fillText(a, 512, 250); x.font = `500 46px ${ar ? 'Almarai' : '"Instrument Sans"'}, sans-serif`; x.fillText(b, 512, 350); labelTex.needsUpdate = true; };
    const glass = std('#8e2432', .12, { clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.5 }), gold = std('#f0c48c', .22, { metalness: 1, envMapIntensity: 1.7 }), cream = std('#fff4ee', .3, { clearcoat: .6 }), rubber = std('#fbe9e4', .55);
    const lab = std('#ffffff', .5, { map: labelTex });
    const b = new THREE.Group(); b.position.y = .3; b.rotation.y = -.18; g.add(b);
    add(b, lathe([[0, 0], [.5, 0], [.6, .03], [.64, .12], [.64, .4], [.64, .8], [.64, 1.2], [.63, 1.36], [.52, 1.52], [.3, 1.6], [.24, 1.66], [.24, 1.74]]), glass);
    add(b, new THREE.CylinderGeometry(.648, .648, .72, 80, 1, true, -1.25, 2.5), lab, 0, .74);
    add(b, sharpLathe([[0, 2.16], [.27, 2.16], [.3, 2.13], [.3, 1.72], [.0, 1.72]]), gold);
    add(b, lathe([[.2, 2.16], [.21, 2.3], [.2, 2.48], [.12, 2.66], [0, 2.7]]), rubber);
    const j = new THREE.Group(); j.position.set(1.5, .95, -.7); g.add(j);
    add(j, lathe([[0, 0], [.38, 0], [.46, .05], [.48, .16], [.48, .36], [.46, .42], [.4, .44]]), cream); add(j, sharpLathe([[0, .72], [.45, .72], [.49, .68], [.49, .44], [0, .44]]), gold);
    const k = add(g, softBox(.95, 1.75, .8, .05), cream, -1.8, .9, -1.05); k.rotation.y = .42;
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(.8, .4), lab); lp.position.set(-1.8 + Math.sin(.42) * .405, 1.05, -1.05 + Math.cos(.42) * .405); lp.rotation.y = .42; lp.receiveShadow = true; g.add(lp);
    const ring = add(g, new THREE.TorusGeometry(1.62, .1, 24, 90, Math.PI), plinthMat, .35, 0, -1.65);
    const pearl = std('#ffe3d8', .16, { clearcoat: 1, iridescence: .6 }); [[-1.65, .4, .75, .24], [-.98, .13, 1.45, .13], [1.15, .16, 1.15, .16], [1.55, .1, .85, .1]].forEach(([x, y, z, r]) => add(g, new THREE.SphereGeometry(r, 40, 28), pearl, x, y, z));
  }
  { // Showroom: armchair, side table, lamp
    const g = sets.room = new THREE.Group();
    const cloth = std('#bb1f27', .82, { sheen: .35, sheenRoughness: .4, sheenColor: new THREE.Color('#d8443f') }), wood = std('#6d3f20', .45), ink = std('#231f20', .4), chrome = std('#e8c48a', .2, { metalness: 1 });
    add(g, new THREE.CylinderGeometry(2.05, 2.05, .035, 96), std('#f6ead6', .95), .1, .03, .1);
    const c = new THREE.Group(); c.position.set(.05, 0, 0); c.rotation.y = -.42; g.add(c);
    add(c, softBox(1.5, .36, 1.45, .16), cloth, 0, .66, .06); add(c, softBox(1.36, .3, 1.24, .14), cloth, 0, .96, .14);
    const bk = add(c, softBox(1.62, 1.45, .4, .2), cloth, 0, 1.5, -.62); bk.rotation.x = -.16; const pl = add(c, softBox(.95, .58, .28, .13), std('#fbf1e2', .9), .12, 1.32, -.26); pl.rotation.x = -.3; pl.rotation.z = .08;
    for (const s of [-1, 1]) { add(c, softBox(.34, .86, 1.5, .16), cloth, s * .88, .92, .02); for (const z of [-.55, .6]) { const l = add(c, new THREE.CylinderGeometry(.05, .032, .52, 20), wood, s * .76, .26, z); l.rotation.z = s * .12; } }
    add(g, sharpLathe([[0, .84], [.5, .84], [.53, .815], [.5, .79], [.05, .79], [.05, .1], [.3, .05], [.32, .02], [0, .02]]), ink, 1.72, .03, .5);
    add(g, lathe([[0, 0], [.12, 0], [.15, .05], [.2, .28], [.18, .28], [.1, .05], [0, .04]], 48), std('#fbf6ee', .25, { clearcoat: 1, side: 2 }), 1.62, .87, .42);
    add(g, sharpLathe([[0, .1], [.42, .1], [.46, .06], [.46, 0]]), ink, -1.75, .02, -.75);
    add(g, taper([V(-1.75, .1, -.75), V(-1.78, 1.6, -.75), V(-1.62, 2.75, -.7), V(-1.02, 3.16, -.5), V(-.5, 2.86, -.3)], () => .034), chrome);
    const sh = add(g, lathe([[.03, .3], [.12, .28], [.34, .12], [.42, -.06]], 64), std('#231f20', .4, { side: 2 }), -.5, 2.6, -.3); const bulb = add(g, new THREE.SphereGeometry(.15, 24, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.5, 1.7) }), -.5, 2.6, -.3); bulb.castShadow = false;
    const pt = new THREE.PointLight('#ffd59a', 7, 6, 2); pt.position.set(-.5, 2.4, -.3); g.add(pt);
  }
  const colors = { coffee: '#c82128', care: '#e8a69d', room: '#e0a03c' };
  for (const k in sets) { sets[k].visible = k === 'coffee'; scene.add(sets[k]); }

  // ---- State ----
  const S = { set: 'coffee', lx: .45, ly: .55, tx: .45, ty: .55, pull: 0, tpull: 0, rtl: false, band: [.45, .82], w: 1, h: 1, dirty: true, swap: null };
  const from = new THREE.Color(), to = new THREE.Color(colors.coffee); paper.color.copy(to); plinthMat.color.copy(to);
  const main = new THREE.PerspectiveCamera(26, 1, .1, 90), shotCam = new THREE.PerspectiveCamera(26, 1, .1, 90);

  function light() {
    const p = V(S.lx * 5.4, 3.1 + S.ly * 3.6, 4.1 - Math.abs(S.lx) * 1.6);
    box.position.copy(p); box.lookAt(0, .9, 0);
    keys.forEach((s, i) => { const a = i / N * 6.283 + .78; s.position.copy(p).add(V(Math.cos(a) * .85, Math.sin(a) * .7, 0)).addScaledVector(V(0, .9, 0).sub(p).normalize(), .9); });
    pole.position.set(p.x * 1.0, p.y + 2.1, p.z); pole.scale.y = 4;
    scene.environmentRotation.y = -S.lx * 1.25 + .5;
  }
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  function frame() {
    const a = S.w / S.h, t = ease(S.pull), portrait = a < .95;
    const free = Math.max(.2, S.band[1] - S.band[0]), d0 = portrait ? Math.max(3.55 / (.4617 * free), 3.3 / (.4617 * a)) : 10.9 / Math.max(1, Math.min(a, 2.1) / 1.72), d1 = portrait ? 36 : 28.5;
    main.aspect = a; main.fov = 26;
    main.position.set(t * (portrait ? 3 : 7.5) * (S.rtl ? -1 : 1), 2.05 + t * 3.1, d0 + (d1 - d0) * t); main.lookAt(0, 1.42 + t * 2.1, 0);
    const ox = portrait ? 0 : -.205 * (1 - t) * (S.rtl ? -1 : 1), oy = portrait ? (.5 - (S.band[0] + S.band[1]) / 2 - .012) * (1 - t) : .018 * (1 - t) + .075 * t;
    main.setViewOffset(S.w, S.h, ox * S.w, oy * S.h, S.w, S.h); main.updateProjectionMatrix();
  }
  let mode = 'main';
  const home = () => { sets[S.set].rotation.y = 0; gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75)); gl.setSize(S.w, S.h, false); mode = 'main'; S.dirty = true; };
  function draw() { light(); frame(); if (S.w / S.h < .95) { const up = (1 - ease(S.pull)) * 5; box.position.y += up; pole.position.y += up; } const near = 1 - ease(S.pull); edge(7.4 + 7 * near, 8.2 + 7 * near, 1 + .6 * near); rig.position.x = S.w < S.h ? near * 5 * (S.rtl ? 1 : -1) : 0; rig.visible = true; rig.scale.x = S.rtl ? -1 : 1; gl.render(scene, main); }

  const api = {
    S, sets,
    size(w, h) { S.w = w; S.h = h; home(); },
    // The reel: the same set, turning, drawn live into another canvas
    reel(ctx, w, h, turn) {
      if (mode !== 'reel') { gl.setPixelRatio(1); gl.setSize(w, h, false); mode = 'reel'; }
      shotCam.aspect = w / h; shotCam.fov = 26; shotCam.position.set(0, 2.2, 11.6); shotCam.lookAt(0, 1.5, 0); shotCam.updateProjectionMatrix();
      sets[S.set].rotation.y = turn; light(); edge(12, 8.2); rig.visible = false; gl.render(scene, shotCam); ctx.drawImage(gl.domElement, 0, 0);
    },
    label(a, b, ar) { drawLabel(a, b, ar); S.dirty = true; },
    choose(k, instant) { if (k === S.set && !S.swap) return; if (instant) { for (const n in sets) { sets[n].visible = n === k; sets[n].position.y = 0; } S.set = k; paper.color.set(colors[k]); plinthMat.color.set(colors[k]); S.swap = null; S.dirty = true; return; }
      from.copy(paper.color); to.set(colors[k]); S.swap = { old: S.set, k, t: 0 }; S.set = k; },
    // One step of the clock. Returns true while something still moves
    step(dt) {
      if (mode !== 'main') home();
      const f = 1 - Math.exp(-dt * 7), g = 1 - Math.exp(-dt * 9), dx = S.tx - S.lx, dy = S.ty - S.ly, dp = S.tpull - S.pull;
      let live = S.dirty;
      if (Math.abs(dx) + Math.abs(dy) > .002) { S.lx += dx * f; S.ly += dy * f; live = true; }
      if (Math.abs(dp) > .0005) { S.pull += dp * g; live = true; }
      if (S.swap) { const s = S.swap; s.t += dt / 1.15; live = true; const t = Math.min(1, s.t), half = t < .42;
        const y = half ? -4.6 * (t / .42) ** 3 : -4.6 * (1 - (t - .42) / .58) ** 4;
        for (const n in sets) sets[n].visible = n === (half ? s.old : s.k);
        sets[half ? s.old : s.k].position.y = y; const c = from.clone().lerp(to, ease(Math.min(1, t * 1.15))); paper.color.copy(c); plinthMat.color.copy(c);
        if (t >= 1) { sets[s.k].position.y = 0; S.swap = null; } }
      if (live) { draw(); S.dirty = false; } return live;
    },
    // Photograph the set from a named angle into a 2D canvas
    shoot(kind, w, h, turn = 0) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const m = shotCam; m.aspect = w / h; m.fov = kind === 'wide' ? 31 : 26;
      const P = { main: [.5, 2.3, 9.6, 0, 1.45, 0], macro: S.set === 'room' ? [2.6, 2.3, 5.2, .1, 1.25, 0] : [1.7, 2.3, 4.9, .12, 1.5, 0], top: [0, 11.6, .9, 0, 0, .15], wide: [7.4, 4.6, 19, -1.9, 3.5, 0], story: [-2.6, 1.5, 12.6, .1, 2.75, 0], post: [0, 2.3, 11.6, .1, 2.15, 0], reel: [0, 2.2, 11.6, 0, 1.5, 0], banner: [0, 2.1, 8.6, 0, 1.4, 0] }[kind];
      m.position.set(P[0], P[1], P[2]); m.lookAt(P[3], P[4], P[5]); m.updateProjectionMatrix();
      const G = sets[S.set]; G.rotation.y = turn; light(); edge(kind === 'wide' ? 7.4 : 12, 8.2); rig.position.x = 0; rig.visible = kind === 'wide'; rig.scale.x = 1; 
      gl.setPixelRatio(1); gl.setSize(w, h, false); gl.render(scene, m); c.getContext('2d').drawImage(gl.domElement, 0, 0);
      home(); draw(); S.dirty = false; return c;
    }
  };
  return api;
}
