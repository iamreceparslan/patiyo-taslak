// Three.js: Patiyo sahneleri — fareyi izleyen 3D kedi (hero) ve dönen pati (haber bölümü).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 720px)').matches;
const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();

const ptr = { x: 0, y: 0 };
if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

const std = (c, r = 0.65) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const gloss = (c, r = 0.2) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, clearcoatRoughness: 0.15 });

function heartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.35); s.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 6, curveSegments: 24 });
  g.center(); return g;
}
const heartGeo = heartGeometry();

// Ortak sahne iskeleti: renderer, boyutlandırma, görünürken çalışan döngü
function mount(canvas, build, fit) {
  const wrap = canvas.parentElement;
  if (!webgl || !wrap.clientWidth) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xfff1e6, 2.2); key.position.set(3, 5, 6); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffe3ee, 0xffc9b5, 1.1));
  const api = build(scene, canvas);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = Math.max(fit.h / (2 * t), fit.w / (2 * t * camera.aspect));
    camera.position.set(0, fit.y, d); camera.lookAt(0, fit.y, 0); camera.updateProjectionMatrix();
    if (reduce) renderer.render(scene, camera);
  }
  new ResizeObserver(resize).observe(canvas); resize();
  api.update(0, 0); renderer.render(scene, camera); wrap.classList.add('is-ready');
  if (reduce) return;

  let vis = false, raf = 0, last = 0, time = 0;
  const loop = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; api.update(time, dt); renderer.render(scene, camera); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; vis ? start() : stop(); }).observe(wrap);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
}

