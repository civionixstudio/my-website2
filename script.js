/* ============================================================
   ARACHNIS — script.js
   ============================================================ */

'use strict';

/* ---- GSAP Registration ---- */
gsap.registerPlugin(ScrollTrigger, TextPlugin);

/* ---- Lenis Smooth Scroll ---- */
const lenis = new Lenis({
  duration: 1.35,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  smooth: true,
});
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => { lenis.raf(time * 1000); });
gsap.ticker.lagSmoothing(0);

/* ---- Scroll Progress Bar ---- */
const progressBar = document.getElementById('scroll-progress');
lenis.on('scroll', ({ progress }) => {
  progressBar.style.width = (progress * 100) + '%';
});

/* ---- Custom Cursor ---- */
const cursorOuter = document.getElementById('cursor-outer');
const cursorDot   = document.getElementById('cursor-dot');
let cursorX = 0, cursorY = 0;
let outerX = 0, outerY = 0;
let dotX = 0, dotY = 0;
const outerSpeed = 0.1, dotSpeed = 0.25;

document.addEventListener('mousemove', (e) => {
  cursorX = e.clientX;
  cursorY = e.clientY;
});

(function animateCursor() {
  outerX += (cursorX - outerX) * outerSpeed;
  outerY += (cursorY - outerY) * outerSpeed;
  dotX   += (cursorX - dotX)   * dotSpeed;
  dotY   += (cursorY - dotY)   * dotSpeed;
  cursorOuter.style.left = outerX + 'px';
  cursorOuter.style.top  = outerY + 'px';
  cursorDot.style.left   = dotX + 'px';
  cursorDot.style.top    = dotY + 'px';
  requestAnimationFrame(animateCursor);
})();

/* Magnetic elements */
document.querySelectorAll('[data-magnetic]').forEach(el => {
  const strength = 0.35;
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) * strength;
    const dy = (e.clientY - cy) * strength;
    gsap.to(el, { x: dx, y: dy, duration: .4, ease: 'power2.out' });
  });
  el.addEventListener('mouseleave', () => {
    gsap.to(el, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' });
  });
});

/* ---- Navigation ---- */
const nav        = document.getElementById('nav');
const navBurger  = document.getElementById('navBurger');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

navBurger.addEventListener('click', () => {
  navBurger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
  document.body.classList.toggle('menu-open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navBurger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.classList.remove('menu-open');
  });
});

/* ============================================================
   HERO — THREE.JS SCENE
   ============================================================ */
