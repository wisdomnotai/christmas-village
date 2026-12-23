import { createScene } from './scene.js';

const { scene, camera, renderer, updateSky } = createScene();
renderer.setAnimationLoop((ms) => {
  updateSky(ms / 1000);
  renderer.render(scene, camera);
});