/* ───────── Kedi ───────── */
function buildCat(scene, canvas) {
  const fur = std(0xffbf94, 0.7), furD = std(0xf08f5c, 0.7), white = std(0xfff7ef, 0.6), pink = std(0xff7fa8, 0.5), dark = std(0x2a1a24, 0.25);
  const S = (geo, mat, p, sc, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (sc) m.scale.set(...sc); (parent || scene).add(m); return m; };
  const sph = new THREE.SphereGeometry(1, 48, 32);

  const cat = new THREE.Group(); scene.add(cat);
  // gövde + ön patiler
  const body = S(sph, fur, [0, -2.0, -0.3], [1.5, 1.35, 1.1], cat);
  const belly = S(sph, white, [0, -2.0, 0.55], [0.85, 0.95, 0.5], cat);
  const pawL = S(sph, white, [-0.62, -2.75, 0.75], [0.34, 0.26, 0.36], cat);
  const pawR = S(sph, white, [0.62, -2.75, 0.75], [0.34, 0.26, 0.36], cat);
  // kuyruk
  const tail = new THREE.Group(); tail.position.set(1.25, -2.5, -0.5); cat.add(tail);
  S(new THREE.CapsuleGeometry(0.2, 1.4, 8, 16), fur, [0.35, 0.65, 0], null, tail).rotation.z = -0.55;
  S(sph, white, [0.74, 1.3, 0], [0.22, 0.22, 0.22], tail);

  // baş
  const head = new THREE.Group(); head.position.y = 0.1; cat.add(head);
  S(sph, fur, [0, 0, 0], [1.38, 1.1, 1.1], head);
  const earGeo = new THREE.ConeGeometry(0.52, 0.95, 32), earIn = new THREE.ConeGeometry(0.3, 0.6, 32);
  const ears = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.9, 0.82, -0.02); g.rotation.z = -s * 0.32; head.add(g);
    S(earGeo, fur, [0, 0.3, 0], [1, 1, 0.55], g);
    S(earIn, pink, [0, 0.2, 0.1], [1, 1, 0.4], g);
    return g;
  });
  for (const [x, h, r] of [[-0.3, 0.2, 0.18], [0, 0.26, 0], [0.3, 0.2, -0.18]]) { const m = S(sph, furD, [x, 1.0, 0.45], [0.08, h, 0.07], head); m.rotation.z = r; m.rotation.x = -0.4; }
  S(sph, white, [0, -0.35, 0.78], [0.62, 0.42, 0.4], head);                 // ağız çevresi
  S(sph, pink, [0, -0.07, 1.14], [0.14, 0.1, 0.08], head);                   // burun
  for (const s of [-1, 1]) {                                                 // ağız
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 24, Math.PI), dark);
    m.position.set(s * 0.1, -0.27, 1.13); m.rotation.z = Math.PI; head.add(m);
    S(sph, pink, [s * 0.82, -0.25, 0.72], [0.22, 0.13, 0.05], head).material = new THREE.MeshStandardMaterial({ color: 0xff7fa8, roughness: 1, transparent: true, opacity: 0.55 });
    for (let i = -1; i <= 1; i++) {                                          // bıyıklar
      const w = S(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 6), dark, [s * 0.88, -0.28 + i * 0.1, 0.95], null, head);
      w.rotation.z = Math.PI / 2 + s * i * 0.18; w.rotation.y = -s * 0.35;
    }
  }
  const eyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.5, 0.16, 0.98); head.add(g);
    S(sph, dark, [0, 0, 0], [0.15, 0.19, 0.1], g);
    S(sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), [0.04, 0.07, 0.07], [0.05, 0.06, 0.04], g);
    return g;
  });

  // uçuşan kalpler (tıklayınca çıkanlar) ve süs kalpleri
  const colors = [0xff7fa8, 0xffd36e, 0xfff4ee, 0x8de3b8, 0xc9b2f5];
  const deco = [];
  for (let i = 0; i < (small ? 5 : 8); i++) {
    const m = new THREE.Mesh(heartGeo, gloss(colors[i % colors.length], 0.25));
    const a = (i / 8) * Math.PI * 2;
    m.userData = { a, r: 2.9 + (i % 3) * 0.35, y: -0.6 + (i % 4) * 0.9, s: 0.22 + (i % 3) * 0.07, sp: 0.12 + (i % 3) * 0.04, ph: i * 1.7 };
    m.scale.setScalar(m.userData.s); scene.add(m); deco.push(m);
  }
  const pops = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(heartGeo, gloss(0xff4f8b, 0.2)); m.visible = false; m.userData = { life: 0 }; scene.add(m); return m; });
  let squish = 0, nextPop = 0;
  canvas.addEventListener('pointerdown', () => {
    squish = 1;
    for (let k = 0; k < 3; k++) {
      const m = pops[nextPop++ % pops.length];
      m.userData = { life: 1, vx: (Math.random() - 0.5) * 1.2, vy: 1.4 + Math.random() * 0.8, s: 0.28 + Math.random() * 0.18, rot: (Math.random() - 0.5) * 3 };
      m.position.set((Math.random() - 0.5) * 1.2, 1.2, 1.2); m.visible = true;
    }
  });

  let blink = 0, nextBlink = 2.2, twitch = 0, nextTwitch = 4;
  const look = { x: 0, y: 0 };
  return {
    update(t, dt) {
      // bakış
      const tx = reduce ? 0 : (ptr.x || Math.sin(t * 0.6) * 0.35), ty = reduce ? 0 : (ptr.y || Math.sin(t * 0.45) * 0.2);
      look.x += (tx - look.x) * Math.min(1, (dt || 1) * 4); look.y += (ty - look.y) * Math.min(1, (dt || 1) * 4);
      head.rotation.y = look.x * 0.55; head.rotation.x = look.y * 0.3; head.rotation.z = Math.sin(t * 0.8) * 0.03 - look.x * 0.05;
      eyes.forEach(g => { g.position.x = Math.sign(g.position.x) * 0.5 + look.x * 0.05; g.position.y = 0.16 - look.y * 0.04; });
      // nefes, sıkışma, scroll
      squish = Math.max(0, squish - (dt || 0) * 2.2);
      const sq = Math.sin(squish * Math.PI) * 0.1;
      cat.scale.set(1 + sq, 1 - sq, 1 + sq);
      cat.position.y = Math.sin(t * 1.4) * 0.04 - Math.min(1, scrollY / 700) * 0.4;
      body.scale.y = 1.35 + Math.sin(t * 1.4) * 0.025;
      cat.rotation.y = Math.min(1, scrollY / 900) * 0.4;
      // göz kırpma
      if (t > nextBlink) { blink = 0.16; nextBlink = t + 2.4 + Math.random() * 2.6; }
      blink = Math.max(0, blink - (dt || 0));
      const bs = blink > 0 ? 0.12 : 1; eyes.forEach(g => g.scale.y += (bs - g.scale.y) * 0.6);
      // kulak oynatma
      if (t > nextTwitch) { twitch = 0.35; nextTwitch = t + 3 + Math.random() * 4; }
      twitch = Math.max(0, twitch - (dt || 0));
      ears[1].rotation.z = -0.32 + Math.sin(twitch * 18) * (twitch > 0 ? 0.18 : 0);
      tail.rotation.z = Math.sin(t * 2) * 0.18;
      // süs kalpleri
      for (const h of deco) { const u = h.userData, a = u.a + t * u.sp; h.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * 0.8 + u.ph) * 0.25, Math.sin(a) * u.r * 0.4); h.rotation.set(Math.sin(t * 0.5 + u.ph) * 0.3, t * 0.6 + u.ph, Math.sin(t * 0.7 + u.ph) * 0.25); }
      // tıklama kalpleri
      for (const m of pops) { const u = m.userData; if (!u.life || !m.visible) continue; u.life -= (dt || 0) * 0.5; if (u.life <= 0) { m.visible = false; continue; } m.position.x += u.vx * (dt || 0); m.position.y += u.vy * (dt || 0); m.rotation.y += u.rot * (dt || 0); m.scale.setScalar(u.s * Math.sin(Math.min(1, (1 - u.life) * 6 + 0.1) * Math.PI / 2) * Math.min(1, u.life * 3)); }
    }
  };
}

