import { createScene } from './scene.js';
import { createGround } from './world/ground.js';
import { createTree } from './world/tree.js';
import { createVillage } from './world/house.js';

const { scene, camera, renderer, updateSky } = createScene();
const tree = createTree();
scene.add(createGround(), tree);
const village = createVillage();
scene.add(village);

renderer.setAnimationLoop((ms) => {
  const time = ms / 1000;
  updateSky(time);
  tree.userData.update(time);
  village.userData.update(time);

  // Temporary camera swing to show the 3D depth
  camera.position.set(Math.sin(time * 0.4) * 10, 4, 18);
  camera.lookAt(0, 4, -6);

  renderer.render(scene, camera);
});