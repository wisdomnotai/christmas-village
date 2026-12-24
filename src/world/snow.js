import * as THREE from 'three';

function flakeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(canvas);
}

export function createSnow() {
  const group = new THREE.Group();
  const map = flakeTexture();

  function points(count, size, place) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) place(positions, i);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mesh = new THREE.Points(geometry, new THREE.PointsMaterial({ map, size, transparent: true, depthWrite: false }));
    mesh.frustumCulled = false;
    group.add(mesh);
    return { positions, geometry, count };
  }

  const randomX = () => (Math.random() - 0.5) * 60;
  const randomZ = () => Math.random() * 55 - 25;

  // Small and big flakes give a sense of depth
  const layers = [[1400, 0.1, 0.8], [600, 0.22, 1.4]].map(([count, size, speed]) => {
    const layer = points(count, size, (p, i) => p.set([randomX(), Math.random() * 20, randomZ()], i * 3));
    layer.speed = speed;
    return layer;
  });

  // Flakes that have landed (hidden under the ground until used)
  const settled = points(5000, 0.14, (p, i) => p.set([0, -10, 0], i * 3));
  let nextSettled = 0;

  // ---------- Snow drifts ----------
  const spots = [];
  const addSpot = (x, z, size) => spots.push({ x, z, size, turn: Math.random() * 6 });

  for (let z = 4; z < 27; z += 1.1) {
    [-1, 1].forEach((side) => addSpot(side * (3.3 + Math.random()), z, 0.6 + Math.random() * 0.7));
  }
  for (let a = 0; a < Math.PI * 2; a += 0.22) {
    const x = Math.cos(a) * 9.5;
    const z = -4 + Math.sin(a) * 9.5;
    if (!(z > 2 && Math.abs(x) < 4)) addSpot(x, z, 0.7 + Math.random() * 0.8);
  }
  [[-10, 9], [10, 9], [-13, -3], [13, -3], [-9, -14], [9, -14], [0, -18]].forEach(([hx, hz]) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addSpot(hx + Math.cos(a) * 3, hz + Math.sin(a) * 3, 0.8 + Math.random() * 0.6);
    }
  });

  const drifts = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#eef3ff', roughness: 1 }),
    spots.length
  );
  drifts.receiveShadow = true;
  drifts.frustumCulled = false;
  group.add(drifts);

  const dummy = new THREE.Object3D();
  let last = 0;

  group.userData.update = (time) => {
    const delta = Math.min(time - last, 0.05);
    last = time;
    const wind = Math.sin(time * 0.3) * 0.5;

    layers.forEach(({ positions: p, geometry, count, speed }) => {
      for (let i = 0; i < count; i++) {
        const n = i * 3;
        p[n] += (Math.sin(time + i) * 0.3 + wind) * delta;
        p[n + 1] -= speed * (1 + (i % 5) * 0.2) * delta;

        if (p[n + 1] < 0.05) {
          settled.positions.set([p[n], 0.05, p[n + 2]], nextSettled * 3);
          nextSettled = (nextSettled + 1) % settled.count;
          p.set([randomX(), 20, randomZ()], n);
        }
      }
      geometry.attributes.position.needsUpdate = true;
    });
    settled.geometry.attributes.position.needsUpdate = true;

    // Drifts rise slowly
    const grow = Math.min(0.2 + time / 90, 1);
    spots.forEach(({ x, z, size, turn }, i) => {
      dummy.position.set(x, 0, z);
      dummy.rotation.y = turn;
      dummy.scale.set(size, size * 0.45 * grow, size * 0.75);
      dummy.updateMatrix();
      drifts.setMatrixAt(i, dummy.matrix);
    });
    drifts.instanceMatrix.needsUpdate = true;
  };

  return group;
}