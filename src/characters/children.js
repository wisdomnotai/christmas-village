import * as THREE from 'three';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
const ball = (r) => new THREE.SphereGeometry(r, 16, 16);

function add(parent, geometry, color, x, y, z) {
  const mesh = new THREE.Mesh(geometry, mat(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function createChild(color, skin) {
  const child = new THREE.Group();
  add(child, new THREE.ConeGeometry(0.42, 0.9, 16), color, 0, 0.6, 0);
  [-0.15, 0.15].forEach((x) => add(child, ball(0.13), '#2b2b3a', x, 0.12, 0.05));
  add(child, ball(0.32), skin, 0, 1.3, 0);
  [-0.11, 0.11].forEach((x) => add(child, ball(0.04), '#1c1c24', x, 1.36, 0.3));
  const mouth = add(child, ball(0.07), '#5a1f24', 0, 1.18, 0.3);
  add(child, new THREE.ConeGeometry(0.3, 0.45, 16), color, 0, 1.73, 0);
  add(child, ball(0.09), '#ffffff', 0, 1.98, 0);

  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.27, 0.95, 0);
    add(arm, new THREE.CapsuleGeometry(0.08, 0.3, 6, 10), color, 0, -0.22, 0);
    child.add(arm);
    return arm;
  });

  child.userData = { mouth, arms };
  return child;
}

export function createChildren() {
  const group = new THREE.Group();
  const door = new THREE.Vector3(8.9, 0, 7.6);
  const looks = [
    ['#c8323c', '#8d5a3b'], ['#2e8b57', '#f2b99a'], ['#3b6fd8', '#6b4029'],
    ['#8a4fd1', '#c68863'], ['#e08a1e', '#7a4a30'],
  ];

  const children = looks.map(([color, skin], i) => {
    const child = createChild(color, skin);
    child.userData.spot = new THREE.Vector3(-1.6 + i * 1.1, 0, 2);
    child.visible = false;
    group.add(child);
    return child;
  });

  let requested = false;
  let startTime = null;

  group.userData.singing = false;
  group.userData.start = () => { requested = true; };

  group.userData.update = (time) => {
    if (!requested) return;
    if (startTime === null) startTime = time;
    let arrived = 0;

    children.forEach((child, i) => {
      const { spot, mouth, arms } = child.userData;
      const t = time - startTime - i * 0.7; // each child leaves a bit later
      if (t < 0) return;
      child.visible = true;

      const progress = Math.min((t * 2.5) / door.distanceTo(spot), 1);
      child.position.lerpVectors(door, spot, progress);

      if (progress < 1) {
        // Walking
        child.rotation.y = Math.atan2(spot.x - door.x, spot.z - door.z);
        child.position.y = Math.abs(Math.sin(t * 9)) * 0.12;
        arms[0].rotation.x = Math.sin(t * 9) * 0.7;
        arms[1].rotation.x = -Math.sin(t * 9) * 0.7;
      } else {
        // Singing
        arrived++;
        child.rotation.set(0, 0, Math.sin(time * 3 + i) * 0.1);
        child.position.y = Math.abs(Math.sin(time * 6 + i)) * 0.08;
        mouth.scale.y = 0.4 + Math.abs(Math.sin(time * 7 + i)) * 1.4;
        arms[0].rotation.set(-0.8, 0, -0.5 - Math.sin(time * 3) * 0.3);
        arms[1].rotation.set(-0.8, 0, 0.5 + Math.sin(time * 3) * 0.3);
      }
    });

    group.userData.singing = arrived === children.length;
  };

  return group;
}