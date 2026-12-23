import * as THREE from 'three';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true });
const windowMaterial = new THREE.MeshBasicMaterial({ color: '#ffd27a' });

function box(w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}

function createHouse(color) {
  const house = new THREE.Group();
  house.add(box(4, 3, 3.5, mat(color), 0, 1.5, 0));

  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.2, 4), mat('#eef3ff'));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.1;
  roof.castShadow = true;
  house.add(roof);

  // Door, wreath and windows on the front
  house.add(box(0.9, 1.7, 0.1, mat('#5a2d1c'), 0, 0.85, 1.78));
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.08, 8, 20), mat('#2e8b57'));
  wreath.position.set(0, 1.3, 1.86);
  house.add(wreath);

  [-1.25, 1.25].forEach((x) => {
    house.add(box(0.8, 0.8, 0.1, windowMaterial, x, 1.7, 1.78));
    house.add(box(0.08, 0.8, 0.12, mat('#3a2418'), x, 1.7, 1.8));
    house.add(box(0.8, 0.08, 0.12, mat('#3a2418'), x, 1.7, 1.8));
  });

  house.add(box(0.5, 1.4, 0.5, mat('#8a3b32'), 1.1, 4.1, 0));
  return house;
}

export function createVillage() {
  const village = new THREE.Group();
  const puffs = [];
  const places = [
    [-10, 9, '#b5523b'], [10, 9, '#3f6fa8'],
    [-13, -3, '#d99a3d'], [13, -3, '#7b5aa6'],
    [-9, -14, '#3f8f7a'], [9, -14, '#c9546e'],
    [0, -18, '#a8433a'],
  ];

  places.forEach(([x, z, color], h) => {
    const house = createHouse(color);
    house.position.set(x, 0, z);
    house.lookAt(0, 0, -4); // turn the door towards the square
    village.add(house);

    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#cfd6ee', transparent: true, depthWrite: false })
      );
      house.add(puff);
      puffs.push({ puff, offset: i / 4 + h * 0.1 });
    }
  });

  village.userData.update = (time) => {
    puffs.forEach(({ puff, offset }) => {
      const t = (time * 0.25 + offset) % 1; // 0 = leaves chimney, 1 = gone
      puff.position.set(1.1 + Math.sin(t * 6) * 0.2, 4.9 + t * 2.5, 0);
      puff.scale.setScalar(0.6 + t * 1.5);
      puff.material.opacity = 0.5 * (1 - t);
    });
  };

  return village;
}