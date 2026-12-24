import * as THREE from 'three';
import { createScene } from './scene.js';
import { createGround } from './world/ground.js';
import { createTree } from './world/tree.js';
import { createVillage } from './world/house.js';
import { createSnow } from './world/snow.js';
import { createSanta } from './characters/santa.js';
import { createChildren } from './characters/children.js';
import { createCrowd } from './characters/crowd.js';
import { createBody } from './characters/body.js';
import { createAudio } from './audio.js';
import { createWalk } from './walk.js';
import { createShare } from './share.js';
import { createBoxes } from './gifts.js';

// ---------- Setup ----------
const { scene, camera, renderer, updateSky } = createScene();
const audio = createAudio();

function fitScreen() {
  camera.fov = window.innerHeight > window.innerWidth ? 72 : 60;
  camera.updateProjectionMatrix();
}
fitScreen();
window.addEventListener('resize', fitScreen);

// ---------- World and characters ----------
const tree = createTree();
const village = createVillage();
const snow = createSnow();
const santa = createSanta();
const children = createChildren();
const crowd = createCrowd();
scene.add(createGround(), tree, village, snow, santa, children, crowd);
const updateBody = createBody(scene, camera);

const presents = tree.children.filter((child) => child.isGroup);
presents.forEach((present) => (present.position.z = 9));
const boxes = createBoxes(presents);

// ---------- On-screen text ----------
function makeText(position) {
  const el = document.createElement('div');
  el.style.cssText = `position:fixed;${position};left:20px;right:20px;text-align:center;color:white;font:18px system-ui,sans-serif;text-shadow:0 2px 6px black;pointer-events:none`;
  document.body.appendChild(el);
  return el;
}
const hint = makeText('bottom:40px');
const toast = makeText('top:90px');
hint.textContent = 'Use the arrows to walk. Drag to look.';

const name = (new URLSearchParams(window.location.search).get('to') || 'friend').slice(0, 30);
const messages = [
  `${name}, may your jollof be plenty and your wahala be small.`,
  'Plot twist: you are the gift.',
  'May your new year arrive with good news and fat alerts.',
  'Santa checked the list. You’re on the “deserves rest” side.',
];
let toastTimer;

function showMessage(text) {
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.textContent = ''), 4000);
}

// ---------- Controls ----------
let arrived = false;
let started = false;

const walk = createWalk(camera, renderer.domElement, audio.step, () => {
  arrived = true;
  hint.textContent = 'Tap the presents and Santa!';
}, audio);

// The party begins when the visitor opens the surprise
const share = createShare(() => {
  audio.unlock();
  audio.playSong();
  children.userData.start();
  crowd.userData.start();
  started = true;
});

// ---------- Tapping ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let taps = 0;
let last = 0;
let press = null;

renderer.domElement.addEventListener('pointerdown', (e) => {
  audio.unlock();
  press = { id: e.pointerId, x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  audio.unlock();
  if (!press || press.id !== e.pointerId) return;
  const moved = Math.hypot(e.clientX - press.x, e.clientY - press.y);
  press = null;
  if (moved > 10) return; // a drag, not a tap

  pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);

  if (raycaster.intersectObject(santa, true).length) {
    taps++;
    audio.hoHoHo();
    if (taps % 3 === 0) santa.userData.dance();
    else santa.userData.wave();
  }

  presents.forEach((present, i) => {
    if (!raycaster.intersectObject(present, true).length) return;
    present.userData.openedAt = last;
    boxes.open(present);
    if (!share.showGift()) showMessage(messages[i]);
  });
});

// ---------- Fireworks ----------
const fireworks = [];

function launchFirework() {
  const count = 120;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const points = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: new THREE.Color().setHSL(Math.random(), 1, 0.65), size: 0.3, transparent: true, fog: false })
  );
  points.position.set((Math.random() - 0.5) * 18, 9 + Math.random() * 6, -10);
  points.frustumCulled = false;
  const speeds = Array.from({ length: count }, () =>
    new THREE.Vector3().randomDirection().multiplyScalar(2 + Math.random() * 3)
  );
  scene.add(points);
  fireworks.push({ points, speeds, age: 0 });
}

function updateFireworks(delta) {
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i];
    f.age += delta;
    const pos = f.points.geometry.attributes.position;
    f.speeds.forEach((v, j) => {
      v.y -= 2 * delta;
      pos.setXYZ(j, pos.getX(j) + v.x * delta, pos.getY(j) + v.y * delta, pos.getZ(j) + v.z * delta);
    });
    pos.needsUpdate = true;
    f.points.material.opacity = Math.max(0, 1 - f.age / 2);

    if (f.age > 2) {
      scene.remove(f.points);
      f.points.geometry.dispose();
      f.points.material.dispose();
      fireworks.splice(i, 1);
    }
  }
}

// ---------- Game loop ----------
let singingSince = null;
let finaleShown = false;
let nextFirework = 0;
let nextCheer = 0;

renderer.setAnimationLoop((ms) => {
  const time = ms / 1000;
  const delta = Math.min(time - last, 0.05);
  last = time;

  walk(delta);
  updateBody();
  updateSky(time);
  tree.userData.update(time);
  village.userData.update(time);
  snow.userData.update(time);
  santa.userData.update(time);
  children.userData.update(time);
  crowd.userData.update(time, delta);
  boxes.update(delta);

  presents.forEach((present) => {
    const t = time - (present.userData.openedAt ?? -10);
    present.position.y = 0.4 + (t < 1 ? Math.sin(t * Math.PI) * 1.2 : 0);
  });

  if (started && time > nextCheer) {
    if (nextCheer) audio.cheer();
    nextCheer = time + 7;
  }

  // The finale waits until the visitor has reached the singers
  if (arrived && children.userData.singing) {
    if (singingSince === null) singingSince = time;

    if (!finaleShown && time - singingSince > 10) {
      finaleShown = true;
      hint.remove();
      santa.userData.dance();
      share.showFinale();
    }
  }

  if (finaleShown && time > nextFirework) {
    launchFirework();
    nextFirework = time + 0.8;
  }
  updateFireworks(delta);

  renderer.render(scene, camera);
});