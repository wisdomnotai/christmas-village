import { blocked } from './world/house.js';

const ICONS = {
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  next: '<path d="M5 5l9 7-9 7zM19 5v14"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6"/>',
  muted: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',
};

const svg = (name) =>
  `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

function iconButton(name, label, position) {
  const button = document.createElement('button');
  button.innerHTML = svg(name);
  button.setAttribute('aria-label', label);
  button.style.cssText = `position:fixed;${position};width:60px;height:60px;border-radius:50%;border:1px solid rgba(255,255,255,0.4);background:rgba(8,14,40,0.6);display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer`;
  button.addEventListener('contextmenu', (e) => e.preventDefault());
  document.body.appendChild(button);
  return button;
}

export function createWalk(camera, element, onStep, onArrive, audio) {
  let x = 0, z = 24, yaw = 0, pitch = 0.08;
  let forward = false, back = false, arrived = false;
  let drag = null, walked = 0, lastStep = 0;
  const keys = new Set();

  camera.rotation.order = 'YXZ';
  element.style.touchAction = 'none';

  // Movement buttons
  function hold(button, set) {
    button.addEventListener('pointerdown', () => { audio.unlock(); set(true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) =>
      button.addEventListener(n, () => set(false))
    );
  }
  hold(iconButton('up', 'Walk forward', 'left:20px;bottom:calc(40% + 72px)'), (v) => (forward = v));
  hold(iconButton('down', 'Walk back', 'left:20px;bottom:40%'), (v) => (back = v));

  // Music buttons
  iconButton('next', 'Next song', 'right:90px;top:16px').onclick = () => audio.nextSong();
  const mute = iconButton('sound', 'Sound on or off', 'right:16px;top:16px');
  mute.onclick = () => {
    audio.unlock();
    mute.innerHTML = svg(audio.toggleMute() ? 'muted' : 'sound');
  };

  // Drag to look around
  element.addEventListener('pointerdown', (e) => (drag = { id: e.pointerId, x: e.clientX, y: e.clientY }));
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    yaw += (e.clientX - drag.x) * 0.005;
    pitch = Math.max(-1.1, Math.min(0.7, pitch + (e.clientY - drag.y) * 0.003));
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  ['pointerup', 'pointercancel'].forEach((n) =>
    window.addEventListener(n, (e) => { if (drag?.id === e.pointerId) drag = null; })
  );

  // Keyboard for laptops
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName !== 'INPUT') keys.add(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => { keys.clear(); forward = back = false; drag = null; });

  return function update(delta) {
    if (keys.has('arrowleft') || keys.has('a')) yaw += delta * 1.8;
    if (keys.has('arrowright') || keys.has('d')) yaw -= delta * 1.8;

    let move = 0;
    if (forward || keys.has('arrowup') || keys.has('w')) move += 1;
    if (back || keys.has('arrowdown') || keys.has('s')) move -= 1;

    let bob = 0;
    if (move) {
      const distance = move * delta * 3.5;
      const nextX = x - Math.sin(yaw) * distance;
      const nextZ = z - Math.cos(yaw) * distance;
      // Checking each direction separately lets you slide along walls
      if (!blocked(nextX, z)) x = nextX;
      if (!blocked(x, nextZ)) z = nextZ;

      walked += delta * 3.5;
      bob = Math.sin(walked * 4) * 0.07;
      const step = Math.floor((walked * 4) / Math.PI);
      if (step !== lastStep) { lastStep = step; onStep(); }
    }

    camera.position.set(x, 1.7 + bob, z);
    camera.rotation.set(pitch, yaw, 0);

    if (!arrived && z <= 13) { arrived = true; onArrive(); }
  };
}