import * as THREE from 'three';
import { createScene } from './scene.js';
import { createGround } from './world/ground.js';
import { createTree } from './world/tree.js';
import { createVillage } from './world/house.js';
import { createSnow } from './world/snow.js';
import { createSanta } from './characters/santa.js';
import { createChildren } from './characters/children.js';

const { scene, camera, renderer, updateSky } = createScene();

const tree = createTree();
const village = createVillage();
const snow = createSnow();
const santa = createSanta();
const children = createChildren();
scene.add(createGround(), tree, village, snow, santa, children);

const raycaster = new THREE.Raycaster();
let taps = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  children.userData.start(); // first tap brings the children out

  const pointer = new THREE.Vector2(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(pointer, camera);

  if (raycaster.intersectObject(santa, true).length) {
    taps++;
    if (taps % 3 === 0) santa.userData.dance();
    else santa.userData.wave();
  }
});

renderer.setAnimationLoop((ms) => {
  const time = ms / 1000;

  updateSky(time);
  tree.userData.update(time);
  village.userData.update(time);
  snow.userData.update(time);
  santa.userData.update(time);
  children.userData.update(time);

  // Temporary camera swing to show the 3D depth
  camera.position.set(Math.sin(time * 0.4) * 10, 4, 18);
  camera.lookAt(0, 4, -6);

  renderer.render(scene, camera);
});

// with the other imports
import { createAudio } from './audio.js';

// below the imports
const audio = createAudio();

// first lines inside the pointerdown listener
audio.unlock();

// inside the Santa "if", after taps++
audio.hoHoHo();

// inside the animation loop
if (children.userData.singing) audio.playSong();