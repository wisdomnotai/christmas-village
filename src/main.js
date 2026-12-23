import * as THREE from 'three';
import { createScene } from './scene.js';
import { createGround } from './world/ground.js';
import { createTree } from './world/tree.js';
import { createVillage } from './world/house.js';
import { createSnow } from './world/snow.js';
import { createSanta } from './characters/santa.js';
import { createChildren } from './characters/children.js';
import { createAudio } from './audio.js';
import { createWalk } from './walk.js';
import { createShare } from './share.js';

const { scene, camera, renderer, updateSky } = createScene();
const audio = createAudio();

// Wider view on tall phone screens
if (window.innerHeight > window.innerWidth) {
  camera.fov = 72;
  camera.updateProjectionMatrix();
}

const tree = createTree();
const village = createVillage();
const snow = createSnow();
const santa = createSanta();
const children = createChildren();
scene.add(createGround(), tree, village, snow, santa, children);

// The presents are the groups inside the tree. Move them in front of the singers.
const presents = tree.children.filter((child) => child.isGroup);
presents.forEach((present) => (present.position.z = 9));

// On-screen text
function makeText(position) {
  const el = document.createElement('div');
  el.style.cssText = `position:fixed;${position};left:20px;right:20px;text-align:center;color:white;font:18px sans-serif;text-shadow:0 2px 6px black;pointer-events:none`;
  document.body.appendChild(el);
  return el;
}
const hint = makeText('bottom:40px');
const toast = makeText('top:40px');
hint.textContent = 'Hold to walk • Drag to look';

const name = (new URLSearchParams(window.location.search).get('to') || 'friend').slice(0, 30);
const messages = [
  `${name}, may your home be full of laughter this Christmas 🎄`,
  'You are someone’s favourite gift 🎁',
  'May the new year bring you good news and open doors ✨',
  'Eat well, rest well and enjoy your people ❤️',
];
let toastTimer;

const walk = createWalk(camera, renderer.domElement, audio.step, () => {
  hint.textContent = 'Tap the presents and Santa! 🎅';
  children.userData.start();
});

const share = createShare(() => audio.unlock());

const raycaster = new THREE.Raycaster();
let taps = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  audio.unlock();

  const pointer = new THREE.Vector2(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1
  );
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
    toast.textContent = messages[i];
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.textContent = ''), 4000);
  });
});

// iPhones often only allow sound once the finger lifts
window.addEventListener('pointerup', audio.unlock);

// Fireworks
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
  const speeds = Array.from({ length: count }, () => new THREE.Vector3().randomDirection().multiplyScalar(2 + Math.random() * 3));
  scene.add(points);
  fireworks.push({ points, speeds, age: 0 });
}

function updateFireworks(delta) {
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i];
    f.age += delta;
    const pos = f.points.geometry.attributes.position;
    f.speeds.forEach((v, j) => {
      v.y -= 2 * delta; // gravity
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

let last = 0;
let singingSince = null;
let finaleShown = false;
let nextFirework = 0;

renderer.setAnimationLoop((ms) => {
  const time = ms / 1000;
  const delta = Math.min(time - last, 0.05);
  last = time;

  walk(delta);
  updateSky(time);
  tree.userData.update(time);
  village.userData.update(time);
  snow.userData.update(time);
  santa.userData.update(time);
  children.userData.update(time);

  // A tapped present jumps and spins
  presents.forEach((present) => {
    const t = time - (present.userData.openedAt ?? -10);
    present.position.y = 0.4 + (t < 1 ? Math.sin(t * Math.PI) * 1.2 : 0);
    if (t < 1) present.rotation.y += delta * 8;
  });

  if (children.userData.singing) {
    audio.playSong();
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