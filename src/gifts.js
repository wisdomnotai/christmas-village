import * as THREE from 'three';

export const GIFTS = {
  card: { label: 'Christmas card', icon: '<path d="M3 5h18v14H3zM3 7l9 6 9-6"/>' },
  cake: { label: 'Christmas cake', icon: '<path d="M4 21h16v-8H4zM12 13V8M12 4v1M4 17c3 2 5-2 8 0s5 0 8 0"/>' },
  heart: { label: 'A big hug', icon: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>' },
  star: { label: 'A lucky star', icon: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>' },
};

export function createBoxes(presents) {
  const boxes = presents.map((present) => {
    const color = present.children[0].material.color;

    // The pivot sits on the back edge, so the lid swings like a hinge
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.47, -0.54);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 1.1), new THREE.MeshStandardMaterial({ color }));
    lid.position.z = 0.54;
    pivot.add(lid);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), new THREE.MeshBasicMaterial({ color: '#ffe27a' }));
    gem.visible = false;
    present.add(pivot, gem);

    return { present, pivot, gem, open: false, amount: 0 };
  });

  return {
    open(present) {
      boxes.find((box) => box.present === present).open = true;
    },
    update(delta) {
      boxes.forEach((box) => {
        if (!box.open) return;
        box.amount = Math.min(1, box.amount + delta * 1.5);
        const ease = 1 - (1 - box.amount) ** 3;
        box.pivot.rotation.x = -2 * ease;
        box.gem.visible = true;
        box.gem.position.y = 0.4 + ease * 1.1;
        box.gem.scale.setScalar(ease);
        box.gem.rotation.y += delta * 2;
      });
    },
  };
}