'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Matrix() {
  const ref = useRef();
  useEffect(() => {
    const r = new THREE.WebGLRenderer({ canvas: ref.current, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    const sc = new THREE.Scene();
    sc.fog = new THREE.FogExp2(0x000000, 0.045);
    const cam = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    cam.position.z = 8;

    const N = innerWidth < 700 ? 1200 : 2600, pos = new Float32Array(N * 3), spd = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40 - 5;
      spd[i] = 0.02 + Math.random() * 0.09;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sc.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x00ff88, size: 0.07, transparent: true, opacity: 0.8 })));

    const cubes = new THREE.Group(), eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const m = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13 });
    for (let x = -4; x <= 4; x++) for (let y = -2; y <= 2; y++) for (let z = -6; z <= 0; z++) {
      if ((x + y + z) % 2) continue;
      const l = new THREE.LineSegments(eg, m);
      l.position.set(x * 4, y * 4, z * 4);
      l.scale.setScalar(1.6);
      cubes.add(l);
    }
    sc.add(cubes);
    const grid = new THREE.GridHelper(80, 40, 0x00ff88, 0x0a3322);
    grid.position.y = -9;
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    sc.add(grid);

    let mx = 0, my = 0, warp = 0, z = 0, id;
    const move = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const size = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
    const w = () => { warp = 1; };
    addEventListener('pointermove', move); addEventListener('resize', size); addEventListener('warp', w);
    size();
    (function loop() {
      id = requestAnimationFrame(loop);
      for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= spd[i] * (1 + warp * 6); if (pos[i * 3 + 1] < -15) pos[i * 3 + 1] = 15; }
      g.attributes.position.needsUpdate = true;
      warp *= 0.94; z += 0.01 + warp * 0.3;
      cubes.position.z = z % 4; cubes.rotation.y += 0.0008; grid.position.z = z % 2;
      cam.position.x += (mx * 3 - cam.position.x) * 0.04;
      cam.position.y += (-my * 2 - cam.position.y) * 0.04;
      cam.lookAt(0, 0, -5);
      r.render(sc, cam);
    })();
    return () => { cancelAnimationFrame(id); removeEventListener('pointermove', move); removeEventListener('resize', size); removeEventListener('warp', w); r.dispose(); };
  }, []);
  return <canvas ref={ref} id="bg" />;
}