(function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || !window.THREE) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  scene.fog    = new THREE.FogExp2(0x010308, 0.012);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 30);

  /* -- Skyline Buildings -- */
  const buildingMat = new THREE.MeshStandardMaterial({
    color: 0x030B18,
    metalness: 0.8,
    roughness: 0.4,
    emissive: 0x010508,
    emissiveIntensity: 0.5,
  });

  const buildings = [];
  const buildingData = [
    { x: -30, w: 6, h: 35, d: 4 },
    { x: -22, w: 4, h: 50, d: 3 },
    { x: -15, w: 8, h: 28, d: 5 },
    { x: -6,  w: 5, h: 60, d: 4 },
    { x:  2,  w: 9, h: 42, d: 6 },
    { x: 12,  w: 4, h: 55, d: 3 },
    { x: 18,  w: 6, h: 38, d: 4 },
    { x: 26,  w: 5, h: 65, d: 4 },
    { x: 33,  w: 7, h: 30, d: 5 },
    { x: -36, w: 5, h: 44, d: 3 },
    { x: 38,  w: 4, h: 48, d: 3 },
  ];
  buildingData.forEach(b => {
    const geo  = new THREE.BoxGeometry(b.w, b.h, b.d);
    const mesh = new THREE.Mesh(geo, buildingMat.clone());
    mesh.position.set(b.x, -20 + b.h / 2 - 25, -20);
    scene.add(mesh);
    buildings.push(mesh);

    /* Window lights */
    const winGeo = new THREE.PlaneGeometry(b.w - 1, b.h - 2);
    const winMat = new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? 0x0050A0 : 0x200008,
      transparent: true,
      opacity: 0.08,
    });
    const wins = new THREE.Mesh(winGeo, winMat);
    wins.position.copy(mesh.position);
    wins.position.z += b.d / 2 + 0.05;
    scene.add(wins);
  });

  /* -- Particle Web -- */
  const particleCount = 600;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 120;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 10;
  }
  const partGeo = new THREE.BufferGeometry();
  partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const partMat = new THREE.PointsMaterial({
    color: 0xE3000F,
    size: 0.15,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(partGeo, partMat);
  scene.add(particles);

  /* Blue particles */
  const bPositions = new Float32Array(400 * 3);
  for (let i = 0; i < 400; i++) {
    bPositions[i * 3]     = (Math.random() - 0.5) * 120;
    bPositions[i * 3 + 1] = (Math.random() - 0.5) * 80;
    bPositions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 10;
  }
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPositions, 3));
  const bMat = new THREE.PointsMaterial({ color: 0x0080FF, size: 0.12, transparent: true, opacity: 0.4, sizeAttenuation: true });
  const bParticles = new THREE.Points(bGeo, bMat);
  scene.add(bParticles);

  /* -- Glowing Web Lines -- */
  const webLineMat = new THREE.LineBasicMaterial({ color: 0xE3000F, transparent: true, opacity: 0.15 });
  const webLineGroup = new THREE.Group();
  const origin = new THREE.Vector3(0, 10, 0);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const end = new THREE.Vector3(Math.cos(angle) * 50, Math.sin(angle) * 30 - 10, -5);
    const pts = [];
    for (let t = 0; t <= 1; t += 0.02) {
      pts.push(new THREE.Vector3(
        origin.x + (end.x - origin.x) * t,
        origin.y + (end.y - origin.y) * t,
        origin.z + (end.z - origin.z) * t
      ));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    webLineGroup.add(new THREE.Line(lineGeo, webLineMat));
  }
  scene.add(webLineGroup);

  /* -- Lights -- */
  scene.add(new THREE.AmbientLight(0x040818, 1));
  const redLight  = new THREE.PointLight(0xE3000F, 3, 60);
  const blueLight = new THREE.PointLight(0x0080FF, 2, 60);
  redLight.position.set(-20, 20, 10);
  blueLight.position.set(20, 10, 10);
  scene.add(redLight, blueLight);

  /* -- Rain -- */
  const rainCount = 1500;
  const rainPos   = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3]     = (Math.random() - 0.5) * 100;
    rainPos[i * 3 + 1] = (Math.random() - 0.5) * 80 + 20;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 60 - 5;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0x4488AA, size: 0.08, transparent: true, opacity: 0.3 });
  const rain    = new THREE.Points(rainGeo, rainMat);
  scene.add(rain);

  /* -- Mouse Parallax -- */
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* -- Resize -- */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }, { passive: true });

  /* -- Animation Loop -- */
  const clock = new THREE.Clock();
  function heroLoop() {
    requestAnimationFrame(heroLoop);
    const t = clock.getElapsedTime();

    targetX += (mouseX * 3 - targetX) * 0.04;
    targetY += (-mouseY * 2 - targetY) * 0.04;
    camera.position.x = targetX;
    camera.position.y = targetY;
    camera.lookAt(0, 0, 0);

    particles.rotation.y  = t * 0.03;
    bParticles.rotation.y = -t * 0.025;
    particles.rotation.x  = Math.sin(t * 0.1) * 0.05;

    webLineGroup.rotation.z = t * 0.008;
    webLineGroup.rotation.y = Math.sin(t * 0.15) * 0.1;

    /* Rain fall */
    const rp = rain.geometry.attributes.position.array;
    for (let i = 1; i < rainCount * 3; i += 3) {
      rp[i] -= 0.3 + Math.random() * 0.1;
      if (rp[i] < -40) rp[i] = 40;
    }
    rain.geometry.attributes.position.needsUpdate = true;

    /* Light pulsing */
    redLight.intensity  = 2 + Math.sin(t * 1.2) * 0.8;
    blueLight.intensity = 1.5 + Math.cos(t * 0.9) * 0.5;

    renderer.render(scene, camera);
  }
  heroLoop();
})();

