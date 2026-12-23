import * as THREE from 'three';

export function createScene() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#1b2a55', 25, 90);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
  camera.position.set(0, 1.6, 24);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  document.body.style.margin = '0';
  document.body.style.overflow = 'hidden';
  document.body.appendChild(renderer.domElement);

  // Gradient evening sky
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(150, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new THREE.Color('#050a24') },
        bottom: { value: new THREE.Color('#6b4a8c') },
      },
      vertexShader: `
        varying float h;
        void main() {
          h = normalize(position).y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 top;
        uniform vec3 bottom;
        varying float h;
        void main() {
          gl_FragColor = vec4(mix(bottom, top, smoothstep(0.0, 0.5, h)), 1.0);
          #include <colorspace_fragment>
        }`,
    })
  );
  scene.add(sky);

  // Two layers of stars so they twinkle at different times
  function makeStars(count) {
    const points = [];
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(140);
      v.y = Math.abs(v.y);
      points.push(v);
    }
    const stars = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, transparent: true, fog: false })
    );
    scene.add(stars);
    return stars;
  }
  const starsA = makeStars(300);
  const starsB = makeStars(300);

  // Moon with a soft glow
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(4, 32, 32),
    new THREE.MeshBasicMaterial({ color: '#fff4d6', fog: false })
  );
  moon.position.set(-16, 34, -80);
  scene.add(moon);

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,240,200,0.8)');
  gradient.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, fog: false })
  );
  glow.scale.set(24, 24, 1);
  moon.add(glow);

  // Lights: cool moonlight plus soft fill
  scene.add(new THREE.HemisphereLight('#9db8ff', '#2a2440', 1.2));
  const moonLight = new THREE.DirectionalLight('#bcd0ff', 1.5);
  moonLight.position.set(-15, 30, 10);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  Object.assign(moonLight.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 });
  scene.add(moonLight);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function updateSky(time) {
    starsA.material.opacity = 0.6 + Math.sin(time * 2) * 0.4;
    starsB.material.opacity = 0.6 + Math.cos(time * 3) * 0.4;
  }

  return { scene, camera, renderer, updateSky };
}