// Orkestra Ricuh — 3D orchestra cymbal game (4 acts)
// Characters: Quaternius Ultimate Modular Men/Women (CC0). Everything else is procedural / original.
import * as THREE from 'three';
import { GLTFLoader } from './addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from './addons/utils/SkeletonUtils.js';
import { mergeGeometries } from './addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from './addons/environments/RoomEnvironment.js';

/* ------------------------------------------------------------------ i18n */
const I18N = {
  en: { name: 'English', soundOn: 'Tap to turn on sound', tag: 'INDONESIAN SYMPHONY ORCHESTRA', title: 'Orkestra Ricuh', start: 'Start the concert',
    howto: 'You are the cymbal player. Crash whenever you like — just don’t make the conductor angry…',
    loading: 'Loading…', paused: 'Paused', resume: 'Resume', home: 'Main menu', again: 'Play again', restartAll: 'Restart from the beginning', retryPhase: 'Retry this phase',
    bCrash: 'CRASH', bCatch: 'CATCH', bHit: 'STRIKE', bDodge: 'Dodge', bThrow: 'Throw',
    hConcert: 'WASD: move · Shift: run · Drag: look · Space/Click: crash (hold to repeat)', hConcertT: 'Left stick: move · Drag: look · CRASH: play (hold to repeat)',
    hAngry: 'The conductor is staring at you…',
    hCond: 'When the baton flashes — crash to catch it between your cymbals!',
    condLeft: n => `Conductor · ${n} left`, gotIt: 'Caught!', ouch: 'Ouch!',
    hChase: 'W: chase the marked musician · Shift: run · Drag: look · Space/Click: catch · Hold & release: power strike',
    hChaseT: 'Push the stick up to chase · STRIKE: catch · Hold & release: power strike',
    musicians: (a, b) => `Musicians ${a}/${b}`, audience: (a, b) => `Ground floor: ${a}/${b}`,
    multi: n => `${n} caught at once!`, unlock: 'THROW unlocked! (press E)', unlockT: 'THROW unlocked!',
    allCaught: 'The whole orchestra is down!', finale: 'Final Movement', charging: 'Charging… release!',
    boss: 'The Giant Angklung King', phaseN: n => `Phase ${['I', 'II', 'III'][n - 1]}`, hp: 'Health',
    hBoss: 'WASD: move · Q: dodge · Space: strike · E: throw', hBossT: 'Stick: move · Dodge · Strike · Throw',
    tDodge: 'Dodge the sound wave!', tGold: 'Gold wave — strike to reflect it!', tRed: 'Stay out of the red!', tExposed: 'Its hand is exposed — strike it!',
    tPounce: 'Throw to break a wing — or dodge at the last second!', tStagger: 'It’s stunned — attack!', tPerfect: 'Perfect dodge!', tReflect: 'Reflected!', tWing: 'Bamboo wing broken!',
    defeat: 'You fell…', victory: 'Victory!', time: t => `Clear time ${t}`, sum: (m, a) => `Musicians ${m} · Audience ${a}` },
  id: { name: 'Indonesia', soundOn: 'Ketuk untuk menyalakan suara', tag: 'ORKESTRA SIMFONI INDONESIA', title: 'Orkestra Ricuh', start: 'Mulai konser',
    howto: 'Kamu pemain simbal. Pukul kapan saja — asal dirigen tidak marah…',
    loading: 'Memuat…', paused: 'Jeda', resume: 'Lanjut', home: 'Menu utama', again: 'Main lagi', restartAll: 'Ulang dari awal', retryPhase: 'Ulangi fase ini',
    bCrash: 'CRENG', bCatch: 'JEPIT', bHit: 'PUKUL', bDodge: 'Hindar', bThrow: 'Lempar',
    hConcert: 'WASD: jalan · Shift: lari · Geser mouse: lihat · Spasi/Klik: pukul simbal (tahan untuk terus)', hConcertT: 'Stik kiri: jalan · Geser layar: lihat · CRENG: pukul (tahan untuk terus)',
    hAngry: 'Dirigen menatapmu…',
    hCond: 'Saat tongkat dirigen bersinar — pukul untuk menjepitnya!',
    condLeft: n => `Dirigen · sisa ${n}`, gotIt: 'Kena!', ouch: 'Aduh!',
    hChase: 'W: kejar pemain bertanda · Shift: lari · Geser mouse: lihat · Spasi/Klik: jepit · Tahan & lepas: pukulan kuat',
    hChaseT: 'Dorong stik ke atas untuk mengejar · PUKUL: jepit · Tahan & lepas: pukulan kuat',
    musicians: (a, b) => `Pemain ${a}/${b}`, audience: (a, b) => `Penonton lt.1: ${a}/${b}`,
    multi: n => `${n} kena sekaligus!`, unlock: 'LEMPAR terbuka! (tekan E)', unlockT: 'LEMPAR terbuka!',
    allCaught: 'Seluruh orkestra tumbang!', finale: 'Babak Terakhir', charging: 'Mengisi… lepaskan!',
    boss: 'Raja Angklung Raksasa', phaseN: n => `Fase ${['I', 'II', 'III'][n - 1]}`, hp: 'Nyawa',
    hBoss: 'WASD: gerak · Q: hindar · Spasi: pukul · E: lempar', hBossT: 'Stik: gerak · Hindar · Pukul · Lempar',
    tDodge: 'Hindari gelombang suara!', tGold: 'Gelombang emas — pukul untuk memantulkan!', tRed: 'Jauhi area merah!', tExposed: 'Tangannya terbuka — pukul!',
    tPounce: 'Lempar untuk mematahkan sayap — atau hindar di detik terakhir!', tStagger: 'Ia pusing — serang!', tPerfect: 'Hindaran sempurna!', tReflect: 'Dipantulkan!', tWing: 'Sayap bambu patah!',
    defeat: 'Kamu tumbang…', victory: 'Menang!', time: t => `Waktu ${t}`, sum: (m, a) => `Pemain ${m} · Penonton ${a}` },
  ja: { name: '日本語', soundOn: 'タップして音を出す', tag: 'インドネシア交響楽団で', title: 'Orkestra Ricuh', start: '演奏をはじめる',
    howto: 'あなたはシンバル奏者。好きなときに鳴らしていい——指揮者を怒らせない程度に…',
    loading: '読み込み中…', paused: '一時停止', resume: '再開', home: 'タイトルへ', again: 'もう一度', restartAll: '最初から', retryPhase: 'この段階から再挑戦',
    bCrash: 'ジャーン', bCatch: '挟む', bHit: '叩く', bDodge: '回避', bThrow: '投げる',
    hConcert: 'WASD：移動・Shift：走る・ドラッグ：見回す・スペース/クリック：鳴らす（長押しで連打）', hConcertT: '左スティック：移動・ドラッグ：見回す・ジャーン：鳴らす（長押しで連打）',
    hAngry: '指揮者がこちらを見ている…',
    hCond: '指揮棒が光ったらシンバルで挟め！',
    condLeft: n => `指揮者 あと${n}回`, gotIt: '挟んだ！', ouch: 'いてっ！',
    hChase: 'W：印の団員を追う・Shift：走る・ドラッグ：見回す・スペース/クリック：挟む・長押しして離す：ため打ち',
    hChaseT: 'スティックを上で追跡・叩く：挟む・長押しして離す：ため打ち',
    musicians: (a, b) => `団員 ${a}/${b}`, audience: (a, b) => `1階の観客 ${a}/${b}`,
    multi: n => `${n}人まとめて！`, unlock: '「投げる」解放！（Eキー）', unlockT: '「投げる」解放！',
    allCaught: '楽団は全滅した！', finale: '終楽章', charging: 'ため中…離せ！',
    boss: '巨大アンクルン王', phaseN: n => `第${['一', '二', '三'][n - 1]}段階`, hp: '体力',
    hBoss: 'WASD：移動・Q：回避・スペース：叩く・E：投げる', hBossT: 'スティック：移動・回避・叩く・投げる',
    tDodge: '音波を避けろ！', tGold: '金色の音波——叩いて跳ね返せ！', tRed: '赤い範囲から離れろ！', tExposed: '手が無防備——叩け！',
    tPounce: '投げて羽根を折れ——または直前で回避！', tStagger: 'ひるんでいる——攻撃だ！', tPerfect: 'ジャスト回避！', tReflect: '跳ね返した！', tWing: '竹の羽根が折れた！',
    defeat: '力尽きた…', victory: '大勝利！', time: t => `クリアタイム ${t}`, sum: (m, a) => `団員 ${m}・観客 ${a}` },
};
let LANG = (() => {
  try { const s = localStorage.getItem('xoang_lang'); if (s && I18N[s]) return s; } catch (e) {}
  const n = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return I18N[n] ? n : (n === 'ms' ? 'id' : 'en');
})();
const T = k => I18N[LANG][k];
const TOUCH = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T(el.dataset.t); });
  document.title = T('title');
  const box = document.getElementById('langs'); box.innerHTML = '';
  for (const k of Object.keys(I18N)) {
    const b = document.createElement('button'); b.textContent = I18N[k].name; if (k === LANG) b.className = 'on';
    b.onclick = () => { LANG = k; try { localStorage.setItem('xoang_lang', k); } catch (e) {} applyLang(); };
    box.appendChild(b);
  }
  if (typeof refreshHud === 'function') refreshHud();
}

/* ------------------------------------------------------------------ renderer */
const canvas = document.getElementById('c');
const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobileUA, powerPreference: 'high-performance' });
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
// adaptive quality: start conservative on phones/tablets, adjust from measured frame time
const Q = { maxPr: Math.min(window.devicePixelRatio || 1, isMobileUA ? 1.5 : 2), pr: Math.min(window.devicePixelRatio || 1, isMobileUA ? 1.15 : 1.6), shadowEvery: isMobileUA ? 2 : 1, shadows: true, acc: 0, n: 0, lastAdj: 0 };
renderer.setPixelRatio(Q.pr);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = isMobileUA ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x120404);
scene.fog = new THREE.Fog(0x1a0707, 26, 48);
const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 120);
scene.add(camera);

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.35;