/* ---- Hero Content Animations ---- */
(function heroIntro() {
  const tl = gsap.timeline({ delay: 0.3 });
  tl.to('#heroEyebrow', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
    .to('.title-line', {
      opacity: 1,
      y: 0,
      duration: 0.9,
      stagger: 0.15,
      ease: 'power3.out'
    }, '-=0.4')
    .to('#heroSub', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.3')
    .to('#heroButtons', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.2')
    .to('#heroStats', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.1');
})();

/* ---- Counter Animation ---- */
function animateCounter(el, target, suffix, duration = 2) {
  const isDecimal = String(target).includes('.');
  const obj = { val: 0 };
  gsap.to(obj, {
    val: target,
    duration,
    ease: 'power2.out',
    onUpdate: () => {
      el.textContent = isDecimal ? obj.val.toFixed(1) : Math.round(obj.val).toLocaleString();
    }
  });
}
ScrollTrigger.create({
  trigger: '#heroStats',
  start: 'top 80%',
  once: true,
  onEnter: () => {
    document.querySelectorAll('.stat-num').forEach(el => {
      const t = parseFloat(el.dataset.count);
      animateCounter(el, t, '', 2);
    });
  }
});

/* ---- Scroll-Reveal Helper ---- */
function revealOnScroll(selector, options = {}) {
  document.querySelectorAll(selector).forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: options.start || 'top 85%',
      once: true,
      onEnter: () => el.classList.add('revealed'),
    });
  });
}
revealOnScroll('[data-reveal]');

/* ============================================================
   STORY SECTION
   ============================================================ */
/* Parallax story bg */
gsap.to('.story-bg-parallax', {
  y: -80,
  scrollTrigger: { trigger: '.section-story', scrub: 1.5 }
});

/* Story orb mouse follow */
const storyOrb = document.getElementById('storyOrb');
if (storyOrb) {
  document.addEventListener('mousemove', (e) => {
    const rx = (e.clientX / window.innerWidth - 0.5) * 12;
    const ry = (e.clientY / window.innerHeight - 0.5) * 8;
    gsap.to(storyOrb, { rotationY: rx, rotationX: -ry, duration: 1, ease: 'power2.out', transformPerspective: 800 });
  });
}

/* Story particles */
(function storyParticles() {
  const container = document.getElementById('storyParticles');
  if (!container) return;
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('div');
    p.style.cssText = `
      position:absolute;
      width:${1 + Math.random() * 2}px;
      height:${1 + Math.random() * 2}px;
      background:${Math.random() > 0.5 ? '#E3000F' : '#0080FF'};
      border-radius:50%;
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      opacity:${0.2 + Math.random() * 0.4};
      box-shadow:0 0 6px ${Math.random() > 0.5 ? '#E3000F' : '#0080FF'};
    `;
    container.appendChild(p);
    gsap.to(p, {
      y: -40 - Math.random() * 60,
      x: (Math.random() - 0.5) * 30,
      opacity: 0,
      duration: 3 + Math.random() * 4,
      repeat: -1,
      delay: Math.random() * 5,
      ease: 'none',
    });
  }
})();

/* ============================================================
   POWERS SECTION
   ============================================================ */
document.querySelectorAll('[data-power-card]').forEach(card => {
  ScrollTrigger.create({
    trigger: card,
    start: 'top 85%',
    once: true,
    onEnter: () => card.classList.add('revealed'),
  });

  /* 3D tilt */
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    const rx = ((e.clientY - cy) / (rect.height / 2)) * 8;
    const ry = ((e.clientX - cx) / (rect.width  / 2)) * 8;
    gsap.to(card, { rotationX: -rx, rotationY: ry, duration: .4, ease: 'power2.out', transformPerspective: 800 });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { rotationX: 0, rotationY: 0, duration: .8, ease: 'elastic.out(1,.4)' });
  });
});

