import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createFloorSlateTexture,
  createPageBlockTexture,
  createWoodGrainTexture,
} from '../../three/textures';

const SPINE_COLORS = [
  0x1d3557, 0x2b2d42, 0x3d405b, 0x5c374c, 0x283618, 0x6b2d2d, 0x1e3a3a, 0x4a3b2c,
];

export function LibraryAtrium3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090b, 0.048);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0.25, 2.25, 6.6);
    camera.lookAt(0, 1.35, -1.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.28, 0.6, 0.82));
    composer.addPass(new OutputPass());

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.3));

    const skylight = new THREE.DirectionalLight(0xe0f2fe, 1.2);
    skylight.position.set(-4, 8, 5);
    skylight.castShadow = true;
    skylight.shadow.mapSize.set(1024, 1024);
    scene.add(skylight);

    const lampLight = new THREE.PointLight(0xffb86b, 7.5, 12, 1.5);
    lampLight.position.set(1.35, 1.82, 1.42);
    lampLight.castShadow = true;
    scene.add(lampLight);

    const woodTex = createWoodGrainTexture('#4e3422', '#26170d');
    const oakMat = new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.52, metalness: 0.04, clearcoat: 0.25, clearcoatRoughness: 0.35 });
    const floorMat = new THREE.MeshStandardMaterial({ map: createFloorSlateTexture(), roughness: 0.72, metalness: 0.1 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.22, metalness: 0.9 });
    const pageMat = new THREE.MeshStandardMaterial({ map: createPageBlockTexture(), roughness: 0.88 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Architectural oak bookshelves with rounded edges
    for (let bay = -1; bay <= 1; bay++) {
      const bayX = bay * 2.75;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 0.08), oakMat);
      back.position.set(bayX, 2.1, -2.55);
      back.receiveShadow = true;
      scene.add(back);

      for (const side of [-1.26, 1.26]) {
        const upright = new THREE.Mesh(new RoundedBoxGeometry(0.1, 4.2, 0.56, 2, 0.015), oakMat);
        upright.position.set(bayX + side, 2.1, -2.3);
        upright.castShadow = true;
        upright.receiveShadow = true;
        scene.add(upright);
      }

      for (let shelf = 0; shelf < 5; shelf++) {
        const sy = 0.35 + shelf * 0.85;
        const plank = new THREE.Mesh(new RoundedBoxGeometry(2.55, 0.055, 0.52, 2, 0.01), oakMat);
        plank.position.set(bayX, sy, -2.3);
        plank.castShadow = true;
        plank.receiveShadow = true;
        scene.add(plank);

        let cursor = -1.12;
        while (cursor < 1.05) {
          const bw = 0.065 + Math.random() * 0.05;
          const bh = 0.44 + Math.random() * 0.24;
          const bd = 0.34 + Math.random() * 0.06;
          const color = SPINE_COLORS[Math.floor(Math.random() * SPINE_COLORS.length)];
          const book = new THREE.Mesh(
            new RoundedBoxGeometry(bw, bh, bd, 2, 0.008),
            new THREE.MeshPhysicalMaterial({ color, roughness: 0.58, metalness: 0.08, sheen: 0.25 })
          );
          book.position.set(bayX + cursor + bw / 2, sy + 0.025 + bh / 2, -2.26);
          book.castShadow = true;
          book.receiveShadow = true;
          scene.add(book);
          cursor += bw + 0.012;
        }
      }
    }

    // Rounded oak reading desk
    const deskTop = new THREE.Mesh(new RoundedBoxGeometry(3.8, 0.095, 1.5, 3, 0.02), oakMat);
    deskTop.position.set(0, 0.92, 1.35);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    scene.add(deskTop);

    for (const lx of [-1.7, 1.7]) {
      for (const lz of [0.7, 2.0]) {
        const leg = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.92, 0.085, 2, 0.015), oakMat);
        leg.position.set(lx, 0.46, lz);
        leg.castShadow = true;
        scene.add(leg);
      }
    }

    // Brass Banker's Lamp with warm glowing bulb & light cone
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 24), brassMat);
    lampBase.position.set(1.35, 0.99, 1.45);
    lampBase.castShadow = true;
    scene.add(lampBase);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 16), brassMat);
    lampStem.position.set(1.35, 1.28, 1.45);
    scene.add(lampStem);

    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.22, 0.16, 24, 1, true, 0, Math.PI),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f5132,
        emissive: 0x22c55e,
        emissiveIntensity: 0.25,
        roughness: 0.2,
        clearcoat: 0.8,
        side: THREE.DoubleSide,
      })
    );
    lampShade.position.set(1.35, 1.58, 1.45);
    lampShade.rotation.z = Math.PI / 2;
    lampShade.rotation.y = 0.4;
    scene.add(lampShade);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffdca8 })
    );
    bulb.position.set(1.35, 1.52, 1.45);
    scene.add(bulb);

    const lightCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 0.65, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffcf87,
        transparent: true,
        opacity: 0.06,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    lightCone.position.set(1.35, 1.25, 1.45);
    scene.add(lightCone);

    // Open book on desk
    const openLeft = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.032, 0.56, 2, 0.006), pageMat);
    openLeft.position.set(-0.32, 0.99, 1.35);
    openLeft.rotation.z = 0.08;
    openLeft.castShadow = true;
    scene.add(openLeft);

    const openRight = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.032, 0.56, 2, 0.006), pageMat);
    openRight.position.set(0.1, 0.99, 1.35);
    openRight.rotation.z = -0.08;
    openRight.castShadow = true;
    scene.add(openRight);

    // Ambient dust motes
    const moteGeo = new THREE.BufferGeometry();
    const moteCount = 80;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 6;
      motePos[i * 3 + 1] = 0.6 + Math.random() * 2.8;
      motePos[i * 3 + 2] = -1.5 + Math.random() * 3.5;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: 0xfde68a, size: 0.022, transparent: true, opacity: 0.4 })
    );
    scene.add(motes);

    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.9;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    container.addEventListener('pointermove', onPointerMove);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      camera.position.x += (0.25 + mouseX - camera.position.x) * 0.04;
      camera.position.y += (2.25 - mouseY - camera.position.y) * 0.04;
      camera.lookAt(0, 1.42, -1.2);

      motes.rotation.y = t * 0.025;
      lampLight.intensity = 7.2 + Math.sin(t * 2.1) * 0.25;

      composer.render();
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      composer.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '100%', minHeight: 270, display: 'block' }}
      aria-label="Interactive 3D Library Atrium"
    />
  );
}