/* ------------------------------------------------------------------ helpers */
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const R = rng(20261217);
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
const glowTex = canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.2, 'rgba(255,200,120,.55)'); gr.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
// ---- draw-call reduction: merge meshes that share a material
function normGeo(geo, mat4) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(mat4);
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  g.morphAttributes = {}; return g;
}
function mergeMeshes(meshes, rootInv, addTo) {
  const groups = new Map();
  for (const m of meshes) { const k = m.material.uuid; if (!groups.has(k)) groups.set(k, { mat: m.material, geos: [], cast: false, recv: false, order: m.renderOrder }); const gr = groups.get(k); m.updateWorldMatrix(true, false); gr.geos.push(normGeo(m.geometry, new THREE.Matrix4().multiplyMatrices(rootInv, m.matrixWorld))); gr.cast ||= m.castShadow; gr.recv ||= m.receiveShadow; }
  for (const m of meshes) m.parent && m.parent.remove(m);
  for (const gr of groups.values()) { const geo = gr.geos.length === 1 ? gr.geos[0] : mergeGeometries(gr.geos, false); if (!geo) continue; const mm = new THREE.Mesh(geo, gr.mat); mm.castShadow = gr.cast; mm.receiveShadow = gr.recv; mm.renderOrder = gr.order; addTo.add(mm); }
}
function mergeGroup(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(); const meshes = [];
  g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.userData.keep) meshes.push(o); });
  if (meshes.length > 1) mergeMeshes(meshes, inv, g); return g;
}
function mergeStatic(fromIndex) {
  const meshes = []; for (const c of scene.children.slice(fromIndex)) c.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.keep) meshes.push(o); });
  mergeMeshes(meshes, new THREE.Matrix4(), scene);
  for (const c of scene.children.slice(fromIndex)) if (c.isGroup && c.children.length === 0) scene.remove(c);
}
// ---- static glows: one Points draw call instead of ~150 sprites
const staticGlows = []; let buildingStatic = false; let glowPoints = null;
function finalizeGlows() {
  const n = staticGlows.length; const pos = new Float32Array(n * 3), size = new Float32Array(n), alpha = new Float32Array(n);
  staticGlows.forEach((g, i) => { pos.set([g.p.x, g.p.y, g.p.z], i * 3); size[i] = g.s; alpha[i] = g.a; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('size', new THREE.BufferAttribute(size, 1)); geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: glowTex }, uScale: { value: 500 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float size; attribute float alpha; uniform float uScale; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * uScale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; vA = alpha; }',
    fragmentShader: 'uniform sampler2D map; varying float vA; void main(){ vec4 c = texture2D(map, gl_PointCoord); gl_FragColor = vec4(c.rgb * c.a * vA, c.a * vA); }' });
  mat.blending = THREE.CustomBlending; mat.blendSrc = THREE.OneFactor; mat.blendDst = THREE.OneFactor;
  glowPoints = new THREE.Points(geo, mat); glowPoints.frustumCulled = false; scene.add(glowPoints);
}
function glow(pos, size, op = 0.8, parent = scene) {
  if (buildingStatic && parent === scene) { staticGlows.push({ p: pos.clone(), s: size, a: op }); return null; }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op, fog: false }));
  s.position.copy(pos); s.scale.set(size, size, 1); parent.add(s); return s;
}
const woodTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#7a4a26'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) {
    const y = i * 32; g.fillStyle = `hsl(${24 + R() * 8},${45 + R() * 15}%,${26 + R() * 10}%)`; g.fillRect(0, y, w, 31);
    for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(40,20,5,${0.05 + R() * 0.1})`; g.beginPath(); const yy = y + R() * 31; g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + R() * 4 - 2, w * .6, yy + R() * 4 - 2, w, yy); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y + 31, w, 1);
    const x = R() * w; g.fillRect(x, y, 1, 31);
  }
}, [6, 18]);
const curtainTex = canvasTex(512, 256, (g, w, h) => {
  for (let x = 0; x < w; x++) { const v = 0.5 + 0.5 * Math.sin(x / w * Math.PI * 2 * 9) * Math.sin(x / w * Math.PI * 2 * 9 + .4); const l = 14 + v * 22; g.fillStyle = `hsl(355,78%,${l}%)`; g.fillRect(x, 0, 1, h); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(.25, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, [10, 1]);
// batik textures (procedural, original patterns in the kawung / parang style)
function kawungTex(base, ink, accent, rep) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const cell = 64;
    for (let y = 0; y <= h; y += cell) for (let x = 0; x <= w; x += cell) {
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        g.save(); g.translate(x + dx * cell * 0.25, y + dy * cell * 0.25); g.rotate(Math.atan2(dy, dx));
        g.beginPath(); g.ellipse(0, 0, cell * 0.24, cell * 0.14, 0, 0, 7); g.fillStyle = ink; g.fill(); g.lineWidth = 2; g.strokeStyle = accent; g.stroke();
        g.beginPath(); g.ellipse(cell * 0.05, 0, cell * 0.08, cell * 0.04, 0, 0, 7); g.fillStyle = accent; g.fill(); g.restore();
      }
      g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = accent; g.fill();
      g.beginPath(); g.arc(x + cell / 2, y + cell / 2, 3, 0, 7); g.fill();
    }
  }, rep);
}
function parangTex(base, band, edge, rep) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 4); g.translate(-w, -h);
    for (let y = 0; y < h * 2; y += 64) {
      g.fillStyle = band; g.fillRect(0, y + 8, w * 2, 22);
      for (let x = 0; x < w * 2; x += 32) {
        g.beginPath(); g.arc(x + 16, y + 19, 13, 0.2, Math.PI * 1.5); g.lineWidth = 5; g.strokeStyle = edge; g.stroke();
        g.beginPath(); g.arc(x + 16, y + 19, 4, 0, 7); g.fillStyle = edge; g.fill();
        g.beginPath(); g.moveTo(x, y + 44); g.lineTo(x + 16, y + 36); g.lineTo(x + 32, y + 44); g.lineTo(x + 16, y + 52); g.closePath(); g.fillStyle = band; g.fill();
      }
    }
    g.restore();
  }, rep);
}
const wallBatik = parangTex('#2e0b08', '#4e130e', '#8a5a24', [40, 6]);
const balconyBatik = kawungTex('#4a0f12', '#6e1a18', '#d8a84a', [60, 1.2]);
const backBatik = parangTex('#3b2412', '#6a4520', '#e6c88a', [6, 2]);
const sheetTex = canvasTex(256, 180, (g, w, h) => {
  g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = 'italic bold 13px serif'; g.fillText('Andante', 10, 16);
  g.strokeStyle = '#333'; g.lineWidth = 1;
  for (let s = 0; s < 6; s++) {
    const y0 = 28 + s * 25;
    for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(8, y0 + l * 3.4); g.lineTo(w - 8, y0 + l * 3.4); g.stroke(); }
    for (let x = 22; x < w - 12; x += 9 + R() * 6) { const y = y0 + Math.floor(R() * 9) * 1.7; g.beginPath(); g.ellipse(x, y, 2.6, 1.9, -.4, 0, 7); g.fill(); g.fillRect(x + 2, y - 10, 0.9, 10); }
    for (let b = 1; b < 4; b++) g.fillRect(8 + (w - 16) * b / 4, y0, 1, 13.6);
  }
});

/* ------------------------------------------------------------------ materials */
const M = {
  gold: new THREE.MeshStandardMaterial({ color: 0xd8a84a, metalness: 0.9, roughness: 0.35 }),
  wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55, metalness: 0.05 }),
  darkWood: new THREE.MeshStandardMaterial({ color: 0x3a1d0e, roughness: 0.6 }),
  curtain: new THREE.MeshStandardMaterial({ map: wallBatik, roughness: 0.85, side: THREE.BackSide }),
  curtainF: new THREE.MeshStandardMaterial({ map: backBatik, roughness: 0.85 }),
  red: new THREE.MeshStandardMaterial({ color: 0x7a1016, roughness: 0.8 }),
  black: new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.6, metalness: 0.2 }),
  ivory: new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.7 }),
  violin: new THREE.MeshStandardMaterial({ color: 0x8a3414, roughness: 0.32, metalness: 0.05 }),
  ebony: new THREE.MeshStandardMaterial({ color: 0x15100c, roughness: 0.4 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xe0b450, metalness: 1, roughness: 0.25 }),
  copper: new THREE.MeshStandardMaterial({ color: 0xc0703a, metalness: 1, roughness: 0.3 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xf0c4a0, roughness: 0.65 }),
  sleeve: new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.7 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.6 }),
  sheet: new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.9 }),
  bulb: new THREE.MeshBasicMaterial({ color: 0xfff0c8 }),
  hair: new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.8 }),
};

/* ------------------------------------------------------------------ concert hall */
const HALL_C = V(0, 0, -6);
const CONDUCTOR_Z = -0.85;
function buildHall() {
  // stage
  const stage = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 14), M.wood);
  stage.position.set(0, -0.6, 4.6); stage.receiveShadow = true; scene.add(stage);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(24, 0.08, 0.12), M.gold); lip.position.set(0, -0.02, -2.4); scene.add(lip);
  const front = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 0.05), M.darkWood); front.position.set(0, -0.6, -2.38); scene.add(front);
  // risers
  for (const [r0, r1, h] of [[5.3, 9.5, 0.28], [6.5, 9.5, 0.56]]) {
    const shape = new THREE.Shape(); const a0 = -1.15, a1 = 1.15;
    for (let i = 0; i <= 40; i++) { const a = lerp(a0, a1, i / 40); const p = [Math.sin(a) * r1, Math.cos(a) * r1]; i ? shape.lineTo(...p) : shape.moveTo(...p); }
    for (let i = 40; i >= 0; i--) { const a = lerp(a0, a1, i / 40); shape.lineTo(Math.sin(a) * r0, Math.cos(a) * r0); }
    const eg = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 1 });
    eg.rotateX(Math.PI / 2); eg.translate(0, h, 0);
    const rm = new THREE.Mesh(eg, M.wood); rm.position.set(0, 0, CONDUCTOR_Z); rm.receiveShadow = true; scene.add(rm);
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(r0 + 0.01, r0 + 0.01, 0.03, 64, 1, true, a0, a1 - a0), M.gold); edge.position.set(0, h - 0.015, CONDUCTOR_Z); scene.add(edge);
  }
  // back wall + curtain behind orchestra
  const hallWall = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 17.5, 16, 72, 1, true), M.curtain);
  hallWall.position.set(HALL_C.x, 6, HALL_C.z); scene.add(hallWall);
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(17.5, 64), new THREE.MeshStandardMaterial({ color: 0x2a0c08, roughness: 0.9, side: THREE.DoubleSide }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(HALL_C.x, 13.5, HALL_C.z); scene.add(ceil);
  // ceiling ornament rings
  for (const rr of [5, 9, 13]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.12, 6, 96), M.gold); ring.rotation.x = Math.PI / 2; ring.position.set(HALL_C.x, 13.3, HALL_C.z); scene.add(ring);
  }
  // chandelier
  const ch = new THREE.Group(); ch.position.set(0, 11.2, -9); scene.add(ch);
  for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.9 - k * 0.25, 0.05, 6, 32), M.gold); t.rotation.x = Math.PI / 2; t.position.y = k * 0.45; ch.add(t);
    for (let i = 0; i < 10 - k * 3; i++) { const a = i / (10 - k * 3) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M.bulb); b.position.set(Math.cos(a) * (0.9 - k * 0.25), k * 0.45 + 0.08, Math.sin(a) * (0.9 - k * 0.25)); ch.add(b); } }
  glow(V(0, 11.6, -9), 5.5, 0.55);
  // stage side walls (wood panels) + floor floor-curtain behind orchestra
  const backC = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), M.curtainF); backC.position.set(0, 4.5, 11.4); backC.rotation.y = Math.PI; scene.add(backC);
  buildIndoDecor();
  // proscenium columns
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 9, 16), M.gold); col.position.set(sx * 10.6, 4.5, 1 + i * 3.2); scene.add(col);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), M.bulb); lamp.position.set(sx * 10.25, 3.1, 1 + i * 3.2); scene.add(lamp); glow(lamp.position, 1.6, 0.7);
    }
  }
  // audience floor (raked rows)
  const rows = 15;
  for (let r = 0; r < rows; r++) {
    const z = -3.6 - r * 0.95, y = -1.15 + r * 0.16;
    const step = new THREE.Mesh(new THREE.BoxGeometry(26, 0.4, 0.95), new THREE.MeshStandardMaterial({ color: 0x3a0d0d, roughness: 0.9 }));
    step.position.set(0, y - 0.2, z); scene.add(step);
  }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x2a0808, roughness: 1 }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, -1.4, -10); scene.add(fl);
  // aisle lights
  const ab = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 6, 4), M.bulb, rows * 2);
  for (let r = 0; r < rows; r++) for (const sx of [-1, 1]) { const m4 = new THREE.Matrix4().makeTranslation(sx * 0.55, -1.12 + r * 0.16, -3.2 - r * 0.95); ab.setMatrixAt(r * 2 + (sx > 0), m4); }
  scene.add(ab);
  // balconies (horseshoe)
  const tiers = [{ y: 3.5, r: 15.2 }, { y: 7.0, r: 15.6 }, { y: 10.2, r: 16.0 }];
  const t0 = Math.PI - 1.95, tl = 3.9;
  for (const tr of tiers) {
    const frontG = new THREE.CylinderGeometry(tr.r, tr.r, 1.0, 96, 1, true, t0, tl);
    const fm = new THREE.Mesh(frontG, new THREE.MeshStandardMaterial({ map: balconyBatik, roughness: 0.7, side: THREE.DoubleSide }));
    fm.position.set(HALL_C.x, tr.y + 0.5, HALL_C.z); scene.add(fm);
    for (const dy of [0.02, 0.98]) { const trim = new THREE.Mesh(new THREE.CylinderGeometry(tr.r - 0.02, tr.r - 0.02, 0.08, 96, 1, true, t0, tl), M.gold); trim.position.set(HALL_C.x, tr.y + dy, HALL_C.z); scene.add(trim); }
    const floorG = new THREE.RingGeometry(tr.r, 17.5, 64, 1, 0, Math.PI * 2);
    const flm = new THREE.Mesh(floorG, new THREE.MeshStandardMaterial({ color: 0x2c0909, side: THREE.DoubleSide })); flm.rotation.x = -Math.PI / 2; flm.position.set(HALL_C.x, tr.y, HALL_C.z); scene.add(flm);
    // bulbs on the trim
    const nB = 120; const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), M.bulb, nB);
    for (let i = 0; i < nB; i++) { const a = t0 + tl * (i + 0.5) / nB; bulbs.setMatrixAt(i, new THREE.Matrix4().makeTranslation(HALL_C.x + Math.sin(a) * (tr.r - 0.08), tr.y + 1.05, HALL_C.z + Math.cos(a) * (tr.r - 0.08))); }
    scene.add(bulbs);
    // columns with lamps
    for (let i = 0; i <= 10; i++) {
      const a = t0 + tl * i / 10; const p = V(HALL_C.x + Math.sin(a) * (tr.r + 0.3), tr.y + 1.0, HALL_C.z + Math.cos(a) * (tr.r + 0.3));
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.5, 10), M.gold); col.position.copy(p).add(V(0, 1.25, 0)); scene.add(col);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), M.bulb); lamp.position.copy(p).add(V(0, 0.55, 0)).addScaledVector(V(-Math.sin(a), 0, -Math.cos(a)), 0.3); scene.add(lamp);
      glow(lamp.position, 1.3, 0.65);
    }
  }
  buildAudience(tiers, t0, tl, rows);
}

/* ------------------------------------------------------------------ instruments (procedural) */
function stringShape(scale) {
  // violin-family outline (upper bout, waist, lower bout), length ~ 0.36*scale along +y
  const s = new THREE.Shape(); const pts = [];
  const prof = y => { // half width at normalized y (0 bottom .. 1 top)
    const lower = 0.105 * Math.sqrt(Math.max(0, 1 - ((y - 0.25) / 0.27) ** 2));
    const upper = 0.085 * Math.sqrt(Math.max(0, 1 - ((y - 0.75) / 0.25) ** 2));
    const waist = 0.058; return Math.max(lower, upper, (y > 0.08 && y < 0.95) ? waist : 0);
  };
  for (let i = 0; i <= 40; i++) { const y = i / 40; pts.push([prof(y), y]); }
  s.moveTo(0, 0); for (const [x, y] of pts) s.lineTo(x * scale, y * 0.36 * scale); for (let i = pts.length - 1; i >= 0; i--) s.lineTo(-pts[i][0] * scale, pts[i][1] * 0.36 * scale);
  return s;
}
function makeStringInstrument(scale, depth) {
  // local frame: body along +Y (tail at y=0, scroll at top), top face toward +Z
  const g = new THREE.Group();
  const bodyG = new THREE.ExtrudeGeometry(stringShape(scale), { depth, bevelEnabled: true, bevelThickness: depth * 0.25, bevelSize: 0.008 * scale, bevelSegments: 2, curveSegments: 4 });
  bodyG.translate(0, 0, -depth / 2);
  const body = new THREE.Mesh(bodyG, M.violin); g.add(body);
  const L = 0.36 * scale;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.024 * scale, 0.2 * scale, 0.022 * scale), M.violin); neck.position.set(0, L + 0.09 * scale, depth * 0.35); g.add(neck);
  const fb = new THREE.Mesh(new THREE.BoxGeometry(0.03 * scale, 0.27 * scale, 0.006 * scale), M.ebony); fb.position.set(0, L * 0.82 + 0.06 * scale, depth * 0.75 + 0.008 * scale); g.add(fb);
  const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.016 * scale, 0.008 * scale, 6, 12), M.violin); scroll.rotation.y = Math.PI / 2; scroll.position.set(0, L + 0.21 * scale, depth * 0.35); g.add(scroll);
  const tp = new THREE.Mesh(new THREE.BoxGeometry(0.035 * scale, 0.1 * scale, 0.006 * scale), M.ebony); tp.position.set(0, 0.07 * scale, depth * 0.72); g.add(tp);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04 * scale, 0.004 * scale, 0.02 * scale), M.ivory); bridge.position.set(0, 0.15 * scale, depth * 0.78); g.add(bridge);
  for (const sx of [-0.008, -0.003, 0.003, 0.008]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0007 * scale, 0.0007 * scale, L * 0.95, 3), M.ivory); st.position.set(sx * scale, L * 0.55, depth * 0.8 + 0.01 * scale); g.add(st); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); mergeGroup(g);
  return g;
}
function makeBow(len) {
  const g = new THREE.Group(); // along +X from frog (x=0) to tip (x=len)
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, len, 5), M.ebony); stick.rotation.z = Math.PI / 2; stick.position.x = len / 2; g.add(stick);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(len * 0.95, 0.002, 0.008), M.ivory); hair.position.set(len / 2, -0.014, 0); g.add(hair);
  const frog = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.022, 0.012), M.ebony); frog.position.set(0.01, -0.01, 0); g.add(frog);
  mergeGroup(g);
  return g;
}
function makeTrumpet() {
  const g = new THREE.Group(); // points along +Z, mouthpiece at z=0
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), M.brass); tube.rotation.x = Math.PI / 2; tube.position.z = 0.18; g.add(tube);
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.009 + 0.055 * Math.pow(t, 3.2), t * 0.16)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), new THREE.MeshStandardMaterial({ color: 0xe0b450, metalness: 1, roughness: 0.25, side: THREE.DoubleSide })); bell.rotation.x = Math.PI / 2; bell.position.z = 0.33; g.add(bell);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 6, 16, Math.PI), M.brass); loop.rotation.y = Math.PI / 2; loop.position.set(0, -0.035, 0.26); g.add(loop);
  const low = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.2, 8), M.brass); low.rotation.x = Math.PI / 2; low.position.set(0, -0.07, 0.16); g.add(low);
  for (let i = 0; i < 3; i++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.09, 8), M.brass); v.position.set(0, -0.03, 0.12 + i * 0.024); g.add(v);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.01, 8), M.ivory); cap.position.set(0, 0.02, 0.12 + i * 0.024); g.add(cap); }
  const mp = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.012, 0.04, 8), M.brass); mp.rotation.x = Math.PI / 2; mp.position.z = -0.01; g.add(mp);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); mergeGroup(g);
  return g;
}
function makeTimpani(r) {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(a) * r, -Math.cos(a) * r * 0.85)); }
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), M.copper); bowl.position.y = 0.78; g.add(bowl);
  const head = new THREE.Mesh(new THREE.CircleGeometry(r * 1.02, 28), new THREE.MeshStandardMaterial({ color: 0xcfc2a2, roughness: 0.85 })); head.rotation.x = -Math.PI / 2; head.position.y = 0.785; g.add(head);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, 0.015, 6, 28), M.black); rim.rotation.x = Math.PI / 2; rim.position.y = 0.785; g.add(rim);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), M.black); leg.position.set(Math.cos(a) * r * 0.5, 0.22, Math.sin(a) * r * 0.5); g.add(leg); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); mergeGroup(g);
  return g;
}
function makeStand() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), M.black); pole.position.y = 0.5; g.add(pole);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 4), M.black); leg.position.set(Math.cos(a) * 0.12, 0.05, Math.sin(a) * 0.12); leg.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); g.add(leg); }
  const desk = new THREE.Group(); desk.position.y = 1.02; desk.rotation.x = -0.55; g.add(desk);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.36, 0.01), M.black); desk.add(plate);
  for (const sx of [-0.13, 0.13]) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.33), M.sheet); sh.position.set(sx, 0.02, -0.007); sh.rotation.y = Math.PI; sh.rotation.z = sx * 0.1; desk.add(sh); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); mergeGroup(g);
  return g;
}
function makeChair() {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.42), M.black); seat.position.y = 0.45; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.04), M.black); back.position.set(0, 0.72, -0.2); back.rotation.x = -0.08; g.add(back);
  for (const [x, z] of [[-.19, -.18], [.19, -.18], [-.19, .18], [.19, .18]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 5), M.black); l.position.set(x, 0.225, z); g.add(l); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); mergeGroup(g);
  return g;
}

/* ------------------------------------------------------------------ cymbals */
const cymbalTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#caa04a'; g.fillRect(0, 0, w, h);
  for (let r = 4; r < 256; r += 1.6) { g.strokeStyle = `rgba(${R() < .5 ? '255,235,170' : '110,70,20'},${0.08 + R() * 0.12})`; g.lineWidth = 1; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
  const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, 'rgba(255,240,190,.25)'); gr.addColorStop(.3, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,30,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
function makeCymbal() {
  // axis +Y = outside (bell/handle side). Inside faces -Y.
  const pts = [];
  const top = r => r < 0.07 ? 0.05 * Math.cos(r / 0.07 * Math.PI / 2) ** 0.7 + 0.012 : 0.012 * (1 - (r - 0.07) / 0.2) - 0.006 * ((r - 0.07) / 0.2) ** 2;
  const N = 40, RR = 0.27, th = 0.005;
  for (let i = 0; i <= N; i++) { const r = RR * i / N; pts.push(new THREE.Vector2(Math.max(r, 0.0001), top(Math.min(r, 0.27)))); }
  for (let i = N; i >= 0; i--) { const r = RR * i / N; pts.push(new THREE.Vector2(Math.max(r, 0.0001), top(Math.min(r, 0.27)) - th)); }
  const geo = new THREE.LatheGeometry(pts, 64);
  // planar UV from top
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + pos.getX(i) / (2 * RR), 0.5 + pos.getZ(i) / (2 * RR));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: cymbalTex, color: 0xffe0a0, metalness: 0.95, roughness: 0.28, envMap: envTex, envMapIntensity: 1.6, side: THREE.DoubleSide });
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); g.add(m);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.025, 16), new THREE.MeshStandardMaterial({ color: 0x5a2c12, roughness: 0.5 })); knob.position.y = 0.072; g.add(knob);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0x6b3a18, roughness: 0.6 })); strap.position.y = 0.085; g.add(strap);
  return g;
}
function makeFist(side) {
  // fist gripping the strap; knuckles point down (-Y), wrist toward +Z (camera)
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 14), M.skin); palm.scale.set(1.15, 0.95, 1.0); g.add(palm);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.03, 4, 8), M.skin); f.position.set(-0.042 + i * 0.028, -0.045, -0.02); f.rotation.x = 0.4; g.add(f); }
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.04, 4, 8), M.skin); th.position.set(-side * 0.055, 0.0, -0.035); th.rotation.set(1.2, 0, -side * 0.5); g.add(th);
  return g;
}
/* ------------------------------------------------------------------ rig helpers */
const _v1 = V(), _v2 = V(), _v3 = V(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
function worldRot(bone, q) { // rotate bone by world-space quaternion q
  bone.parent.getWorldQuaternion(_qa); _qb.copy(_qa).invert().multiply(q).multiply(_qa); bone.quaternion.premultiply(_qb);
}
function worldRotAxis(bone, axis, ang) { worldRot(bone, new THREE.Quaternion().setFromAxisAngle(axis, ang)); bone.updateMatrixWorld(true); }
function aim(bone, child, target) {
  bone.getWorldPosition(_v1); child.getWorldPosition(_v2); _v2.sub(_v1).normalize(); _v3.copy(target).sub(_v1).normalize();
  if (_v2.dot(_v3) > 0.99999) return; worldRot(bone, new THREE.Quaternion().setFromUnitVectors(_v2, _v3)); bone.updateMatrixWorld(true);
}
const _S = V(), _E = V(), _D = V(), _P = V();
function ik(arm, target, pole) {
  const { up, lo, hand, a, b } = arm;
  up.getWorldPosition(_S); _D.copy(target).sub(_S); let d = _D.length(); d = clamp(d, 0.05, (a + b) * 0.999); _D.normalize();
  const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  _P.copy(pole).sub(_S); _P.addScaledVector(_D, -_P.dot(_D)); if (_P.lengthSq() < 1e-6) _P.set(0, -1, 0); _P.normalize();
  _E.copy(_S).addScaledVector(_D, a * cosA).addScaledVector(_P, a * sinA);
  const tgt = V().copy(_S).addScaledVector(_D, d);
  aim(up, lo, _E); aim(lo, hand, tgt);
}


/* ------------------------------------------------------------------ audience (instanced) */
let audience = null;
function buildAudience(tiers, t0, tl, rows) {
  const spots = [];
  for (let r = 0; r < rows; r++) {
    const z = -3.95 - r * 0.95, y = -1.15 + r * 0.16;
    for (let x = -11.5; x <= 11.5; x += 0.62) { if (Math.abs(x) < 0.75) continue; spots.push({ p: V(x + (R() - .5) * .05, y, z), yaw: 0, floor: true }); }
  }
  const floorN = spots.length;
  for (const tr of tiers) for (const dr of [0.7, 1.45]) {
    const rr = tr.r + dr, n = Math.floor(tl * rr / 0.62);
    for (let i = 0; i < n; i++) { const a = t0 + tl * (i + 0.5) / n; if (R() < 0.12) continue;
      spots.push({ p: V(HALL_C.x + Math.sin(a) * rr, tr.y + (dr > 1 ? 0.35 : 0), HALL_C.z + Math.cos(a) * rr), yaw: a + Math.PI, floor: false }); }
  }
  const n = spots.length;
  const seatG = new THREE.BoxGeometry(0.52, 0.5, 0.08); seatG.translate(0, 0.65, -0.28);
  const bodyG = new THREE.CapsuleGeometry(0.19, 0.36, 2, 6); bodyG.scale(1, 1, 0.7); bodyG.translate(0, 0.82, -0.08);
  const headG = new THREE.SphereGeometry(0.115, 8, 6); headG.translate(0, 1.33, -0.06);
  const hairG = new THREE.SphereGeometry(0.122, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.55); hairG.translate(0, 1.345, -0.08);
  const seats = new THREE.InstancedMesh(seatG, M.red, n);
  const bodies = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ roughness: 0.8 }), n);
  const heads = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ roughness: 0.7 }), n);
  const hairs = new THREE.InstancedMesh(hairG, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n);
  const suitCols = [0x5a3818, 0x7a4a12, 0x6a1a1a, 0x1e2a4a, 0x2a3a2a, 0x8a5a20, 0x3a2a4a, 0xa0602a, 0x1b1b22, 0xc08a3a];
  const skinCols = [0xe0ac87, 0xc68e6a, 0xb07a55, 0x9b6a4a, 0xd9a47e];
  const hairCols = [0x0c0a08, 0x15100c, 0x1a120c, 0x0b0b0d, 0x0b0b0d, 0xd8c8e8, 0xf0d0d8, 0x9ad0c8, 0xe8e0c0, 0x2a1a10];
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    bodies.setColorAt(i, c.setHex(suitCols[Math.floor(R() * suitCols.length)]));
    heads.setColorAt(i, c.setHex(skinCols[Math.floor(R() * skinCols.length)]));
    hairs.setColorAt(i, c.setHex(hairCols[Math.floor(R() * hairCols.length)]));
  }
  audience = { spots, floorN, seats, bodies, heads, hairs, phase: spots.map(() => R() * 10), down: new Float32Array(n), downDir: new Float32Array(n), stand: 0, clap: 0, dirty: true };
  for (const m of [seats, bodies, heads, hairs]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
  updateAudience(0, true);
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(1, 1, 1), _p = V();
function resetAudience() { const A = audience; A.down.fill(0); A.look = 0; A.lookT = 0; A.lookDelay = 0; A.stand = 0; A.clap = 0; A.dirty = true; G.audHit = 0; updateAudience(0, true); }
function knockAudience(i) { const A = audience; if (A.down[i] > 0) return false; A.down[i] = 0.001; A.downDir[i] = R() < 0.5 ? -1 : 1; A.dirty = true; return true; }
function updateAudience(time, force) {
  const A = audience; if (!A) return;
  if (A.lookDelay > 0) A.lookDelay = Math.max(0, A.lookDelay - 0.016); else if (A.lookT > 0) { A.lookT -= 0.016; A.look = Math.min(1, (A.look || 0) + 0.12); } else A.look = Math.max(0, (A.look || 0) - 0.03);
  A.startle = Math.max(0, (A.startle || 0) - 0.035);
  let anim = A.stand > 0.001 || A.clap > 0.001 || A.look > 0 || A.wasLook || A.startle > 0; A.wasLook = A.look > 0;
  for (let i = 0; i < A.down.length; i++) if (A.down[i] > 0 && A.down[i] < 1) { A.down[i] = Math.min(1, A.down[i] + 0.06); anim = true; }
  if (!force && !anim && !A.dirty) return;
  A.dirty = anim;
  for (let i = 0; i < A.spots.length; i++) {
    const sp = A.spots[i]; const dn = smooth(A.down[i]);
    if (force) { _q.setFromEuler(_e.set(0, sp.yaw, 0)); _m4.compose(sp.p, _q, _s); A.seats.setMatrixAt(i, _m4); }
    const st = dn > 0 ? 0 : A.stand * clamp(1.3 - (A.phase[i] % 1) * 0.6, 0, 1);
    const bob = dn > 0 ? 0 : A.clap * Math.max(0, Math.sin(time * 9 + A.phase[i] * 6)) * 0.025;
    let ly = 0;
    if (A.look > 0 && dn === 0) { const c = camera.position; let a = Math.atan2(c.x - sp.p.x, c.z - sp.p.z) - sp.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); ly = clamp(a, -1.3, 1.3) * smooth(A.look); }
    _p.copy(sp.p); _p.y += st * 0.42 + bob - dn * 0.25 + (dn ? 0 : Math.max(0, Math.sin((1 - A.startle) * Math.PI * 2 - A.phase[i] % 1)) * 0.07 * A.startle);
    _q.setFromEuler(_e.set(-dn * 0.9, sp.yaw + ly * 0.45, dn * 0.5 * A.downDir[i], 'YXZ'));
    _m4.compose(_p, _q, _s); A.bodies.setMatrixAt(i, _m4);
    _q.setFromEuler(_e.set(-dn * 0.9, sp.yaw + ly, dn * 0.5 * A.downDir[i], 'YXZ'));
    _m4.compose(_p, _q, _s); A.heads.setMatrixAt(i, _m4); A.hairs.setMatrixAt(i, _m4);
  }
  A.bodies.instanceMatrix.needsUpdate = A.heads.instanceMatrix.needsUpdate = A.hairs.instanceMatrix.needsUpdate = true;
  if (force) A.seats.instanceMatrix.needsUpdate = true;
}

/* ------------------------------------------------------------------ walkable floor */
function floorY(x, z) {
  if (z < -2.4) return -1.15;
  const dz = z - CONDUCTOR_Z, r = Math.hypot(x, dz), a = Math.atan2(x, dz);
  if (Math.abs(a) <= 1.15) { if (r >= 6.5 && r <= 9.5) return 0.56; if (r >= 5.3 && r <= 9.5) return 0.28; }
  return 0;
}

/* ------------------------------------------------------------------ characters */
const loader = new GLTFLoader();
const MODELS = {};
function gltfJsonToGlb(j) {
  const uri = j.buffers[0].uri; const bin = Uint8Array.from(atob(uri.slice(uri.indexOf(',') + 1)), c => c.charCodeAt(0));
  delete j.buffers[0].uri; j.buffers[0].byteLength = bin.length;
  const js = new TextEncoder().encode(JSON.stringify(j)); const jp = (4 - js.length % 4) % 4; const bp = (4 - bin.length % 4) % 4;
  const total = 12 + 8 + js.length + jp + 8 + bin.length + bp; const buf = new ArrayBuffer(total); const dv = new DataView(buf); const u8 = new Uint8Array(buf);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, js.length + jp, true); dv.setUint32(16, 0x4E4F534A, true); u8.set(js, 20); u8.fill(0x20, 20 + js.length, 20 + js.length + jp);
  const o = 20 + js.length + jp; dv.setUint32(o, bin.length + bp, true); dv.setUint32(o + 4, 0x004E4942, true); u8.set(bin, o + 8);
  return buf;
}
async function loadModels(onProg) {
  const list = [['man', 'models/man.gltf.json'], ['woman', 'models/woman.gltf.json'], ['woman2', 'models/woman2.gltf.json']];
  let done = 0;
  await Promise.all(list.map(async ([k, url]) => {
    const r = await fetch(url); if (!r.ok) throw new Error(url); const j = await r.json();
    const g = await loader.parseAsync(gltfJsonToGlb(j), '');
    MODELS[k] = g.scene; done++; onProg(done / list.length);
  }));
}
const HAIR = [0x2a1a10, 0x4a2c16, 0x7a5030, 0xb7b0a6, 0x15100c, 0x9a6a3a, 0x3a2a20];
function makePerson(kind, seed, opts = {}) {
  const model = SkeletonUtils.clone(MODELS[kind]);
  const r = rng(seed);
  const hairCol = new THREE.Color(opts.hair ?? HAIR[Math.floor(r() * HAIR.length)]);
  const pal = BATIK_PAL[Math.floor(r() * BATIK_PAL.length)];
  model.traverse(o => {
    if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
    const legs = /Legs/i.test(o.name), body = /Body/i.test(o.name);
    const fix = m => {
      const n = m.name || ''; const c = m.clone();
      if (/Hair/i.test(n)) c.color.copy(hairCol);
      const cloth = n === 'Suit' || n === 'Black' || n === 'LimeGreen';
      if (cloth) { if (opts.plain) c.color.setHex(opts.suit ?? 0x111116); else if (legs && n !== 'LimeGreen') c.color.setHex(0x16161a); else if (body || n === 'LimeGreen') applyBatik(c, pal[0], pal[1]); else c.color.setHex(0x16161a); }
      if (n === 'Skin' && opts.skin) c.color.setHex(opts.skin);
      c.roughness = Math.max(c.roughness ?? 0.6, 0.5); c.metalness = 0; return c;
    };
    o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material);
  });
  const bones = {}; model.traverse(o => { if (o.isBone) bones[o.name] = o; });
  const root = new THREE.Group(); root.rotation.order = 'YXZ'; root.add(model);
  root.updateMatrixWorld(true);
  const P = { root, model, bones };
  if (kind === 'man' && (opts.peci ?? r() < 0.75)) addPeci(P);
  return P;
}
function curlFingers(P, side, amt) {
  const s = side === 'L' ? -1 : 1; const B = P.bones; const ax = V(0, 0, 1);
  for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (const k of [1, 2, 3, 4]) { const b = B[f + k + side]; if (b) worldRotAxis(b, ax, s * amt * (k === 1 ? 0.2 : 0.55)); }
  for (const k of [2, 3]) { const b = B['Thumb' + k + side]; if (b) worldRotAxis(b, V(0, 1, 0), -s * 0.2); }
}
const POSED = ['Hips', 'Abdomen', 'Torso', 'Chest', 'Neck', 'Head', 'ShoulderL', 'ShoulderR', 'UpperArmL', 'LowerArmL', 'HandL', 'UpperArmR', 'LowerArmR', 'HandR', 'UpperLegL', 'LowerLegL', 'FootL', 'UpperLegR', 'LowerLegR', 'FootR'];
function initRig(P, seated) {
  const B = P.bones; P.root.updateMatrixWorld(true);
  curlFingers(P, 'L', 1.0); curlFingers(P, 'R', 1.0);
  P.restStand = {}; for (const k in B) P.restStand[k] = B[k].quaternion.clone();
  P.posed = POSED.filter(k => B[k]);
  const len = (a, b) => B[a].getWorldPosition(V()).distanceTo(B[b].getWorldPosition(V()));
  P.armL = { up: B.UpperArmL, lo: B.LowerArmL, hand: B.HandL, a: len('UpperArmL', 'LowerArmL'), b: len('LowerArmL', 'HandL') };
  P.armR = { up: B.UpperArmR, lo: B.LowerArmR, hand: B.HandR, a: len('UpperArmR', 'LowerArmR'), b: len('LowerArmR', 'HandR') };
  // seated variant
  for (const s of ['L', 'R']) { worldRotAxis(B['UpperLeg' + s], V(1, 0, 0), -1.5); worldRotAxis(B['LowerLeg' + s], V(1, 0, 0), 1.55); }
  worldRotAxis(B.UpperLegL, V(0, 1, 0), 0.12); worldRotAxis(B.UpperLegR, V(0, 1, 0), -0.12);
  P.seatDy = 0.53 - B.Hips.getWorldPosition(V()).y;
  P.restSeat = {}; for (const k in B) P.restSeat[k] = B[k].quaternion.clone();
  P.seated = seated;
  resetPose(P);
  const L = n => P.root.worldToLocal(B[n].getWorldPosition(V()));
  P.anchor = { neck: L('Neck'), head: L('Head'), chest: L('Chest'), hips: L('Hips') };
}
function updateBaton() {
  const P = conductor; if (!P) return; P.baton.visible = P.root.visible;
  const h = P.bones.HandR.getWorldPosition(V()), e = P.bones.LowerArmR.getWorldPosition(V()); const d = h.clone().sub(e).normalize();
  d.y += 0.35; d.normalize(); P.baton.position.copy(h).addScaledVector(d, 0.05); P.baton.quaternion.setFromUnitVectors(V(0, 1, 0), d);
}
function resetPose(P) {
  const rest = P.seated ? P.restSeat : P.restStand;
  for (const k of P.posed) P.bones[k].quaternion.copy(rest[k]);
  P.model.position.y = P.seated ? P.seatDy : 0;
  P.root.updateMatrixWorld(true);
}
const loc = (P, x, y, z) => P.root.localToWorld(V(x, y, z));
const sideAxis = P => P.root.localToWorld(V(1, 0, 0)).sub(P.root.getWorldPosition(V())).normalize();
// running / walking legs + pumping arms (standing rig)
function poseRun(P, ph, amp, arms = 'pump') {
  P.seated = false; resetPose(P); const B = P.bones;
  const ax = sideAxis(P);
  P.model.position.y = Math.abs(Math.sin(ph)) * 0.05 * amp;
  worldRotAxis(B.Torso, ax, 0.25 * amp);
  for (const [s, o] of [['L', 0], ['R', Math.PI]]) {
    const sw = Math.sin(ph + o);
    worldRotAxis(B['UpperLeg' + s], ax, -sw * 0.75 * amp);
    worldRotAxis(B['LowerLeg' + s], ax, (0.35 + Math.max(0, -Math.cos(ph + o)) * 1.1) * amp);
  }
  if (arms === 'pump') {
    ik(P.armL, loc(P, 0.24, 1.05 + Math.max(0, -Math.sin(ph)) * 0.12 * amp, 0.12 - Math.sin(ph) * 0.28 * amp), loc(P, 0.5, 0.9, -0.4));
    ik(P.armR, loc(P, -0.24, 1.05 + Math.max(0, Math.sin(ph)) * 0.12 * amp, 0.12 + Math.sin(ph) * 0.28 * amp), loc(P, -0.5, 0.9, -0.4));
  } else if (arms === 'panic') {
    ik(P.armL, loc(P, 0.32, 1.85 + Math.sin(ph * 1.3) * 0.12, 0.15), loc(P, 0.8, 1.2, -0.2));
    ik(P.armR, loc(P, -0.32, 1.85 + Math.cos(ph * 1.3) * 0.12, 0.15), loc(P, -0.8, 1.2, -0.2));
  }
}
function poseDown(P) {
  P.seated = false; resetPose(P);
  ik(P.armL, loc(P, 0.75, 1.35, 0.1), loc(P, 0.6, 1.0, -0.5));
  ik(P.armR, loc(P, -0.75, 1.35, 0.1), loc(P, -0.6, 1.0, -0.5));
}

/* ------------------------------------------------------------------ orchestra */
const CONDUCTOR_POS = V(0, 0.3, -0.85);
const musicians = []; let conductor = null; let timpanist = null; const orchestraProps = [];
const PLAYER_SEAT = V(0, 0.56, 6.7);
function placeAt(P, x, z, y = 0) {
  P.root.position.set(x, y, z); P.root.rotation.set(0, Math.atan2(CONDUCTOR_POS.x - x, CONDUCTOR_POS.z - z), 0);
  scene.add(P.root); P.root.updateMatrixWorld(true);
  P.home = { pos: P.root.position.clone(), rotY: P.root.rotation.y };
}
function buildOrchestra() {
  let seed = 7;
  const kinds = ['man', 'woman', 'woman2'];
  const skinT = [0xe5b08c, 0xc99470, 0xb98260, 0xa8724e, 0xd8a07a];
  const rows = [
    { r: 2.3, angles: [-62, -44, -26, -9, 9, 26, 44, 62], y: 0 },
    { r: 3.55, angles: [-60, -47, -34, -21, 21, 34, 47, 60], y: 0 },
    { r: 4.75, angles: [-58, -46, -34, -22, -10, 10, 22, 34, 46, 58], y: 0 },
    { r: 5.95, angles: [-48, -36, -24, -12, 12, 24, 36], y: 0.28 },
  ];
  rows.forEach((row, ri) => row.angles.forEach(deg => {
    const a = deg * Math.PI / 180;
    let inst = 'violin';
    if (ri <= 2 && deg > 0) inst = ri === 0 ? 'violin' : 'cello';
    if (ri === 3) inst = 'trumpet';
    const P = makePerson(kinds[Math.floor(R() * 3)], seed++, { skin: skinT[Math.floor(R() * skinT.length)] });
    initRig(P, true);
    placeAt(P, Math.sin(a) * row.r + CONDUCTOR_POS.x, CONDUCTOR_POS.z + Math.cos(a) * row.r, row.y);
    setupInstrument(P, inst);
    P.inst = inst; P.phase = R() * 6; P.look = 0; P.lookT = 0; P.mode = 'sit';
    musicians.push(P);
  }));
  { // gong player (standing)
    const P = makePerson('man', 99, { hair: 0x15100c, skin: 0xc99470, peci: true }); initRig(P, false);
    const a = 30 * Math.PI / 180, r = 7.0; placeAt(P, Math.sin(a) * r, CONDUCTOR_POS.z + Math.cos(a) * r, 0.56);
    const gs = makeGongStand(); gs.position.set(0, 0, 0.75); P.root.add(gs);
    const m = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), M.darkWood); st.position.y = 0.21; m.add(st);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshStandardMaterial({ color: 0x8a1a12, roughness: 0.9 })); hd.position.y = 0.42; m.add(hd); scene.add(m);
    P.drums = [gs]; P.mallets = [m]; P.hit = [0, 0]; P.inst = 'timp'; P.phase = 1; P.look = 0; P.lookT = 0; P.mode = 'sit';
    P.props = [gs]; P.propLocal = P.props.map(o => ({ p: o.position.clone(), q: o.quaternion.clone() }));
    timpanist = P; musicians.push(P);
  }
  { // conductor
    const P = makePerson('man', 3, { hair: 0xc8c4c0, skin: 0xd9a47e, plain: true, peci: true }); initRig(P, false);
    P.root.position.copy(CONDUCTOR_POS); scene.add(P.root); P.root.updateMatrixWorld(true);
    P.home = { pos: CONDUCTOR_POS.clone(), rotY: 0 };
    const podium = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 1.0), M.darkWood); podium.position.set(CONDUCTOR_POS.x, 0.15, CONDUCTOR_POS.z); podium.receiveShadow = true; scene.add(podium);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 8, 24, Math.PI), M.gold); rail.rotation.x = Math.PI / 2; rail.rotation.z = Math.PI; rail.position.set(CONDUCTOR_POS.x, 1.25, CONDUCTOR_POS.z - 0.02); scene.add(rail);
    orchestraProps.push(podium, rail);
    for (const sx of [-0.55, 0, 0.55]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 6), M.gold); post.position.set(CONDUCTOR_POS.x + sx, 0.78, CONDUCTOR_POS.z - (sx === 0 ? 0.57 : 0)); scene.add(post); orchestraProps.push(post); }
    const stand = makeStand(); stand.position.set(0, 0.3, CONDUCTOR_POS.z + 0.62); stand.rotation.y = Math.PI; stand.scale.set(1.3, 1.0, 1.3); scene.add(stand); orchestraProps.push(stand);
    P.condStand = stand; P.condStandHome = { p: stand.position.clone(), r: stand.rotation.clone() };
    const baton = new THREE.Group(); scene.add(baton);
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.009, 0.5, 8), M.white); bm.position.y = 0.25; bm.castShadow = true; baton.add(bm);
    const bg = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, color: 0xffd060 }));
    bg.position.y = 0.35; bg.scale.set(0.6, 1.0, 1); baton.add(bg);
    const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.5, 6), new THREE.MeshBasicMaterial({ color: 0xffe080, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); bl.position.y = 0.25; baton.add(bl);
    P.baton = baton; P.batonGlow = [bg, bl]; P.cheer = 0;
    conductor = P;
  }
}
function setupInstrument(P, inst) {
  const A = P.anchor; const g = P.root;
  const chair = makeChair(); chair.position.set(0, 0, A.hips.z - 0.06); g.add(chair);
  const stand = makeStand(); stand.position.set(-0.12, 0, 0.9); stand.rotation.y = Math.PI; g.add(stand);
  P.props = [chair, stand]; P.propLocal = P.props.map(o => ({ p: o.position.clone(), q: o.quaternion.clone() }));
  if (inst === 'violin') {
    const v = makeStringInstrument(1, 0.04);
    const base = V(A.neck.x + 0.06, A.neck.y - 0.05, A.neck.z + 0.06);
    const dir = V(0.42, 0.08, 1).normalize();
    v.position.copy(base); v.quaternion.setFromUnitVectors(V(0, 1, 0), dir); v.rotateY(-0.5);
    g.add(v); P.instMesh = v; P.iBase = base; P.iDir = dir;
    P.bow = makeBow(0.68); g.add(P.bow);
  } else if (inst === 'cello') {
    const c = makeStringInstrument(2.15, 0.12);
    const base = V(-0.02, 0.07, A.hips.z + 0.44);
    const top = V(0.16, A.neck.y + 0.12, A.hips.z + 0.24); const dir = top.clone().sub(base).normalize();
    c.position.copy(base); c.quaternion.setFromUnitVectors(V(0, 1, 0), dir); c.rotateY(0.05);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 4), M.black); pin.position.y = -0.05; c.add(pin);
    g.add(c); P.instMesh = c; P.iBase = base; P.iDir = dir;
    P.bow = makeBow(0.72); g.add(P.bow);
  } else if (inst === 'trumpet') {
    const t = makeTrumpet(); g.add(t); P.instMesh = t; P.raise = 0;
  }
  if (isMobileUA) for (const o of [chair, stand, P.instMesh, P.bow]) if (o) o.traverse(m => { if (m.isMesh) m.castShadow = false; });
}
// reset everybody to concert positions
function resetOrchestra() {
  for (const P of musicians) {
    P.root.position.copy(P.home.pos); P.root.rotation.set(0, P.home.rotY, 0); P.root.visible = true; P.root.updateMatrixWorld(true);
    P.props.forEach((o, i) => { P.root.add(o); o.position.copy(P.propLocal[i].p); o.quaternion.copy(P.propLocal[i].q); o.visible = true; });
    if (P.instMesh) P.instMesh.visible = true; if (P.bow) P.bow.visible = true; if (P.mallets) P.mallets.forEach(m => m.visible = true);
    P.mode = 'sit'; P.seated = P.inst !== 'timp'; P.look = 0; P.lookT = 0; P.lookDelay = 0; P.vel = V(); P.fallT = 0; P.runPh = R() * 6;
  }
  const C = conductor; C.root.position.copy(C.home.pos); C.root.rotation.set(0, 0, 0); C.root.visible = true; C.cheer = 0; C.look = 0; C.lookT = 0;
  C.condStand.position.copy(C.condStandHome.p); C.condStand.rotation.copy(C.condStandHome.r);
  orchestraProps.forEach(o => o.visible = true);
}
function standUp(P) {
  P.props.forEach(o => { scene.attach(o); });
  if (P.instMesh) P.instMesh.visible = false; if (P.bow) P.bow.visible = false; if (P.mallets) P.mallets.forEach(m => m.visible = false);
  P.seated = false; P.mode = 'rise'; P.riseT = 0.2 + R() * 1.0; P.vel = V(); P.runPh = R() * 6; P.target = null;
  P.root.position.y = floorY(P.root.position.x, P.root.position.z);
}

/* ------------------------------------------------------------------ musician animation (concert) */
// turn chest / neck / head toward the camera (the player)
function turnToPlayer(P, amt, full = false) {
  const B = P.bones; const hp = B.Head.getWorldPosition(V()); const tgt = camera.getWorldPosition(V());
  const fw = P.root.localToWorld(V(0, 0, 1)).sub(P.root.getWorldPosition(V())); fw.y = 0; fw.normalize();
  const to = tgt.clone().sub(hp); const dist = Math.hypot(to.x, to.z); to.y = 0; to.normalize();
  let ang = Math.atan2(fw.x * to.z - fw.z * to.x, fw.dot(to)); ang = -clamp(ang, -2.4, 2.4);
  const w = full ? [0.25, 0.25, 0.3, 0.3] : [0, 0.3, 0.35, 0.35];
  if (w[0]) worldRotAxis(B.Abdomen || B.Torso, V(0, 1, 0), ang * w[0] * amt);
  worldRotAxis(B.Chest, V(0, 1, 0), ang * w[1] * amt); worldRotAxis(B.Neck, V(0, 1, 0), ang * w[2] * amt); worldRotAxis(B.Head, V(0, 1, 0), ang * w[3] * amt);
  // tilt head up/down toward the player's eyes
  const pitchA = Math.atan2(tgt.y - hp.y, Math.max(0.3, dist));
  const side = B.Head.getWorldQuaternion(new THREE.Quaternion()); const ax = V(1, 0, 0).applyQuaternion(side); ax.y = 0; if (ax.lengthSq() > 1e-4) worldRotAxis(B.Head, ax.normalize(), -pitchA * 0.6 * amt);
}
const tmpA = V(), tmpB = V();
function animateMusician(P, t, beat, playing, loud) {
  P.seated = P.inst !== 'timp'; resetPose(P);
  const B = P.bones, A = P.anchor;
  const sway = playing ? Math.sin(beat * Math.PI / 2 + P.phase) * 0.05 : Math.sin(t * 0.6 + P.phase) * 0.015;
  const fw = P.root.localToWorld(V(0, 0, 1)).sub(P.root.getWorldPosition(tmpA)).normalize();
  if (P.inst !== 'timp') { worldRotAxis(B.Torso, sideAxis(P), 0.1 + sway * 0.6); worldRotAxis(B.Chest, V(0, 1, 0), sway * 0.6); }
  if (P.inst === 'violin') worldRotAxis(B.Head, fw, 0.25);
  if (P.look > 0.001) turnToPlayer(P, P.look);
  if (P.inst === 'violin' || P.inst === 'cello') {
    const vi = P.inst === 'violin'; const W0 = P.root.getWorldPosition(V());
    const dirW = P.root.localToWorld(P.iDir.clone()).sub(W0).normalize();
    const baseW = P.root.localToWorld(P.iBase.clone());
    const lh = baseW.clone().addScaledVector(dirW, (vi ? 0.47 : 0.9) + (playing ? Math.sin(t * 7 + P.phase) * 0.008 : 0));
    lh.add(P.root.localToWorld(V(vi ? 0.0 : 0.04, vi ? -0.03 : 0, vi ? 0 : -0.06)).sub(W0));
    ik(P.armL, lh, loc(P, vi ? 0.25 : 0.45, vi ? 0.5 : 0.7, vi ? 0.1 : -0.1));
    const contact = baseW.clone().addScaledVector(dirW, vi ? 0.13 : 0.32).add(P.root.localToWorld(V(0, 0, vi ? 0 : 0.12)).sub(W0));
    const across = vi ? new THREE.Vector3().crossVectors(dirW, V(0, 1, 0)).normalize().multiplyScalar(-1) : P.root.localToWorld(V(-1, 0.05, 0)).sub(W0).normalize();
    if (vi) across.y -= 0.15; across.normalize();
    const stroke = playing ? 0.32 + 0.24 * Math.sin(beat * Math.PI * (loud ? 1 : 0.5) + P.phase) : 0.5;
    const hand = contact.clone().addScaledVector(across, stroke * (vi ? 0.85 : 1)); const bowPos = hand.clone();
    if (!playing) hand.copy(loc(P, -0.18, 0.62, 0.35));
    ik(P.armR, hand, loc(P, -0.6, 0.6, -0.1));
    if (playing) {
      const bl = P.root.worldToLocal(bowPos.clone()); P.bow.position.copy(bl);
      const dl = P.root.worldToLocal(bowPos.clone().addScaledVector(across, -1)).sub(bl).normalize();
      P.bow.quaternion.setFromUnitVectors(V(1, 0, 0), dl);
    } else { P.bow.position.set(-0.18, 0.6, 0.35); P.bow.quaternion.setFromEuler(_e.set(0, -0.3, 0.1)); }
  } else if (P.inst === 'trumpet') {
    P.raise = lerp(P.raise, playing && loud ? 1 : 0, 0.06);
    const k = smooth(P.raise);
    const mouth = V(A.head.x, A.head.y + 0.02, A.head.z + 0.1), lap = V(0.0, 0.66, 0.32);
    const p = lap.clone().lerp(mouth, k); const dir = V(0, -0.15 * k - 0.9 * (1 - k), 1).normalize();
    const tr = P.instMesh; tr.position.copy(p); tr.quaternion.setFromUnitVectors(V(0, 0, 1), dir);
    const tw = P.root.localToWorld(p.clone()); const dW = P.root.localToWorld(p.clone().add(dir)).sub(tw); const W0 = P.root.getWorldPosition(V());
    ik(P.armL, tw.clone().addScaledVector(dW, 0.2).add(loc(P, 0.04, -0.04, 0).sub(W0)), loc(P, 0.5, 0.4, 0));
    ik(P.armR, tw.clone().addScaledVector(dW, 0.13).add(loc(P, -0.03, 0.0, 0).sub(W0)), loc(P, -0.5, 0.4, 0));
  } else if (P.inst === 'timp') {
    const hit = P.hit[0]; const k = hit > 0 ? Math.min(1, hit * 6) : 1; // 0 = contact, 1 = rest
    const hp = loc(P, -0.12 + 0.25 * k, 1.05 + 0.1 * k, lerp(0.55, 0.3, k));
    ik(P.armR, hp, loc(P, -0.6, 0.6, -0.3)); ik(P.armL, loc(P, 0.25, 0.95, 0.15), loc(P, 0.6, 0.6, -0.3));
    const hw = B.HandR.getWorldPosition(V()); const m = P.mallets[0]; m.position.copy(hw);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), loc(P, 0.0, 1.15, 0.7).sub(hw).normalize());
  }
}
// conductor beat pattern (4/4), conductor local frame (faces +Z, his right = -X)
const BEAT_PTS = [V(-0.18, 1.12, 0.42), V(0.08, 1.22, 0.42), V(-0.48, 1.22, 0.38), V(-0.24, 1.55, 0.36)];
function conductBeat(beat, loud) {
  const i = ((Math.floor(beat) % 4) + 4) % 4, f = beat - Math.floor(beat);
  const a = BEAT_PTS[(i + 3) % 4], c = BEAT_PTS[i];
  const p = a.clone().lerp(c, smooth(clamp(f / 0.45, 0, 1))); p.y += Math.sin(Math.PI * clamp((f - 0.45) / 0.55, 0, 1)) * 0.1;
  const center = V(-0.22, 1.3, 0.4); return center.add(p.sub(center).multiplyScalar(loud ? 1.25 : 0.8));
}

/* ------------------------------------------------------------------ Indonesian dressing */
const BATIK_PAL = [[0x5a3818, 0xe2c58a], [0x1e2a4a, 0xe8e2d0], [0x6a1a1a, 0xe7c26a], [0x2a3a2a, 0xd8c890], [0x3a2a4a, 0xe0c0a0], [0x7a4a12, 0x2a1a0a]];
function applyBatik(mat, base, acc) {
  mat.color.setHex(0xffffff);
  mat.onBeforeCompile = sh => {
    sh.uniforms.uBase = { value: new THREE.Color(base) }; sh.uniforms.uAcc = { value: new THREE.Color(acc) };
    sh.vertexShader = 'varying vec3 vBatik;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBatik = position * 100.0;');
    sh.fragmentShader = 'varying vec3 vBatik;\nuniform vec3 uBase;\nuniform vec3 uAcc;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p = vec2(vBatik.x - vBatik.y * 0.7, vBatik.z) * 15.0;
        float d = fract((p.x + p.y) * 0.25);
        float band = smoothstep(0.30, 0.34, d) - smoothstep(0.46, 0.50, d);
        vec2 q = fract(vec2(p.x - p.y, p.x + p.y) * 0.35) - 0.5; float r = length(q);
        float ring = smoothstep(0.26, 0.22, r) * smoothstep(0.12, 0.16, r);
        float dt = smoothstep(0.07, 0.04, r);
        float pat = clamp(band * 0.9 + ring + dt, 0.0, 1.0);
        diffuseColor.rgb = mix(uBase, uAcc, pat); }`);
  };
  mat.customProgramCacheKey = () => 'batik1';
}
function addPeci(P) {
  const head = P.bones.Head; P.root.updateMatrixWorld(true);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.13, 0.11, 24), new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.55 }));
  cap.castShadow = true;
  cap.position.copy(head.worldToLocal(V(0, 1.81, 0.0)));
  cap.quaternion.copy(head.getWorldQuaternion(new THREE.Quaternion()).invert());
  const ws = head.getWorldScale(V()); cap.scale.set(1 / ws.x, 1 / ws.y, 1.18 / ws.z);
  head.add(cap);
}
function makeGongStand() {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0x8a1a12, roughness: 0.5 });
  for (const x of [-0.75, 0.75]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.14), red); post.position.set(x, 0.95, 0); g.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.6), red); foot.position.set(x, 0.05, 0); g.add(foot);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 8), M.gold); top.position.set(x, 2.02, 0); g.add(top);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.16), red); bar.position.y = 1.9; g.add(bar);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.18), M.gold); trim.position.y = 1.99; g.add(trim);
  const pts = []; for (let i = 0; i <= 16; i++) { const r = i / 16 * 0.55; pts.push(new THREE.Vector2(r, r < 0.08 ? 0.06 * Math.cos(r / 0.08 * Math.PI / 2) : (r > 0.48 ? -0.08 * (r - 0.48) / 0.07 : 0))); }
  pts.push(new THREE.Vector2(0.55, -0.12), new THREE.Vector2(0.5, -0.12));
  const gong = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ color: 0xb8862e, metalness: 1, roughness: 0.32, envMap: envTex, envMapIntensity: 1.2, side: THREE.DoubleSide }));
  gong.rotation.x = Math.PI / 2; gong.position.set(0, 1.15, 0); gong.userData.keep = true; g.add(gong);
  for (const x of [-0.25, 0.25]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.25, 4), M.darkWood); rope.position.set(x, 1.75, 0); g.add(rope); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); mergeGroup(g);
  g.userData.gong = gong; return g;
}
function makeSaron(n = 7) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.34), new THREE.MeshStandardMaterial({ color: 0x8a1a12, roughness: 0.5 })); box.position.y = 0.11; g.add(box);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.03, 0.36), M.gold); trim.position.y = 0.22; g.add(trim);
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.26 - i * 0.012), M.brass); b.position.set(-0.39 + i * 0.13, 0.25, 0); g.add(b); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); mergeGroup(g); return g;
}
function makeBonang() {
  const g = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0x8a1a12, roughness: 0.5 });
  const fr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.5), red); fr.position.y = 0.42; g.add(fr);
  for (const [x, z] of [[-0.7, -0.2], [0.7, -0.2], [-0.7, 0.2], [0.7, 0.2]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), red); l.position.set(x, 0.21, z); g.add(l); }
  const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(a) * 0.085, Math.cos(a) * 0.07)); }
  const kg = new THREE.LatheGeometry(pts, 16);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const k = new THREE.Mesh(kg, M.brass); k.position.set(-0.55 + i * 0.22, 0.47, r ? 0.12 : -0.12); g.add(k); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), M.brass); knob.position.copy(k.position).add(V(0, 0.075, 0)); g.add(knob); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); mergeGroup(g); return g;
}
function buildIndoDecor() {
  // carved gable (joglo-style) frame above the batik backdrop
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a2c12, roughness: 0.5 });
  const sh = new THREE.Shape(); sh.moveTo(-8, 0); sh.lineTo(-5.5, 1.6); sh.lineTo(-2.2, 2.6); sh.lineTo(0, 3.4); sh.lineTo(2.2, 2.6); sh.lineTo(5.5, 1.6); sh.lineTo(8, 0); sh.lineTo(-8, 0);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.05, bevelSegments: 1 }), wood);
  gable.position.set(0, 8.6, 11.15); gable.rotation.y = Math.PI; scene.add(gable);
  const gt = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }), M.gold); gt.scale.set(0.92, 0.8, 1); gt.position.set(0, 8.75, 10.86); gt.rotation.y = Math.PI; scene.add(gt);
  // kawung medallion
  const med = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48), new THREE.MeshStandardMaterial({ map: kawungTex('#5a1a0e', '#8a2a14', '#f0cf7a', [1, 1]), roughness: 0.5 })); med.position.set(0, 9.9, 10.8); med.rotation.y = Math.PI; scene.add(med);
  const medRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.07, 8, 48), M.gold); medRing.position.copy(med.position); scene.add(medRing);
  // gold carved border around the backdrop
  for (const [x, y, w, h] of [[0, 0.2, 26, 0.3], [-12.9, 4.5, 0.3, 9], [12.9, 4.5, 0.3, 9]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.15), M.gold); b.position.set(x, y, 11.3); scene.add(b); }
  // umbul-umbul banners (red & white) on bamboo poles
  const bamboo = new THREE.MeshStandardMaterial({ color: 0xc9a25a, roughness: 0.6 });
  const flagTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#d4141c'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#f4f1ea'; g.fillRect(0, h / 2, w, h / 2); });
  for (const [x, z] of [[-11.3, 0.2], [11.3, 0.2], [-11.3, 6.8], [11.3, 6.8], [-11.3, 10.2], [11.3, 10.2]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 8.5, 8), bamboo); pole.position.set(x, 4.25, z); scene.add(pole);
    const fg = new THREE.PlaneGeometry(0.7, 5, 1, 12); const pos = fg.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getY(i) * 0.9) * 0.12); fg.computeVertexNormals();
    const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8 })); flag.position.set(x - Math.sign(x) * 0.4, 5.3, z); flag.rotation.y = Math.PI / 2; scene.add(flag);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.4, 8), M.gold); tip.position.set(x, 8.7, z); scene.add(tip);
  }
  // decorative gamelan set at stage left back
  const bon = makeBonang(); bon.position.set(-8.2, 0, 8.6); bon.rotation.y = 0.5; scene.add(bon);
  for (let i = 0; i < 3; i++) { const sr = makeSaron(); sr.position.set(-9.6 + i * 1.1, 0, 9.9 - i * 0.2); sr.rotation.y = 0.3; scene.add(sr); }
  const g2 = makeGongStand(); g2.position.set(-10.2, 0, 7.3); g2.rotation.y = Math.PI / 2 - 0.2; g2.scale.setScalar(1.2); scene.add(g2);
  // hanging lanterns along the proscenium
  for (const x of [-6, -2, 2, 6]) {
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0xffb060, emissive: 0xff8a20, emissiveIntensity: 1.2 })); lan.position.set(x, 7.4, -1.6); scene.add(lan);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 4.5, 4), M.black); cord.position.set(x, 9.9, -1.6); scene.add(cord);
    glow(lan.position, 2.2, 0.6);
  }
}