/* ============================================================
   SUIT SECTION — Three.js
   ============================================================ */
(function initSuitCanvas() {
  const canvas = document.getElementById('suitCanvas');
  if (!canvas || !window.THREE) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  function resize() {
    const w = canvas.parentElement.offsetWidth;
    const h = canvas.parentElement.offsetHeight || 700;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.z = 20;

  /* Floating orb particles */
  const count = 300;
  const pos   = new Float32Array(count * 3);
  const phi   = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = phi * i;
    pos[i * 3]     = r * Math.cos(t) * 7;
    pos[i * 3 + 1] = y * 7;
    pos[i * 3 + 2] = r * Math.sin(t) * 7;
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sMat = new THREE.PointsMaterial({ color: 0x0080FF, size: 0.12, transparent: true, opacity: 0.7 });
  const sphere = new THREE.Points(sGeo, sMat);
  scene.add(sphere);

  /* Rings */
  [8, 6, 4].forEach((r, i) => {
    const ringGeo = new THREE.RingGeometry(r - 0.05, r + 0.05, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: i === 0 ? 0x0080FF : 0xE3000F,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2 + (i * 0.3);
    ring.userData.speed = 0.005 + i * 0.003;
    scene.add(ring);
  });

  scene.add(new THREE.AmbientLight(0x010305, 1));
  const sRedL  = new THREE.PointLight(0xE3000F, 2, 30);
  const sBlueL = new THREE.PointLight(0x0080FF, 2, 30);
  sRedL.position.set(-10, 5, 5);
  sBlueL.position.set(10, -5, 5);
  scene.add(sRedL, sBlueL);

  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* Mouse interaction */
  let smx = 0, smy = 0;
  document.addEventListener('mousemove', (e) => {
    smx = (e.clientX / window.innerWidth - 0.5) * 2;
    smy = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  const clock = new THREE.Clock();
  function suitLoop() {
    requestAnimationFrame(suitLoop);
    const t = clock.getElapsedTime();
    sphere.rotation.y = t * 0.2 + smx * 0.3;
    sphere.rotation.x = smy * 0.2;
    scene.children.forEach(ch => {
      if (ch.userData.speed) ch.rotation.y = t * ch.userData.speed * 10;
    });
    sRedL.intensity  = 2 + Math.sin(t * 1.5) * 0.5;
    sBlueL.intensity = 2 + Math.cos(t * 1.1) * 0.5;
    renderer.render(scene, camera);
  }
  suitLoop();
})();

/* Suit web lines */
(function buildSuitWebLines() {
  const el = document.getElementById('suitWebLines');
  if (!el) return;
  el.innerHTML = '';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 420 420');
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  const cx = 210, cy = 210;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const x2 = cx + Math.cos(angle) * 190;
    const y2 = cy + Math.sin(angle) * 190;
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', cx); line.setAttribute('y1', cy);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    line.setAttribute('stroke', 'rgba(227,0,15,0.2)');
    line.setAttribute('stroke-width', '0.8');
    svg.appendChild(line);
  }
  [40, 80, 130, 190].forEach(r => {
    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', cx); circle.setAttribute('cy', cy);
    circle.setAttribute('r', r);
    circle.setAttribute('stroke', 'rgba(0,128,255,0.15)');
    circle.setAttribute('stroke-width', '0.8');
    circle.setAttribute('fill', 'none');
    svg.appendChild(circle);
  });
  el.appendChild(svg);
})();

/* Suit spec reveals */
document.querySelectorAll('[data-spec]').forEach((li, i) => {
  ScrollTrigger.create({
    trigger: li,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.from(li, { opacity: 0, x: -30, duration: .7, delay: i * 0.15, ease: 'power3.out' });
    }
  });
});

/* ============================================================
   TIMELINE
   ============================================================ */
document.querySelectorAll('[data-tl]').forEach(item => {
  const card = item.querySelector('.tl-card');
  ScrollTrigger.create({
    trigger: item,
    start: 'top 80%',
    once: true,
    onEnter: () => card && card.classList.add('revealed'),
  });
});

/* ============================================================
   GALLERY — 3D Tilt
   ============================================================ */
document.querySelectorAll('[data-gallery-card]').forEach(card => {
  ScrollTrigger.create({
    trigger: card,
    start: 'top 90%',
    once: true,
    onEnter: () => gsap.from(card, { opacity: 0, y: 50, scale: 0.95, duration: 0.9, ease: 'power3.out' }),
  });
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    const rx = ((e.clientY - cy) / (rect.height / 2)) * 6;
    const ry = ((e.clientX - cx) / (rect.width  / 2)) * 6;
    gsap.to(card, { rotationX: -rx, rotationY: ry, duration: .4, ease: 'power2.out', transformPerspective: 1200 });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { rotationX: 0, rotationY: 0, duration: .8, ease: 'elastic.out(1,.4)' });
  });
});

