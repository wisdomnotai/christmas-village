import * as THREE from 'three';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });

function add(parent, geometry, color, x, y, z) {
  const mesh = new THREE.Mesh(geometry, mat(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

const ball = (r) => new THREE.SphereGeometry(r, 24, 24);

export function createSanta() {
  const santa = new THREE.Group();
  const body = new THREE.Group();
  santa.add(body);

  const red = '#c8323c';
  const white = '#f7f7ff';
  const black = '#1c1c24';
  const skin = '#f2b99a';

  // Legs, belly, belt and buttons
  [-0.3, 0.3].forEach((x) => {
    add(body, new THREE.CylinderGeometry(0.2, 0.22, 0.6, 12), red, x, 0.45, 0);
    add(body, ball(0.25), black, x, 0.18, 0.1).scale.set(1, 0.7, 1.4);
  });
  const belly = add(body, ball(0.75), red, 0, 1.25, 0);
  add(body, new THREE.CylinderGeometry(0.75, 0.75, 0.18, 32), black, 0, 1.12, 0);
  add(body, new THREE.BoxGeometry(0.28, 0.22, 0.1), '#ffd23f', 0, 1.12, 0.75);
  [1.4, 1.65].forEach((y) => add(body, ball(0.07), white, 0, y, 0.73));

  // Head
  const head = new THREE.Group();
  head.position.y = 2.2;
  body.add(head);
  add(head, ball(0.45), skin, 0, 0, 0);
  add(head, ball(0.12), '#e8796b', 0, -0.02, 0.45);
  const eyes = [-0.16, 0.16].map((x) => add(head, ball(0.06), black, x, 0.12, 0.42));
  add(head, ball(0.38), white, 0, -0.34, 0.22).scale.set(1.1, 1, 0.7);
  [-0.14, 0.14].forEach((x) => add(head, ball(0.12), white, x, -0.14, 0.44).scale.set(1.3, 0.7, 0.8));

  // Hat
  const hat = new THREE.Group();
  hat.position.y = 0.32;
  head.add(hat);
  add(hat, new THREE.TorusGeometry(0.37, 0.11, 12, 32), white, 0, 0, 0).rotation.x = Math.PI / 2;
  add(hat, new THREE.ConeGeometry(0.38, 0.8, 24), red, 0, 0.4, 0);
  add(hat, ball(0.13), white, 0, 0.82, 0);

  // Arms: each group is the shoulder, so rotating it swings the whole arm
  const [leftArm, rightArm] = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.65, 1.7, 0);
    add(arm, new THREE.CapsuleGeometry(0.17, 0.55, 8, 16), red, 0, -0.4, 0);
    add(arm, ball(0.2), black, 0, -0.85, 0);
    body.add(arm);
    return arm;
  });

  let now = 0;
  let waveStart = -10;
  let danceStart = -10;

  santa.userData.wave = () => { waveStart = now; };
  santa.userData.dance = () => { danceStart = now; };

  santa.userData.update = (time) => {
    now = time;

    // Idle: breathe, tilt head, blink
    belly.scale.setScalar(1 + Math.sin(time * 2) * 0.025);
    head.rotation.z = Math.sin(time * 1.3) * 0.08;
    hat.rotation.z = Math.sin(time * 1.3 - 0.8) * 0.12;
    eyes.forEach((eye) => (eye.scale.y = time % 3 < 0.12 ? 0.1 : 1));
    leftArm.rotation.z = -0.35;
    rightArm.rotation.z = 0.35;
    body.position.y = 0;
    body.rotation.set(0, 0, 0);

    const w = time - waveStart;
    if (w < 2.5) {
      rightArm.rotation.z = 2.5 + Math.sin(w * 10) * 0.35;
      if (w < 0.5) body.position.y = Math.sin((w / 0.5) * Math.PI) * 0.4; // happy hop
    }

    const d = time - danceStart;
    if (d < 8) {
      body.position.y = Math.abs(Math.sin(d * 6)) * 0.3;
      body.rotation.z = Math.sin(d * 6) * 0.15;
      body.rotation.y = Math.sin(d * 2) * 0.7;
      leftArm.rotation.z = -1.8 + Math.sin(d * 6) * 0.8;
      rightArm.rotation.z = 1.8 + Math.sin(d * 6) * 0.8;
    }
  };

  santa.position.set(-4.5, 0, 0);
  santa.rotation.y = 0.3;
  return santa;
}