/* ------------------------------------------------------------------ first-person cymbals */
const player = { group: new THREE.Group(), L: null, R: null, sleeveL: null, sleeveR: null, crashT: 99, prevPose: null, clampT: 0,
  pos: V(), yaw: 0, pitch: 0, hp: 6, inv: 0, dodge: null, dodgeCd: 0 };
function buildPlayer() {
  camera.add(player.group);
  for (const s of [-1, 1]) {
    const hand = new THREE.Group(); const cym = makeCymbal(); cym.rotation.x = Math.PI / 2; hand.add(cym); hand.userData.cym = cym;
    const fist = makeFist(s); fist.scale.setScalar(1.1); fist.position.set(0, -0.01, 0.135); fist.rotation.set(-0.5, 0, 0); hand.add(fist);
    player.group.add(hand);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.07, 1, 16), M.sleeve); sleeve.geometry.translate(0, 0.5, 0); player.group.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.035, 16), M.white); cuff.geometry.translate(0, 0.02, 0); sleeve.add(cuff); sleeve.userData.cuff = cuff;
    if (s < 0) { player.L = hand; player.sleeveL = sleeve; } else { player.R = hand; player.sleeveR = sleeve; }
  }
}
const POSE = {
  rest: { x: 0.4, y: -0.36, z: -0.76, yaw: 0.5, pitch: -0.15, roll: 0.0 },
  hit: { x: 0.016, y: -0.17, z: -0.86, yaw: Math.PI / 2, pitch: 0.0, roll: 0.0 },
  fly: { x: 0.5, y: -0.06, z: -0.92, yaw: 0.25, pitch: -0.25, roll: -0.25 },
  charge: { x: 0.66, y: -0.12, z: -0.5, yaw: 1.2, pitch: 0.1, roll: 0.2 },
};
const mixP = (a, b, k) => { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key], k); return o; };
function cymPose(t) {
  if (player.clampT > 0) return POSE.hit;
  if (input.down && G.charge > 0.15 && (G.state === 'chase' || G.state === 'boss')) return mixP(POSE.rest, POSE.charge, smooth(Math.min(1, G.charge / 0.5)));
  if (t < 0.07) return mixP(player.prevPose || POSE.rest, POSE.hit, (t / 0.07) ** 2);
  if (t < 0.32) return mixP(POSE.hit, POSE.fly, 1 - (1 - (t - 0.07) / 0.25) ** 3);
  if (t < 0.6) return POSE.fly;
  if (t < 1.2) return mixP(POSE.fly, POSE.rest, smooth((t - 0.6) / 0.6));
  return POSE.rest;
}
const SH = { L: V(-0.34, -0.85, 0.1), R: V(0.34, -0.85, 0.1) };
let breathT = 0;
function updatePlayerHands(dt) {
  player.crashT += dt; player.clampT = Math.max(0, player.clampT - dt);
  const p = cymPose(player.crashT);
  const vib = player.crashT > 0.07 ? Math.exp(-(player.crashT - 0.07) * 2.5) : 0;
  const w = Math.sin(player.crashT * 55) * 0.05 * vib;
  breathT += dt; const br = Math.sin(breathT * 1.3) * 0.006 + (G.state === 'chase' ? Math.abs(Math.sin(G.walkPh || 0)) * 0.02 : 0);
  const shake = G.charge > 0.5 && input.down ? (Math.random() - 0.5) * 0.01 : 0;
  const portrait = camera.aspect < 1; player.group.scale.setScalar(portrait ? 0.7 : 1); player.group.position.set(0, portrait ? -0.05 : 0, 0);
  for (const s of [-1, 1]) {
    const h = s < 0 ? player.L : player.R;
    const af = portrait ? 0.72 : clamp(camera.aspect * 0.9 + 0.1, 0.6, 1);
    h.position.set(s * p.x * af + shake, p.y + br - (1 - af) * 0.12, p.z - (1 - af) * 0.15);
    h.rotation.set(p.pitch + w, s * p.yaw, s * (p.roll + w), 'YXZ');
    h.visible = !(s > 0 && proj && proj.fps);
    const sl = s < 0 ? player.sleeveL : player.sleeveR;
    h.updateMatrix();
    const fist = V(0, -0.01, 0.2).applyMatrix4(h.matrix); const sh = SH[s < 0 ? 'L' : 'R'];
    sl.position.copy(fist); const d = sh.clone().sub(fist); const len = d.length();
    sl.scale.set(1, len, 1); sl.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); sl.userData.cuff.scale.y = 1 / len;
  }
}
function crashAnim() { player.prevPose = cymPose(player.crashT); player.crashT = 0; }

