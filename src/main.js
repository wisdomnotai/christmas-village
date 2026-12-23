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

// On-screen instruction
const hint = document.createElement('div');
hint.textContent = 'Hold to walk • Drag to look';
hint.style.cssText =
  'position:fixed;bottom:40px;width:100%;text-align:center;color:white;font:18px sans-serif;text-shadow:0 2px 6px black;pointer-events:none';
document.body.appendChild(hint);

const walk = createWalk(camera, renderer.domElement, audio.step, () => {
  hint.textContent = 'Tap Santa! 🎅';
  children.userData.start();
});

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
});

// iPhones often only allow sound once the finger lifts
window.addEventListener('pointerup', audio.unlock);

let last = 0;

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
  if (children.userData.singing) audio.playSong();

  renderer.render(scene, camera);
});