/* Gallery cinematic bg particles */
document.querySelectorAll('.gc-bg').forEach(bg => {
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    const size = 1 + Math.random() * 3;
    p.style.cssText = `
      position:absolute;
      width:${size}px;height:${size}px;
      border-radius:50%;
      background:${Math.random() > 0.5 ? '#E3000F' : '#0080FF'};
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      pointer-events:none;
      z-index:2;
      opacity:0;
    `;
    bg.parentElement.appendChild(p);
    gsap.to(p, {
      opacity: 0.4 + Math.random() * 0.3,
      y: -20 - Math.random() * 40,
      duration: 2 + Math.random() * 3,
      repeat: -1,
      yoyo: true,
      delay: Math.random() * 4,
      ease: 'sine.inOut',
    });
  }
});

/* ============================================================
   VIDEO SECTION
   ============================================================ */
let vpPlaying = false;
let vpInterval = null;
let vpProgress = 0;
const totalSeconds = 48 * 60 + 32;

const vpPlayPause = document.getElementById('vpPlayPause');
const vpPlayBtn   = document.getElementById('vpPlayBtn');
const vpFill      = document.getElementById('vpProgressFill');
const vpHead      = document.getElementById('vpProgressHead');
const vpEq        = document.getElementById('vpEq');

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}

function vpToggle() {
  vpPlaying = !vpPlaying;
  if (vpPlaying) {
    vpPlayPause.textContent = '⏸ PAUSE';
    vpEq.classList.add('active');
    vpPlayBtn.style.opacity = '0';
    vpInterval = setInterval(() => {
      vpProgress += 0.1;
      const pct = (vpProgress / totalSeconds) * 100;
      vpFill.style.width = pct + '%';
      vpHead.style.left  = pct + '%';
      document.querySelector('.vp-time').textContent =
        `${formatTime(vpProgress)} / 48:32`;
      if (vpProgress >= totalSeconds) {
        vpProgress = 0;
        vpPlaying = false;
        vpPlayPause.textContent = '▶ PLAY';
        vpEq.classList.remove('active');
        vpPlayBtn.style.opacity = '1';
        clearInterval(vpInterval);
      }
    }, 100);
  } else {
    vpPlayPause.textContent = '▶ PLAY';
    vpEq.classList.remove('active');
    vpPlayBtn.style.opacity = '1';
    clearInterval(vpInterval);
  }
}
vpPlayPause && vpPlayPause.addEventListener('click', vpToggle);
vpPlayBtn   && vpPlayBtn.addEventListener('click', vpToggle);