/* ------------------------------------------------------------------ hero (third person, finale) */
let hero = null;
function buildHero() {
  hero = makePerson('man', 77, { hair: 0x2a1a10, skin: 0xf0c4a0 }); initRig(hero, false);
  hero.root.visible = false; scene.add(hero.root);
  hero.cyms = [-1, 1].map(() => { const c = makeCymbal(); c.scale.setScalar(0.85); c.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(c); c.visible = false; return c; });
  hero.runPh = 0; hero.moveAmt = 0;
}
function animateHero(dt) {
  const P = hero; const moving = P.moveAmt;
  P.runPh += dt * 9 * moving;
  if (moving > 0.05) poseRun(P, P.runPh, moving, 'none'); else { P.seated = false; resetPose(P); }
  // cymbal targets (hero local; +X = hero's left)
  const t = player.crashT; let k;
  if (player.clampT > 0 || t < 0.07) k = t < 0.07 ? (t / 0.07) ** 2 : 1; else if (t < 0.35) k = 1 - (t - 0.07) / 0.28; else k = 0;
  const ch = input.down && G.charge > 0.15 ? smooth(Math.min(1, G.charge / 0.5)) : 0;
  for (const s of [1, -1]) {
    const rest = V(s * 0.42, 1.08, 0.3), hit = V(s * 0.04, 1.3, 0.55), wide = V(s * 0.7, 1.45, -0.05);
    const p = rest.clone().lerp(hit, k).lerp(wide, ch * (1 - k));
    const c = hero.cyms[s > 0 ? 0 : 1];
    const thrown = proj && !proj.fps && s < 0;
    c.visible = hero.root.visible && !thrown;
    c.position.copy(loc(P, p.x, p.y, p.z));
    const q = new THREE.Quaternion().setFromEuler(_e.set(0, s * (0.75 * (1 - k)), s > 0 ? -Math.PI / 2 : Math.PI / 2, 'YXZ'));
    c.quaternion.copy(P.root.quaternion).multiply(q);
    const handT = loc(P, p.x + s * 0.09, p.y - 0.02, p.z - 0.02);
    ik(s > 0 ? P.armL : P.armR, handT, loc(P, s * 0.6, 0.8, -0.4));
  }
}

/* ------------------------------------------------------------------ boss: the Pipe Tyrant (original design) */
let boss = null;
const BOSS_HOME = V(0, 0, 9.7);
function buildBoss() {
  const root = new THREE.Group(); root.rotation.y = Math.PI; root.visible = false; scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8a640, metalness: 1, roughness: 0.28, envMap: envTex, envMapIntensity: 1.2 });
  const wine = new THREE.MeshStandardMaterial({ color: 0x5a0d18, roughness: 0.55, metalness: 0.2 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x24100a, roughness: 0.5, metalness: 0.3 });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xff7a30, emissive: 0xff5a10, emissiveIntensity: 2.5 });
  const add = (geo, mat, x, y, z, parent = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  // console with keyboard
  add(new THREE.BoxGeometry(6.4, 1.5, 1.9), dark, 0, 0.75, 0);
  add(new THREE.BoxGeometry(6.6, 0.12, 2.1), gold, 0, 1.52, 0);
  add(new THREE.BoxGeometry(5.0, 0.18, 0.6), new THREE.MeshStandardMaterial({ color: 0x8a1a12, roughness: 0.5 }), 0, 1.25, 1.05);
  for (let i = 0; i < 14; i++) add(new THREE.BoxGeometry(0.26, 0.05, 0.5 - i * 0.012), M.brass, -2.2 + i * 0.34, 1.37, 1.05);
  for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(0.06, 0.06, 0.15, 10), i % 2 ? M.ivory : glowMat, -2.4 + i * 0.6, 1.7, 0.9).rotation.x = Math.PI / 2;
  // torso
  const torso = add(new THREE.CylinderGeometry(1.5, 2.1, 3.0, 28), wine, 0, 3.0, -0.4);
  for (const y of [1.7, 2.6, 3.5, 4.4]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.5 + (4.5 - y) * 0.2, 0.05, 6, 40), gold); r.rotation.x = Math.PI / 2; r.position.set(0, y, -0.4); body.add(r); }
  const gongDisc = add(new THREE.CylinderGeometry(0.85, 0.85, 0.1, 40), new THREE.MeshStandardMaterial({ color: 0xb8862e, metalness: 1, roughness: 0.3, envMap: envTex, envMapIntensity: 1.3 }), 0, 3.1, 1.12); gongDisc.rotation.x = Math.PI / 2;
  const gem = add(new THREE.SphereGeometry(0.24, 20, 14), new THREE.MeshStandardMaterial({ color: 0xd8a640, emissive: 0xff8a20, emissiveIntensity: 1.5, metalness: 0.8, roughness: 0.25 }), 0, 3.1, 1.2); gem.scale.z = 0.6;
  // shoulders
  const shoulders = [-1, 1].map(s => add(new THREE.SphereGeometry(0.62, 20, 14), gold, s * 2.0, 4.1, -0.3));
  // head
  const head = new THREE.Group(); head.position.set(0, 5.4, -0.1); body.add(head);
  const mask = add(new THREE.SphereGeometry(1.0, 32, 24), new THREE.MeshStandardMaterial({ color: 0x7a2a12, roughness: 0.45 }), 0, 0, 0, head); mask.scale.set(1, 1.2, 0.78);
  const band = add(new THREE.TorusGeometry(0.93, 0.09, 8, 40), gold, 0, 0.62, 0, head); band.rotation.x = Math.PI / 2; band.scale.set(1, 0.8, 1);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffb040, emissive: 0xff8a20, emissiveIntensity: 3 });
  const eyes = [-1, 1].map(s => { const e = add(new THREE.BoxGeometry(0.44, 0.1, 0.12), eyeMat, s * 0.36, 0.18, 0.74, head); e.rotation.z = s * 0.28; return e; });
  [-1, 1].forEach(s => { const b = add(new THREE.BoxGeometry(0.55, 0.09, 0.2), dark, s * 0.38, 0.38, 0.72, head); b.rotation.z = s * 0.4; });
  const mouth = add(new THREE.BoxGeometry(0.9, 0.16, 0.2), new THREE.MeshStandardMaterial({ color: 0x220806, emissive: 0xff4010, emissiveIntensity: 0.3 }), 0, -0.48, 0.66, head);
  for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; const c = add(new THREE.ConeGeometry(0.12, 0.7 - Math.abs(i - 3) * 0.08, 8), gold, Math.sin(a) * 0.85, 1.15 + Math.cos(a) * 0.25, -0.05, head); c.rotation.z = -a * 0.6; }
  // wings: fans of organ pipes
  const wings = [-1, 1].map(s => {
    const w = new THREE.Group(); w.position.set(s * 1.5, 3.4, -0.9); body.add(w);
    const mat = new THREE.MeshStandardMaterial({ color: 0xd9bd7a, metalness: 0, roughness: 0.5, emissive: 0xff5010, emissiveIntensity: 0 });
    const node = new THREE.MeshStandardMaterial({ color: 0x7a5a28, roughness: 0.6 });
    for (let i = 0; i < 11; i++) {
      const a = 0.25 + i * 0.12, L = 2.0 + Math.sin(i / 10 * Math.PI) * 2.6 + i * 0.1;
      const pg = new THREE.Group(); pg.rotation.z = -s * a; w.add(pg);
      const p = add(new THREE.CylinderGeometry(0.13, 0.13, L, 12), mat, 0, L / 2, 0, pg);
      for (let q = 0.6; q < L; q += 1.0) add(new THREE.CylinderGeometry(0.145, 0.145, 0.05, 12), node, 0, q, 0, pg);
      const cut = add(new THREE.CylinderGeometry(0.02, 0.13, 0.35, 12), mat, 0, L + 0.17, 0, pg); cut.rotation.x = 0.0;
      add(new THREE.BoxGeometry(0.1, 0.22, 0.04), M.darkWood, 0, 0.5, 0.13, pg);
      p.userData.L = L;
    }
    w.userData.mat = mat; w.userData.s = s; return w;
  });
  // hands + arms
  const hands = [-1, 1].map(s => {
    const h = new THREE.Group(); body.add(h);
    const hm = new THREE.MeshStandardMaterial({ color: 0xd8a640, metalness: 1, roughness: 0.3, envMap: envTex, envMapIntensity: 1.2, emissive: 0xffd040, emissiveIntensity: 0 });
    add(new THREE.BoxGeometry(1.0, 0.35, 1.1), hm, 0, 0, 0, h);
    for (let i = 0; i < 4; i++) { const f = add(new THREE.CapsuleGeometry(0.12, 0.45, 4, 8), hm, -0.33 + i * 0.22, -0.05, 0.75, h); f.rotation.x = Math.PI / 2 + 0.25; }
    const th = add(new THREE.CapsuleGeometry(0.13, 0.35, 4, 8), hm, s * 0.6, 0, 0.2, h); th.rotation.z = Math.PI / 2;
    const arm = add(new THREE.CylinderGeometry(0.22, 0.3, 1, 12), wine, 0, 0, 0); arm.geometry.translate(0, 0.5, 0);
    h.userData = { s, mat: hm, arm, home: V(s * 3.1, 1.95, 1.5), pos: V(s * 3.1, 1.95, 1.5) };
    return h;
  });
  const light = new THREE.PointLight(0xff5020, 0, 16, 1.6); light.position.set(0, 5, 3); root.add(light);
  boss = { root, body, head, eyes, eyeMat, mouth, gem, wings, hands, shoulders, torso, light, hp: 100, phase: 1, st: 'off', t: 0, seq: 0, wingsOk: [true, true], flash: 0 };
}

