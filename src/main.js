import { createScene } from './scene.js';
import { createGround } from './world/ground.js';

const { scene, camera, renderer, updateSky } = createScene();
scene.add(createGround());

renderer.setAnimationLoop((ms) => {
  updateSky(ms / 1000);
  renderer.render(scene, camera);
});