/* Video bg web lines */
(function buildVpWebLines() {
  const el = document.getElementById('vpWebLines');
  if (!el) return;
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0.12;';
  svg.setAttribute('viewBox', '0 0 1200 675');
  const cx = 600, cy = 337;
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', cx); line.setAttribute('y1', cy);
    line.setAttribute('x2', cx + Math.cos(angle) * 700);
    line.setAttribute('y2', cy + Math.sin(angle) * 500);
    line.setAttribute('stroke', '#E3000F');
    line.setAttribute('stroke-width', '0.6');
    svg.appendChild(line);
  }
  [80,160,260,380,520].forEach(r => {
    const c = document.createElementNS(svgNS, 'ellipse');
    c.setAttribute('cx', cx); c.setAttribute('cy', cy);
    c.setAttribute('rx', r * 1.4); c.setAttribute('ry', r);
    c.setAttribute('stroke', '#E3000F');
    c.setAttribute('stroke-width', '0.5');
    c.setAttribute('fill', 'none');
    svg.appendChild(c);
  });
  el.appendChild(svg);
})();

/* ============================================================
   FAQ ACCORDION
   ============================================================ */
document.querySelectorAll('[data-faq]').forEach(item => {
  const question = item.querySelector('.faq-question');
  question.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('[data-faq].open').forEach(o => o.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ============================================================
   NEWSLETTER
   ============================================================ */
const nlInput  = document.getElementById('nlInput');
const nlSubmit = document.getElementById('nlSubmit');
if (nlInput && nlSubmit) {
  nlInput.addEventListener('focus', () => {
    gsap.to('#newsletterCard', { boxShadow: '0 0 60px rgba(0,128,255,0.12)', duration: .5 });
  });
  nlInput.addEventListener('blur', () => {
    gsap.to('#newsletterCard', { boxShadow: 'none', duration: .5 });
  });
  nlSubmit.addEventListener('click', () => {
    const val = nlInput.value.trim();
    if (!val || !val.includes('@')) {
      gsap.to(nlInput, { x: [-6,6,-4,4,-2,0], duration: .4, ease: 'power2.out' });
      return;
    }
    gsap.to(nlSubmit.querySelector('.btn-text'), {
      opacity: 0, y: -10, duration: .2,
      onComplete: () => {
        nlSubmit.querySelector('.btn-text').textContent = 'ACCESS GRANTED ◈';
        gsap.to(nlSubmit.querySelector('.btn-text'), { opacity: 1, y: 0, duration: .3 });
        gsap.to(nlSubmit, { boxShadow: '0 0 30px rgba(0,128,255,0.5)', duration: .5 });
      }
    });
    nlInput.value = '';
  });
  nlInput.addEventListener('keydown', e => { if (e.key === 'Enter') nlSubmit.click(); });
}

/* Newsletter web bg */
(function buildNlWeb() {
  const el = document.getElementById('nlWebBg');
  if (!el) return;
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  svg.setAttribute('viewBox', '0 0 1300 500');
  const cx = 650, cy = 250;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1',cx); line.setAttribute('y1',cy);
    line.setAttribute('x2', cx + Math.cos(a)*800);
    line.setAttribute('y2', cy + Math.sin(a)*600);
    line.setAttribute('stroke','#E3000F');
    line.setAttribute('stroke-width','0.8');
    svg.appendChild(line);
  }
  [60,120,200,300,440].forEach(r => {
    const c = document.createElementNS(svgNS,'ellipse');
    c.setAttribute('cx',cx); c.setAttribute('cy',cy);
    c.setAttribute('rx',r*2); c.setAttribute('ry',r);
    c.setAttribute('stroke','#E3000F'); c.setAttribute('stroke-width','0.7');
    c.setAttribute('fill','none');
    svg.appendChild(c);
  });
  el.appendChild(svg);
  gsap.to(svg, { rotation: 360, duration: 80, repeat: -1, ease: 'none', transformOrigin: '650px 250px' });
})();

/* ============================================================
   FOOTER GRID
   ============================================================ */
(function buildFooterGrid() {
  const el = document.getElementById('footerGrid');
  if (!el) return;
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0.4;';
  svg.setAttribute('viewBox', '0 0 1300 600');
  /* Glow dots at intersections */
  for (let x = 0; x <= 1300; x += 40) {
    for (let y = 0; y <= 600; y += 40) {
      if (Math.random() > 0.92) {
        const c = document.createElementNS(svgNS, 'circle');
        c.setAttribute('cx', x); c.setAttribute('cy', y);
        c.setAttribute('r', '1.5');
        c.setAttribute('fill', Math.random() > 0.5 ? '#E3000F' : '#0080FF');
        c.setAttribute('opacity', String(0.4 + Math.random() * 0.5));
        svg.appendChild(c);
        gsap.to(c, { opacity: 0.1, duration: 1 + Math.random() * 2, repeat: -1, yoyo: true, delay: Math.random() * 3, ease: 'sine.inOut' });
      }
    }
  }
  el.appendChild(svg);
})();

/* ============================================================
   SECTION REVEAL (generic)
   ============================================================ */
ScrollTrigger.batch('[data-reveal]', {
  onEnter: (elements) => {
    gsap.to(elements, { opacity: 1, y: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out' });
  },
  start: 'top 85%',
});

/* ============================================================
   PARALLAX ELEMENTS
   ============================================================ */
gsap.to('.hero-web-bg', {
  y: -150,
  ease: 'none',
  scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1 },
});

/* Suit section parallax */
gsap.from('.suit-main-orb', {
  y: 60, opacity: 0,
  scrollTrigger: { trigger: '.section-suit', start: 'top 70%', toggleActions: 'play none none none' },
  duration: 1.2, ease: 'power3.out',
});

/* ============================================================
   BUTTON RIPPLE EFFECTS
   ============================================================ */
document.querySelectorAll('.btn-primary, .btn-secondary, .btn-glow').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height) * 2.5;
    ripple.style.cssText = `
      position:absolute;
      left:${e.clientX - rect.left - size/2}px;
      top:${e.clientY - rect.top - size/2}px;
      width:${size}px; height:${size}px;
      background:rgba(255,255,255,0.12);
      border-radius:50%;
      transform:scale(0);
      pointer-events:none;
      z-index:5;
    `;
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);
    gsap.to(ripple, { scale: 1, opacity: 0, duration: 0.6, ease: 'power2.out', onComplete: () => ripple.remove() });
  });
});