/* ------------------------------------------------------------------ effects */
const sparks = (() => {
  const n = 80; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: glowTex, size: 0.05, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd890, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat); pts.renderOrder = 3; camera.add(pts); pts.frustumCulled = false;
  const vel = new Float32Array(n * 3); let life = 0;
  return {
    burst() { for (let i = 0; i < n; i++) { pos[i * 3] = (R() - .5) * 0.05; pos[i * 3 + 1] = -0.2 + (R() - .5) * 0.2; pos[i * 3 + 2] = -0.78; const a = R() * 6.28, sp = 0.4 + R() * 1.4; vel[i * 3] = Math.cos(a) * sp; vel[i * 3 + 1] = Math.sin(a) * sp; vel[i * 3 + 2] = (R() - .5) * 0.4; } life = 1; },
    update(dt) { if (life <= 0) { pts.visible = false; return; } pts.visible = G.view !== 'third'; life -= dt * 1.6; mat.opacity = Math.max(0, life); for (let i = 0; i < n * 3; i++) pos[i] += vel[i] * dt * 0.5; geo.attributes.position.needsUpdate = true; },
  };
})();
// world-space burst (gold sparks / paper)
const wsparks = (() => {
  const n = 240; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: glowTex, size: 0.25, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffc860 });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  const vel = new Float32Array(n * 3), life = new Float32Array(n); let head = 0;
  for (let i = 0; i < n; i++) pos[i * 3 + 1] = -99;
  return {
    burst(p, count = 30, spd = 4) { for (let k = 0; k < count; k++) { const i = head; head = (head + 1) % n; pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; const a = R() * 6.28, b = R() * 3.14; vel[i * 3] = Math.cos(a) * Math.sin(b) * spd; vel[i * 3 + 1] = Math.cos(b) * spd * 0.7 + spd * 0.4; vel[i * 3 + 2] = Math.sin(a) * Math.sin(b) * spd; life[i] = 1; } },
    update(dt) { let any = false; for (let i = 0; i < n; i++) { if (life[i] <= 0) continue; any = true; life[i] -= dt * 1.3; vel[i * 3 + 1] -= 9 * dt; pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt; if (life[i] <= 0) pos[i * 3 + 1] = -99; } if (any) geo.attributes.position.needsUpdate = true; },
  };
})();
// flying sheet music
const papers = [];
const paperGeo = new THREE.PlaneGeometry(0.24, 0.32);
function throwPapers(p, n = 3) {
  for (let i = 0; i < n; i++) {
    let o = papers.find(q => q.life <= 0); if (!o) { if (papers.length > 40) continue; const m = new THREE.Mesh(paperGeo, new THREE.MeshStandardMaterial({ map: sheetTex, side: THREE.DoubleSide, roughness: 0.9 })); scene.add(m); o = { m, v: V(), w: V(), life: 0 }; papers.push(o); }
    o.m.visible = true; o.m.position.copy(p).add(V((R() - .5) * 0.4, R() * 0.3, (R() - .5) * 0.4)); o.v.set((R() - .5) * 3, 2 + R() * 2.5, (R() - .5) * 3); o.w.set(R() * 6, R() * 6, R() * 6); o.life = 6;
  }
}
function updatePapers(dt) {
  for (const o of papers) {
    if (o.life <= 0) continue; o.life -= dt;
    const fy = floorY(o.m.position.x, o.m.position.z) + 0.01;
    if (o.m.position.y > fy) { o.v.y = Math.max(o.v.y - 6 * dt, -1.6); o.v.x *= 0.99; o.v.z *= 0.99; o.m.position.addScaledVector(o.v, dt); o.m.rotation.x += o.w.x * dt; o.m.rotation.y += o.w.y * dt; }
    else { o.m.position.y = fy; o.m.rotation.x = -Math.PI / 2; o.m.rotation.y = 0; }
    if (o.life <= 0) o.m.visible = false;
  }
}
// shockwave rings (visual) for charged strikes / slams
const shocks = [];
function shockwave(p, maxR = 6.4, color = 0xffd27a, dur = 0.5) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.copy(p); m.position.y += 0.06; scene.add(m); shocks.push({ m, t: 0, maxR, dur });
}
function updateShocks(dt) {
  for (let i = shocks.length - 1; i >= 0; i--) { const s = shocks[i]; s.t += dt; const k = s.t / s.dur; const r = Math.max(0.01, s.maxR * (1 - (1 - k) ** 2)); s.m.scale.set(r, r, r); s.m.material.opacity = 0.9 * (1 - k); if (k >= 1) { scene.remove(s.m); s.m.geometry.dispose(); shocks.splice(i, 1); } }
}
// sound-wave rings (boss)
const rings = [];
const ringMat = (gold) => new THREE.MeshBasicMaterial({ color: gold ? 0xffd040 : 0xff3a5a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
function spawnRing(gold, speed) {
  const origin = boss.root.position.clone().add(V(0, 0, -1.4));
  const floor = new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 96), ringMat(gold)); floor.rotation.x = -Math.PI / 2; floor.position.copy(origin); floor.position.y = 0.07; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.1, 96, 1, true), new THREE.MeshBasicMaterial({ color: gold ? 0xffc030 : 0xff4060, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  wall.position.copy(origin); wall.position.y = 0.55; scene.add(wall);
  rings.push({ origin, R: 1.2, speed, gold, reflected: false, hit: false, floor, wall });
  sfxWave(gold);
}
function clearRings() { for (const r of rings) { scene.remove(r.floor, r.wall); } rings.length = 0; }
// red decals
const decals = [];
function decal(p, r) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: 0xff1a1a, transparent: true, opacity: 0.3, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, floorY(p.x, p.z) + 0.04, p.z); scene.add(m); const e = { m, r }; decals.push(e); return e; }
function killDecal(d) { scene.remove(d.m); const i = decals.indexOf(d); if (i >= 0) decals.splice(i, 1); }
// thrown cymbal
let proj = null;
const projMesh = (() => { const c = makeCymbal(); c.scale.setScalar(0.9); c.visible = false; scene.add(c); return c; })();
// target marker
const marker = (() => {
  const g = new THREE.Group(); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), new THREE.MeshBasicMaterial({ color: 0xffd24a })); cone.rotation.x = Math.PI; g.add(cone);
  glow(V(), 0.8, 0.7, g); g.visible = false; scene.add(g); return g;
})();

/* ------------------------------------------------------------------ lights */
let keyLight, flashLight;
function buildLights() {
  scene.add(new THREE.HemisphereLight(0xffe0c0, 0x2a0a06, 0.55));
  keyLight = new THREE.SpotLight(0xffe2b8, 160, 30, 0.75, 0.6, 1.4);
  keyLight.position.set(0, 13, -3.5); keyLight.target.position.set(0, 0, 3.5); scene.add(keyLight, keyLight.target);
  keyLight.castShadow = true; keyLight.shadow.mapSize.set(isMobileUA ? 1024 : 2048, isMobileUA ? 1024 : 2048); keyLight.shadow.bias = -0.0005; keyLight.shadow.camera.near = 4; keyLight.shadow.camera.far = 26;
  const fill = new THREE.DirectionalLight(0xffd0a0, 0.9); fill.position.set(-6, 8, 14); scene.add(fill);
  const aud = new THREE.PointLight(0xffb070, 60, 24, 1.6); aud.position.set(0, 6, -10); scene.add(aud);
  const aud2 = new THREE.PointLight(0xffc080, 25, 14, 1.5); aud2.position.set(0, 3, -4); scene.add(aud2);
  flashLight = new THREE.PointLight(0xfff0c0, 0, 8, 1.5); camera.add(flashLight); flashLight.position.set(0, 0, -0.8);
  for (let x = -10; x <= 10; x += 1.25) glow(V(x, 0.05, -2.3), 0.9, 0.45);
}

/* ------------------------------------------------------------------ audio */
const VOL = 1.0;
let ac = null, master, comp, reverb, wet, dry, musicBus = null, sfxBus, muted = false;
function initAudio() {
  if (ac) return;
  ac = new (window.AudioContext || window.webkitAudioContext)();
  master = ac.createGain(); master.gain.value = muted ? 0 : VOL;
  comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 6; comp.knee.value = 6; comp.attack.value = 0.01; comp.release.value = 0.2;
  dry = ac.createGain(); dry.gain.value = 0.85; wet = ac.createGain(); wet.gain.value = 0.42;
  reverb = ac.createConvolver(); reverb.buffer = impulse(2.8, 2.2);
  dry.connect(comp); wet.connect(reverb); reverb.connect(comp); comp.connect(master); master.connect(ac.destination);
  sfxBus = ac.createGain(); sfxBus.connect(dry); const sw = ac.createGain(); sw.gain.value = 0.6; sfxBus.connect(sw); sw.connect(wet);
  newMusicBus();
}
// robust audio unlock: resume on every gesture, iOS silent-switch workaround, silent buffer kick
let unlockEl = null;
function silentWav() { const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b); const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  let s = ''; const u8 = new Uint8Array(b); for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return 'data:audio/wav;base64,' + btoa(s); }
function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { if (!unlockEl) { unlockEl = new Audio(silentWav()); unlockEl.loop = true; unlockEl.volume = 0.01; unlockEl.setAttribute('playsinline', ''); } unlockEl.play().catch(() => {}); } catch (e) {}
  try {
    initAudio();
    if (ac.state !== 'running') ac.resume().catch(() => {});
    const src = ac.createBufferSource(); src.buffer = ac.createBuffer(1, 1, 22050); src.connect(ac.destination); src.start(0);
  } catch (e) {}
}
function newMusicBus() {
  if (musicBus) { const old = musicBus; old.gain.setTargetAtTime(0, ac.currentTime, 0.08); setTimeout(() => { try { old.disconnect(); } catch (e) {} }, 1500); }
  musicBus = ac.createGain(); musicBus.gain.value = 1; musicBus.connect(dry); const s = ac.createGain(); s.gain.value = 1; musicBus.connect(s); s.connect(wet);
}
function impulse(sec, decay) {
  const len = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (i < 200 ? i / 200 : 1); }
  return b;
}
let noiseBuf = null;
function noise() { if (!noiseBuf) { const n = ac.sampleRate * 2; noiseBuf = ac.createBuffer(1, n, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const mus = node => node.connect(musicBus);
const sfx = node => node.connect(sfxBus);
function strings(m, t, dur, vel, bright = 2400) {
  const g = ac.createGain(); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = bright; f.Q.value = 0.7;
  const lfo = ac.createOscillator(); lfo.frequency.value = 5.2; const lg = ac.createGain(); lg.gain.value = 0; lfo.connect(lg);
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(mtof(m) * 0.004, t + Math.min(0.4, dur));
  for (const dt of [-7, 0, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt; lg.connect(o.frequency); o.connect(f); o.start(t); o.stop(t + dur + 0.5); }
  lfo.start(t); lfo.stop(t + dur + 0.5);
  const a = Math.min(0.09, dur * 0.3);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + a); g.gain.setValueAtTime(vel * 0.92, t + Math.max(a, dur - 0.05)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
  f.connect(g); mus(g);
}
function pluck(m, t, vel) {
  const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m);
  const o2 = ac.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = mtof(m);
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(3000, t); f.frequency.exponentialRampToValueAtTime(400, t + 0.25);
  const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  const g2 = ac.createGain(); g2.gain.value = 0.3; o2.connect(g2); g2.connect(f); o.connect(f); f.connect(g); o.start(t); o2.start(t); o.stop(t + 0.4); o2.stop(t + 0.4); mus(g);
}
function brass(m, t, dur, vel) {
  const g = ac.createGain(); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.5;
  f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(2600, t + 0.06); f.frequency.exponentialRampToValueAtTime(1500, t + 0.4);
  for (const [ty, dt] of [['sawtooth', -4], ['square', 4]]) { const o = ac.createOscillator(); o.type = ty; o.frequency.value = mtof(m); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + 0.4); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + 0.04); g.gain.setValueAtTime(vel * 0.85, t + Math.max(0.05, dur - 0.05)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
  f.connect(g); mus(g);
}
function organ(m, t, dur, vel) {
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + 0.03); g.gain.setValueAtTime(vel, t + Math.max(0.04, dur - 0.04)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.18);
  [[1, 1], [2, 0.55], [3, 0.3], [4, 0.22], [6, 0.1], [8, 0.07]].forEach(([h, a], i) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m) * h; o.detune.value = (i % 2 ? 3 : -3); const og = ac.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.25); });
  mus(g);
}
function timp(m, t, vel, dest = mus) {
  const sum = ac.createGain();
  const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(mtof(m) * 1.5, t); o.frequency.exponentialRampToValueAtTime(mtof(m), t + 0.05);
  const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); o.connect(g); o.start(t); o.stop(t + 1.7); g.connect(sum);
  const n = noise(); const nf = ac.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 600; const ng = ac.createGain(); ng.gain.setValueAtTime(vel * 0.6, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
  n.connect(nf); nf.connect(ng); n.start(t); n.stop(t + 0.1); ng.connect(sum); dest(sum);
}
function crashSound(vel = 1, t = ac.currentTime) {
  const sum = ac.createGain(); sum.gain.value = vel * 0.75;
  const n = noise(); const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
  const bp = ac.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 6000; bp.gain.value = 6;
  const ng = ac.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(0.9, t + 0.004); ng.gain.exponentialRampToValueAtTime(0.25, t + 0.25); ng.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
  n.connect(hp); hp.connect(bp); bp.connect(ng); ng.connect(sum); n.start(t); n.stop(t + 3.3);
  const n2 = noise(); const lp = ac.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 1100; lp.Q.value = 0.8; const g2 = ac.createGain(); g2.gain.setValueAtTime(0.7, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  n2.connect(lp); lp.connect(g2); g2.connect(sum); n2.start(t); n2.stop(t + 0.4);
  [347, 529, 811, 1123, 1597, 2213, 2963, 3701, 4421, 5197].forEach((fr, i) => {
    const o = ac.createOscillator(); o.frequency.value = fr * (1 + (Math.random() - .5) * 0.02);
    const g = ac.createGain(); g.gain.setValueAtTime(0.06 / (1 + i * 0.15), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2 + Math.random() * 1.6); o.connect(g); g.connect(sum); o.start(t); o.stop(t + 3.0);
  });
  sfx(sum);
}
function boom(vel = 1, f0 = 90) {
  const t = ac.currentTime; const o = ac.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.6);
  const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g); o.start(t); o.stop(t + 1);
  const n = noise(); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; const ng = ac.createGain(); ng.gain.setValueAtTime(vel * 0.8, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  n.connect(f); f.connect(ng); n.start(t); n.stop(t + 0.55); sfx(g); sfx(ng);
}
function whoosh(vel = 0.5, dur = 0.4) {
  const t = ac.currentTime; const n = noise(); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + dur * 0.6); f.frequency.exponentialRampToValueAtTime(600, t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(f); f.connect(g); n.start(t); n.stop(t + dur + 0.05); sfx(g);
}
function bonk(vel = 0.6) { const t = ac.currentTime; const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.18); const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.connect(g); o.start(t); o.stop(t + 0.3); sfx(g); }
function rustle() { const t = ac.currentTime; const n = noise(); const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000; const g = ac.createGain(); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); n.connect(f); f.connect(g); n.start(t); n.stop(t + 0.32); sfx(g); }
function sfxWave(gold) { const t = ac.currentTime; [50, 57, 62].forEach((m, i) => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m + (gold ? 12 : 0)); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(gold ? 3000 : 1500, t + 0.3); f.frequency.exponentialRampToValueAtTime(200, t + 1.0); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.12, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1); o.connect(f); f.connect(g); o.start(t); o.stop(t + 1.2); sfx(g); }); }
function applause(dur) {
  const t = ac.currentTime + 0.3;
  for (let i = 0; i < 420; i++) {
    const s = t + Math.random() * dur * (0.6 + 0.4 * Math.random()); const n = noise(); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 1800; f.Q.value = 1.2;
    const g = ac.createGain(); const fade = 1 - (s - t) / dur; g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.16 * fade, s + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.05);
    n.connect(f); f.connect(g); n.start(s, Math.random()); n.stop(s + 0.06); sfx(g);
  }
}

const chordNotes = ([r, q]) => q === 'M' ? [r, r + 4, r + 7] : q === 'm' ? [r, r + 3, r + 7] : [r, r + 4, r + 7, r + 10];
/* ------------------------------------------------------------------ gamelan voices */
function bronze(m, t, vel, dur = 1.4, ratios = [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
  const sum = ac.createGain(); sum.gain.setValueAtTime(0.0001, t); sum.gain.linearRampToValueAtTime(vel, t + 0.004); sum.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  ratios.forEach(([r, a], i) => { const o = ac.createOscillator(); o.frequency.value = mtof(m) * r; const g = ac.createGain(); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur * (i ? 0.35 : 1)); o.connect(g); g.connect(sum); o.start(t); o.stop(t + dur + 0.05); });
  // gentle beating (ombak) on the fundamental
  const o2 = ac.createOscillator(); o2.frequency.value = mtof(m) * 1.006; const g2 = ac.createGain(); g2.gain.value = 0.5; o2.connect(g2); g2.connect(sum); o2.start(t); o2.stop(t + dur + 0.05);
  mus(sum);
}
const saron = (m, t, v) => bronze(m, t, v, 1.1);
const bonang = (m, t, v) => bronze(m, t, v, 0.7, [[1, 1], [2.0, 0.25], [3.9, 0.08]]);
const kenong = (m, t, v) => bronze(m, t, v, 2.2, [[1, 1], [2.02, 0.2]]);
function gong(m, t, vel) {
  const sum = ac.createGain(); sum.gain.setValueAtTime(0.0001, t); sum.gain.linearRampToValueAtTime(vel, t + 0.02); sum.gain.exponentialRampToValueAtTime(0.0001, t + 5);
  [[1, 1], [1.012, 0.8], [2.01, 0.25], [2.97, 0.08]].forEach(([r, a]) => { const o = ac.createOscillator(); o.frequency.setValueAtTime(mtof(m) * r * 1.02, t); o.frequency.exponentialRampToValueAtTime(mtof(m) * r, t + 0.4); const g = ac.createGain(); g.gain.value = a; o.connect(g); g.connect(sum); o.start(t); o.stop(t + 5.1); });
  const n = noise(); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; const ng = ac.createGain(); ng.gain.setValueAtTime(vel * 0.5, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); n.connect(f); f.connect(ng); n.start(t); n.stop(t + 0.35); ng.connect(sum);
  mus(sum);
}
function kendang(type, t, vel) { // 'dhe' low, 'tak' slap, 'tung' high
  const o = ac.createOscillator(); const g = ac.createGain();
  const f0 = type === 'dhe' ? 150 : type === 'tung' ? 320 : 420;
  o.frequency.setValueAtTime(f0 * 1.6, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.04);
  g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (type === 'dhe' ? 0.35 : 0.12)); o.connect(g); o.start(t); o.stop(t + 0.4); mus(g);
  if (type === 'tak') { const n = noise(); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; const ng = ac.createGain(); ng.gain.setValueAtTime(vel * 0.7, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); n.connect(f); f.connect(ng); n.start(t); n.stop(t + 0.07); mus(ng); }
}

