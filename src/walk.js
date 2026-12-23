export function createWalk(camera, element, onStep, onArrive) {
  const stopZ = 12.5;
  let yaw = 0, pitch = 0.08;
  let holding = false, arrived = false;
  let lastX = 0, lastY = 0, walked = 0, lastStep = 0;

  camera.rotation.order = 'YXZ';
  element.style.touchAction = 'none'; // stops the phone scrolling the page

  element.addEventListener('pointerdown', (e) => {
    holding = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!holding) return;
    yaw = Math.max(-1.2, Math.min(1.2, yaw + (e.clientX - lastX) * 0.004));
    pitch = Math.max(-0.3, Math.min(0.6, pitch + (e.clientY - lastY) * 0.003));
    lastX = e.clientX;
    lastY = e.clientY;
  });

  ['pointerup', 'pointercancel', 'blur'].forEach((name) =>
    window.addEventListener(name, () => (holding = false))
  );

  return function update(delta) {
    let bob = 0;

    if (holding && !arrived) {
      walked += delta * 2.8;
      bob = Math.sin(walked * 4.5) * 0.08;

      const step = Math.floor((walked * 4.5) / Math.PI);
      if (step !== lastStep) {
        lastStep = step;
        onStep();
      }
    }

    const z = Math.max(stopZ, 24 - walked);
    camera.position.set(0, 1.7 + bob, z);
    camera.rotation.set(pitch, yaw, 0);

    if (!arrived && z === stopZ) {
      arrived = true;
      onArrive();
    }
  };
}