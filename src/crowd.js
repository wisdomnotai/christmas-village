import * as THREE from 'three';
import { blocked } from '../world/house.js';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
const ball = new THREE.SphereGeometry(1, 14, 14);
const cube = new THREE.BoxGeometry(1, 1, 1);
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function part(parent, geometry, material, size, pos) {
  const m = new THREE.Mesh(geometry, material);
  m.scale.set(...size);
  m.position.set(...pos);
  parent.add(m);
  return m;
}

// A group that rotates from its top, for arms and legs
function limb(parent, material, x, y, z, length, width) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  part(g, cube, material, [width, length, width], [0, -length / 2, 0]);
  parent.add(g);
  return g;
}

function person() {
  const g = new THREE.Group();
  const coat = mat(pick(['#c8323c', '#2e8b57', '#3b6fd8', '#8a4fd1', '#e08a1e', '#1f8a9a']));
  const skin = mat(pick(['#8d5a3b', '#f2b99a', '#6b4029', '#c68863']));
  const dark = mat('#2b2b3a');
  part(g, new THREE.CylinderGeometry(0.22, 0.38, 0.85, 14), coat, [1, 1, 1], [0, 1.05, 0]);
  part(g, ball, skin, [0.27, 0.27, 0.27], [0, 1.75, 0]);
  part(g, ball, coat, [0.28, 0.17, 0.28], [0, 1.94, 0]);
  [-0.09, 0.09].forEach((x) => part(g, ball, dark, [0.035, 0.035, 0.035], [x, 1.79, 0.25]));
  const legs = [-0.14, 0.14].map((x) => limb(g, dark, x, 0.65, 0, 0.65, 0.16));
  const arms = [-0.32, 0.32].map((x) => limb(g, coat, x, 1.4, 0, 0.6, 0.13));
  return { g, legs, arms, speed: rand(1, 1.5) };
}

function animal(deer) {
  const g = new THREE.Group();
  const fur = mat(deer ? '#8a5a33' : pick(['#d9b38c', '#4a3b32']));
  part(g, ball, fur, [0.35, 0.32, 0.6], [0, 0.75, 0]);
  part(g, ball, fur, [0.25, 0.25, 0.28], [0, 1.15, 0.6]);
  part(g, ball, mat(deer ? '#e0243a' : '#1c1c24'), [0.07, 0.07, 0.07], [0, 1.13, 0.88]);
  [-0.15, 0.15].forEach((x) => {
    part(g, cube, fur, [0.07, deer ? 0.45 : 0.2, 0.07], [x, deer ? 1.55 : 1.4, 0.55]);
    if (deer) part(g, cube, fur, [0.3, 0.06, 0.06], [x * 1.7, 1.65, 0.55]);
  });
  const legs = [[-0.2, 0.35], [0.2, 0.35], [-0.2, -0.35], [0.2, -0.35]].map(([x, z]) =>
    limb(g, fur, x, 0.6, z, 0.6, 0.12)
  );
  if (!deer) g.scale.setScalar(0.6);
  return { g, legs, arms: [], speed: rand(1.2, 2), pet: true };
}

function freeSpot() {
  let x, z;
  do { x = rand(-9, 9); z = rand(-11, 12); } while (blocked(x, z));
  return new THREE.Vector3(x, 0, z);
}

export function createCrowd() {
  const crowd = new THREE.Group();
  const doors = [[-10, 9], [10, 9], [-13, -3], [13, -3], [-9, -14], [9, -14]].map(([x, z]) => {
    const out = new THREE.Vector3(-x, 0, -4 - z).setLength(3.3);
    return new THREE.Vector3(x, 0, z).add(out);
  });

  const all = [...Array.from({ length: 10 }, person), animal(true), animal(true), animal(false), animal(false)];
  all.forEach((a, i) => {
    a.g.position.copy(doors[i % doors.length]);
    a.g.visible = false;
    a.delay = i * 0.5;
    a.target = freeSpot();
    a.state = 'walk';
    a.until = 0;
    crowd.add(a.g);
  });

  let running = false;
  let startTime = null;
  crowd.userData.start = () => (running = true);

  // Move towards a point. Returns true when close enough.
  function moveTo(a, point, delta, stopAt) {
    const dx = point.x - a.g.position.x;
    const dz = point.z - a.g.position.z;
    const distance = Math.hypot(dx, dz);
    a.g.rotation.y = Math.atan2(dx, dz);
    if (distance <= stopAt) return true;

    const step = Math.min(a.speed * delta, distance);
    const x = a.g.position.x + (dx / distance) * step;
    const z = a.g.position.z + (dz / distance) * step;
    if (blocked(x, z)) a.target = freeSpot(); // something is in the way
    else a.g.position.set(x, a.g.position.y, z);
    return false;
  }

  function chooseNext(a, time) {
    const roll = Math.random();
    const friend = all.find((b) =>
      b !== a && !a.pet && !b.pet && b.g.visible && b.state === 'walk' &&
      a.g.position.distanceTo(b.g.position) < 7
    );

    if (roll < 0.45 && friend) {
      const middle = a.g.position.clone().lerp(friend.g.position, 0.5);
      [a, friend].forEach((p) => {
        p.state = 'hug';
        p.target = middle;
        p.until = time + 6;
      });
    } else if (roll < 0.8) {
      a.state = 'cheer';
      a.until = time + rand(2, 4);
    } else {
      a.state = 'walk';
      a.target = freeSpot();
    }
  }

  crowd.userData.update = (time, delta) => {
    if (!running) return;
    if (startTime === null) startTime = time;

    all.forEach((a, i) => {
      if (time - startTime < a.delay) return;
      a.g.visible = true;
      a.arms.forEach((arm) => arm.rotation.set(0, 0, 0));
      a.legs.forEach((leg) => (leg.rotation.x = 0));
      a.g.position.y = 0;
      let walking = false;

      if (a.state === 'walk') {
        walking = true;
        if (moveTo(a, a.target, delta, 0.2)) chooseNext(a, time);
      } else if (a.state === 'hug') {
        walking = !moveTo(a, a.target, delta, 0.3);
        if (!walking) {
          a.arms.forEach((arm) => (arm.rotation.x = -1.5));
          a.g.rotation.z = Math.sin(time * 4) * 0.05;
        }
      } else {
        a.g.position.y = Math.abs(Math.sin(time * 7 + i)) * 0.3;
        a.arms.forEach((arm, n) => (arm.rotation.z = (n ? 1 : -1) * (2.6 + Math.sin(time * 10) * 0.3)));
      }

      if (walking) {
        a.legs.forEach((leg, n) => (leg.rotation.x = Math.sin(time * 8 + i + (n % 2) * Math.PI) * 0.5));
      }

      if (a.state !== 'walk' && time > a.until) {
        a.state = 'walk';
        a.g.rotation.z = 0;
        a.target = freeSpot();
      }
    });
  };

  return crowd;
}