/* ------------------------------------------------------------------ music tracks (original compositions in a pelog-style scale) */
// scale degrees around D: D Eb F A Bb (pelog-like); index -> midi
const PEL = [62, 63, 65, 69, 70, 74, 75, 77, 81, 82];
const PA = [3, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 3, 2, 1, 0];
const PB = [2, 3, 4, 5, 6, 5, 4, 3, 4, 3, 2, 1, 2, 1, 0, 0];
const PHRASES = [PA, PB, PA, PB];
const DRONE = [[50, 57], [50, 57], [46, 53], [45, 52]]; // per phrase: D, D, Bb, A
function trackConcert() {
  const ev = [], push = (beat, fn) => ev.push({ beat, fn }); const spb = 0.62;
  for (let sec = 0; sec < 2; sec++) {
    const loud = sec === 1, b0 = sec * 64;
    PHRASES.forEach((ph, pi) => {
      const pb = b0 + pi * 16;
      ph.forEach((deg, k) => {
        const m = PEL[deg] + 12, b = pb + k; const last = k === 15;
        push(b, t => { strings(m, t, (last ? 1.9 : 0.95) * spb, loud ? 0.12 : 0.1, loud ? 3000 : 2100); if (loud) strings(m - 12, t, 0.95 * spb, 0.06, 1800); });
        push(b, t => saron(PEL[deg], t, loud ? 0.05 : 0.035));
        if (loud) { push(b, t => bonang(PEL[deg] + 12, t, 0.025)); push(b + 0.5, t => bonang(PEL[Math.min(9, deg + 2)] + 12, t, 0.02)); }
        if (k % 4 === 3) push(b, t => kenong(PEL[deg] - 12, t, 0.05));
        if (loud && k % 2 === 0) push(b, t => brass(PEL[deg], t, 0.9 * spb, 0.025));
      });
      const [d1, d2] = DRONE[pi];
      push(pb, t => { strings(d1, t, 16 * spb, loud ? 0.06 : 0.05, 900); strings(d2, t, 16 * spb, loud ? 0.04 : 0.035, 900); });
      push(pb, t => gong(PEL[0] - 24, t, loud ? 0.3 : 0.22));
      push(pb + 8, t => kenong(PEL[3] - 24, t, 0.12));
      for (let k = 0; k < 16; k++) { if (k % 4 === 1) push(pb + k + 0.5, t => kendang('tak', t, 0.08)); if (k % 4 === 3) push(pb + k, t => kendang('dhe', t, 0.14)); if (loud && k % 2 === 0) push(pb + k + 0.75, t => kendang('tung', t, 0.06)); }
      if (loud) push(pb, t => timp(38, t, 0.3));
    });
  }
  return { ev: ev.sort((a, b) => a.beat - b.beat), L: 128, spb, name: 'concert' };
}
// Chase: fast kendang + saron ostinato + pizzicato
function trackChase() {
  const ev = [], push = (beat, fn) => ev.push({ beat, fn });
  const ost = [0, 2, 1, 3, 2, 4, 3, 2];
  for (let bar = 0; bar < 8; bar++) {
    const b = bar * 4, base = bar % 4 === 3 ? 1 : 0;
    for (let k = 0; k < 8; k++) { const deg = ost[k] + base; push(b + k * 0.5, t => { saron(PEL[deg] + 12, t, 0.035); pluck(PEL[deg], t, 0.1); }); }
    for (let k = 0; k < 4; k++) { push(b + k, t => kendang(k % 2 ? 'tak' : 'dhe', t, 0.16)); push(b + k + 0.5, t => kendang('tung', t, 0.07)); push(b + k, t => pluck(k % 2 ? 45 : 38, t, 0.2)); }
    if (bar % 2 === 0) push(b, t => kenong(50, t, 0.07)); if (bar === 0 || bar === 4) push(b, t => gong(38, t, 0.22));
  }
  return { ev: ev.sort((a, b) => a.beat - b.beat), L: 32, spb: 60 / 160, name: 'chase' };
}
// Boss: heavy gamelan + low brass
function trackBoss() {
  const ev = [], push = (beat, fn) => ev.push({ beat, fn });
  const run = [5, 4, 3, 2, 3, 4, 5, 7, 6, 5, 4, 3, 2, 1, 2, 3];
  for (let bar = 0; bar < 8; bar++) {
    const b = bar * 4, shift = bar >= 4 ? -1 : 0;
    for (let k = 0; k < 8; k++) { const deg = Math.max(0, run[(bar * 8 + k) % 16] + shift); push(b + k * 0.5, t => { bonang(PEL[deg] + 12, t, 0.03); if (k % 2 === 0) saron(PEL[deg], t, 0.04); }); }
    push(b, t => { brass(38, t, 1.6, 0.05); brass(45, t, 1.6, 0.04); organ(26, t, 1.7, 0.05); });
    push(b + 2, t => { brass(bar % 2 ? 41 : 39, t, 1.4, 0.04); });
    for (let k = 0; k < 4; k++) { push(b + k, t => kendang('dhe', t, 0.2)); push(b + k + 0.5, t => kendang('tak', t, 0.12)); push(b + k + 0.75, t => kendang('tung', t, 0.06)); }
    if (bar % 2 === 0) push(b, t => gong(38, t, 0.3)); push(b + 2, t => kenong(45, t, 0.08));
    if (bar % 4 === 3) push(b + 3, t => timp(38, t, 0.35));
  }
  return { ev: ev.sort((a, b) => a.beat - b.beat), L: 32, spb: 60 / 138, name: 'boss' };
}
let TRK = null;
function playTrack(make, delay = 0.1) { if (!ac) return; newMusicBus(); TRK = make(); TRK.t0 = ac.currentTime + delay; TRK.idx = 0; TRK.loop = 0; }
function stopMusic() { if (!ac) return; newMusicBus(); TRK = null; }
function trackBeat() { return TRK && ac ? (ac.currentTime - TRK.t0) / TRK.spb : -99; }
function scheduleMusic() {
  if (!TRK || !ac) return;
  const ahead = ac.currentTime + 0.25;
  for (let guard = 0; guard < 200; guard++) {
    const e = TRK.ev[TRK.idx]; const tt = TRK.t0 + (TRK.loop * TRK.L + e.beat) * TRK.spb;
    if (tt >= ahead) break;
    if (tt > ac.currentTime - 0.05) e.fn(Math.max(tt, ac.currentTime));
    TRK.idx++; if (TRK.idx >= TRK.ev.length) { TRK.idx = 0; TRK.loop++; }
  }
}
function victoryFanfare() {
  newMusicBus(); TRK = null; const t = ac.currentTime + 0.1; gong(38, t + 1.9, 0.4);
  [[50, 'm', 0], [46, 'M', 0.6], [45, '7', 1.2], [50, 'M', 1.9]].forEach(([r, q, o], i) => {
    const ns = chordNotes([r, q]); const d = i === 3 ? 4 : 0.6;
    ns.forEach(n => { organ(n + 12, t + o, d, 0.05); brass(n + 12, t + o, d, 0.03); strings(n + 24, t + o, d, 0.04, 3000); }); organ(r - 12, t + o, d, 0.08); timp(r - 12 >= 38 ? r - 12 : r, t + o, 0.5);
  });
}
async function renderTest(which, sec = 6) {
  const saved = [ac, master, comp, reverb, wet, dry, musicBus, sfxBus, noiseBuf, TRK];
  ac = new OfflineAudioContext(2, 44100 * sec, 44100); noiseBuf = null; musicBus = null;
  master = ac.createGain(); master.gain.value = VOL; comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 6;
  dry = ac.createGain(); dry.gain.value = 0.85; wet = ac.createGain(); wet.gain.value = 0.42; reverb = ac.createConvolver(); reverb.buffer = impulse(2.8, 2.2);
  dry.connect(comp); wet.connect(reverb); reverb.connect(comp); comp.connect(master); master.connect(ac.destination);
  sfxBus = ac.createGain(); sfxBus.connect(dry); newMusicBus();
  if (which === 'crash') crashSound(1, 0.05);
  else { const tr = { concert: trackConcert, chase: trackChase, boss: trackBoss }[which](); for (const e of tr.ev) { const t = 0.05 + e.beat * tr.spb; if (t < sec - 1) e.fn(t); } }
  const buf = await ac.startRendering(); const d = buf.getChannelData(0);
  let peak = 0, sum = 0, nan = 0; for (let i = 0; i < d.length; i++) { if (!isFinite(d[i])) { nan++; continue; } peak = Math.max(peak, Math.abs(d[i])); sum += d[i] * d[i]; }
  [ac, master, comp, reverb, wet, dry, musicBus, sfxBus, noiseBuf, TRK] = saved;
  return { which, peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4), nan };
}

/* ------------------------------------------------------------------ game state */
const ui = id => document.getElementById(id);
const input = { keys: {}, joy: { x: 0, y: 0 }, down: false, downT: 0, cancelCharge: false, lastRepeat: 0 };
const G = { state: 'menu', paused: false, view: 'seat', anger: 0, crashes: 0, caught: 0, audHit: 0, throwUnlocked: false, charge: 0,
  cond: null, startT: 0, endT: 0, shake: 0, walkPh: 0, t: 0, phaseStartHp: 100, lastDodgeT: -9, beatPrev: -1 };
let elapsed = 0;
const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ------------------------------------------------------------------ HUD */
let hintKey = null;
function setHint(k) { hintKey = k; const h = ui('hint'); if (!k) { h.style.opacity = 0; return; } h.textContent = typeof k === 'function' ? k() : T(k); h.style.opacity = 1; }
function toast(text, color = '#ffd24a') { const p = ui('pop'); p.textContent = text; p.style.color = color; p.classList.remove('show'); void p.offsetWidth; p.classList.add('show'); }
function refreshHud() {
  const c = ui('counters'); let h = '';
  if (G.state === 'conductor') h = `<div>🎼 ${T('condLeft')(G.cond ? G.cond.left : 3)}</div>`;
  if (G.state === 'chase' || G.state === 'chaseEnd') { h = `<div>🎻 ${T('musicians')(G.caught, musicians.length)}</div>`; if (G.throwUnlocked) h += `<div>👥 ${T('audience')(G.audHit, audience.floorN)}</div>`; }
  c.innerHTML = h; c.style.display = h ? '' : 'none';
  const lab = { concert: 'bCrash', intro: 'bCrash', conductor: 'bCatch' }[G.state] || 'bHit';
  ui('crashLbl').textContent = T(lab); ui('dodgeLbl').textContent = T('bDodge'); ui('throwLbl').textContent = T('bThrow');
  ui('bossName').textContent = T('boss'); ui('hpLabel').textContent = T('hp');
  if (boss) { ui('bossPhase').textContent = T('phaseN')(boss.phase); ui('bossFill').style.width = Math.max(0, boss.hp) + '%'; }
  ui('hpFill').style.width = (player.hp / 6 * 100) + '%';
  const act = G.state === 'chase' || G.state === 'boss'; const walk = ['intro', 'concert', 'conductor', 'chase', 'boss'].includes(G.state);
  ui('throwBtn').classList.toggle('hidden', !(act && G.throwUnlocked));
  ui('dodgeBtn').classList.toggle('hidden', !act);
  ui('crashWrap').classList.toggle('side', walk && TOUCH);
  ui('joy').classList.toggle('hidden', !(walk && TOUCH));
  ui('bossBar').classList.toggle('hidden', !(G.state === 'boss' || G.state === 'defeat' || (G.state === 'bossIntro' && G.t > 2)));
  ui('hpBox').classList.toggle('hidden', !(G.state === 'boss' || G.state === 'defeat'));
  if (hintKey) setHint(hintKey);
}
function showPanel(title, lines, b1, f1, b2, f2) {
  ui('resTitle').textContent = title; ui('resStars').innerHTML = '';
  ui('resLine1').textContent = lines[0] || ''; ui('resLine2').textContent = lines[1] || '';
  ui('againBtn').textContent = b1; ui('againBtn').onclick = f1; ui('homeBtn').textContent = b2; ui('homeBtn').onclick = f2;
  ui('resultOv').classList.remove('hidden'); ui('crashWrap').classList.add('hidden'); setHint(null);
}
function hurtFlash() { const h = ui('hurt'); h.style.transition = 'none'; h.style.opacity = 0.75; void h.offsetWidth; h.style.transition = 'opacity .6s'; h.style.opacity = 0; }

/* ------------------------------------------------------------------ flow */
function resetBoss() {
  const B = boss; B.root.visible = false; B.root.position.copy(BOSS_HOME); B.root.rotation.set(0, Math.PI, 0);
  B.body.position.set(0, 0, 0); B.body.rotation.set(0, 0, 0); B.head.rotation.set(0, 0, 0);
  B.wings.forEach(w => { w.visible = true; w.userData.mat.emissiveIntensity = 0; }); B.wingsOk = [true, true];
  B.hands.forEach(h => { h.userData.pos.copy(h.userData.home); h.userData.mat.emissiveIntensity = 0; });
  B.eyeMat.emissiveIntensity = 3; B.hp = 100; B.phase = 1; B.st = 'off'; B.t = 0; B.seq = 0; B.flash = 0; B.noGold = 0; B.sub = {};
}
function startGame() {
  unlockAudio();
  ui('menu').classList.add('hidden'); ui('resultOv').classList.add('hidden'); ui('hud').classList.remove('hidden'); ui('crashWrap').classList.remove('hidden');
  resetOrchestra(); resetAudience(); resetBoss(); clearRings(); decals.slice().forEach(killDecal);
  hero.root.visible = false; hero.cyms.forEach(c => c.visible = false); marker.visible = false;
  proj = null; projMesh.visible = false;
  Object.assign(G, { state: 'intro', t: 0, anger: 0, crashes: 0, caught: 0, audHit: 0, throwUnlocked: false, charge: 0, cond: null, startT: elapsed, view: 'fps', shake: 0 });
  player.pos.set(0, floorY(0, 6.9), 6.9);
  player.hp = 6; player.inv = 0; player.dodge = null; player.group.visible = false; player.clampT = 0;
  tyaw = 0; tpitch = -0.12; yaw = 0; pitch = -0.12;
  playTrack(trackConcert, 3.4);
  setHint(TOUCH ? 'hConcertT' : 'hConcert'); refreshHud();
}
function toMenu() {
  G.state = 'menu'; G.paused = false; stopMusic(); if (ac && ac.state === 'running') ac.suspend();
  ui('menu').classList.remove('hidden'); ['hud', 'crashWrap', 'pauseOv', 'resultOv'].forEach(i => ui(i).classList.add('hidden'));
  resetOrchestra(); resetAudience(); resetBoss(); clearRings(); decals.slice().forEach(killDecal); hero.root.visible = false; hero.cyms.forEach(c => c.visible = false); marker.visible = false; proj = null; projMesh.visible = false;
  G.view = 'seat'; setHint(null); refreshHud();
}
function startConductor() {
  G.state = 'conductor'; stopMusic(); whoosh(0.4, 0.5); bonk(0.3);
  musicians.forEach(m => { if (R() < 0.7) m.lookT = 99; });
  G.cond = { st: 'walk', t: 0, left: 3, ph: 0, off: true };
  setHint(null); refreshHud();
}
function startChase() {
  G.state = 'chase'; G.view = 'fps'; playTrack(trackChase, 0.2);
  musicians.forEach(standUp);
  setHint(TOUCH ? 'hChaseT' : 'hChase'); refreshHud();
}
function startBoss() { G.state = 'bossIntro'; G.t = 0; stopMusic(); ui('fade').style.opacity = 1; setHint(null); refreshHud(); }
function setupArena() {
  musicians.forEach(P => { P.root.visible = false; P.props.forEach(o => o.visible = false); });
  conductor.root.visible = false; orchestraProps.forEach(o => o.visible = false); marker.visible = false; papers.forEach(p => { p.life = 0; p.m.visible = false; });
  resetBoss(); boss.root.visible = true; boss.root.position.y = -8;
  hero.root.visible = true; hero.root.position.set(0, 0, 1.2); hero.root.rotation.set(0, 0, 0);
  G.view = 'third'; player.group.visible = false; player.hp = 6; G.phaseStartHp = 100; camTP.copy(V(0, 3, -4));
}
function retryPhase() {
  ui('resultOv').classList.add('hidden'); ui('crashWrap').classList.remove('hidden');
  const hp = G.phaseStartHp; const ph = boss.phase; const wings = boss.wingsOk.slice();
  resetBoss(); boss.root.visible = true; boss.hp = hp; boss.phase = ph; boss.wingsOk = wings; boss.wings.forEach((w, i) => w.visible = wings[i]);
  boss.st = 'idle'; clearRings(); decals.slice().forEach(killDecal);
  hero.root.position.set(0, 0, 1.2); player.hp = 6; player.inv = 1; G.state = 'boss'; playTrack(trackBoss, 0.3); setHint(TOUCH ? 'hBossT' : 'hBoss'); refreshHud();
}
function hurt() {
  if (player.inv > 0 || G.state !== 'boss') return;
  player.hp--; player.inv = 1.1; hurtFlash(); G.shake = 1; boom(0.5, 140); refreshHud();
  if (player.hp <= 0) {
    G.state = 'defeat'; stopMusic(); clearRings(); decals.slice().forEach(killDecal);
    showPanel(T('defeat'), ['', ''], T('retryPhase'), retryPhase, T('restartAll'), () => startGame());
  }
}
function dmgBoss(n, p) {
  const B = boss; if (B.st === 'dead' || B.hp <= 0) return;
  B.hp -= n; B.flash = 1; wsparks.burst(p || B.root.position.clone().add(V(0, 3, -1)), 30, 6); boom(0.35, 200);
  if (B.hp <= 66 && B.phase === 1) { B.phase = 2; G.phaseStartHp = 66; toast(T('phaseN')(2), '#ff9a6a'); }
  if (B.hp <= 33 && B.phase === 2) { B.phase = 3; G.phaseStartHp = 33; toast(T('phaseN')(3), '#ff6a6a'); }
  if (B.hp <= 0) { B.hp = 0; B.st = 'dead'; B.t = 0; clearRings(); decals.slice().forEach(killDecal); victoryFanfare(); setHint(null); }
  refreshHud();
}

/* ------------------------------------------------------------------ actions */
function pressStart() {
  if (G.paused || ['menu', 'defeat', 'victory', 'bossIntro', 'chaseEnd'].includes(G.state)) return;
  input.down = true; input.downT = elapsed; input.cancelCharge = false; input.lastRepeat = elapsed;
  onCrash(false);
}
function pressEnd() {
  if (!input.down) return; input.down = false;
  const held = elapsed - input.downT;
  if ((G.state === 'chase' || G.state === 'boss') && held >= 0.5 && !input.cancelCharge) onCrash(true);
  G.charge = 0;
}
function heroFwd() { const P = G.view === 'third' ? hero.root.position : player.pos; if (G.view === 'third') { const f = boss.root.position.clone().sub(P); f.y = 0; return f.normalize(); } return V(-Math.sin(yaw), 0, -Math.cos(yaw)); }
function onCrash(charged) {
  initAudio();
  crashSound(charged ? 1.3 : 1); crashAnim(); flashLight.intensity = charged ? 10 : 6; G.shake = Math.max(G.shake, charged ? 0.9 : 0.5);
  if (G.view !== 'third') sparks.burst();
  const st = G.state;
  if (st === 'intro' || st === 'concert') {
    G.crashes++; G.anger += 1;
    // everybody turns around to stare at the player
    for (const P of musicians) { if (P.lookT <= 0) P.lookDelay = R() * 0.25; P.lookT = 1.8 + R() * 0.6; }
    conductor.lookT = 2.0; audience.lookT = 2.2; audience.startle = 1; if (!audience.lookDelay) audience.lookDelay = 0.15;
    return;
  }
  if (st === 'conductor') { const C = G.cond; if (C.st === 'swing' && C.t >= 0.1) condCaught(); return; }
  if (st === 'chase') {
    const pp = player.pos, f = heroFwd(); let n = 0;
    if (charged) { boom(0.6); shockwave(pp.clone().addScaledVector(f, 0.8), 6.4); }
    for (const P of musicians) {
      if (P.mode !== 'run' && P.mode !== 'rise') continue;
      const d = P.root.position.clone().sub(pp); d.y = 0; const dist = d.length(); const dot = d.normalize().dot(f);
      if ((!charged && dist < 1.8 && dot > 0.3) || (charged && dist < 6.4 && dot > 0.45) || dist < 0.9) { catchMusician(P); n++; if (!charged && n >= 3) break; }
    }
    if (n >= 2) toast(T('multi')(n));
    return;
  }
  if (st === 'boss') {
    const hp = hero.root.position; const f = heroFwd();
    if (charged) { boom(0.6); shockwave(hp.clone().addScaledVector(f, 0.8), 6.4); }
    const k = charged ? 1.8 : 1;
    for (const r of rings) { if (!r.gold || r.reflected) continue; const d = hp.clone().sub(r.origin); d.y = 0; if (Math.abs(d.length() - r.R) < 1.3 * k) { r.reflected = true; r.speed = -10; toast(T('tReflect'), '#ffe27a'); r.floor.material.color.setHex(0x80f0ff); r.wall.material.color.setHex(0x80f0ff); } }
    const B = boss;
    if (B.st === 'slam' && B.sub.exposed) for (const h of B.sub.hands) { const hw = h.localToWorld(V()); hw.y = 0; if (hw.distanceTo(V(hp.x, 0, hp.z)) < 2.3 * k) dmgBoss(charged ? 8 : 3, h.localToWorld(V())); }
    if (B.st === 'stagger') { const fr = B.root.position.clone().add(V(0, 0, -1.3)); fr.y = 0; if (fr.distanceTo(V(hp.x, 0, hp.z)) < 3.6 * k) dmgBoss(charged ? 10 : 4, B.root.position.clone().add(V(0, 3, -1.2))); }
  }
}
function catchMusician(P) {
  P.mode = 'down'; P.fallT = 0; G.caught++;
  const hp = P.bones.Head.getWorldPosition(V()); throwPapers(hp, 3); wsparks.burst(hp, 18, 3); rustle(); bonk(0.4);
  if (G.caught === 8 && !G.throwUnlocked) { G.throwUnlocked = true; toast(T(TOUCH ? 'unlockT' : 'unlock'), '#9fe7ff'); }
  refreshHud();
  if (G.caught >= musicians.length) { G.state = 'chaseEnd'; G.t = 0; toast(T('allCaught')); stopMusic(); marker.visible = false; setHint(null); refreshHud(); }
}
function onThrow() {
  if (!G.throwUnlocked || proj || G.paused) return;
  if (G.state === 'chase') {
    const dir = camera.getWorldDirection(V()); const p = camera.getWorldPosition(V()).addScaledVector(dir, 0.6).add(V(0.2, -0.25, 0));
    proj = { fps: true, pos: p, vel: dir.multiplyScalar(17), t: 0, back: false };
  } else if (G.state === 'boss') {
    const p = hero.cyms[1].position.clone(); const tgt = boss.root.position.clone().add(V(0, 3.4, -1.0));
    proj = { fps: false, pos: p, vel: tgt.sub(p).normalize().multiplyScalar(16), t: 0, back: false };
  } else return;
  whoosh(0.5, 0.5); projMesh.visible = true;
}
function updateProj(dt) {
  if (!proj) return;
  const P = proj; P.t += dt;
  const home = P.fps ? camera.getWorldPosition(V()) : hero.cyms[0].position.clone();
  if (!P.back) { P.pos.addScaledVector(P.vel, dt); if (P.t > 0.8) P.back = true; }
  else { const d = home.clone().sub(P.pos); const L = d.length(); if (L < 0.7) { proj = null; projMesh.visible = false; return; } P.pos.addScaledVector(d.normalize(), Math.min(L, 21 * dt)); }
  projMesh.position.copy(P.pos); projMesh.rotation.set(0.4, P.t * 22, 0.2);
  if (P.fps) {
    for (const M of musicians) { if (M.mode !== 'run' && M.mode !== 'rise') continue; const mp = M.root.position; if (Math.hypot(mp.x - P.pos.x, mp.z - P.pos.z) < 1.0 && P.pos.y - mp.y < 2.2 && P.pos.y - mp.y > 0) catchMusician(M); }
    const A = audience;
    if (P.pos.z < -2.6) for (let i = 0; i < A.floorN; i++) { const sp = A.spots[i].p; if (Math.abs(sp.z - P.pos.z) > 1.2) continue; const dx = sp.x - P.pos.x, dy = sp.y + 1.2 - P.pos.y, dz = sp.z - P.pos.z; if (dx * dx + dy * dy + dz * dz < 0.9 && knockAudience(i)) { G.audHit++; bonk(0.15); P.back = true; refreshHud(); } }
  } else if (!P.back) {
    const tgt = boss.root.position.clone().add(V(0, 3.4, -1.0));
    if (P.pos.distanceTo(tgt) < 1.8) {
      P.back = true;
      if (boss.st === 'pounce' && boss.t < boss.sub.W) breakWing(); else dmgBoss(1.5, P.pos.clone());
    }
  }
}
function onDodge() {
  if (G.paused || player.dodgeCd > 0 || !(G.state === 'boss' || G.state === 'chase')) return;
  let dir = moveVector(); if (dir.lengthSq() < 0.01) dir = heroFwd().multiplyScalar(-1);
  player.dodge = { t: 0, dir: dir.normalize() }; player.inv = Math.max(player.inv, 0.4); player.dodgeCd = 0.7; G.lastDodgeT = elapsed; whoosh(0.4, 0.3);
}
function moveVector() {
  const k = input.keys; let fw = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - input.joy.y;
  let st = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + input.joy.x; fw = clamp(fw, -1, 1); st = clamp(st, -1, 1);
  const f = heroFwd(); const r = G.view === 'third' ? V(-f.z, 0, f.x) : V(Math.cos(yaw), 0, -Math.sin(yaw));
  return f.multiplyScalar(fw).addScaledVector(r, st);
}

