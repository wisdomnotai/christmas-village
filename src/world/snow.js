import * as THREE from 'three';

export function createSnow(count = 1200) {
  // Draw a soft round flake
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);

  const positions = new Float32Array(count * 3);
  const speeds = [];
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 60;     // x
    positions[i * 3 + 1] = Math.random() * 20;         // y
    positions[i * 3 + 2] = Math.random() * 55 - 25;    // z
    speeds.push(0.6 + Math.random() * 1.2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const snow = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(canvas),
      size: 0.18,
      transparent: true,
      depthWrite: false,
    })
  );

  let last = 0;
  snow.userData.update = (time) => {
    const delta = Math.min(time - last, 0.05); // seconds since last frame
    last = time;

    for (let i = 0; i < count; i++) {
      positions[i * 3] += Math.sin(time + i) * 0.3 * delta;
      positions[i * 3 + 1] -= speeds[i] * delta;
      if (positions[i * 3 + 1] < 0) positions[i * 3 + 1] = 20; // back to the top
    }
    geometry.attributes.position.needsUpdate = true;
  };

  return snow;
}