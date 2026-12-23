import * as THREE from 'three';

export function createGround() {
  const ground = new THREE.Group();

  // Snow: flat in the village, hilly around the edges
  const geometry = new THREE.PlaneGeometry(200, 200, 100, 100);
  geometry.rotateX(-Math.PI / 2);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const edge = Math.max(0, Math.hypot(x, z) - 32);
    const hill = (Math.sin(x * 0.12) + Math.cos(z * 0.15) + 2) * Math.min(edge * 0.12, 3);
    pos.setY(i, hill);
  }
  geometry.computeVertexNormals();

  const snow = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: '#dde8ff', roughness: 1 }));
  snow.receiveShadow = true;
  ground.add(snow);

  // Path from the start point to the village square
  const pathMaterial = new THREE.MeshStandardMaterial({ color: '#a9b6d6', roughness: 1 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(4, 26), pathMaterial);
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.01, 15);
  path.receiveShadow = true;
  ground.add(path);

  const square = new THREE.Mesh(new THREE.CircleGeometry(9, 48), pathMaterial);
  square.rotation.x = -Math.PI / 2;
  square.position.set(0, 0.02, -4);
  square.receiveShadow = true;
  ground.add(square);

  // Lamp posts
  const poleMaterial = new THREE.MeshStandardMaterial({ color: '#2b2b3a' });
  const bulbMaterial = new THREE.MeshBasicMaterial({ color: '#ffd28a' });
  [20, 13, 6].forEach((z) => {
    [-2.8, 2.8].forEach((x) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.6, 8), poleMaterial);
      pole.position.set(x, 1.3, z);
      pole.castShadow = true;

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), bulbMaterial);
      bulb.position.set(x, 2.75, z);

      const light = new THREE.PointLight('#ffb45c', 8, 9);
      light.position.copy(bulb.position);

      ground.add(pole, bulb, light);
    });
  });

  return ground;
}