/* ============================================================
   AMBIENT HUD TICKER (Suit section)
   ============================================================ */
(function hudTicker() {
  const hudVals = {
    'CORE TEMP': () => `${(36 + Math.random()).toFixed(1)}°C`,
    'POWER':     () => `${(93 + Math.random() * 3).toFixed(1)}%`,
    'ALTITUDE':  () => `${(840 + Math.random() * 10).toFixed(0)}m`,
  };
  setInterval(() => {
    document.querySelectorAll('.hud-el').forEach(el => {
      const label = el.querySelector('.hud-label')?.textContent;
      const fn = hudVals[label];
      if (fn) {
        const valEl = el.querySelector('.hud-val:not(.red)');
        if (valEl) {
          gsap.to(valEl, { opacity: 0, duration: .15, onComplete: () => {
            valEl.textContent = fn();
            gsap.to(valEl, { opacity: 1, duration: .15 });
          }});
        }
      }
    });
  }, 2500);
})();

/* ============================================================
   HERO RAIN CANVAS (2D)
   ============================================================ */
(function heroRain2D() {
  const container = document.getElementById('heroRain');
  if (!container) return;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let W, H, drops;

  function setup() {
    W = canvas.width  = container.offsetWidth;
    H = canvas.height = container.offsetHeight;
    drops = Array.from({ length: 150 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      speed: 6 + Math.random() * 10,
      len: 8 + Math.random() * 16,
      opacity: 0.04 + Math.random() * 0.1,
    }));
  }
  setup();
  window.addEventListener('resize', setup, { passive: true });

  function drawRain() {
    ctx.clearRect(0, 0, W, H);
    drops.forEach(d => {
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 1, d.y + d.len);
      ctx.strokeStyle = `rgba(100,160,220,${d.opacity})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      d.y += d.speed;
      d.x -= 0.5;
      if (d.y > H || d.x < 0) { d.y = -d.len; d.x = Math.random() * W; }
    });
    requestAnimationFrame(drawRain);
  }
  drawRain();
})();

/* ============================================================
   GSAP ScrollTrigger PIN for story section camera
   ============================================================ */
ScrollTrigger.create({
  trigger: '.section-story',
  start: 'top 60%',
  onEnter: () => {
    gsap.from('.story-text-col', { opacity: 0, x: -60, duration: 1, ease: 'power3.out' });
    gsap.from('.story-visual-col', { opacity: 0, x: 60, duration: 1, ease: 'power3.out', delay: .2 });
  },
  once: true,
});

/* ============================================================
   GSAP TEXT GLOW HOVER on section titles
   ============================================================ */
document.querySelectorAll('.section-title em').forEach(em => {
  em.addEventListener('mouseenter', () => gsap.to(em, { filter: 'drop-shadow(0 0 30px rgba(227,0,15,0.8))', duration: .4 }));
  em.addEventListener('mouseleave', () => gsap.to(em, { filter: 'drop-shadow(0 0 20px rgba(227,0,15,0.4))', duration: .4 }));
});

/* ============================================================
   FOOTER SOCIAL ICONS HOVER
   ============================================================ */
document.querySelectorAll('.social-icon').forEach(icon => {
  icon.addEventListener('mouseenter', () => gsap.to(icon, { y: -4, duration: .3, ease: 'power2.out' }));
  icon.addEventListener('mouseleave', () => gsap.to(icon, { y: 0, duration: .4, ease: 'elastic.out(1,.5)' }));
});

/* ============================================================
   SCROLL TRIGGER BATCH for power cards
   ============================================================ */
ScrollTrigger.batch('[data-power-card]', {
  onEnter: (els) => {
    gsap.from(els, {
      opacity: 0, y: 60, stagger: 0.1,
      duration: 0.9, ease: 'power3.out',
    });
  },
  start: 'top 85%',
});

/* ============================================================
   NAV LINKS SMOOTH SCROLL
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70, duration: 1.5 });
    }
  });
});

/* ============================================================
   ORBS PARTICLE ANIMATION
   ============================================================ */
(function orbParticles() {
  const container = document.getElementById('orbParticles');
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    const size = 2 + Math.random() * 3;
    p.style.cssText = `
      position:absolute;
      width:${size}px;height:${size}px;
      border-radius:50%;
      background:${Math.random() > 0.5 ? '#E3000F' : '#0080FF'};
      box-shadow:0 0 ${size * 3}px ${Math.random() > 0.5 ? '#E3000F' : '#0080FF'};
      left:50%;top:50%;
      transform:translate(-50%,-50%);
      pointer-events:none;
    `;
    container.appendChild(p);
    const angle  = Math.random() * Math.PI * 2;
    const radius = 60 + Math.random() * 100;
    gsap.to(p, {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      opacity: 0,
      duration: 2 + Math.random() * 3,
      repeat: -1,
      delay: Math.random() * 3,
      ease: 'power1.out',
      yoyo: false,
    });
  }
})();

/* ============================================================
   PERFORMANCE — pause Three.js when not visible
   ============================================================ */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) lenis.stop();
  else lenis.start();
});

/* ============================================================
   INITIAL PAGE LOAD ANIMATIONS
   ============================================================ */
window.addEventListener('load', () => {
  gsap.to('body', { opacity: 1, duration: 0.5 });
  ScrollTrigger.refresh();
});

console.log('%cARACHNIS NETWORK — ONLINE', 'color:#E3000F;font-size:14px;font-weight:bold;');
console.log('%cNEXUS CITY GRID CONNECTED', 'color:#0080FF;font-size:11px;');