/* ───────── Pati (haber bölümü) ───────── */
function buildPaw(scene) {
  const mat = gloss(0xffffff, 0.3); mat.emissive = new THREE.Color(0xfff1ea); mat.emissiveIntensity = 0.45;
  const paw = new THREE.Group(); scene.add(paw);
  const ell = (x, y, sx, sy, rz = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat); m.scale.set(sx, sy, sx * 0.72); m.position.set(x, y, 0); m.rotation.z = rz; paw.add(m); };
  ell(0, -0.55, 1.25, 1.0); ell(-1.25, 0.55, 0.42, 0.56, 0.45); ell(-0.45, 1.15, 0.42, 0.6, 0.12); ell(0.45, 1.15, 0.42, 0.6, -0.12); ell(1.25, 0.55, 0.42, 0.56, -0.45);
  const hs = [0xffd36e, 0xff9fc2, 0xffffff, 0xffd36e, 0xff9fc2].map((c, i) => {
    const m = new THREE.Mesh(heartGeo, gloss(c, 0.2)); m.userData = { a: i * 1.26, r: 2.5 + (i % 2) * 0.4, y: (i - 2) * 0.55, s: 0.22 + (i % 3) * 0.05, ph: i }; m.scale.setScalar(m.userData.s); scene.add(m); return m;
  });
  return {
    update(t) {
      paw.rotation.y = Math.sin(t * 0.6) * 0.6 + ptr.x * 0.4; paw.rotation.x = -0.1 + ptr.y * 0.12; paw.position.y = Math.sin(t * 1.1) * 0.1;
      for (const h of hs) { const u = h.userData, a = u.a + t * 0.25; h.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + u.ph) * 0.2, Math.sin(a) * u.r * 0.5); h.rotation.set(0.2, t * 0.8 + u.ph, 0.15); }
    }
  };
}

const cat = document.querySelector('canvas[data-scene="cat"]');
if (cat) mount(cat, buildCat, { w: 5.4, h: 6.4, y: -0.6 });
const paw = document.querySelector('canvas[data-scene="paw"]');
if (paw) mount(paw, buildPaw, { w: 5.4, h: 5.6, y: 0 });