/* ------------------------------------------------------------------ conductor phase */
function condCaught() {
  const C = G.cond; C.st = 'clamp'; C.t = 0; C.left--; player.clampT = 0.9; toast(T('gotIt')); bonk(0.5);
  wsparks.burst(camera.getWorldPosition(V()).add(camera.getWorldDirection(V()).multiplyScalar(0.8)), 30, 3); setHint(null); refreshHud();
}
function updateConductor(dt) {
  const C = G.cond, P = conductor; C.t += dt;
  const strike = V(-0.05, 1.5, 0.78), raised = V(-0.25, 2.2, 0.15);
  let rh = loc(P, -0.3, 0.95, 0.2), lh = loc(P, 0.3, 0.95, 0.2), glowOn = 0;
  const pp = player.pos, cp = P.root.position;
  const faceY = Math.atan2(pp.x - cp.x, pp.z - cp.z);
  if (C.st !== 'fall') { let dy = faceY - P.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); P.root.rotation.y += dy * Math.min(1, dt * 6); }
  const gy = (x, z) => Math.hypot(x - CONDUCTOR_POS.x, z - CONDUCTOR_POS.z) < 0.5 ? 0.3 : floorY(x, z);
  if (C.st === 'walk') {
    const away = V(cp.x - pp.x, 0, cp.z - pp.z); if (away.lengthSq() < 1e-4) away.set(0, 0, -1); away.normalize();
    const tgt = pp.clone().addScaledVector(away, 1.25); const d = V(tgt.x - cp.x, 0, tgt.z - cp.z); const L = d.length();
    if (L > 0.12) { cp.addScaledVector(d.normalize(), Math.min(L, 1.9 * dt)); }
    cp.y = gy(cp.x, cp.z);
    C.ph += dt * 7; poseRun(P, C.ph, 0.55, 'none');
    rh = loc(P, -0.28, 1.0, 0.2); lh = loc(P, 0.28, 1.0, 0.1);
    if (L <= 0.12) { C.st = 'windup'; C.t = 0; setHint('hCond'); }
  } else {
    P.seated = false; resetPose(P); cp.y = gy(cp.x, cp.z);
    const W = 1.15 - (3 - C.left) * 0.2;
    if (C.st === 'windup' && Math.hypot(pp.x - cp.x, pp.z - cp.z) > 2.3) { C.st = 'walk'; C.t = 0; }
    if (C.st === 'windup') { const k = smooth(Math.min(1, C.t / 0.5)); rh = loc(P, lerp(-0.3, raised.x, k), lerp(0.95, raised.y, k) + Math.sin(C.t * 30) * 0.01, lerp(0.2, raised.z, k)); lh = loc(P, 0.35, 1.25, 0.3); if (C.t > W) { C.st = 'swing'; C.t = 0; } }
    else if (C.st === 'swing') { const k = Math.min(1, C.t / 0.4) ** 2; const p = raised.clone().lerp(strike, k); rh = loc(P, p.x, p.y, p.z); lh = loc(P, 0.35, 1.2, 0.3); glowOn = C.t >= 0.1 ? 1 : 0.3; if (C.t > 0.56) { C.st = 'bonk'; C.t = 0; hurtFlash(); G.shake = 0.8; bonk(0.7); toast(T('ouch'), '#ff9a8a'); } }
    else if (C.st === 'clamp') { rh = loc(P, strike.x + Math.sin(C.t * 40) * 0.02, strike.y, strike.z - Math.min(0.15, C.t * 0.3)); lh = loc(P, 0.3, 1.4, 0.4); if (C.t > 0.9) { C.st = 'stagger'; C.t = 0; } }
    else if (C.st === 'stagger') { const k = Math.sin(Math.PI * Math.min(1, C.t / 0.8)); if (!C.home) C.home = cp.clone(); const back = V(-Math.sin(P.root.rotation.y), 0, -Math.cos(P.root.rotation.y)); cp.copy(C.home).addScaledVector(back, k * 0.6); worldRotAxis(P.bones.Torso, sideAxis(P), -k * 0.3); rh = loc(P, -0.5, 1.3, 0.0); lh = loc(P, 0.5, 1.3, 0.0); if (C.t > 0.8) { cp.copy(C.home); C.home = null; if (C.left <= 0) { C.st = 'fall'; C.t = 0; } else { C.st = 'windup'; C.t = 0; setHint('hCond'); } } }
    else if (C.st === 'bonk') { rh = loc(P, strike.x, strike.y - 0.1, strike.z); if (C.t > 0.8) { C.st = 'windup'; C.t = 0; } }
    else if (C.st === 'fall') {
      const k = Math.min(1, C.t / 0.6); P.root.rotation.x = -smooth(k) * 1.45; poseDown(P); rh = null;
      if (C.t > 0.6 && !C.boomed) { C.boomed = true; boom(0.7); G.shake = 1; throwPapers(P.root.position.clone().add(V(0, 0.5, -0.6)), 5); }
      if (C.t > 1.8) startChase();
    }
  }
  if (rh) { ik(P.armR, rh, loc(P, -0.7, 0.9, -0.2)); ik(P.armL, lh, loc(P, 0.7, 0.9, -0.2)); }
  const pulse = glowOn >= 1 ? 0.75 + 0.25 * Math.sin(elapsed * 40) : glowOn * 0.4;
  P.batonGlow[0].material.opacity = pulse; P.batonGlow[1].material.opacity = pulse * 0.9;
}

/* ------------------------------------------------------------------ chase phase */
function nearestRunner() {
  let best = null, bd = 1e9;
  for (const P of musicians) { if (P.mode !== 'run' && P.mode !== 'rise') continue; const d = P.root.position.distanceToSquared(player.pos); if (d < bd) { bd = d; best = P; } }
  return best;
}
function updateMusicianRun(P, dt) {
  if (P.mode === 'rise') { P.riseT -= dt; P.runPh += dt * 6; if (P._vis !== false) poseRun(P, P.runPh, 0.25, 'panic'); if (P.riseT <= 0) P.mode = 'run'; return; }
  if (P.mode === 'down') {
    P.fallT += dt; P.root.rotation.x = -smooth(Math.min(1, P.fallT / 0.4)) * 1.45; if (P.fallT < 0.5 || P.needPose) { poseDown(P); P.needPose = false; } return;
  }
  if (P.mode !== 'run') return;
  const pos = P.root.position; const away = pos.clone().sub(player.pos); away.y = 0; const d = away.length();
  let desired, spd;
  if (d < 4.5) { desired = away.normalize(); desired.x += Math.sin(elapsed * 1.7 + P.phase * 3) * 0.5; spd = 2.75; P.target = null; }
  else { if (!P.target || P.target.distanceTo(pos) < 0.8) { for (let k = 0; k < 6; k++) { const t = V(-9.5 + R() * 19, 0, -1.8 + R() * 12.2); if (t.distanceTo(player.pos) > 5) { P.target = t; break; } } } desired = P.target ? P.target.clone().sub(pos) : V(); desired.y = 0; desired.normalize(); spd = 1.7; }
  for (const O of musicians) { if (O === P || O.mode !== 'run') continue; const s = pos.clone().sub(O.root.position); s.y = 0; const L = s.length(); if (L < 0.8 && L > 0.001) desired.addScaledVector(s.normalize(), (0.8 - L) * 2.5); }
  if (pos.x < -9.8) desired.x += 2; if (pos.x > 9.8) desired.x -= 2; if (pos.z < -1.9) desired.z += 2; if (pos.z > 10.6) desired.z -= 2;
  if (desired.lengthSq() > 0) desired.normalize();
  P.vel.lerp(desired.multiplyScalar(spd), Math.min(1, dt * 4));
  pos.addScaledVector(P.vel, dt); pos.x = clamp(pos.x, -10.2, 10.2); pos.z = clamp(pos.z, -2.1, 10.9); pos.y = floorY(pos.x, pos.z);
  const sp = P.vel.length(); if (sp > 0.1) { const ty = Math.atan2(P.vel.x, P.vel.z); let dy = ty - P.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); P.root.rotation.y += dy * Math.min(1, dt * 8); }
  P.runPh += dt * sp * 3.4; if (P._vis !== false) poseRun(P, P.runPh, clamp(sp / 2.5, 0.3, 1), (P.phase % 1) < 0.35 ? 'panic' : 'pump');
}
const OBST = []; // static obstacles {x,z,r}
function buildObstacles() {
  OBST.length = 0; OBST.push({ x: CONDUCTOR_POS.x, z: CONDUCTOR_POS.z, r: 0.75 });
  OBST.push({ x: -8.2, z: 8.6, r: 0.9 }, { x: -9.6, z: 9.9, r: 0.6 }, { x: -8.5, z: 9.7, r: 0.6 }, { x: -7.4, z: 9.5, r: 0.6 }, { x: -10.2, z: 7.3, r: 1.0 });
}
function collide(pos) {
  const push = (x, z, r) => { const dx = pos.x - x, dz = pos.z - z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { pos.x = x + dx / d * r; pos.z = z + dz / d * r; } };
  if (G.state === 'boss') return;
  for (const o of OBST) push(o.x, o.z, o.r);
  for (const P of musicians) { if (P.mode === 'sit' || P.mode === 'down') { const q = P.root.position; push(q.x, q.z, P.mode === 'sit' ? 0.5 : 0.35); } }
  if (G.state === 'conductor' && conductor.root.visible) { const q = conductor.root.position; push(q.x, q.z, 0.55); }
}
function fpsMove(dt, autoTgt) {
  const k = input.keys; const run = k.ShiftLeft || k.ShiftRight;
  const fwIn = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - input.joy.y; const stIn = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + input.joy.x;
  if (k.ArrowLeft) tyaw += dt * 2.2; if (k.ArrowRight) tyaw -= dt * 2.2;
  const auto = autoTgt && fwIn > 0.3 && Math.abs(stIn) < 0.35;
  if (auto && !dragging) { const d = autoTgt.clone().sub(player.pos); const want = Math.atan2(-d.x, -d.z); let dy = want - tyaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); tyaw += dy * Math.min(1, dt * 3.5); }
  const mv = moveVector(); const L = Math.min(1, mv.length());
  const speed = (run || auto ? 4.7 : 3.2) * L;
  if (L > 0.01) player.pos.addScaledVector(mv.normalize(), speed * dt);
  if (player.dodge) { player.dodge.t += dt; player.pos.addScaledVector(player.dodge.dir, 9 * dt); if (player.dodge.t > 0.3) player.dodge = null; }
  player.pos.x = clamp(player.pos.x, -10.6, 10.6); player.pos.z = clamp(player.pos.z, -2.2, 10.9);
  collide(player.pos);
  player.pos.y = lerp(player.pos.y, floorY(player.pos.x, player.pos.z), 0.3);
  G.walkPh += speed * dt * 2.3;
  yaw = lerp(yaw, tyaw, 0.25); pitch = lerp(pitch, tpitch, 0.25);
  const eye = player.pos.clone().add(V(0, 1.62 + Math.sin(G.walkPh) * 0.03 * Math.min(1, speed), 0));
  if (G.state === 'intro') { // fly-in from the audience to the player's eyes
    const kk = smooth(clamp(G.t / 3.2, 0, 1)); const from = V(0, 6.5, -14), fromLook = V(0, 1.2, 2);
    const look = eye.clone().add(V(-Math.sin(yaw), Math.sin(pitch), -Math.cos(yaw)));
    const p = from.clone().lerp(eye, kk); p.y += Math.sin(kk * Math.PI) * 2.5; setCam(p, fromLook.clone().lerp(look, kk)); player.group.visible = kk > 0.85; return;
  }
  player.group.visible = true;
  setCam(eye, eye.clone().add(V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))));
}
function updateChase(dt) {
  const tgt = G.state === 'chase' ? nearestRunner() : null;
  fpsMove(dt, tgt ? tgt.root.position : null);
  for (const P of musicians) updateMusicianRun(P, dt);
  if (tgt) { marker.visible = true; marker.position.copy(tgt.root.position).add(V(0, 2.35 + Math.sin(elapsed * 5) * 0.08, 0)); marker.rotation.y += dt * 3; } else marker.visible = false;
  if (G.state === 'chaseEnd') { G.t += dt; if (G.t > 2.6) startBoss(); }
}

/* ------------------------------------------------------------------ boss phase */
const camTP = V();
const PATTERN = { 1: ['wave', 'slam', 'wave', 'slam', 'wave'], 2: ['wave2', 'pounce', 'slam', 'wave', 'slam'], 3: ['wave3', 'pounce', 'slam', 'wave2', 'pounce', 'slam'] };
function breakWing() {
  const B = boss; const i = B.wingsOk[0] ? 0 : 1; if (!B.wingsOk[i]) return;
  B.wingsOk[i] = false; const w = B.wings[i]; wsparks.burst(w.localToWorld(V(0, 2, 0)), 60, 7); w.visible = false; boom(0.9); G.shake = 1;
  toast(T('tWing'), '#9fe7ff'); if (B.sub.dec) { killDecal(B.sub.dec); B.sub.dec = null; }
  dmgBoss(8); if (B.st !== 'dead') { B.st = 'stagger'; B.t = 0; B.sub = { dur: 3.2 }; }
}
function updateBossAI(dt) {
  const B = boss; B.t += dt; const t = B.t; const hp = hero.root.position;
  const hint = k => { if (hintKey !== k) setHint(k); };
  B.head.rotation.x = lerp(B.head.rotation.x, 0, 0.1);
  if (B.st === 'idle') {
    hint(TOUCH ? 'hBossT' : 'hBoss');
    if (t > [1.5, 1.1, 0.8][B.phase - 1]) {
      const pat = PATTERN[B.phase]; let nx = pat[B.seq++ % pat.length];
      if (nx === 'pounce' && !B.wingsOk[0] && !B.wingsOk[1] && R() < 0.5) nx = 'slam';
      B.st = nx; B.t = 0; B.sub = {};
    }
  } else if (B.st.startsWith('wave')) {
    const n = B.st === 'wave' ? 1 : B.st === 'wave2' ? 2 : 3, gap = 0.75, tele = 0.8;
    B.head.rotation.x = -0.35 * Math.min(1, t / tele); B.mouth.material.emissiveIntensity = 0.3 + 3 * Math.min(1, t / tele);
    B.sub.spawned = B.sub.spawned || 0;
    if (t > tele + B.sub.spawned * gap && B.sub.spawned < n) {
      const last = B.sub.spawned === n - 1; const gold = last && (R() < 0.5 || B.noGold >= 1);
      B.noGold = gold ? 0 : (B.noGold || 0) + 1;
      spawnRing(gold, [6.2, 7.2, 8.2][B.phase - 1]); B.sub.spawned++; B.head.rotation.x = 0.2;
    }
    if (B.sub.spawned >= n && t > tele + n * gap + 1.2) { B.st = 'idle'; B.t = 0; B.mouth.material.emissiveIntensity = 0.3; }
  } else if (B.st === 'slam') {
    const S = B.sub; const TT = [1.35, 1.15, 1.0][B.phase - 1];
    if (!S.targets) {
      S.targets = [hp.clone()]; if (B.phase >= 2) { const a = R() * 6.28; const p2 = hp.clone().add(V(Math.cos(a) * 3, 0, Math.sin(a) * 3)); p2.x = clamp(p2.x, -8, 8); p2.z = clamp(p2.z, -1.5, 7); S.targets.push(p2); }
      S.targets.forEach(p => { p.y = floorY(p.x, p.z); });
      S.decs = S.targets.map(p => decal(p, 1.75));
      const used = new Set(); S.hands = S.targets.map(p => { let i = p.x < B.root.position.x ? 1 : 0; if (used.has(i)) i = 1 - i; used.add(i); return B.hands[i]; });
      S.hands.forEach((h, i) => { h.userData.from = h.userData.pos.clone(); h.userData.tgt = B.root.worldToLocal(S.targets[i].clone()); });
      hint('tRed');
    }
    if (t < TT) { const k = smooth(t / TT); S.hands.forEach(h => { const up = h.userData.tgt.clone(); up.y += 3.4; h.userData.pos.copy(h.userData.from).lerp(up, k); }); S.decs.forEach(d => d.m.material.opacity = 0.25 + 0.3 * Math.abs(Math.sin(t * 10))); }
    else if (t < TT + 0.12) { const k = (t - TT) / 0.12; S.hands.forEach(h => { const up = h.userData.tgt.clone(); up.y += 3.4; const dn = h.userData.tgt.clone(); dn.y += 0.25; h.userData.pos.copy(up).lerp(dn, k * k); }); }
    else if (!S.impact) {
      S.impact = true; S.exposed = true; boom(1, 70); G.shake = 1.2;
      S.targets.forEach(p => { shockwave(p, 3.2, 0xff7040, 0.4); wsparks.burst(p.clone().add(V(0, 0.3, 0)), 20, 4); if (Math.hypot(hp.x - p.x, hp.z - p.z) < 1.75) hurt(); });
      S.decs.forEach(killDecal); S.decs = [];
    } else if (t < TT + 2.5) { hint('tExposed'); S.hands.forEach(h => h.userData.mat.emissiveIntensity = 0.4 + 0.4 * Math.sin(t * 12)); }
    else if (t < TT + 3.1) { S.exposed = false; const k = smooth((t - TT - 2.5) / 0.6); S.hands.forEach(h => { h.userData.mat.emissiveIntensity = 0; const dn = h.userData.tgt.clone(); dn.y += 0.25; h.userData.pos.copy(dn).lerp(h.userData.home, k); }); }
    else { B.st = 'idle'; B.t = 0; }
  } else if (B.st === 'pounce') {
    const S = B.sub; S.W = S.W || [1.6, 1.6, 1.3][B.phase - 1];
    if (t < S.W) {
      hint('tPounce'); const k = t / S.W;
      B.wings.forEach(w => w.userData.mat.emissiveIntensity = 2.5 * k * (0.7 + 0.3 * Math.sin(t * 20)));
      B.body.position.y = -0.4 * smooth(k);
      if (t > 0.5) { if (!S.dec) S.dec = decal(hp, 2.8); S.dec.m.position.x = lerp(S.dec.m.position.x, hp.x, 0.2); S.dec.m.position.z = lerp(S.dec.m.position.z, hp.z, 0.2); S.dec.m.material.opacity = 0.3 + 0.25 * Math.abs(Math.sin(t * 9)); }
    } else {
      if (!S.from) { S.from = B.root.position.clone(); const d = S.dec ? S.dec.m.position : hp; S.to = V(clamp(d.x, -6.5, 6.5), 0, clamp(d.z, 0.5, 6.8) + 0.8); B.wings.forEach(w => w.userData.mat.emissiveIntensity = 0.6); whoosh(0.6, 0.8); }
      const k = Math.min(1, (t - S.W) / 0.85);
      B.root.position.lerpVectors(S.from, S.to, smooth(k)); B.root.position.y = Math.sin(Math.PI * k) * 5.5; B.body.position.y = 0;
      if (k >= 1 && !S.landed) {
        S.landed = true; boom(1.2, 60); G.shake = 1.5; shockwave(S.to.clone().add(V(0, 0, -0.8)), 5, 0xff6040, 0.5);
        if (S.dec) { killDecal(S.dec); S.dec = null; }
        const dist = Math.hypot(hp.x - S.to.x, hp.z - (S.to.z - 0.8));
        if (elapsed - G.lastDodgeT < 0.55 && dist < 4.2) { toast(T('tPerfect'), '#9fe7ff'); B.st = 'stagger'; B.t = 0; B.sub = { dur: 2.8 }; B.wings.forEach(w => w.userData.mat.emissiveIntensity = 0); return; }
        if (dist < 2.9) hurt();
        if (dist < 3.2) { const push = V(hp.x - S.to.x, 0, hp.z - S.to.z).normalize(); hero.root.position.addScaledVector(push, 2.2); }
      }
      if (t > S.W + 1.7) { B.st = 'return'; B.t = 0; B.sub = { from: B.root.position.clone() }; B.wings.forEach(w => w.userData.mat.emissiveIntensity = 0); }
    }
  } else if (B.st === 'stagger') {
    hint('tStagger'); const dur = B.sub.dur || 2.6; const k = Math.sin(Math.PI * Math.min(1, t / dur));
    B.body.rotation.x = 0.32 * Math.min(1, t * 4) * (t < dur - 0.4 ? 1 : (dur - t) / 0.4); B.body.position.y = -0.6 * k; B.eyeMat.emissiveIntensity = 0.6;
    B.wings.forEach(w => w.userData.mat.emissiveIntensity = 0);
    if (t > dur) { B.body.rotation.x = 0; B.body.position.y = 0; B.eyeMat.emissiveIntensity = 3; if (B.root.position.distanceTo(BOSS_HOME) > 0.3) { B.st = 'return'; B.t = 0; B.sub = { from: B.root.position.clone() }; } else { B.st = 'idle'; B.t = 0; } }
  } else if (B.st === 'return') {
    const k = Math.min(1, t / 1.1); B.root.position.lerpVectors(B.sub.from, BOSS_HOME, smooth(k)); B.root.position.y = Math.sin(Math.PI * k) * 3;
    if (k >= 1) { B.root.position.copy(BOSS_HOME); B.st = 'idle'; B.t = 0; boom(0.6, 70); }
  } else if (B.st === 'dead') {
    B.body.rotation.x = Math.min(0.5, t * 0.3); B.body.position.y = -Math.max(0, t - 0.8) * 2.2; B.eyeMat.emissiveIntensity = Math.max(0, 3 - t * 2);
    if (Math.random() < 0.3 && t < 2.5) wsparks.burst(B.root.position.clone().add(V((R() - .5) * 6, 1 + R() * 5, -1)), 8, 5);
    if (t > 0.2 && !B.sub.boomed) { B.sub.boomed = true; boom(1.3, 50); }
    if (t > 3 && G.state === 'boss') {
      G.state = 'victory'; B.root.visible = false; audience.stand = 0.01; audience.clap = 1; applause(7);
      const time = elapsed - G.startT;
      showPanel(T('victory'), [T('time')(fmtTime(time)), T('sum')(`${G.caught}/${musicians.length}`, `${G.audHit}/${audience.floorN}`)], T('again'), () => startGame(), T('home'), () => toMenu());
    }
  }
}
function updateBoss(dt) {
  const B = boss;
  if (G.state === 'bossIntro') {
    G.t += dt;
    if (G.t > 0.9 && !G.arena) { G.arena = true; setupArena(); ui('fade').style.opacity = 0; boom(1, 45); }
    if (G.arena) {
      const k = clamp((G.t - 1.0) / 2.6, 0, 1); B.root.position.y = -8 * (1 - smooth(k)); G.shake = Math.max(G.shake, 0.4 * (1 - k));
      setCam(V(0, 1.4, -1.2), V(0, 4.2, 9.7)); if (G.t > 2) refreshHud();
      if (G.t > 3.8) { G.state = 'boss'; G.arena = false; B.st = 'idle'; B.t = 0; playTrack(trackBoss, 0.1); toast(T('finale'), '#ffd24a'); refreshHud(); }
    }
  }
  if (!B.root.visible) return;
  // idle breathing + flash
  B.head.position.y = 5.4 + Math.sin(elapsed * 1.8) * 0.06; B.flash = Math.max(0, B.flash - dt * 4);
  B.gem.material.emissiveIntensity = 1.5 + B.flash * 4; B.light.intensity = 30 + B.flash * 120;
  B.wings.forEach((w, i) => { w.rotation.z = Math.sin(elapsed * 1.2 + i) * 0.04; });
  // arms follow hands
  B.hands.forEach((h, i) => { const u = h.userData; if (!(B.st === 'slam' && B.sub.hands && B.sub.hands.includes(h))) u.pos.lerp(u.home, 0.08); h.position.copy(u.pos); h.position.y += Math.sin(elapsed * 2 + i) * 0.05;
    const sh = B.shoulders[i].position; const d = h.position.clone().sub(sh); const L = d.length(); u.arm.position.copy(sh); u.arm.scale.set(1, L, 1); u.arm.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); });
  if (G.state === 'boss') updateBossAI(dt);
  else if (B.st === 'dead') updateBossAI(dt);
  // rings
  const hp = hero.root.position;
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i]; r.R += r.speed * dt;
    const d = Math.hypot(hp.x - r.origin.x, hp.z - r.origin.z);
    if (G.state === 'boss' && !r.reflected && !r.hit && Math.abs(d - r.R) < 0.35 && hp.y < 0.9) { if (player.inv > 0) r.hit = true; else { r.hit = true; hurt(); } }
    if (G.state === 'boss' && r.gold && !r.reflected && Math.abs(d - r.R) < 2.5 && d > r.R) setHint('tGold');
    if (r.reflected && r.R < 1.6) { dmgBoss(7, r.origin.clone().add(V(0, 3, 0))); scene.remove(r.floor, r.wall); rings.splice(i, 1); continue; }
    if (r.R > 24 || r.R < 0.2) { scene.remove(r.floor, r.wall); rings.splice(i, 1); continue; }
    r.floor.geometry.dispose(); r.floor.geometry = new THREE.RingGeometry(Math.max(0.01, r.R - 0.3), r.R + 0.3, 96);
    r.wall.scale.set(r.R, 1, r.R); r.floor.material.opacity = r.gold ? 0.6 + 0.35 * Math.sin(elapsed * 25) : 0.8;
  }
}
function updateHero(dt) {
  if (G.state !== 'boss') { hero.moveAmt = 0; animateHero(dt); return; }
  const k = input.keys; const run = k.ShiftLeft || k.ShiftRight;
  const mv = moveVector(); const L = Math.min(1, mv.length()); const pos = hero.root.position;
  if (L > 0.01) pos.addScaledVector(mv.normalize(), (run ? 6 : 4.4) * L * dt);
  if (player.dodge) { player.dodge.t += dt; pos.addScaledVector(player.dodge.dir, 9 * dt); hero.root.rotation.y += dt * 18; if (player.dodge.t > 0.36) player.dodge = null; }
  pos.x = clamp(pos.x, -9.5, 9.5); pos.z = clamp(pos.z, -2.0, Math.min(8.0, boss.root.position.z - 2.2));
  const bd = V(pos.x - boss.root.position.x, 0, pos.z - boss.root.position.z); if (bd.length() < 2.6 && boss.root.position.y < 1) pos.addScaledVector(bd.normalize(), 2.6 - Math.hypot(pos.x - boss.root.position.x, pos.z - boss.root.position.z));
  pos.y = floorY(pos.x, pos.z);
  const f = heroFwd();
  if (!player.dodge) hero.root.rotation.y = Math.atan2(f.x, f.z);
  hero.moveAmt = lerp(hero.moveAmt, L, 0.2);
  animateHero(dt);
}
function camThird() {
  const hp = hero.root.position, f = heroFwd();
  const want = hp.clone().addScaledVector(f, -5.0).add(V(0, 2.8, 0));
  camTP.lerp(want, 0.1); setCam(camTP, hp.clone().add(V(0, 1.6, 0)).addScaledVector(f, 3).add(V(0, 0.9, 0)));
}

