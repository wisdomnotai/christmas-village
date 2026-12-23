import * as THREE from 'three';

export function createTree() {
  const tree = new THREE.Group();
  const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 1.5, 10), mat('#5a3a22'));
  trunk.position.y = 0.75;
  tree.add(trunk);

  // Layers: [radius, height, y position]
  const layers = [[3.8, 3.2, 2.6], [3.1, 3, 4.2], [2.4, 2.7, 5.7], [1.7, 2.4, 7.1]];
  const bulbs = [];
  const colors = ['#ff4d5e', '#ffd23f', '#4dc3ff', '#ff8ad8'];

  layers.forEach(([radius, height, y]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 18), mat('#1f6b4a'));
    cone.position.y = y;
    cone.castShadow = true;
    tree.add(cone);

    const count = Math.round(radius * 7);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const drop = (i % 3) * 0.15; // how far up the cone, 0 is the bottom
      const r = radius * (1 - drop) + 0.08;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 10, 10),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      bulb.position.set(Math.cos(angle) * r, y - height / 2 + height * drop, Math.sin(angle) * r);
      tree.add(bulb);
      bulbs.push(bulb);
    }
  });

  // Star
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.9 : 0.4;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    shape[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false }),
    new THREE.MeshBasicMaterial({ color: '#ffe27a' })
  );
  star.position.y = 9;
  tree.add(star);

  const glow = new THREE.PointLight('#ffb45c', 60, 20);
  glow.position.set(0, 4, 5);
  tree.add(glow);

  // Presents
  [[-3, 3.2, '#c8323c'], [-1.2, 4.2, '#3b6fd8'], [1.4, 4, '#8a4fd1'], [3.1, 3, '#e08a1e']].forEach(([x, z, color]) => {
    const present = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 1), mat(color));
    const ribbonA = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.84, 1.04), mat('#fff1c1'));
    const ribbonB = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.84, 0.18), mat('#fff1c1'));
    box.castShadow = true;
    present.add(box, ribbonA, ribbonB);
    present.position.set(x, 0.4, z);
    present.rotation.y = x * 0.3;
    tree.add(present);
  });

  tree.userData.update = (time) => {
    star.rotation.y = time;
    bulbs.forEach((bulb, i) => bulb.scale.setScalar(1 + Math.sin(time * 4 + i) * 0.35));
  };

  tree.position.set(0, 0, -6);
  return tree;
}