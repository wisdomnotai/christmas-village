import * as THREE from 'three';

const PLACES = [
  [-10, 9, '#b5523b'], [10, 9, '#3f6fa8'], [-13, -3, '#d99a3d'], [13, -3, '#7b5aa6'],
  [-9, -14, '#3f8f7a'], [9, -14, '#c9546e'], [0, -18, '#a8433a'],
];
const facing = (x, z) => Math.atan2(-x, -4 - z); // doors face the square

// Turn a world position into a position relative to one house
function toLocal(x, z, hx, hz) {
  const a = facing(hx, hz);
  const dx = x - hx, dz = z - hz;
  return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)];
}

export function isIndoors(x, z, pad = 0) {
  return PLACES.some(([hx, hz]) => {
    const [lx, lz] = toLocal(x, z, hx, hz);
    return Math.abs(lx) < 3 + pad && Math.abs(lz) < 2.5 + pad;
  });
}

// Can the player NOT stand here?
export function blocked(x, z) {
  if (Math.abs(x) > 18 || z < -23 || z > 26) return true; // edge of the world
  if (Math.hypot(x, z + 6) < 4.5) return true; // big tree

  return PLACES.some(([hx, hz]) => {
    const [lx, lz] = toLocal(x, z, hx, hz);
    const near = Math.abs(lx) < 3.3 && Math.abs(lz) < 2.8;
    const inRoom = Math.abs(lx) < 2.6 && Math.abs(lz) < 2.1;
    const inDoorway = Math.abs(lx) < 0.5 && lz > 0;
    return near && !inRoom && !inDoorway;
  });
}

const mat = (color, glow = 0.12) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.9, flatShading: true });
const basic = (color) => new THREE.MeshBasicMaterial({ color });

function add(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
const box = (parent, w, h, d, material, x, y, z) => add(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);

function createHouse(color) {
  const house = new THREE.Group();
  const wall = mat(color);
  const wood = mat('#7a4a2b', 0.3);

  // Walls, with a gap at the front for the door
  box(house, 6, 3.2, 0.2, wall, 0, 1.6, -2.4);
  [-2.9, 2.9].forEach((x) => box(house, 0.2, 3.2, 5, wall, x, 1.6, 0));
  [-1.9, 1.9].forEach((x) => box(house, 2.2, 3.2, 0.2, wall, x, 1.6, 2.4));
  box(house, 1.6, 0.8, 0.2, wall, 0, 2.8, 2.4);

  box(house, 5.8, 0.1, 4.8, wood, 0, 0.08, 0); // floor
  box(house, 6, 0.1, 5, mat('#f3e3c3', 0.3), 0, 3.2, 0); // ceiling

  const roofShape = new THREE.ConeGeometry(4.8, 2.2, 4);
  roofShape.rotateY(Math.PI / 4);
  add(house, roofShape, mat('#eef3ff'), 0, 4.35, 0).scale.z = 0.86;
  box(house, 0.5, 1.6, 0.5, mat('#8a3b32'), 1.5, 4.4, 0);

  // Open door, wreath and windows
  box(house, 0.1, 2.4, 1.4, mat('#5a2d1c'), -0.85, 1.2, 3.2);
  add(house, new THREE.TorusGeometry(0.25, 0.08, 8, 20), mat('#2e8b57'), 0, 2.75, 2.55);
  [-1.9, 1.9].forEach((x) => {
    box(house, 1, 0.9, 0.26, basic('#ffd27a'), x, 1.7, 2.4);
    box(house, 0.08, 0.9, 0.3, wood, x, 1.7, 2.4);
  });

  // Fireplace with stockings
  box(house, 1.8, 1.5, 0.4, mat('#8d8580', 0.25), 0, 0.85, -2.1);
  box(house, 1, 0.8, 0.05, basic('#1c100c'), 0, 0.55, -1.88);
  const flame = add(house, new THREE.ConeGeometry(0.25, 0.6, 8), basic('#ff9a2e'), 0, 0.45, -1.8);
  [-0.6, 0.6].forEach((x) => box(house, 0.22, 0.45, 0.08, mat('#c8323c', 0.4), x, 1.25, -1.85));

  // Rug, table and cake
  add(house, new THREE.CylinderGeometry(1.2, 1.2, 0.04, 32), mat('#8f2f3d', 0.3), 0, 0.15, -0.2);
  box(house, 1.2, 0.1, 0.8, wood, 1.9, 0.8, -0.6);
  box(house, 0.15, 0.7, 0.15, wood, 1.9, 0.45, -0.6);
  add(house, new THREE.CylinderGeometry(0.3, 0.3, 0.25, 20), mat('#fff1dc', 0.4), 1.9, 0.98, -0.6);
  add(house, new THREE.SphereGeometry(0.07, 10, 10), basic('#e0243a'), 1.9, 1.17, -0.6);

  // Small indoor tree
  add(house, new THREE.ConeGeometry(0.6, 1.5, 12), mat('#1f6b4a', 0.3), -2.1, 0.9, -1.5);
  add(house, new THREE.OctahedronGeometry(0.15), basic('#ffe27a'), -2.1, 1.75, -1.5);

  return { house, flame };
}

export function createVillage() {
  const village = new THREE.Group();
  const flames = [];
  const puffs = [];

  PLACES.forEach(([x, z, color], h) => {
    const { house, flame } = createHouse(color);
    house.position.set(x, 0, z);
    house.rotation.y = facing(x, z);
    village.add(house);
    flames.push(flame);

    for (let i = 0; i < 4; i++) {
      const puff = add(house, new THREE.SphereGeometry(0.25, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#cfd6ee', transparent: true, depthWrite: false }), 1.5, 5, 0);
      puffs.push({ puff, offset: i / 4 + h * 0.1 });
    }
  });

  village.userData.update = (time) => {
    flames.forEach((flame, i) => flame.scale.set(1, 1 + Math.sin(time * 11 + i) * 0.25, 1));
    puffs.forEach(({ puff, offset }) => {
      const t = (time * 0.25 + offset) % 1;
      puff.position.set(1.5 + Math.sin(t * 6) * 0.2, 5.3 + t * 2.5, 0);
      puff.scale.setScalar(0.6 + t * 1.5);
      puff.material.opacity = 0.5 * (1 - t);
    });
  };

  return village;
}