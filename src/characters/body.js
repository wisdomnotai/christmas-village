import * as THREE from 'three';

export function createBody(scene, camera) {
  const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const coat = mat('#9e2633'), glove = mat('#1f6b4a'), trousers = mat('#2b3150'), boot = mat('#3a2418');

  function mesh(parent, geometry, material, x, y, z) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  // Arms are attached to the camera, so they stay in view
  const hands = [-1, 1].map((side) => {
    const hand = new THREE.Group();
    mesh(hand, new THREE.CapsuleGeometry(0.06, 0.3, 8, 16), coat, 0, -0.06, 0.2).rotation.x = -1.28;
    mesh(hand, new THREE.SphereGeometry(0.075, 16, 16), glove, 0, 0, 0).scale.set(1, 0.8, 1.3);
    mesh(hand, new THREE.SphereGeometry(0.03, 12, 12), glove, -side * 0.07, 0.01, -0.02);
    camera.add(hand);
    return { hand, side };
  });
  scene.add(camera); // needed so the camera's children are drawn

  // Legs stay on the ground and only turn left and right
  const body = new THREE.Group();
  mesh(body, new THREE.CylinderGeometry(0.2, 0.24, 0.4, 16), coat, 0, 0.98, 0.15);
  const legs = [-1, 1].map((side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, 0.85, 0);
    mesh(hip, new THREE.CapsuleGeometry(0.09, 0.55, 8, 16), trousers, 0, -0.37, 0);
    mesh(hip, new THREE.BoxGeometry(0.18, 0.12, 0.34), boot, 0, -0.78, -0.07);
    body.add(hip);
    return { hip, side };
  });
  scene.add(body);

  let lastX = camera.position.x, lastZ = camera.position.z;
  let walked = 0, strength = 0;

  return function update() {
    const moved = Math.hypot(camera.position.x - lastX, camera.position.z - lastZ);
    lastX = camera.position.x;
    lastZ = camera.position.z;
    walked += moved * 3;
    strength += ((moved > 0.001 ? 1 : 0) - strength) * 0.1; // ease in and out

    const swing = Math.sin(walked) * strength;
    const halfWidth = 0.7 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;

    hands.forEach(({ hand, side }) => {
      hand.position.set(side * Math.min(0.36, halfWidth * 0.72), -0.42 + swing * side * 0.04, -0.7 - swing * side * 0.08);
    });
    legs.forEach(({ hip, side }) => (hip.rotation.x = swing * side * 0.5));

    body.position.set(camera.position.x, 0, camera.position.z);
    body.rotation.y = camera.rotation.y;
  };
}