/* ------------------------------------------------------------------ input */
let yaw = 0, pitch = -0.06, tyaw = 0, tpitch = -0.06, dragging = false, lx = 0, ly = 0, dragDist = 0, dragId = null;
canvas.addEventListener('pointerdown', e => {
  dragging = true; dragId = e.pointerId; lx = e.clientX; ly = e.clientY; dragDist = 0; canvas.setPointerCapture(e.pointerId);
  if (e.pointerType === 'mouse' && e.button === 0) pressStart();
});
canvas.addEventListener('pointermove', e => {
  if (!dragging || e.pointerId !== dragId) return;
  const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; dragDist += Math.abs(dx) + Math.abs(dy);
  if (dragDist > 25) input.cancelCharge = true;
  if (G.view === 'seat') { tyaw = clamp(tyaw - dx * 0.004, -1.3, 1.3); tpitch = clamp(tpitch - dy * 0.003, -0.45, 0.6); }
  else if (G.view === 'fps') { tyaw -= dx * 0.0045; tpitch = clamp(tpitch - dy * 0.0035, -0.9, 0.9); }
});
const endDrag = e => { if (e.pointerId !== dragId) return; dragging = false; if (e.pointerType === 'mouse') pressEnd(); };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
const cb = ui('crashBtn');
cb.addEventListener('pointerdown', e => { e.preventDefault(); cb.setPointerCapture(e.pointerId); pressStart(); });
cb.addEventListener('pointerup', () => pressEnd()); cb.addEventListener('pointercancel', () => pressEnd());
ui('dodgeBtn').addEventListener('pointerdown', e => { e.preventDefault(); onDodge(); });
ui('throwBtn').addEventListener('pointerdown', e => { e.preventDefault(); onThrow(); });
// virtual joystick
(() => {
  const j = ui('joy'), kn = ui('knob'); let id = null, cx = 0, cy = 0;
  j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); const r = j.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; mv(e); });
  const mv = e => { if (e.pointerId !== id) return; let x = (e.clientX - cx) / 50, y = (e.clientY - cy) / 50; const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } input.joy.x = x; input.joy.y = y; kn.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
  j.addEventListener('pointermove', mv);
  const up = e => { if (e.pointerId !== id) return; id = null; input.joy.x = input.joy.y = 0; kn.style.transform = ''; };
  j.addEventListener('pointerup', up); j.addEventListener('pointercancel', up);
})();
window.addEventListener('keydown', e => {
  input.keys[e.code] = true;
  if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyJ') && !e.repeat && G.state !== 'menu') { e.preventDefault(); pressStart(); }
  if (e.code === 'KeyE' && !e.repeat) onThrow();
  if (e.code === 'KeyQ' && !e.repeat) onDodge();
  if (e.code === 'KeyF' && G.view === 'fps') { const t = nearestRunner(); if (t) { const d = t.root.position.clone().sub(player.pos); tyaw = Math.atan2(-d.x, -d.z); } }
  if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', e => { input.keys[e.code] = false; if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyJ') pressEnd(); });
window.addEventListener('blur', () => { input.keys = {}; pressEnd(); });
function togglePause(force) {
  if (['menu', 'victory', 'defeat'].includes(G.state)) return;
  G.paused = force ?? !G.paused;
  ui('pauseOv').classList.toggle('hidden', !G.paused);
  if (ac) G.paused ? ac.suspend() : ac.resume().catch(() => {});
  input.keys = {}; input.down = false;
}
ui('pauseBtn').onclick = () => togglePause();
ui('resumeBtn').onclick = () => togglePause(false);
ui('quitBtn').onclick = () => toMenu();
ui('muteBtn').onclick = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : VOL; ui('muteBtn').textContent = muted ? '🔇' : '🔊'; };
document.addEventListener('visibilitychange', () => { if (document.hidden && !['menu', 'victory', 'defeat'].includes(G.state)) togglePause(true); });
ui('startBtn').onclick = () => { unlockAudio(); startGame(); };

for (const ev of ['pointerdown', 'touchend', 'keydown', 'click']) window.addEventListener(ev, () => { if (!G.paused && G.state !== 'menu') unlockAudio(); else if (G.state === 'menu') { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} } }, true);
ui('soundTip').addEventListener('click', e => { e.stopPropagation(); unlockAudio(); setTimeout(() => { if (ac && ac.state === 'running') ui('soundTip').classList.add('hidden'); }, 300); });
let soundCheckT = 0;
function checkSound(dt) {
  soundCheckT += dt; if (soundCheckT < 0.5) return; soundCheckT = 0;
  const bad = G.state !== 'menu' && !G.paused && !muted && (!ac || ac.state !== 'running');
  ui('soundTip').classList.toggle('hidden', !bad);
}
/* ------------------------------------------------------------------ camera */
const PLAYER_EYE = V(0, PLAYER_SEAT.y + 1.18, PLAYER_SEAT.z + 0.05);
function setCam(p, look) { camera.position.copy(p); camera.lookAt(look); }
function camSeat() {
  yaw = lerp(yaw, tyaw, 0.15); pitch = lerp(pitch, tpitch, 0.15);
  let k = 1;
  if (G.state === 'intro') k = smooth(clamp(G.t / 3.2, 0, 1));
  const from = V(0, 6.5, -14), fromLook = V(0, 1.2, 2);
  const look = V(-Math.sin(yaw), Math.sin(pitch), -Math.cos(yaw)).normalize();
  const p = from.clone().lerp(PLAYER_EYE, k); const l = fromLook.clone().lerp(PLAYER_EYE.clone().addScaledVector(look, 5), k);
  if (k < 1) p.y += Math.sin(k * Math.PI) * 2.5;
  setCam(p, l); player.group.visible = k > 0.85;
}

/* ------------------------------------------------------------------ performance helpers */
const _frustum = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sph = new THREE.Sphere();
function updateFrustum() { camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _frustum.setFromProjectionMatrix(_pm); }
function cullPeople() {
  if (G.view === 'third' || G.state === 'bossIntro' && G.arena) return;
  for (const P of musicians) { _sph.center.copy(P.root.position); _sph.center.y += 0.9; _sph.radius = 1.7; const v = _frustum.intersectsSphere(_sph); if (v && P._vis === false && P.mode === 'down') P.needPose = true; P._vis = v; P.root.visible = v; }
  if (conductor.root.visible || G.state !== 'chase') { _sph.center.copy(conductor.root.position); _sph.center.y += 1; _sph.radius = 1.8; conductor._vis = _frustum.intersectsSphere(_sph); }
}
let frameN = 0;
function adaptQuality(realDt) {
  if (G.paused || document.hidden || realDt > 0.25) return;
  Q.acc += realDt; Q.n++;
  if (Q.n < 90) return;
  const avg = Q.acc / Q.n * 1000; Q.acc = 0; Q.n = 0;
  if (avg > 26) {
    if (Q.pr > 0.75) { Q.pr = Math.max(0.7, Q.pr - 0.15); renderer.setPixelRatio(Q.pr); resize(); }
    else if (Q.shadowEvery < 4) Q.shadowEvery *= 2;
    else if (Q.shadows) { Q.shadows = false; keyLight.castShadow = false; }
  } else if (avg < 14 && Q.pr < Q.maxPr && performance.now() - Q.lastAdj > 4000) { Q.lastAdj = performance.now(); Q.pr = Math.min(Q.maxPr, Q.pr + 0.1); renderer.setPixelRatio(Q.pr); resize(); }
}
/* ------------------------------------------------------------------ main loop */
const clock = new THREE.Clock();
function update(dt) {
  const t = elapsed; let beat = -99, playing = false, loud = false;
  if (input.down) { G.charge = elapsed - input.downT; if (G.state === 'concert' && G.charge > 0.3 && elapsed - input.lastRepeat > 0.14) { input.lastRepeat = elapsed; onCrash(false); } } else G.charge = 0;
  ui('crashBtn').classList.toggle('charging', input.down && G.charge > 0.5 && (G.state === 'chase' || G.state === 'boss') && !input.cancelCharge);
  player.inv = Math.max(0, player.inv - dt); player.dodgeCd = Math.max(0, player.dodgeCd - dt);
  switch (G.state) {
    case 'menu': {
      const a = Math.sin(t * 0.12) * 0.25; setCam(V(Math.sin(a) * 9.6, 2.5, -0.9 + Math.cos(a) * 10.4), V(0, 1.55, -0.9)); player.group.visible = false;
      for (const P of musicians) if (P._vis !== false) animateMusician(P, t, 0, false, false);
      conductor.seated = false; resetPose(conductor); ik(conductor.armR, loc(conductor, -0.28, 0.95, 0.2), loc(conductor, -0.7, 0.9, -0.2)); ik(conductor.armL, loc(conductor, 0.28, 0.95, 0.2), loc(conductor, 0.7, 0.9, -0.2));
      break;
    }
    case 'intro': case 'concert': {
      G.t += dt; if (G.state === 'intro' && G.t > 3.2) { G.state = 'concert'; refreshHud(); }
      beat = trackBeat(); const lb = ((beat % 128) + 128) % 128; playing = beat >= 0; loud = playing && lb >= 64;
      if (playing && Math.floor(beat) !== G.beatPrev) { G.beatPrev = Math.floor(beat); if (G.beatPrev % (loud ? 8 : 16) === 0) timpanist.hit[0] = 0.0001; }
      timpanist.hit = timpanist.hit.map(h => h > 0 ? h + dt : 0);
      G.anger = Math.max(0, G.anger - dt * 0.35);
      if (G.anger > 4.5 && hintKey !== 'hAngry') setHint('hAngry'); else if (G.anger < 2 && hintKey === 'hAngry') setHint(TOUCH ? 'hConcertT' : 'hConcert');
      for (const P of musicians) { if (P.lookDelay > 0) P.lookDelay -= dt; else if (P.lookT > 0) { P.lookT -= dt; P.look = lerp(P.look, 1, 0.22); } else P.look = lerp(P.look, 0, 0.05); if (P._vis !== false) animateMusician(P, t, beat, playing && P.look < 0.6, loud); }
      const C = conductor; C.seated = false; resetPose(C);
      let rh = loc(C, -0.28, 0.95, 0.2), lh = loc(C, 0.28, 0.95, 0.2);
      if (beat > -8 && beat < 0) { const k = smooth(clamp((beat + 8) / 4, 0, 1)); rh = loc(C, -0.3, lerp(0.95, 1.6, k), lerp(0.2, 0.4, k)); lh = loc(C, 0.35, lerp(0.95, 1.45, k), lerp(0.2, 0.4, k)); }
      if (playing) { const q = conductBeat(beat, loud); rh = loc(C, q.x, q.y, q.z); lh = G.anger > 4.5 ? loc(C, 0.3, 1.55, 0.55) : loud ? loc(C, 0.38, 1.45 + Math.sin(beat * Math.PI / 2) * 0.12, 0.38) : loc(C, 0.2, 1.1 + Math.sin(beat * Math.PI / 4) * 0.03, 0.3); worldRotAxis(C.bones.Chest, V(0, 1, 0), Math.sin(beat * Math.PI / 4) * 0.08); }
      if (C.lookT > 0) { C.lookT -= dt; C.look = lerp(C.look || 0, 1, 0.2); } else C.look = lerp(C.look || 0, 0, 0.05);
      if (C.look > 0.01) turnToPlayer(C, C.look, true);
      ik(C.armR, rh, loc(C, -0.7, 0.9, -0.2)); ik(C.armL, lh, loc(C, 0.7, 0.9, -0.2));
      fpsMove(dt, null);
      if (G.state === 'concert' && G.anger >= 9) startConductor();
      break;
    }
    case 'conductor': {
      for (const P of musicians) { if (P.lookT > 0) { P.lookT -= dt; P.look = lerp(P.look, 1, 0.08); } if (P._vis !== false) animateMusician(P, t, 0, false, false); }
      updateConductor(dt);
      const C = G.cond;
      if (!dragging && (C.st === 'windup' || C.st === 'swing' || C.st === 'clamp')) { const hp = conductor.bones.Head.getWorldPosition(V()); const d = hp.clone().sub(player.pos); const want = Math.atan2(-d.x, -d.z); let dy = want - tyaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); tyaw += dy * Math.min(1, dt * 5); tpitch = lerp(tpitch, 0.05, dt * 3); }
      fpsMove(dt, null);
      break;
    }
    case 'chase': case 'chaseEnd': updateChase(dt); break;
    case 'bossIntro': case 'boss': case 'defeat': case 'victory':
      updateBoss(dt); updateHero(dt); if (G.view === 'third' && G.state !== 'bossIntro') camThird();
      if (G.state === 'bossIntro' && !G.arena) updateChase(0);
      break;
  }
  updateBaton();
  if (G.view !== 'third') updatePlayerHands(dt); else player.group.visible = false;
  checkSound(dt);
  updateProj(dt); sparks.update(dt); wsparks.update(dt); updatePapers(dt); updateShocks(dt);
  if (G.state === 'victory') audience.stand = Math.min(1, audience.stand + dt * 0.8);
  updateAudience(t);
  flashLight.intensity *= 0.85; keyLight.intensity = 160 + flashLight.intensity * 8;
  if (G.shake > 0) { camera.rotation.z += (Math.random() - .5) * 0.025 * G.shake; camera.position.y += (Math.random() - .5) * 0.03 * G.shake; G.shake = Math.max(0, G.shake - dt * 2.5); }
}
function frame() {
  const raw = clock.getDelta(); const dt = Math.min(raw, 0.05);
  updateFrustum(); cullPeople();
  if (!G.paused) { elapsed += dt; scheduleMusic(); update(dt); }
  frameN++; if (Q.shadows && frameN % Q.shadowEvery === 0) renderer.shadowMap.needsUpdate = true;
  adaptQuality(raw);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
function resize() { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1 ? 78 : 60; camera.updateProjectionMatrix(); if (glowPoints) glowPoints.material.uniforms.uScale.value = h * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360)); }
window.addEventListener('resize', resize);

/* ------------------------------------------------------------------ boot */
(async function boot() {
  applyLang();
  const n0 = scene.children.length; buildingStatic = true; buildHall(); buildLights(); buildingStatic = false; mergeStatic(n0); finalizeGlows(); resize(); buildPlayer();
  try { await loadModels(p => { document.querySelector('#bar div').style.width = (p * 100) + '%'; }); }
  catch (e) { document.querySelector('#loading div').textContent = 'Error loading models'; console.error(e); return; }
  buildOrchestra(); buildHero(); buildBoss(); resetOrchestra(); buildObstacles();
  ui('loading').style.display = 'none'; ui('startBtn').disabled = false; refreshHud();
  window.__G = { Q, perf: (n = 30) => { const t0 = performance.now(); for (let i = 0; i < n; i++) { updateFrustum(); cullPeople(); update(0.016); } const t1 = performance.now(); for (let i = 0; i < n; i++) renderer.render(scene, camera); const t2 = performance.now(); return { updateMs: +((t1 - t0) / n).toFixed(2), renderMs: +((t2 - t1) / n).toFixed(2), calls: renderer.info.render.calls, tris: renderer.info.render.triangles, vis: musicians.filter(m => m.root.visible).length }; }, suspendAudio: () => ac.suspend(), audio: () => ac ? [ac.state, +ac.currentTime.toFixed(2), master.gain.value] : null, renderTest, look: (a, b) => { tyaw = yaw = a; tpitch = pitch = b; }, step: (sec) => { const n = Math.round(sec / 0.05); for (let i = 0; i < n; i++) { elapsed += 0.05; scheduleMusic(); update(0.05); } return G.state; }, G, startGame, onCrash, pressStart, pressEnd, startConductor, startChase, startBoss, boss, hero, player, musicians, catchMusician, dmgBoss, input, onThrow, onDodge,
    cam: (a, b, c, d, e, f) => { G.debugCam = a === null ? null : [V(a, b, c), V(d, e, f)]; } };
  requestAnimationFrame(frame);
})();
